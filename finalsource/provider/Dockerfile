FROM node:22-bookworm-slim
WORKDIR /app
COPY --chown=node:node server.mjs recording.mjs ./
USER node
CMD ["node", "server.mjs"]
