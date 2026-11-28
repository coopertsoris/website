# coopertsoris.com

Personal website built with Astro and deployed as a static site using Docker Compose.

## Requirements

- Node.js 22.23.4 or newer and npm, for running locally
- Docker with the Compose plugin, for running or deploying with containers

## Run locally

Install dependencies and start Astro:

```sh
npm ci
npm run dev
```

Open <http://localhost:4321>. Build the site with `npm run build`.

## Run the development server with Docker Compose

From the repository root:

```sh
docker compose up --build
```

Open <http://localhost:4321>. The repository is mounted into the container, so source edits are reflected while developing. Stop the server with `Ctrl+C`, or run `docker compose down`.

## Deploy on a Debian VPS with cron

The VPS checks the `main` branch every five minutes. When it sees a commit that has not been deployed, it fast-forwards the checkout and rebuilds/restarts the production Compose service. The site listens on `127.0.0.1:8080`; use a TLS reverse proxy such as Caddy or Nginx to serve it publicly over HTTPS.

### 1. Install server requirements

Install Docker Engine with its Compose plugin, plus Git, cron, and `flock` (from `util-linux`). For example:

```sh
sudo apt-get update
sudo apt-get install -y git cron util-linux
sudo systemctl enable --now cron
```

Follow Docker's official Debian installation instructions for Docker Engine and the Compose plugin.

### 2. Create the deployment account and checkout

Create a dedicated account and the repository directory:

```sh
sudo adduser --disabled-password --gecos "" deploy
sudo install -d -o deploy -g deploy -m 755 /home/deploy/website
```

Clone this repository into `/home/deploy/website` as `deploy`, with full Git history, and make sure the checked-out branch is `main`:

```sh
sudo -u deploy git clone https://github.com/coopertsoris/website.git /home/deploy/website
```

For a private repository, use a dedicated read-only Git deploy key for the VPS checkout instead of a personal key. Keep its private key readable only by `deploy`, and verify/pin GitHub's SSH host key before the first connection.

### 3. Allow the deployment account to use Docker

The deployment script runs Docker Compose as `deploy`. One option is to add the account to Docker's group:

```sh
sudo usermod -aG docker deploy
```

Membership in the `docker` group effectively grants root-level control of the VPS. Only use this for a trusted deployment account and repository. A rootless Docker setup is a more restrictive alternative.

### 4. Install the cron job

First, push the deployment script and Compose files to `main`, then update the VPS checkout:

```sh
sudo -u deploy git -C /home/deploy/website pull --ff-only origin main
```

Create the state/log directory. Cron needs it to exist before it opens the log file:

```sh
sudo -u deploy mkdir -p /home/deploy/.local/state/website
```

Edit the `deploy` user's crontab:

```sh
sudo -u deploy crontab -e
```

Add:

```cron
*/5 * * * * /home/deploy/website/scripts/deploy.sh >> /home/deploy/.local/state/website/cron.log 2>&1
```

Run the script once manually to perform the initial deployment:

```sh
sudo -u deploy /home/deploy/website/scripts/deploy.sh
```

Check deployment output in `/home/deploy/.local/state/website/cron.log`. The script takes a lock to prevent overlapping runs, refuses non-fast-forward updates, and records the last successfully deployed commit. If a deployment fails, the next cron run retries it.

The production Compose configuration binds only to localhost on port `8080`. Configure your TLS reverse proxy to forward requests to `127.0.0.1:8080`, and allow public traffic only on the ports needed by that proxy.

## Production files

- `Dockerfile.production` builds the site and packages the generated static files in Nginx.
- `compose.production.yaml` runs the production Nginx container.
- `nginx.conf` serves the static site and its 404 page.
- `scripts/deploy.sh` fetches and deploys updates from `origin/main`.