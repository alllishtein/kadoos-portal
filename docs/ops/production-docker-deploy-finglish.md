# Kadoos Portal — Deploy roye VPS ba Docker (Finglish)

> **VPS shoma:** Ubuntu 24, 4 CPU, 8GB RAM  
> **Domain:** `kadooseng.com` (canonical) + `kadooseng.ir` (301 redirect → `.com`)  
> **Stack:** Docker Compose (app + Postgres) + Caddy (HTTPS)

---

## 0) Kholase — chikar mikoni?

```
1. DNS domain ro be IP-e VPS taghir midi (WordPress ghabli disconnect mishe)
2. Docker + Caddy roye Ubuntu nasb mikoni
3. Repo ro clone mikoni + .env.production set mikoni
4. docker compose up -d --build
5. Caddy HTTPS ro auto migire
6. Seed yek bar super-admin misazi
7. Cron baraye notification dispatch
```

---

## 1) WordPress va domain — mohem!

Alan `kadooseng.com` be WordPress host point karde. Baraye in app:

### Scenario A — kole site ro avaz mikoni (pishnahad)

- `@` (root) va `www` **A record** → IP-e VPS-e jadid
- WordPress ghabli dige az in domain serve nemishe
- **Backup WordPress** ro ghabl az taghir DNS begir (export az hosting / phpMyAdmin)

### Scenario B — WordPress ro negah dari, app ro subdomain

Mesal: `portal.kadooseng.com` ya `app.kadooseng.com` → A record be VPS  
WordPress roye `www.kadooseng.com` mimone

In scenario `.env.production` ro ba subdomain set kon:

```env
AUTH_URL=https://portal.kadooseng.com
NEXTAUTH_URL=https://portal.kadooseng.com
NEXT_PUBLIC_SITE_URL=https://portal.kadooseng.com
```

Va `deploy/Caddyfile` ham hamoon subdomain.

**In guide farz mikonim Scenario A:** `https://kadooseng.com`

---

## 2) VPS — setup avali (SSH)

Ba IP va password/key VPS vared sho:

```bash
ssh root@VPS_IP
# ya: ssh ubuntu@VPS_IP
```

### 2.1 Update + firewall

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y ca-certificates curl git ufw

sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status
```

### 2.2 Docker install

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
# logout/login ya:
newgrp docker

docker --version
docker compose version
```

### 2.3 Caddy install (SSL raiyan)

```bash
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install -y caddy
```

---

## 3) DNS — taghir record-ha

Tooye panel-e domain (Irnic / registrar / Cloudflare):

| Domain | Type | Name | Value |
|--------|------|------|-------|
| `kadooseng.com` | A | `@` | `VPS_IP` |
| `kadooseng.com` | A | `www` | `VPS_IP` (ya CNAME be `@`) |
| `kadooseng.ir` | A | `@` | `VPS_IP` (hamoon IP — na nameserver-e digar) |
| `kadooseng.ir` | A | `www` | `VPS_IP` (ya CNAME be `@`) |

**Mohem baraye `.ir`:** Caddy baraye SSL + redirect, bayad A record-e `kadooseng.ir` / `www.kadooseng.ir` mostaghim be IP-e VPS point kone (mesl `.com`). Age faghat nameserver avaz kardi, check kon ke A record-ha ham be hamoon VPS beresan.

**WordPress ghabli:** A record ro az IP-e hosting-e ghabli be IP-e VPS avaz kon.

Propagation: 5 daghighe ta chand saat. Check:

```bash
dig +short kadooseng.com
dig +short kadooseng.ir
# har do bayad IP VPS ro bedan
```

---

## 4) Clone + env

```bash
sudo mkdir -p /opt/kadoos-portal
sudo chown $USER:$USER /opt/kadoos-portal
cd /opt/kadoos-portal

git clone https://github.com/alllishtein/kadoos-portal.git .
cp .env.production.example .env.production
nano .env.production   # ya vim
```

### 4.1 Chi ro edit koni (hatman)

```bash
# Secret-ha generate kon (roye VPS):
openssl rand -base64 32    # → AUTH_SECRET
openssl rand -base64 32    # → CRON_SECRET
openssl rand -base64 24    # → POSTGRES_PASSWORD
```

