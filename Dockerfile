# Coolify builds the site with this file. It includes ffmpeg, which the
# server uses to optimize videos and make thumbnails.
FROM node:22-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg ca-certificates curl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

COPY package.json package-lock.json* ./

# Retry npm install a few times in case of transient network errors.
RUN for i in 1 2 3 4 5; do \
      if [ -f package-lock.json ]; then npm ci && break; else npm install && break; fi; \
      echo "npm install failed (attempt $i), retrying..."; \
      sleep $((i * 5)); \
    done || exit 1

# Pre-install the platform-specific SWC binary so the build doesn't fail
# on a flaky network download.
RUN npm install --no-save @next/swc-linux-x64-gnu@latest || true

COPY . .

# Retry the build a couple of times in case of transient network issues.
RUN npm run build || npm run build || npm run build

ENV PORT=3000
EXPOSE 3000

CMD ["npm", "start"]
