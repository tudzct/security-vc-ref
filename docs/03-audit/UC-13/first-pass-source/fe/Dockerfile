FROM node:22-bookworm-slim AS build

WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --ignore-scripts
RUN mkdir -p /app/public/segmentation/wasm && cp node_modules/@mediapipe/tasks-vision/wasm/* /app/public/segmentation/wasm/
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime
USER root
RUN apk add --no-cache curl ca-certificates
USER 101

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=5 \
  CMD curl --cacert /run/tls/ca.crt --fail --silent https://localhost:8080/ >/dev/null || exit 1
