# Toybozor (toyxona) — PM2 + Nginx Deployment

Deploy the Next.js app at **https://toybozor.botirov206.me**

One-time server setup, then GitHub Actions redeploys on every push to `master` / `main`.

| Stack        | Details                          |
| ------------ | -------------------------------- |
| App          | Next.js 16 (App Router + API)    |
| Process mgr  | PM2                              |
| Reverse proxy| Nginx                            |
| Database     | PostgreSQL (Neon recommended)    |
| File storage | AWS S3                           |
| Email        | Resend (OTP verification)        |

## Architecture

```text
Browser → Nginx (:80 / :443)
            └── toybozor.botirov206.me → localhost:3000 (Next.js, PM2)
                                              │
                                              ├── PostgreSQL (Neon)
                                              ├── AWS S3 (images)
                                              └── Resend (email OTP)
```

---

## Before you start

| Requirement | Details |
| ----------- | ------- |
| Server | Ubuntu 22.04/24.04 VPS (e.g. AWS EC2). SSH user: `ubuntu` |
| Domain | A record: `toybozor` → server public IP on `botirov206.me` |
| Ports | Open **22**, **80**, **443** in security group |
| Node.js | **20+** on the server |
| Database | PostgreSQL URL (`DATABASE_URL`) — [Neon](https://neon.tech) works out of the box |
| S3 bucket | For hall photo uploads |
| Resend | API key for registration OTP emails |
| Time | ~25 minutes for first deploy |

---

## Part 1 — DNS

In your `botirov206.me` DNS panel:

| Host | Type | Value |
| ---- | ---- | ----- |
| `toybozor` | A | Your server public IP |

Verify (wait a few minutes after saving):

```bash
dig toybozor.botirov206.me +short
curl -4 ifconfig.me   # run on the server — both should match
```

---

## Part 2 — Install tools on the server

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl nginx certbot python3-certbot-nginx

curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

---

## Part 3 — Clone the repo

```bash
sudo mkdir -p /var/www/toybozor
sudo chown ubuntu:ubuntu /var/www/toybozor

git clone https://github.com/botirov206/toyxona.git /var/www/toybozor
cd /var/www/toybozor
```

> Replace the GitHub URL with your fork if different.

---

## Part 4 — Environment variables

Create `.env` on the server (never commit this file):

```bash
cp .env.example .env
nano .env
```

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
NEXTAUTH_SECRET="<openssl rand -base64 32>"
NEXTAUTH_URL="https://toybozor.botirov206.me"
AUTH_SECRET="<same value as NEXTAUTH_SECRET>"
AUTH_URL="https://toybozor.botirov206.me"
RESEND_API_KEY="re_..."
AWS_ACCESS_KEY_ID="AKIA..."
AWS_SECRET_ACCESS_KEY="..."
AWS_REGION="us-east-1"
S3_BUCKET_NAME="your-bucket-name"
```

Generate secrets:

```bash
openssl rand -base64 32
```

> `NEXTAUTH_URL` / `AUTH_URL` must match the public HTTPS URL exactly (no trailing slash).

---

## Part 5 — Build and database setup

```bash
cd /var/www/toybozor

npm ci
npx prisma generate
npx prisma db push
npm run build
```

Seed sample data (**first deploy only** — wipes existing data):

```bash
npx prisma db seed
```

---

## Part 6 — PM2

```bash
cd /var/www/toybozor
pm2 start ecosystem.config.cjs
pm2 status
pm2 startup systemd   # run the command it prints
pm2 save
```

Verify the app responds:

```bash
curl http://localhost:3005/api/districts
```

---

## Part 7 — Nginx

```bash
sudo nano /etc/nginx/sites-available/toybozor
```

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name toybozor.botirov206.me;

    client_max_body_size 20M;

    location / {
        proxy_pass http://127.0.0.1:3005;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:

```bash
sudo ln -sf /etc/nginx/sites-available/toybozor /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

Open **http://toybozor.botirov206.me** in a browser before SSL.

---

## Part 8 — HTTPS (one time)

```bash
sudo certbot --nginx -d toybozor.botirov206.me
sudo certbot renew --dry-run
```

Site URL: **https://toybozor.botirov206.me**

After certbot, update `.env` if you used `http://` during setup:

```env
NEXTAUTH_URL="https://toybozor.botirov206.me"
AUTH_URL="https://toybozor.botirov206.me"
```

Then restart:

```bash
pm2 restart toybozor
```

---

## Part 9 — GitHub Actions CI/CD

The workflow file is `.github/workflows/deploy.yml`. It SSHs into the server, pulls the latest code, rebuilds, and restarts PM2.

### GitHub secrets

Add these in your repo → **Settings → Secrets and variables → Actions**:

| Secret | Example | Notes |
| ------ | ------- | ----- |
| `EC2_HOST` | `13.45.67.89` | Server public IP |
| `EC2_USER` | `ubuntu` | SSH user |
| `EC2_SSH_KEY` | contents of `.pem` file | Full private key |

### How it works

1. Push to `master` or `main`
2. GitHub Actions connects via SSH
3. `git pull` in `/var/www/toybozor`
4. `npm ci` → `prisma generate` → `prisma db push` → `npm run build`
5. `pm2 restart toybozor`
6. Nginx reload + health check on `/api/districts`

Trigger manually: repo → **Actions** → **Deploy** → **Run workflow**

---

## Manual update (without CI/CD)

```bash
cd /var/www/toybozor
git pull

npm ci
npx prisma generate
npx prisma db push
npm run build
pm2 restart toybozor

sudo nginx -t && sudo systemctl reload nginx
```

---

## Useful commands

```bash
pm2 status
pm2 logs toybozor
pm2 restart toybozor

sudo nginx -t
sudo systemctl status nginx
curl https://toybozor.botirov206.me/api/districts
```

---

## Troubleshooting

### Subdomain shows another project (HTTPS)

If `http://toybozor.botirov206.me` works but `https://` shows fashion-flow (or another app), Nginx has **no SSL block** for toybozor. HTTPS requests fall through to the **default SSL server** (often the first site certbot configured).

Diagnose:

```bash
sudo nginx -T 2>/dev/null | grep -E "listen 443|server_name|default_server"
curl -sI http://toybozor.botirov206.me | head -3
curl -sI https://toybozor.botirov206.me | head -3
curl -s http://127.0.0.1:3005/api/districts | head -c 80
```

Fix — run certbot for toybozor (creates the HTTPS server block):

```bash
sudo certbot --nginx -d toybozor.botirov206.me
sudo nginx -t && sudo systemctl reload nginx
```

Verify Nginx routes toybozor to port **3005** (not 3000 — fashion-flow uses 3000):

```bash
sudo nginx -T 2>/dev/null | grep -E "server_name|proxy_pass" | grep -v "#"
```

Expected:

```text
fashion-flow.kahoot.uz  → proxy_pass http://127.0.0.1:3000
toybozor.botirov206.me  → proxy_pass http://127.0.0.1:3005
```

> **Port 3005** avoids conflicting with fashion-flow on 3000. Never delete `/etc/nginx/sites-available/toybozor` without also removing the symlink in `sites-enabled/`.

| Problem | Fix |
| ------- | --- |
| 502 Bad Gateway | `pm2 status` — app must be running on port 3005 |
| Login / session errors | `NEXTAUTH_URL` and `AUTH_URL` must be `https://toybozor.botirov206.me` |
| OTP email not sent | Check `RESEND_API_KEY` in `.env`, restart PM2 |
| Image upload fails | Verify AWS keys, bucket name, and region in `.env` |
| Database error | Verify `DATABASE_URL`; Neon needs `?sslmode=require` |
| CI/CD SSH fails | Check `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY` secrets |
| Schema out of sync | Run `npx prisma db push` on the server |

---

## Default accounts (after seed)

Check `prisma/seed.ts` for seeded admin/owner credentials. Change passwords after first login in production.
