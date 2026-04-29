# =========================
# 1ª FASE: BUILD (Node)
# =========================
FROM node:20 AS build

WORKDIR /app

COPY package*.json .
RUN npm install

COPY . .
RUN npm run build

# =========================
# 2ª FASE: RUNTIME (Nginx)
# =========================
FROM nginx:alpine

COPY --from=build /app/dist/fullstack_angular/browser /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80