# Kadoos Portal — Build va Run Production (Finglish Guide)

> In doc baraye ine ke app ro roye **ye systeme dige** be soorate **production** (na `npm run dev`) build va run koni.
> Zaban: **Finglish** (Persian ba horufe Latin).

---

## 0) Kholase-ye koli

Production yani:

1. Code ro **build** mikoni (`npm run build`) → Next.js yek bundle-e optimized misaze.
2. Ba **`npm start`** server-e production ro run mikoni (port default: `3000`).
3. Database PostgreSQL bayad ready bashe.
4. Migration ha bayad apply shode bashan (`prisma migrate deploy`).
5. Env-haye production (secret, URL, SMS, …) bayad set shode bashan.

**Dev nist:** `npm run dev` / Turbopack / hot-reload baraye production **estefade nashavad**.

---

## 1) Pishniyazha (roye systeme jadid)

### 1.1 Software

| Chiz | Version / tozih |
|------|------------------|
| **Node.js** | `^20.19.0` ya `^22.13.0` ya `>=24` (LTS prefer) |
| **npm** | ba Node miad |
| **Git** | baraye clone |
| **PostgreSQL** | 14+ (16 recommend) — local, Docker, ya managed (Liara, Arvan, AWS RDS, …) |

Check:

```bash
node -v
npm -v
psql --version   # optional; age Docker/managed dari, lazemi nist
```

### 1.2 Hardware / OS

- Linux server, VPS, ya macOS/Windows ba Node OK e.
- Disk: jayi baraye `node_modules`, `.next`, va age `STORAGE_PROVIDER=local` → folder-e upload.
- RAM: minimum ~1–2GB baraye build; production run ba traffic kam ham ba 1GB mishe, vali 2GB+ rahattare.

---

## 2) Codero biar roye system

```bash
git clone https://github.com/alllishtein/kadoos-portal.git
cd kadoos-portal
```

Ya age zip dari, extract kon va bere to folder-e project.

---

## 3) Environment (.env) — kheili mohem

```bash
cp .env.example .env
```

Ba editor `.env` ro edit kon. Inha **hatman** baraye production:

### 3.1 Database

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/kadoos_portal?schema=public"
```

- `USER` / `PASSWORD` / `HOST` / port / DB name ro ba PostgreSQL-e khodet set kon.
- Age Postgres roye hamin machine nist, `HOST` IP ya domain-e DB e.

### 3.2 Auth (hatman strong)

```env
AUTH_SECRET="yek-reshte-random-boland-va-ghavi"
AUTH_URL="https://domain-e-to.com"
NEXTAUTH_URL="https://domain-e-to.com"
```

`AUTH_SECRET` ro random besaz (mesal):

```bash
openssl rand -base64 32
```

**Mohem:** `AUTH_URL` / `NEXTAUTH_URL` bayad **hamoon origin-e public** bashe ke user ba browser miad (ba `https` age SSL dari). `http://localhost:3000` faghat baraye test-e local e.

Optional (marketing / SEO):

```env
NEXT_PUBLIC_SITE_URL="https://www.domain-e-to.com"
```

### 3.3 SMS (login OTP)

Production-e vaghei:

```env
SMS_PROVIDER="melipayamak"   # ya ippanel / farazsms
# + key/credential-haye provider
```

Age alan SMS real nadari va faghat mikhay app up bashe:

```env
SMS_PROVIDER="console"
```

Ba `console`, code-e OTP to **log-e server** chap mishe (baraye demo/local OK; baraye customer-e asl **na**).

### 3.4 Email / Notification (optional vali useful)

```env
SMTP_HOST="..."
SMTP_PORT="587"
SMTP_USER="..."
SMTP_PASS="..."
SMTP_FROM="noreply@domain-e-to.com"

NOTIFICATIONS_IN_APP_ENABLED="true"
NOTIFICATIONS_SMS_ENABLED="true"
NOTIFICATIONS_EMAIL_ENABLED="true"

DISPATCH_ENABLED="true"
CRON_SECRET="yek-secret-dige-baraye-cron"
```

