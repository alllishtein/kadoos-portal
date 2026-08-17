# Kadoos Portal — Production Docker / VPS Plan

> **Status:** P1 implemented — `Dockerfile`, `docker-compose.prod.yml`, deploy guide.  
> **Deploy guide:** `docs/ops/production-docker-deploy-finglish.md`
> **Zaban:** Finglish.
> **Created:** 2026-07-27
> **Related:** `docs/ops/production-build-run-finglish.md` (bare-metal / bedoon Docker)

In doc plan-e **Dockerize + VPS deploy** e. Vaghti amade shodi production biari bala, az inja edame midim.

---

## 0) Karar / nazare team

| Soal | Javab |
|------|--------|
| Local development Dockerize beshe? | **Na** — app ba `npm run dev`, DB ba `docker-compose.local-dev.yml` (alan ham hamin) |
| Production roye VPS Docker? | **Are** — app + postgres ba Docker Compose |
| Alan implement konim? | **Na** — faghat plan; vaghti VPS ready / go-live nazdik, implement |

**Chera Docker baraye VPS:**
- Yek `docker compose up -d` → stack bala
- Update / rollback sade-tar
- Environment yeksan (Node version, deps)
- Postgres + volume + healthcheck dar yek ja

**Chera alan local-e kamel Docker nist:**
- Hot reload / debug Next.js tooye container dardesar dare
- Overhead bedoon sood baraye daily coding

---

## 1) Target architecture (production)

```
Internet
   │
   ▼
[ Caddy ya Nginx ]  ← HTTPS + reverse proxy (port 80/443)
   │
   ▼
[ app ]  Next.js production (`next start`, port 3000)  — Docker image
   │
   ▼
[ db ]   PostgreSQL 16  — Docker volume persist
```

Optional ba'dan:
- Object storage S3-compatible (Arvan / Liara / MinIO) be jaye local disk
- Separate cron container ya host cron baraye notification dispatch

### Services (compose)

| Service | Image / build | Role |
|---------|---------------|------|
| `db` | `postgres:16-alpine` | PostgreSQL + named volume |
| `app` | build az `Dockerfile` | Next.js production |
| `proxy` (optional phase 2) | Caddy / Nginx | TLS + domain |

Phase 1 mitone **bedoon proxy container** bashad: app roye `127.0.0.1:3000`, Caddy/Nginx **roye host** install.

---

## 2) File-hayi ke ba'dan misazim (TODO implement)

Inha **hanuz tooye repo nistan** — vaghti start konim, inha ezafe mishan:

| File | Purpose |
|------|---------|
| `Dockerfile` | Multi-stage: deps → build → runner (Node LTS alpine/slim) |
| `.dockerignore` | `node_modules`, `.next`, `.env*`, `storage`, `docs`, … |
| `docker-compose.yml` | Production: `app` + `db` (+ optional proxy) |
| `.env.production.example` | Template env baraye VPS (secret-ha empty) |
| (optional) `Caddyfile` ya `deploy/nginx.conf` | HTTPS reverse proxy |

**Note:** `docker-compose.local-dev.yml` **faghat DB local** mimone — ba production compose mix nakonim.

---

## 3) Dockerfile outline (gharar-e chejori bashe)

Multi-stage (standard Next.js):

1. **deps** — `npm ci`
2. **builder** — `prisma generate` + `npm run build`
3. **runner** — copy `.next`, `node_modules` (prod), `prisma`, `public`, `package.json`
   - `NODE_ENV=production`
   - `CMD`: migrate (ya entrypoint) + `npm start` / `node server.js`
   - Prefer Node **20 LTS** ya **22 LTS** (motabegh ba handoff: `^20.19 \|\| ^22.13 \|\| >=24`)

Tasmim-haye open (vaghti implement):
- [ ] `output: 'standalone'` dar `next.config` baraye image koochiktar? (recommend: are)
- [ ] Migrate dar **entrypoint** (`prisma migrate deploy`) ya dasti ghabl az start?
- [ ] User non-root dar container

---

## 4) docker-compose.yml outline

```yaml
# SKETCH — not real file yet
services:
  db:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: ...
      POSTGRES_PASSWORD: ...
      POSTGRES_DB: kadoos_portal
    volumes:
      - kadoos_pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ... -d kadoos_portal"]
    # Port 5432 faghat internal network — public expose nakon

  app:
    build: .
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy
    env_file: .env.production   # roye VPS, git nashavad
    ports:
      - "127.0.0.1:3000:3000"   # faghat localhost; proxy jolo
    volumes:
      - kadoos_uploads:/app/storage/uploads   # age STORAGE_PROVIDER=local
    # DATABASE_URL=postgresql://user:pass@db:5432/kadoos_portal?schema=public

volumes:
  kadoos_pg_data:
  kadoos_uploads:
```

---

## 5) Env checklist (production VPS)

Az `.env.example` / handoff — **hatman** ghabl az go-live:

