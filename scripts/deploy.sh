#!/bin/sh
set -eu

PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
export PATH

deploy_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
state_dir="${HOME:?HOME must be set}/.local/state/website"
last_deployed_file="$state_dir/last-deployed"

mkdir -p "$state_dir"
if [ "${WEBSITE_DEPLOY_LOCK_HELD:-0}" != 1 ]; then
	exec 9>"$state_dir/deploy.lock"
	flock -n 9 || exit 0
	WEBSITE_DEPLOY_LOCK_HELD=1
	export WEBSITE_DEPLOY_LOCK_HELD
fi

cd "$deploy_dir"

branch=$(git branch --show-current)
if [ "$branch" != main ]; then
	printf 'Expected deployment checkout on main, found %s\n' "$branch" >&2
	exit 1
fi

git fetch --quiet origin main
target=$(git rev-parse origin/main)

if [ -f "$last_deployed_file" ]; then
	last_deployed=$(cat "$last_deployed_file")
	if [ "$target" = "$last_deployed" ]; then
		exit 0
	fi
fi

current=$(git rev-parse HEAD)
if ! git merge-base --is-ancestor "$current" "$target"; then
	printf 'Local main is not behind origin/main; refusing deployment\n' >&2
	exit 1
fi

if [ "$current" != "$target" ]; then
	git merge --ff-only "$target"
	exec /bin/sh "$deploy_dir/scripts/deploy.sh"
fi

compose_file="$deploy_dir/compose.production.yaml"
image_tag="coopertsoris-website:production"
docker compose -f "$compose_file" build --pull website
image_id=$(docker image inspect --format '{{.Id}}' "$image_tag")
docker run --rm "$image_id" nginx -t

temp_container=
staging_dir=
cleanup() {
	if [ -n "$temp_container" ]; then
		docker rm "$temp_container" >/dev/null
	fi
	if [ -n "$staging_dir" ]; then
		rm -rf -- "$staging_dir"
	fi
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM

staging_dir=$(mktemp -d "$state_dir/release.XXXXXX")
temp_container=$(docker create "$image_id")
docker cp "$temp_container:/usr/share/nginx/releases/initial/." "$staging_dir/"

website_container=$(docker compose -f "$compose_file" ps -q website)
if [ -z "$website_container" ]; then
	docker compose -f "$compose_file" up -d website
	website_container=$(docker compose -f "$compose_file" ps -q website)
	if [ -z "$website_container" ]; then
		printf 'Unable to start the website container\n' >&2
		exit 1
	fi
else
	if ! docker exec "$website_container" test -L /usr/share/nginx/releases/current; then
		docker exec "$website_container" mkdir -p /usr/share/nginx/releases/bootstrap
		docker exec "$website_container" cp -a /usr/share/nginx/html/. /usr/share/nginx/releases/bootstrap/
		docker exec "$website_container" ln -s bootstrap /usr/share/nginx/releases/current
	fi

	old_release=$(docker exec "$website_container" readlink /usr/share/nginx/releases/current)
	docker exec "$website_container" mkdir -p "/usr/share/nginx/releases/$target"
	docker cp "$staging_dir/." "$website_container:/usr/share/nginx/releases/$target/"

	docker cp "$website_container:/etc/nginx/conf.d/default.conf" "$staging_dir/default.conf.backup"
	docker cp "$temp_container:/etc/nginx/conf.d/default.conf" "$staging_dir/default.conf.new"
	docker cp "$staging_dir/default.conf.new" "$website_container:/etc/nginx/conf.d/default.conf.next"
	docker exec "$website_container" mv -f /etc/nginx/conf.d/default.conf.next /etc/nginx/conf.d/default.conf
	if ! docker exec "$website_container" nginx -t; then
		docker cp "$staging_dir/default.conf.backup" "$website_container:/etc/nginx/conf.d/default.conf.rollback"
		docker exec "$website_container" mv -f /etc/nginx/conf.d/default.conf.rollback /etc/nginx/conf.d/default.conf
		printf 'New Nginx configuration is invalid; keeping the current site live\n' >&2
		exit 1
	fi
	docker exec "$website_container" nginx -s reload

	next_link="/usr/share/nginx/releases/.current-$target"
	docker exec "$website_container" rm -f "$next_link"
	docker exec "$website_container" ln -s "$target" "$next_link"
	docker exec "$website_container" mv -Tf "$next_link" /usr/share/nginx/releases/current
fi

attempt=0
until docker exec "$website_container" wget -qO- http://127.0.0.1/ >/dev/null; do
	attempt=$((attempt + 1))
	if [ "$attempt" -ge 30 ]; then
		if [ -n "${old_release:-}" ]; then
			rollback_link="/usr/share/nginx/releases/.rollback-$target"
			docker exec "$website_container" rm -f "$rollback_link"
			docker exec "$website_container" ln -s "$old_release" "$rollback_link"
			docker exec "$website_container" mv -Tf "$rollback_link" /usr/share/nginx/releases/current
		fi
		printf 'New website release did not pass its health check\n' >&2
		exit 1
	fi
	sleep 1
done

printf '%s\n' "$target" > "$last_deployed_file.tmp"
mv "$last_deployed_file.tmp" "$last_deployed_file"
printf 'Deployed %s\n' "$target"