Age SMS/email dispatch mikhay, bayad cron be `POST /api/cron/notifications/dispatch` ba header:

`Authorization: Bearer <CRON_SECRET>`

bezane (mesalan har 1–2 daghighe).

Baraye Ticket SLA (ADR-044) hamoon `CRON_SECRET` ro baraye
`POST /api/cron/tickets/sla-sweep` schedule kon (hamoon interval, masalan `*/2`):

```bash
curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"batchSize":100}' \
  https://your-domain.com/api/cron/tickets/sla-sweep
```

Baraye blog/page-haye `SCHEDULED` (drip-e roozane):

```bash
curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" \
  https://your-domain.com/api/cron/website/schedule
```

Interval pishnahadi: `*/5` (idempotent).

### 3.5 File storage

Local (sade):

```env
STORAGE_PROVIDER="local"
STORAGE_LOCAL_ROOT="./storage/uploads"
```

Folder bayad writable bashe:

```bash
mkdir -p storage/uploads
```

Ya S3-compatible (Arvan / Liara / MinIO / AWS):

```env
STORAGE_PROVIDER="s3"
S3_BUCKET="..."
S3_REGION="..."
S3_ACCESS_KEY_ID="..."
S3_SECRET_ACCESS_KEY="..."
S3_ENDPOINT="https://..."
# S3_FORCE_PATH_STYLE="true"   # age MinIO / path-style niaz dari
```

### 3.6 Seed (faghat setup-e avali)

```env
SEED_SUPER_ADMIN_MOBILE="09xxxxxxxxx"
SEED_SUPER_ADMIN_NAME="..."
```

**Tavajoh:** `npm run db:seed` data-ye demo misaze. Rooye production-e asl, **faghat yek bar** (ya aslan nakon) — bad az go live, seed-e demo ro tekrar nakon.

---

## 4) Install dependencies

To root-e project:

```bash
npm install
```

In `node_modules` ro download mikone. Internet lazem e.

---

## 5) Database: migrate (+ optional seed)

### 5.1 Schema / migration (production-safe)

```bash
npx prisma migrate deploy
```

In command migration-haye existing ro apply mikone. Baraye production **hamin** ro estefade kon (na `prisma migrate dev`).

### 5.2 Prisma Client

Mamolan `npm install` / build in karo mikone, vali age khasti:

```bash
npx prisma generate
```

### 5.3 Seed (optional)

```bash
npm run db:seed
```

Ba seed, user-haye demo (meslan `09120000000` Super Admin) miad. Baraye demo OK; baraye customer production, mobile/name-e vaghei set kon.

Check-e sari:

```bash
# age psql dari:
# SELECT mobile, role, name FROM "User" LIMIT 10;
```

---

## 6) Build (production bundle)

```bash
npm run build
```

Chikar mikone?

- Typecheck / compile-e Next.js App Router
- Folder-e `.next` ro misaze (output-e production)
- Age error bashe, build fail mishe — **fixi fix kon**, ba `dev` production run nakon

Zaman: chand daghighe (vabaste be CPU).

Successful build yani app ready-e baraye `npm start`.

---

## 7) Run production server

```bash
npm start
```

Default:

- Listen on `http://0.0.0.0:3000` (ya localhost:3000)
- In **production mode** e (`NODE_ENV=production` tavasote `next start`)

Port-e custom:

```bash
PORT=8080 npm start
```

### 7.1 Check

Browser:

- `http://SERVER_IP:3000/` → site marketing
- `http://SERVER_IP:3000/login` → login OTP
- `http://SERVER_IP:3000/api/health` → bayad OK bashe

Login:

1. Mobile-e Super Admin (seed) ro bezan
2. OTP begir (SMS real ya log-e console)
3. Verify → `/dashboard`

---

## 8) Run-e “jadid” / process manager (recommend)

`npm start` to terminal aghe bashe, ba bastan-e SSH app mimire. Baraye server-e vaghei:

### Option A — systemd (Linux)

Yek service mesal:

```ini
[Unit]
Description=Kadoos Portal
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/kadoos-portal
EnvironmentFile=/var/www/kadoos-portal/.env
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable --now kadoos-portal
sudo systemctl status kadoos-portal
```

