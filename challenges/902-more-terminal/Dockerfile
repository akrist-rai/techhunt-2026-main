# Bonus 902 "More Terminal" — isolated TCP service, no dependencies beyond
# Node's built-in `net` module. Runs as its own unprivileged container;
# never mounts the Docker socket, never touches the host, never shares a
# network namespace with the main app or Postgres.
FROM node:22-alpine

RUN addgroup -S moreterm && adduser -S moreterm -G moreterm
USER moreterm

WORKDIR /app
COPY server.js .

ENV PORT=9021
ENV TICK_MS=5000
EXPOSE 9021

# Cheap liveness probe: the process just needs to be accepting TCP
# connections — a real fragment isn't required for "healthy."
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD node -e "require('net').connect(process.env.PORT,'127.0.0.1').on('connect',function(){process.exit(0)}).on('error',function(){process.exit(1)})"

CMD ["node", "server.js"]