`.env.production`:

```env
POSTGRES_PASSWORD=<openssl output>
AUTH_SECRET=<openssl output>
CRON_SECRET=<openssl output>

AUTH_URL=https://kadooseng.com
NEXTAUTH_URL=https://kadooseng.com
NEXT_PUBLIC_SITE_URL=https://kadooseng.com

SMS_PROVIDER=melipayamak
MELIPAYAMAK_API_KEY=...
MELIPAYAMAK_OTP_BODY_ID=...
SMS_SENDER_NUMBER=...

# Super-admin vaghei (baraye seed yek bar):
SEED_SUPER_ADMIN_MOBILE=09xxxxxxxxx
SEED_SUPER_ADMIN_NAME=نام مدیر
```

**SMS:** bedoon SMS vaghei OTP nemire — baraye test movaghat mitooni `SMS_PROVIDER=console` bezari va log ro bebini:

```bash
docker compose -f docker-compose.prod.yml logs -f app
```

---

## 5) Docker — build + run

```bash
cd /opt/kadoos-portal

docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

In kar mikone:

1. Postgres 16 bala miad (volume persist)
2. Image build (`npm run build` dakhel Docker)
3. `prisma migrate deploy` automatic (entrypoint)
4. App roye `127.0.0.1:3000`

Check:

```bash
docker compose -f docker-compose.prod.yml ps
curl -s http://127.0.0.1:3000/api/health | jq
# {"ok":true,"db":"up",...}
```

---

## 6) HTTPS — Caddy

```bash
sudo cp /opt/kadoos-portal/deploy/Caddyfile /etc/caddy/Caddyfile
sudo systemctl reload caddy
sudo systemctl status caddy
```

Browser: `https://kadooseng.com`  
Caddy certificate Let's Encrypt ro automatic migire.

**Alias `.ir`:** `deploy/Caddyfile` `kadooseng.ir` va `www.kadooseng.ir` (va `www.kadooseng.com`) ro ba **301** be `https://kadooseng.com{uri}` redirect mikone. Path/query hefz mishe. Check:

```bash
curl -sI https://kadooseng.ir/ | head -n 5
# Expect: HTTP/2 301  +  Location: https://kadooseng.com/
```

---

## 7) Seed super-admin (yek bar)

```bash
cd /opt/kadoos-portal
chmod +x deploy/seed-once.sh
./deploy/seed-once.sh
```

Ba'd az login movafagh, `SEED_*` ro az `.env.production` comment kon ke accidental re-seed nashe.

---

## 8) Cron — notification dispatch + ticket SLA sweep + website schedule

```bash
crontab -e
```

In line-ha ro ezafe kon (har 2 daghighe — hamoon interval-e dispatch):

```cron
*/2 * * * * curl -fsS -X POST -H "Authorization: Bearer YOUR_CRON_SECRET" https://kadooseng.com/api/cron/notifications/dispatch >/dev/null 2>&1
*/2 * * * * curl -fsS -X POST -H "Authorization: Bearer YOUR_CRON_SECRET" -H "Content-Type: application/json" -d '{"batchSize":100}' https://kadooseng.com/api/cron/tickets/sla-sweep >/dev/null 2>&1
*/5 * * * * curl -fsS -X POST -H "Authorization: Bearer YOUR_CRON_SECRET" https://kadooseng.com/api/cron/website/schedule >/dev/null 2>&1
```

`YOUR_CRON_SECRET` hamoon `CRON_SECRET` tooye `.env.production`.

SLA sweep (ADR-044) ticket-haye at-risk / breached ro notify mikone; idempotent.
Website schedule (`processWebsiteSchedule`) post/page-haye `SCHEDULED` ke `scheduledAt` reside ro publish mikone; idempotent. Production crontab-e feli in line ro nadare ta vaghti bootstrap/update beshe.

---

## 9) Update app (ba'dan)

Har dafe code jadid:

```bash
cd /opt/kadoos-portal
git pull
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

Migrate automatic — entrypoint `prisma migrate deploy` ro run mikone.

---

## 10) Backup (pishnahad)

### Postgres dump (roozane)

```bash
docker compose -f docker-compose.prod.yml exec -T db \
  pg_dump -U kadoos kadoos_portal | gzip > ~/backup-kadoos-$(date +%F).sql.gz
