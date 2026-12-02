# Node 24 wajib: aplikasi memakai node:sqlite (Node < 23 butuh flag eksperimental)
FROM node:24-slim

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

# Hugging Face Spaces memakai 7860; host lain menimpa lewat PORT
ENV PORT=7860
EXPOSE 7860

CMD ["node", "server.js"]
