#!/bin/sh
set -eu

PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
export PATH

deploy_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
state_dir="${HOME:?HOME must be set}/.local/state/coopertsoris-deploy"
last_deployed_file="$state_dir/last-deployed"

mkdir -p "$state_dir"
exec 9>"$state_dir/deploy.lock"
flock -n 9 || exit 0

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

git merge --ff-only "$target"
docker compose -f compose.production.yaml up -d --build --remove-orphans

printf '%s\n' "$target" > "$last_deployed_file.tmp"
mv "$last_deployed_file.tmp" "$last_deployed_file"
printf 'Deployed %s\n' "$target"
