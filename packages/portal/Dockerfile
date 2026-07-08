# Портал — Литературный дом (Static Export)
# Поскольку next.config.js использует output: 'export',
# собираем статику и раздаём через nginx.

FROM node:26-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runner
RUN adduser -D -u 1001 pkuser
COPY --from=builder /app/out /usr/share/nginx/html
COPY --from=builder /app/public/favicon.svg /usr/share/nginx/html/favicon.svg
RUN chown -R pkuser:pkuser /usr/share/nginx/html
USER pkuser
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]