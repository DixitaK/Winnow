FROM node:24-alpine
WORKDIR /srv
ENV NODE_ENV=production
COPY server.mjs ./server.mjs
RUN addgroup -S api && adduser -S api -G api && mkdir -p /data && chown -R api:api /srv /data
USER api
EXPOSE 4000
CMD ["node", "server.mjs"]
