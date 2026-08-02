# Kadoos Portal — production image (Next.js standalone + Prisma)
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat openssl su-exec
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
# Alpine (musl) needs explicit native optional binaries for Tailwind/lightningcss.
RUN npm ci \
  && npm install --no-save --os=linux --libc=musl --cpu=x64 lightningcss @tailwindcss/oxide

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Placeholder only for `next build` page-data collection (real URL at runtime).
ENV DATABASE_URL="postgresql://build:build@127.0.0.1:5432/build?schema=public"
RUN npx prisma generate
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 --ingroup nodejs nextjs

# Prisma CLI for migrate deploy at container start
RUN npm install -g prisma@6.19.3

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
# Prisma engines (standalone tracing can miss these)
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
# Native image/password deps (standalone NFT can miss optional platform binaries)
COPY --from=builder /app/node_modules/sharp ./node_modules/sharp
COPY --from=builder /app/node_modules/@img ./node_modules/@img
COPY --from=builder /app/node_modules/@node-rs ./node_modules/@node-rs
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh \
  && mkdir -p /app/storage/uploads \
  && chown -R nextjs:nodejs /app/prisma /app/storage /app/node_modules/.prisma /app/node_modules/@prisma /app/node_modules/sharp /app/node_modules/@img /app/node_modules/@node-rs

EXPOSE 3000
ENTRYPOINT ["/entrypoint.sh"]
