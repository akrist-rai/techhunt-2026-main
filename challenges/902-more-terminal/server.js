#!/usr/bin/env node
"use strict";

// Bonus 902 "More Terminal" — a small, standalone, isolated TCP service.
// Not part of the Next.js app, not reachable through it, no shared state
// or Docker/host access — a plain `net` server run in its own container.
// See docs/challenges/902-more-terminal.md for the full constraints.
//
// Mechanic: every TICK_MS, the server picks the next position in the flag
// (round-robin, not random — deterministic so the puzzle isn't a coupon-
// collector slog during a timed live event), broadcasts it to every
// currently-connected client, then closes every connection. A client that
// connects between ticks just waits for the next one. Catching all
// FLAG.length positions means reconnecting enough times across enough
// ticks — the whole point of the "more terminal" framing.

const net = require("net");

const PORT = parseInt(process.env.PORT || "9021", 10);
const TICK_MS = parseInt(process.env.TICK_MS || "5000", 10);
const FLAG = process.env.FLAG || "Vigilance";

let position = 0;
let sockets = new Set();

const server = net.createServer((socket) => {
  sockets.add(socket);
  socket.write(
    "more-terminal: connected. waiting for the next broadcast...\r\n",
  );
  socket.on("close", () => sockets.delete(socket));
  socket.on("error", () => sockets.delete(socket));
});

setInterval(() => {
  const ch = FLAG[position];
  const msg = `chunk ${position + 1}/${FLAG.length}: position ${position} is '${ch}'\r\n`;
  for (const socket of sockets) {
    socket.write(msg);
    socket.end();
  }
  sockets = new Set();
  position = (position + 1) % FLAG.length;
}, TICK_MS);

server.listen(PORT, () => {
  console.log(`more-terminal listening on :${PORT}, tick=${TICK_MS}ms`);
});