| Key | Note |
|-----|------|
| `DATABASE_URL` | Host = service name `db` (na `localhost`) tooye compose network |
| `AUTH_SECRET` | Strong random — generate jadid, local secret estefade nakon |
| `AUTH_URL` / `NEXTAUTH_URL` | `https://your-domain.com` |
| `NEXT_PUBLIC_SITE_URL` | Public marketing origin (age website live) |
| `CRON_SECRET` | Baraye `POST /api/cron/notifications/dispatch`, `POST /api/cron/tickets/sla-sweep`, va `POST /api/cron/website/schedule` |
| `SMS_PROVIDER` + keys | `console` faghat test; production provider vaghei |
| `SMTP_*` | Age email notification mikhay (self-hosted Postfix: `docs/ops/self-hosted-smtp-setup.md`) |
| `STORAGE_PROVIDER` | `local` + volume, ya `s3` + bucket credentials |
| `NOTIFICATIONS_*` / `DISPATCH_*` | Motabegh ba niyaz |

**Amniat:**
- `.env.production` **hichvaght** commit nashavad
- Postgres port be internet expose **nashavad**
- Firewall: faghat 22 (SSH), 80, 443

---

## 6) Runbook — vaghti amade shodim (high-level)

### 6.1 VPS setup (yek bar)

1. Ubuntu LTS (ya similar) + update
2. Docker Engine + Docker Compose plugin
3. Domain → A record be IP VPS
4. Firewall (`ufw`): allow 22/80/443
5. (Recommend) non-root user + SSH key

### 6.2 Deploy aval

```bash
# sketch — vaghti file-ha ready shodan
git clone <repo> && cd kadoos-portal
cp .env.production.example .env.production
# edit secrets + domain + SMS/SMTP

docker compose up -d --build
# migrate: either entrypoint ya:
# docker compose exec app npx prisma migrate deploy

# optional seed — FAGHAT demo / bootstrap intentional:
# docker compose exec app npm run db:seed
```

### 6.3 Reverse proxy + HTTPS

- Caddy (auto TLS) ya Nginx + Certbot
- Proxy `https://domain` → `http://127.0.0.1:3000`
- Health check: `GET /api/health` (age maujood)

### 6.4 Cron (notifications)

Host crontab ya container:

```bash
# har 1–5 daghighe (mesal)
curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" \
  https://your-domain.com/api/cron/notifications/dispatch

# Ticket SLA sweep (ADR-044) — at-risk / breach escalate
curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"batchSize":100}' \
  https://your-domain.com/api/cron/tickets/sla-sweep

# Website scheduled publish (blog/pages SCHEDULED → PUBLISHED)
curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" \
  https://your-domain.com/api/cron/website/schedule
```

### 6.5 Update / release jadid

```bash
git pull
docker compose up -d --build
# migrate deploy (entrypoint ya exec)
# smoke: login OTP, yek page asasi, upload age local storage
```

### 6.6 Backup

- Postgres: `pg_dump` scheduled (volume + off-server copy)
- Age `STORAGE_PROVIDER=local`: backup volume `kadoos_uploads`
- Age S3: versioning / lifecycle roye bucket

---

## 7) Phase-ha (pishnahad)

| Phase | Chi | Status |
|-------|-----|--------|
| **P0** | In plan doc | ✅ done |
| **P1** | `Dockerfile` + `.dockerignore` + `docker-compose.prod.yml` + `.env.production.example` | ✅ done |
| **P2** | Local smoke: `compose up` roye laptop ba prod-like env | ⏳ later |
| **P3** | VPS + domain + HTTPS + first deploy | ⏳ later |
| **P4** | Cron + backup + monitoring (uptime / logs) | ⏳ later |
| **P5** | Optional: S3 storage, proxy dar compose, CI build image | ⏳ later |

---

## 8) Farq ba guide-e bedoon Docker

| Topic | Bedoon Docker | Ba Docker (in plan) |
|-------|---------------|---------------------|
| Doc | `docs/ops/production-build-run-finglish.md` | In file |
| Node roye host | Install dasti | Dakhel image |
| Postgres | Host / managed / local compose | Service `db` dar compose |
| Start | `npm run build` + `npm start` | `docker compose up -d --build` |
| Update | pull + build + restart process | rebuild image + recreate container |

Har do valid-an. Baraye VPS jadid → **Docker path** prefer.

---

## 9) Vaghti edame midim — prompt-e sari'

Be agent / khodet bego:

> Implement P1 az `docs/ops/production-docker-vps-plan.md`:
> Dockerfile (multi-stage, Next standalone age ok),
> `.dockerignore`, `docker-compose.yml` (app+db),
> `.env.production.example`,
> entrypoint migrate deploy,
> README note-e kootah.

---

## 10) Notes / risks

- Build Next tooye Docker RAM mikhad — VPS ba **≥2GB RAM** (ya swap) safer e.
- `STORAGE_PROVIDER=local` bedoon named volume = **data loss** ba recreate container.
- Seed demo (`0912000000x`) roye production-e asl **tekrar / default nakon**.
- Local compose (`docker-compose.local-dev.yml`) port `5433` — ba prod compose confuse nashavad.
- Secrets az local `.env` copy-paste nakon; jadid generate kon.

---

**Next action (ensani):** VPS kharid + domain → bargard inja → P1 implement.
