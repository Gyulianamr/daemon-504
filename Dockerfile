FROM node:22-bookworm-slim AS node-runtime
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev

FROM kong:3.9-ubuntu
USER root
RUN (getent group 1000 || groupadd --gid 1000 render-secrets) && usermod --append --groups 1000 kong
USER kong
COPY --from=node-runtime /usr/local/bin/node /usr/local/bin/node
WORKDIR /app/backend
COPY --from=node-runtime /app/backend/node_modules ./node_modules
COPY backend/package.json ./package.json
COPY backend/src ./src
COPY kong/render.yml.plantilla kong/render-entrypoint.sh /app/kong/
ENV NODE_ENV=production
EXPOSE 10000
HEALTHCHECK NONE
ENTRYPOINT ["/bin/bash", "/app/kong/render-entrypoint.sh"]
