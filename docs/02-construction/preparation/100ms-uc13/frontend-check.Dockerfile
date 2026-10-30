FROM node:22-bookworm-slim AS build

WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --ignore-scripts
RUN mkdir -p /app/public/segmentation/wasm && cp node_modules/@mediapipe/tasks-vision/wasm/* /app/public/segmentation/wasm/
COPY . .
RUN npm run build && npm run lint

