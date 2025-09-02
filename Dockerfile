# syntax=docker/dockerfile:1.7

############################
# Base image
############################
FROM node:20-bullseye-slim AS base
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

############################
# Install production deps (for runtime)
############################
FROM base AS deps
# (Optional) git for git-based deps
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates git && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
# If you pull from a private registry, pass an .npmrc secret at build time (see notes below)
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=false \
    npm ci --omit=dev --no-audit --no-fund

############################
# Install full deps for build (dev + prod)
############################
FROM base AS devdeps
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates git && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=false \
    npm ci --no-audit --no-fund

############################
# Build
############################
FROM base AS builder
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

# Copy source
COPY . .
# Use full deps for build
COPY --from=devdeps /app/node_modules ./node_modules

# Build with Turbopack (as per your scripts)
RUN npm run build

############################
# Runtime
############################
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# If you enable "output: 'standalone'" in next.config.js, you can switch to the
# smaller copy below (see notes). For now, run with node_modules + .next:
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000
CMD ["npm", "start"]

# Production Build
