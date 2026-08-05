FROM node:18-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci
COPY backend/ .
RUN npm run build
RUN mkdir -p uploads
EXPOSE 3001
CMD ["node", "dist/index.js"]