```

### Upload files (age local storage)

Volume name: `kadoos_uploads` — backup az tarigh volume ya copy az container.

---

## 11) Update az Mac ya Windows (tarball deploy)

VPS shoma ba **tarball** update mishe (na `git pull`). Script-ha dar `deploy/` baraye har do OS hast.

**Yek bar — SSH key (behtar az password):**

```bash
# Mac/Linux
ssh-copy-id root@VPS_IP

# Windows (PowerShell, age ssh-keygen nadari)
ssh-keygen -t ed25519
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh root@VPS_IP "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"
```

**Har bar ke code push kardi:**

```bash
# Mac / Linux
export VPS_HOST=185.231.112.240
./deploy/deploy-to-vps.sh
```

```powershell
# Windows (PowerShell)
$env:VPS_HOST = "185.231.112.240"
.\deploy\deploy-to-vps.ps1
```

In script-ha:
1. `kadoos-portal.tar.gz` misazan (bedune `.env`, `node_modules`, `.next`)
2. upload be `/root/kadoos-portal.tar.gz`
3. roye VPS `deploy/vps-redeploy.sh` ro ejra mikonan (extract + docker build + health + caddy + seed)

Seed step (`deploy/seed-rbac-features.sh`) AppRole + site features + **`scripts/sync-notification-templates.ts`** (upsert template-haye EMAIL/IN_APP/SMS az catalog — lazeme baraye update-e matn-e email ticket **va** `TEAM_TASK_*` ba'd az deploy-e Team Tasks).

**Mohem:** file-haye `.sh` va `docker/entrypoint.sh` hatman **LF** hastan (`.gitattributes` + `.editorconfig`). Age az Windows commit mikoni, CRLF nabayad be repo bere — vagarna container crash mikone (`exec /entrypoint.sh: no such file or directory`).

**Secrets:** `.env.production` faghat roye VPS mimune; to repo commit nemishe. Baraye taghir SMS/OTP, `nano /opt/kadoos-portal/.env.production` roye server.

---

## 12) Troubleshooting

| Moshkel | Hal |
|---------|-----|
| Site baz nemishe | `docker compose ps`, `curl 127.0.0.1:3000/api/health` |
| SSL error | DNS dorost? port 80/443 open? `journalctl -u caddy` |
| OTP nemire | SMS keys, ya `SMS_PROVIDER=console` + logs |
| Login/session | `AUTH_URL` bayad `https://kadooseng.com` bashe |
| Build fail / RAM | VPS 8GB OK e; age kam bod swap ezafe kon |
| WordPress hanooz miad | DNS propagate nashode ya cache — `dig kadooseng.com` |

---

## 13) Copy-paste — kol flow

```bash
# === roye VPS ===
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER && newgrp docker

sudo mkdir -p /opt/kadoos-portal && sudo chown $USER:$USER /opt/kadoos-portal
cd /opt/kadoos-portal
git clone https://github.com/alllishtein/kadoos-portal.git .

cp .env.production.example .env.production
nano .env.production   # secrets + SMS + domain

docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
curl http://127.0.0.1:3000/api/health

# Caddy (bad az DNS)
sudo apt install -y caddy
sudo cp deploy/Caddyfile /etc/caddy/Caddyfile
sudo systemctl reload caddy

./deploy/seed-once.sh
```

---

**File-ha dar repo:**

| File | Kar |
|------|-----|
| `Dockerfile` | Build production image |
| `docker-compose.prod.yml` | app + db |
| `.env.production.example` | template env |
| `deploy/Caddyfile` | HTTPS reverse proxy + 301 `kadooseng.ir` / `www.*` → `kadooseng.com` |
| `deploy/vps-redeploy.sh` | tarball extract + rebuild (roye VPS) |
| `deploy/deploy-to-vps.sh` | pack + upload + redeploy (Mac/Linux) |
| `deploy/deploy-to-vps.ps1` | pack + upload + redeploy (Windows) |
| `deploy/pack-tarball.sh` | faghat tarball besaz |

**Last updated:** 2026-07-27
