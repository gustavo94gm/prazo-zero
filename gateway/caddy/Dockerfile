FROM caddy:2.10.2-alpine

RUN mkdir -p /etc/caddy /var/log/caddy /data /config && \
    chown -R caddy:caddy /etc/caddy /var/log/caddy /data /config

COPY --chown=caddy:caddy Caddyfile /etc/caddy/Caddyfile

RUN caddy validate --config /etc/caddy/Caddyfile

EXPOSE 80 443 443/udp

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/health || exit 1

USER caddy

CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
