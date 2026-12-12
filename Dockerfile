# syntax=docker/dockerfile:1

# --- Build ---------------------------------------------------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

# --- Serve ---------------------------------------------------------------------------------------
# nginx as a non-root user, listening on 8080. Settings come from the environment:
#   SERVER_NAME       admin.yourdomain.com
#   API_UPSTREAM      http://api:8000   (the FastAPI service, reachable from this container)
#   API_MEDIA_ORIGIN  https://api.yourdomain.com  (where venue logos are served from)
FROM nginxinc/nginx-unprivileged:1.29-alpine
ENV NGINX_ENVSUBST_FILTER="^(SERVER_NAME|API_UPSTREAM|API_MEDIA_ORIGIN)$"
COPY deploy/default.conf.template /etc/nginx/templates/default.conf.template
COPY deploy/snippets/security-headers.conf.template /etc/nginx/templates/snippets/security-headers.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
