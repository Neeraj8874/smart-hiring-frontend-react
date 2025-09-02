# syntax=docker/dockerfile:1.7

FROM node:20-bullseye-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# 1) Install deps (ci if lock is valid; otherwise fall back to install)
COPY package.json package-lock.json ./
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates git \
 && rm -rf /var/lib/apt/lists/*
# pass an npmrc secret if you have private packages; otherwise this is harmless
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=false \
    (npm ci --no-audit --no-fund || (echo "Lockfile mismatch ➜ falling back to npm install" && npm install --no-audit --no-fund)) \
 && npm cache clean --force

# 2) Build
COPY . .
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN npm run build \
 && npm prune --omit=dev

# ---- Runtime ----
FROM node:20-bullseye-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# If you set `output: 'standalone'` in next.config.js, you can copy the standalone output instead.
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000
CMD ["npm", "start"]
