const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const zlib = require("node:zlib");

const ROOT = __dirname;
const APP_VERSION = require("./package.json").version;
const IS_RAILWAY = !!(process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_PROJECT_ID || process.env.RAILWAY_SERVICE_ID);
const RAILWAY_VOLUME_DIR = process.env.RAILWAY_VOLUME_MOUNT_PATH || "";
const DATA_DIR = RAILWAY_VOLUME_DIR || process.env.DATA_DIR || path.join(ROOT, ".data");
const DATA_FILE = path.join(DATA_DIR, "accounts.json");
const BACKUP_FILE = DATA_FILE + ".bak";
const PORT = Number(process.env.PORT || 3000);
const SESSION_NAME = "ct_session";
const DAY = 24 * 60 * 60 * 1000;
const MAX_BODY = 1024 * 1024;
const ACCOUNT_PROGRESS_KEYS = new Set([
  "ct", "ct_game_sessions_v53", "ct_pvp_sessions", "ct_tactics_progress", "ct_tactics_session"
]);
const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".mp3": "audio/mpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8"
};
let db = { users: {}, sessions: {} };
let writeChain = Promise.resolve();
const attempts = new Map();

function sendJson(res, status, payload, extraHeaders) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    ...extraHeaders
  });
  res.end(JSON.stringify(payload));
}
function cookieOptions(req, maxAge) {
  const secure = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim() === "https";
  return SESSION_NAME + "=; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + maxAge + (secure ? "; Secure" : "");
}
function setCookie(req, res, token, maxAge) {
  const secure = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim() === "https";
  res.setHeader("Set-Cookie", SESSION_NAME + "=" + token + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + maxAge + (secure ? "; Secure" : ""));
}
function setSessionCookie(req, res, token) {
  const secure = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim() === "https";
  res.setHeader("Set-Cookie", SESSION_NAME + "=" + token + "; Path=/; HttpOnly; SameSite=Lax" + (secure ? "; Secure" : ""));
}
function clearCookie(req, res) { res.setHeader("Set-Cookie", cookieOptions(req, 0)); }
function parseCookies(header) {
  const out = {};
  for (const part of String(header || "").split(";")) {
    const index = part.indexOf("=");
    if (index > 0) out[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
  }
  return out;
}
function tokenHash(token) { return crypto.createHash("sha256").update(token).digest("hex"); }
function publicUser(user) { return { username: user.username, displayName: user.displayName }; }

function ownProfile(user) {
  return { ...publicUser(user), avatar: user.avatar || null };
}
function validAvatar(value) {
  if (value === null) return true;
  if (typeof value !== "string" || value.length > 48 * 1024) return false;
  const prefix = "data:image/jpeg;base64,";
  if (!value.startsWith(prefix)) return false;
  const data = value.slice(prefix.length);
  if (!/^[a-zA-Z0-9+/]+={0,2}$/.test(data)) return false;
  const jpeg = Buffer.from(data, "base64");
  return jpeg.length >= 4 && jpeg.readUInt16BE(0) === 0xffd8 &&
    jpeg.readUInt16BE(jpeg.length - 2) === 0xffd9;
}
function currentUser(req) {
  const token = parseCookies(req.headers.cookie)[SESSION_NAME];
  if (!token) return null;
  const hash = tokenHash(token);
  const session = db.sessions[hash];
  if (!session || session.expiresAt <= Date.now()) {
    if (session) delete db.sessions[hash];
    return null;
  }
  return db.users[session.usernameKey] || null;
}
function safeProgress(input) {
  const result = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return result;
  for (const [key, value] of Object.entries(input)) {
    if (!ACCOUNT_PROGRESS_KEYS.has(key) || typeof value !== "string") continue;
    if (value.length > 220000) continue;
    result[key] = value;
  }
  return result;
}
async function saveDb() {
  const content = JSON.stringify(db);
  writeChain = writeChain.catch(() => {}).then(async () => {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    try {
      const previous = await fs.promises.readFile(DATA_FILE);
      // Never overwrite a database that has become unreadable without keeping
      // the last known good copy first.
      parseAccountDatabase(previous.toString("utf8"), DATA_FILE);
      const backupTemp = BACKUP_FILE + ".tmp";
      await fs.promises.writeFile(backupTemp, previous, { mode: 0o600 });
      await fs.promises.rename(backupTemp, BACKUP_FILE);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    const temp = DATA_FILE + ".tmp";
    await fs.promises.writeFile(temp, content, { mode: 0o600 });
    await fs.promises.rename(temp, DATA_FILE);
    const committedBackup = BACKUP_FILE + ".tmp";
    await fs.promises.writeFile(committedBackup, content, { mode: 0o600 });
    await fs.promises.rename(committedBackup, BACKUP_FILE);
  });
  return writeChain;
}
function parseAccountDatabase(text, source) {
  let loaded;
  try { loaded = JSON.parse(text); }
  catch { throw new Error("Account database is damaged at " + source + "; refusing to replace it with an empty database."); }
  if (!loaded || typeof loaded !== "object" || !loaded.users || typeof loaded.users !== "object" || Array.isArray(loaded.users)) {
    throw new Error("Account database has an invalid structure at " + source + "; refusing to replace it.");
  }
  if (!loaded.sessions || typeof loaded.sessions !== "object" || Array.isArray(loaded.sessions)) loaded.sessions = {};
  return loaded;
}
async function readBody(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (Buffer.byteLength(body) > MAX_BODY) throw Object.assign(new Error("Request is too large."), { status: 413 });
  }
  try { return body ? JSON.parse(body) : {}; }
  catch { throw Object.assign(new Error("Invalid JSON request."), { status: 400 }); }
}
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}
function allowedAttempt(req, res) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const key = forwarded || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  let record = attempts.get(key);
  if (!record || now - record.started > 15 * 60 * 1000) record = { started: now, count: 0 };
  record.count++;
  attempts.set(key, record);
  if (record.count <= 15) return true;
  sendJson(res, 429, { error: "Too many tries. Please wait a little and try again." });
  return false;
}
function cleanText(value, max) {
  return String(value || "").normalize("NFKC").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max);
}
function createSession(req, res, user, remember) {
  const token = crypto.randomBytes(32).toString("base64url");
  const hash = tokenHash(token);
  const lifetime = remember ? 30 * DAY : 12 * 60 * 60 * 1000;
  db.sessions[hash] = { usernameKey: user.username.toLowerCase(), expiresAt: Date.now() + lifetime };
  if (remember) setCookie(req, res, token, Math.floor(lifetime / 1000));
  else setSessionCookie(req, res, token);
}
function pruneSessions() {
  const now = Date.now();
  for (const [key, value] of Object.entries(db.sessions)) {
    if (!value || value.expiresAt <= now || !db.users[value.usernameKey]) delete db.sessions[key];
  }
}
async function handleApi(req, res, url) {
  if (req.method === "DELETE") {
    return sendJson(res, 405, { error: "Account deletion is disabled." }, { Allow: "GET, POST, PUT" });
  }
  if (req.method !== "GET" && !sameOrigin(req)) return sendJson(res, 403, { error: "Request origin was rejected." });
  if (url.pathname === "/api/register" && req.method === "POST") {
    if (!allowedAttempt(req, res)) return;
    const body = await readBody(req);
    const username = cleanText(body.username, 24);
    const displayName = cleanText(body.displayName, 32);
    const password = String(body.password || "");
    if (!/^[A-Za-z0-9._-]{3,24}$/.test(username)) return sendJson(res, 400, { error: "Use only letters, numbers, dots, hyphens, and underscores for a username (3–24 characters)." });
    if (displayName.length < 1) return sendJson(res, 400, { error: "Enter a display name." });
    if (!/^[A-Za-z0-9._-]{8,128}$/.test(password)) return sendJson(res, 400, { error: "Use 8–128 letters, numbers, dots, hyphens, or underscores for a password." });
    const key = username.toLowerCase();
    if (db.users[key]) return sendJson(res, 409, { error: "That username is already in use." });
    const salt = crypto.randomBytes(16);
    const passwordHash = crypto.scryptSync(password, salt, 64);
    const user = {
      username, displayName, salt: salt.toString("hex"), passwordHash: passwordHash.toString("hex"),
      createdAt: new Date().toISOString(), progress: safeProgress(body.progress)
    };
    db.users[key] = user;
    createSession(req, res, user, body.remember === true);
    await saveDb();
    pruneSessions();
    return sendJson(res, 201, { user: ownProfile(user), progress: user.progress });
  }
  if (url.pathname === "/api/login" && req.method === "POST") {
    if (!allowedAttempt(req, res)) return;
    const body = await readBody(req);
    const loginName = String(body.username || "").trim();
    if (!/^[A-Za-z0-9._-]{3,24}$/.test(loginName)) return sendJson(res, 400, { error: "Use only letters, numbers, dots, hyphens, and underscores for a username (3–24 characters)." });
    const key = loginName.toLowerCase();
    const user = db.users[key];
    const password = String(body.password || "");
    if (!/^[A-Za-z0-9._-]{8,128}$/.test(password)) return sendJson(res, 400, { error: "Use 8–128 letters, numbers, dots, hyphens, or underscores for a password." });
    let valid = false;
    if (user && password.length <= 128) {
      const proposed = crypto.scryptSync(password, Buffer.from(user.salt, "hex"), 64);
      const expected = Buffer.from(user.passwordHash, "hex");
      valid = proposed.length === expected.length && crypto.timingSafeEqual(proposed, expected);
    } else {
      crypto.scryptSync(password.slice(0, 128), Buffer.alloc(16), 64);
    }
    if (!valid) return sendJson(res, 401, { error: "Username or password is incorrect." });
    createSession(req, res, user, body.remember === true);
    await saveDb();
    return sendJson(res, 200, { user: ownProfile(user), progress: user.progress || {} });
  }
  if (url.pathname === "/api/logout" && req.method === "POST") {
    const token = parseCookies(req.headers.cookie)[SESSION_NAME];
    if (token) delete db.sessions[tokenHash(token)];
    await saveDb();
    clearCookie(req, res);
    return sendJson(res, 200, { ok: true });
  }
  if (url.pathname === "/api/me" && req.method === "GET") {
    const user = currentUser(req);
    if (!user) { clearCookie(req, res); return sendJson(res, 401, { error: "Please sign in." }); }
    return sendJson(res, 200, { user: ownProfile(user) });
  }
  if (url.pathname === "/api/users" && req.method === "GET") {
    // Public profiles are visible; credentials and progress stay private.
    const users = Object.values(db.users).map(ownProfile).sort((a, b) =>
      a.displayName.localeCompare(b.displayName, undefined, { sensitivity: "base" }) ||
      a.username.localeCompare(b.username, undefined, { sensitivity: "base" }));
    return sendJson(res, 200, { users });
  }
  const user = currentUser(req);
  if (!user) return sendJson(res, 401, { error: "Please sign in again." });
  const key = user.username.toLowerCase();


  if (url.pathname === "/api/profile" && req.method === "PUT") {
    const body = await readBody(req);
    const displayName = typeof body?.displayName === "string" ? cleanText(body.displayName, 33) : "";
    if (!displayName || displayName.length > 32) {
      return sendJson(res, 400, { error: "Use 1–32 characters for your display name." });
    }
    if (!validAvatar(body.avatar)) {
      return sendJson(res, 400, { error: "Please choose a different picture." });
    }
    const previousProfile = { displayName: user.displayName, avatar: user.avatar };
    user.displayName = displayName;
    user.avatar = body.avatar;
    try { await saveDb(); }
    catch (error) {
      if (user.displayName === displayName && user.avatar === body.avatar) Object.assign(user, previousProfile);
      throw error;
    }
    return sendJson(res, 200, { user: ownProfile(user) });
  }
  if (url.pathname === "/api/progress" && req.method === "GET") {
    return sendJson(res, 200, { progress: user.progress || {} });
  }
  if (url.pathname === "/api/progress" && req.method === "PUT") {
    const body = await readBody(req);
    user.progress = safeProgress(body.progress);
    user.progressUpdatedAt = new Date().toISOString();
    await saveDb();
    return sendJson(res, 200, { ok: true });
  }
  return sendJson(res, 404, { error: "API route not found." });
}

