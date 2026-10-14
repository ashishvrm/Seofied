# The Seofied worker service, for Google Cloud Run (or any container host).
# Build from the repository root:  docker build -f workers/Dockerfile -t seofied-worker .
# Playwright's image ships Node and the Chromium build matching playwright-core (report PDFs).
FROM mcr.microsoft.com/playwright:v1.55.0-noble

ENV NODE_ENV=production
WORKDIR /app

# Dependencies first so they cache between code changes.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm install --global tsx@4.23.15 && npm cache clean --force

COPY tsconfig.json ./
COPY src ./src
COPY workers ./workers

# Run as the unprivileged user the base image provides.
USER pwuser
EXPOSE 8080
# `server-only` resolves to an empty module under the react-server condition (as in Next's server build).
ENV NODE_OPTIONS=--conditions=react-server
CMD ["tsx", "workers/main.ts"]
