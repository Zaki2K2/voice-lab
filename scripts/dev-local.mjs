import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import next from "next";

// The web Request seen by a Next route has no socket. Authenticate the real
// peer here, before Next handles it; never trust a caller's forwarded-IP header.
if (process.env.NODE_ENV === "production") throw new Error("Use npm start for production; the local runner is development-only.");
process.env.NODE_ENV = "development";
process.env.VOICE_LAB_INGRESS_SECRET = randomBytes(32).toString("hex");
const portIndex = process.argv.findIndex((arg) => arg === "-p" || arg === "--port");
const port = Number(portIndex >= 0 ? process.argv[portIndex + 1] : process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid port");
const app = next({ dev: true, hostname: "127.0.0.1", port });
await app.prepare();
const handle = app.getRequestHandler();
const server = createServer((req, res) => {
  delete req.headers["x-voice-lab-ingress"];
  const peer = req.socket.remoteAddress;
  if (peer === "127.0.0.1" || peer === "::1" || peer === "::ffff:127.0.0.1") {
    req.headers["x-voice-lab-ingress"] = process.env.VOICE_LAB_INGRESS_SECRET;
  }
  handle(req, res);
});
server.listen(port, "127.0.0.1", () => console.log(`Voice Lab: http://localhost:${port} (local runner enabled)`));
