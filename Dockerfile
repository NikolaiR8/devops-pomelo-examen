FROM node:24-slim

WORKDIR /app

COPY package.json build.mjs index.html LICENSE dashboard.js dashboard.css store.js timer.html ./
COPY api ./api
COPY server ./server

RUN npm run build

ENV PORT=3000
ENV HOST=0.0.0.0

EXPOSE 3000

CMD ["node", "server/local.mjs"]
