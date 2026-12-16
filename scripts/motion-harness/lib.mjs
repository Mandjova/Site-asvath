import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
export const DIST = "/home/claude/harness/dist";
export function serve(port = 8765) {
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
  const s = http.createServer((q, r) => { const f = path.join(DIST, q.url.split("?")[0]); fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; r.end(); } else { r.setHeader("content-type", types[path.extname(f)] ?? "application/octet-stream"); r.end(d); } }); });
  return new Promise((res) => s.listen(port, () => res(s)));
}
export { chromium };