async function serveStatic(req, res, url) {
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch { res.writeHead(400); return res.end("Invalid path"); }
  const relative = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const file = path.resolve(ROOT, relative);
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end("Forbidden"); }
  const dataRoot = path.resolve(DATA_DIR) + path.sep;
  if (file === path.resolve(DATA_DIR) || file.startsWith(dataRoot)) { res.writeHead(404); return res.end("Not found"); }
  let stat;
  try { stat = await fs.promises.stat(file); } catch { res.writeHead(404); return res.end("Not found"); }
  if (!stat.isFile()) { res.writeHead(404); return res.end("Not found"); }
  const name = path.basename(file);
  const contentType = MIME[path.extname(file).toLowerCase()] || "application/octet-stream";
  const compressible = /^(text\/|application\/(javascript|json))/.test(contentType);
  const acceptsGzip = /(?:^|,)\s*gzip\s*(?:,|$)/i.test(req.headers["accept-encoding"] || "");
  const gzip = compressible && acceptsGzip && stat.size > 512;
  res.writeHead(200, {
    "Content-Type": contentType,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Cache-Control": name === "index.html" || name === "service-worker.js" ? "no-cache" : "public, max-age=86400",
    "X-Chess-Version": APP_VERSION,
    ...(gzip ? { "Content-Encoding": "gzip", "Vary": "Accept-Encoding" } : {}),
    ...(name === "service-worker.js" ? { "Service-Worker-Allowed": "/" } : {})
  });
  if (req.method === "HEAD") return res.end();
  const stream = fs.createReadStream(file);
  stream.on("error", () => { if (!res.headersSent) res.writeHead(500); res.destroy(); });
  if (gzip) stream.pipe(zlib.createGzip({ level: zlib.constants.Z_BEST_SPEED })).pipe(res);
  else stream.pipe(res);
}

