FROM node:22-alpine
WORKDIR /app
COPY package.json server.js index.html service-worker.js account-tactics.js account-tactics.css chess-inspired.css studio-controls.css studio-controls.js tactics.json favicon.ico favicon.png favicon.svg ./
COPY vendor ./vendor
COPY assets ./assets
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]
