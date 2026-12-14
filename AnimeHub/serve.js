/* ==========================================================================
   AniVerse — zero-dependency static server
   Run `node serve.js` (or double-click start.bat on Windows). Serves this
   folder over HTTP so ES modules, fetch() and the YouTube trailer iframe
   work under Chrome's security rules. `--no-open` skips launching a browser.
   ========================================================================== */

const http = require("http");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8123;
const OPEN = !process.argv.includes("--no-open");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
};

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400).end("Bad request");
    return;
  }

  if (pathname.endsWith("/")) pathname += "index.html";
  const filePath = path.join(ROOT, pathname);
  const resolved = path.resolve(filePath);

  if (!resolved.startsWith(ROOT + path.sep)) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  fs.stat(resolved, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(resolved).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    fs.createReadStream(resolved).pipe(res);
  });
});

server.listen(PORT, () => {
  const url = `http://localhost:${PORT}/`;
  console.log(`AniVerse is running at ${url}`);
  console.log("Press Ctrl+C to stop.");
  openBrowser(url);
});

function openBrowser(url) {
  if (!OPEN) return;
  const cmd =
    process.platform === "win32"
      ? `start "" "${url}"`
      : process.platform === "darwin"
        ? `open "${url}"`
        : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

server.on("error", (err) => {
  if (err.code !== "EADDRINUSE") {
    console.error(err.message);
    process.exit(1);
  }
  /* AniVerse may already be running on this port — reuse it instead of failing. */
  const url = `http://localhost:${PORT}/`;
  http
    .get(url + "index.html", (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        if (res.statusCode === 200 && body.includes("AniVerse")) {
          console.log(`AniVerse is already running at ${url}`);
          openBrowser(url);
          process.exit(0);
        }
        console.error(`Port ${PORT} is already in use by another application.`);
        console.error(`Start AniVerse with a different port: PORT=8124 node serve.js`);
        process.exit(1);
      });
    })
    .on("error", () => {
      console.error(`Port ${PORT} is already in use.`);
      console.error(`Start AniVerse with a different port: PORT=8124 node serve.js`);
      process.exit(1);
    });
});
