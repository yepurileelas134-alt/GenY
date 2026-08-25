# Multi-stage Dockerfile for GenY Paper Trading Terminal
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
COPY --from=builder /app ./
EXPOSE 3001
USER node
CMD ["node", "server.js"]