async function loadDb() {
  if (IS_RAILWAY && !RAILWAY_VOLUME_DIR) {
    throw new Error("Persistent account storage is required on Railway. Attach a Volume to this service before starting the app.");
  }
  await fs.promises.mkdir(DATA_DIR, { recursive: true });
  let loaded;
  try {
    loaded = parseAccountDatabase(await fs.promises.readFile(DATA_FILE, "utf8"), DATA_FILE);
  } catch (error) {
    if (error.code === "ENOENT") {
      try {
        loaded = parseAccountDatabase(await fs.promises.readFile(BACKUP_FILE, "utf8"), BACKUP_FILE);
        console.warn("Restoring the account database from its safety copy.");
      } catch (backupError) {
        if (backupError.code !== "ENOENT") throw backupError;
        db = { users: {}, sessions: {} };
        await saveDb();
        return;
      }
    } else {
      // Keep the damaged file for recovery instead of replacing it silently.
      let backup;
      try { backup = parseAccountDatabase(await fs.promises.readFile(BACKUP_FILE, "utf8"), BACKUP_FILE); }
      catch { throw error; }
      const quarantine = DATA_FILE + ".damaged-" + new Date().toISOString().replace(/[:.]/g, "-");
      await fs.promises.rename(DATA_FILE, quarantine);
      loaded = backup;
      console.error("The damaged database was preserved; restoring the safety copy.");
    }
  }
  db = loaded;
  pruneSessions();
  await saveDb();
}
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname.startsWith("/api/")) {
      res.setHeader("X-Content-Type-Options", "nosniff");
      return await handleApi(req, res, url);
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8", "Allow": "GET, HEAD" });
      return res.end("Method not allowed");
    }
    return await serveStatic(req, res, url);
  } catch (error) {
    console.error("Request failed:", error && error.message);
    if (!res.headersSent) sendJson(res, error.status || 500, { error: error.status ? error.message : "The request could not be completed." });
    else res.destroy();
  }
});
loadDb().then(() => server.listen(PORT, "0.0.0.0", () => console.log("Chess Trainer listening on port", PORT, "with account storage at", DATA_DIR)))
  .catch(error => { console.error("Could not start Chess Trainer:", error); process.exitCode = 1; });
