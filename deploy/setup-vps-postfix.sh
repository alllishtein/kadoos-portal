#!/bin/bash
# Install & configure host Postfix as a local submission relay for the
# Dockerized kadoos-portal app. Idempotent. Run on the VPS as root:
#   bash deploy/setup-vps-postfix.sh
#
# Does NOT open an internet open-relay: only RFC1918 + loopback may submit.
set -euo pipefail

DOMAIN="${MAIL_DOMAIN:-kadooseng.com}"
FROM_ADDR="${SMTP_FROM_ADDR:-noreply@${DOMAIN}}"
HOSTNAME_FQDN="${MAIL_HOSTNAME:-mail.${DOMAIN}}"

export DEBIAN_FRONTEND=noninteractive

echo "==> install postfix + tools"
apt-get update -y
apt-get install -y postfix mailutils

echo "==> write /etc/postfix/main.cf snippet (preserve vendor defaults via postconf)"
# Identity
postconf -e "myhostname = ${HOSTNAME_FQDN}"
postconf -e "mydomain = ${DOMAIN}"
postconf -e "myorigin = \$mydomain"
postconf -e "mydestination = \$myhostname, localhost.\$mydomain, localhost"

# Listen on all interfaces so Docker bridge can reach the host MTA.
# Relay locked to private networks only (not an open relay).
postconf -e "inet_interfaces = all"
postconf -e "inet_protocols = ipv4"
postconf -e "mynetworks = 127.0.0.0/8 10.0.0.0/8 172.16.0.0/12 192.168.0.0/16"
postconf -e "smtpd_relay_restrictions = permit_mynetworks, reject_unauth_destination"
postconf -e "smtpd_recipient_restrictions = permit_mynetworks, reject_unauth_destination"

# Direct delivery (no smart host). If provider blocks outbound :25, switch later.
postconf -e "relayhost ="

# Banner / privacy
postconf -e "smtpd_banner = \$myhostname ESMTP"
postconf -e "biff = no"
postconf -e "append_dot_mydomain = no"

systemctl enable postfix
systemctl restart postfix

# UFW default deny INPUT drops Docker-bridge → host:25 even when Postfix
# listens on 0.0.0.0. Host loopback still works; containers time out.
if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -qi 'Status: active'; then
  echo "==> ufw: allow SMTP from RFC1918 (Docker bridges → host Postfix)"
  ufw allow from 10.0.0.0/8 to any port 25 proto tcp comment 'docker-to-postfix' || true
  ufw allow from 172.16.0.0/12 to any port 25 proto tcp comment 'docker-to-postfix' || true
  ufw allow from 192.168.0.0/16 to any port 25 proto tcp comment 'docker-to-postfix' || true
  ufw reload || true
fi

echo "==> listeners"
ss -lntp | grep -E ':25\s' || true

echo "==> patch /opt/kadoos-portal/.env.production SMTP_*"
ENV_FILE="/opt/kadoos-portal/.env.production"
if [[ ! -f "$ENV_FILE" ]]; then
  echo "ERROR: missing $ENV_FILE" >&2
  exit 1
fi

# Resolve host gateway as seen from the app container (fallback: docker0).
GATEWAY=""
if docker ps --format '{{.Names}}' | grep -qx 'kadoos-portal-app'; then
  GATEWAY="$(docker exec kadoos-portal-app sh -c "ip route 2>/dev/null | awk '/default/ {print \$3; exit}'" || true)"
fi
if [[ -z "${GATEWAY}" ]]; then
  GATEWAY="$(ip -4 addr show docker0 2>/dev/null | awk '/inet / {print $2}' | cut -d/ -f1 || true)"
fi
if [[ -z "${GATEWAY}" ]]; then
  GATEWAY="172.17.0.1"
fi
echo "SMTP_HOST will be ${GATEWAY} (Docker -> host gateway)"

upsert_env() {
  local key="$1" val="$2"
  if grep -qE "^${key}=" "$ENV_FILE"; then
    sed -i "s|^${key}=.*|${key}=${val}|" "$ENV_FILE"
  else
    printf '\n%s=%s\n' "$key" "$val" >> "$ENV_FILE"
  fi
}

upsert_env SMTP_HOST "$GATEWAY"
upsert_env SMTP_PORT "25"
upsert_env SMTP_SECURE "false"
upsert_env SMTP_REQUIRE_TLS "false"
upsert_env SMTP_IGNORE_TLS "true"
upsert_env SMTP_TLS_REJECT_UNAUTHORIZED "false"
upsert_env SMTP_USER ""
upsert_env SMTP_PASS ""
upsert_env SMTP_FROM "$FROM_ADDR"

# Avoid snakeoil STARTTLS on the local submission port (Docker clients).
postconf -e "smtpd_tls_security_level = none"
systemctl reload postfix || systemctl restart postfix


echo "==> ensure docker-compose extra_hosts for host.docker.internal"
COMPOSE="/opt/kadoos-portal/docker-compose.prod.yml"
if [[ -f "$COMPOSE" ]] && ! grep -q 'host.docker.internal' "$COMPOSE"; then
  # Best-effort annotate; gateway IP above already works without this.
  echo "(compose extra_hosts left to repo deploy; using gateway IP ${GATEWAY})"
fi

echo "==> recreate app so new SMTP_* env is loaded"
cd /opt/kadoos-portal
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --force-recreate --no-deps app

echo "==> wait health"
for i in $(seq 1 36); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null; then
    echo HEALTH_OK
    break
  fi
  sleep 5
done

echo "==> confirm container SMTP env"
docker exec kadoos-portal-app sh -c 'printenv | grep ^SMTP_ | sed "s/PASS=.*/PASS=***/"'

echo "==> local submission smoke (to root mailbox on host)"
echo "postfix local smoke $(date -u +%Y-%m-%dT%H:%M:%SZ)" | mail -s "kadoos postfix smoke" root || true

echo
echo "POSTFIX_SETUP_COMPLETE"
echo "Next: from host, send a real external test after DNS SPF/PTR:"
echo "  docker compose -f /opt/kadoos-portal/docker-compose.prod.yml --env-file /opt/kadoos-portal/.env.production exec app \\"
echo "    node -e \"/* or deploy verify script after next code redeploy */\""
echo "SPF TXT suggestion: v=spf1 ip4:$(curl -4 -fsS ifconfig.me 2>/dev/null || echo YOUR.VPS.IP) -all"
echo "Ask VPS provider for PTR matching ${HOSTNAME_FQDN}"
