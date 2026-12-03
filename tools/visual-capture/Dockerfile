FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends chromium fonts-liberation python3-numpy python3-pil && rm -rf /var/lib/apt/lists/*
COPY fonts.conf /etc/fonts/conf.d/60-visual-capture.conf
RUN fc-cache -f
WORKDIR /opt/visual-capture
RUN npm install --omit=dev --no-audit --no-fund playwright-core@1.52.0
COPY capture.cjs compare.py ./
ENTRYPOINT ["node", "/opt/visual-capture/capture.cjs"]