### Option B — PM2

```bash
npm install -g pm2
pm2 start npm --name kadoos-portal -- start
pm2 save
pm2 startup
```

### Option C — reverse proxy (Nginx / Caddy)

- Domain → proxy be `http://127.0.0.1:3000`
- SSL (Let's Encrypt)
- `AUTH_URL` / `NEXTAUTH_URL` / `NEXT_PUBLIC_SITE_URL` = `https://domain`

Mesal Nginx (kholase):

```nginx
server {
  listen 80;
  server_name domain-e-to.com;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

---

## 9) Checklist-e production (ghablo go-live)

- [ ] Node version OK
- [ ] `.env` ba `DATABASE_URL` + `AUTH_SECRET` + `AUTH_URL` production
- [ ] `npx prisma migrate deploy` OK
- [ ] `npm run build` OK
- [ ] `npm start` (ya PM2/systemd) OK
- [ ] `/api/health` 200
- [ ] Login OTP (SMS real ya console bara demo)
- [ ] `STORAGE_LOCAL_ROOT` writable (ya S3 set)
- [ ] Age notification SMS/email mikhay: `CRON_SECRET` + cron job
- [ ] Firewall: faghat 80/443 public; Postgres public nabashe
- [ ] Backup-e DB plan dashte bash

---

## 10) Update / deploy-e jadid (ba'dan)

Har daf'e code update shod:

```bash
cd kadoos-portal
git pull
npm install
npx prisma migrate deploy
npm run build
# restart process:
pm2 restart kadoos-portal
# ya: sudo systemctl restart kadoos-portal
```

**Tartib moheme:** migrate → build → restart.

---

## 11) Farq-e Dev vs Production (yek negah)

| | Dev | Production |
|--|-----|------------|
| Command | `npm run dev` | `npm run build` + `npm start` |
| Optimize | kam | full |
| Hot reload | dare | nadare |
| Env URL | localhost | domain-e public |
| SMS | oft `console` | provider-e vaghei |
| DB migrate | `prisma migrate dev` | `prisma migrate deploy` |
| Process | terminal | PM2 / systemd + Nginx |

---

## 12) Troubleshooting-e sari

| Moshkel | Kari ke bokoni |
|---------|----------------|
| Build fail | error-e TypeScript/lint ro bekhoon; `node -v` check |
| DB connect error | `DATABASE_URL`, firewall, Postgres up? |
| Login / session kharab | `AUTH_SECRET` + `AUTH_URL` dorost? cookie Secure/HTTPS? |
| OTP nemiad | `SMS_PROVIDER` + keys; ya to log-e server ba `console` |
| 502 az Nginx | app `npm start` dare run mishe? port 3000? |
| Upload fail | folder `storage/uploads` writable? ya S3 creds |
| Rate limit OTP | max 5 / saat / mobile; 60s cooldown beyne request |

---

## 13) Copy-paste flow (system-e jadid, production)

```bash
# 1) code
git clone https://github.com/alllishtein/kadoos-portal.git
cd kadoos-portal

# 2) env
cp .env.example .env
# .env ro edit kon: DATABASE_URL, AUTH_SECRET, AUTH_URL, SMS, ...

# 3) deps + db
npm install
npx prisma migrate deploy
npm run db:seed          # optional — demo users

# 4) build + run
npm run build
npm start
# ya ba PM2:
# pm2 start npm --name kadoos-portal -- start
```

Ba'desh browser: `http://IP_YA_DOMAIN:3000`

---

## 14) Note-haye amniati (kootah)

- `.env` ro **commit nakon** (secret tush e).
- `AUTH_SECRET` / `CRON_SECRET` / DB password ghavi bashan.
- Postgres ro be internet open nazar.
- Ba'd az demo, SMS_PROVIDER=console ro baraye customer asl nazari.
- Seed mobile-haye `0912000000x` faghat baraye demo-and; production user-e vaghei besaz.

---

**Version app:** Kadoos Portal (Next.js 16 + Prisma + PostgreSQL + Auth.js OTP)  
**Last updated:** 2026-07-26
