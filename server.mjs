import express from "express";
import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import fs from "node:fs";
import { rateLimit } from "express-rate-limit";
import multer from "multer";
import sharp from "sharp";
import { forms, statuses, settings } from "./schema.mjs";
process.umask(0o077);
const app = express(),
  dir = process.env.DATA_DIR || "data";
fs.mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(dir + "/tirol.db"),
  q = (s) => db.prepare(s);
db.exec(
  "CREATE TABLE IF NOT EXISTS config(id INTEGER PRIMARY KEY,json TEXT); CREATE TABLE IF NOT EXISTS tickets(id INTEGER PRIMARY KEY AUTOINCREMENT,json TEXT,file BLOB); CREATE TABLE IF NOT EXISTS auth(salt TEXT,hash TEXT)",
);
const hash = (pass, salt) => crypto.scryptSync(pass, salt, 64);
if (process.argv.includes("--password")) {
  const pass = fs.readFileSync(0, "utf8").trim();
  if (pass.length < 14) throw Error("Use pelo menos 14 caracteres");
  const salt = crypto.randomUUID();
  q("INSERT OR REPLACE INTO auth(rowid,salt,hash) VALUES(1,?,?)").run(
    salt,
    hash(pass, salt).toString("hex"),
  );
  process.exit(0);
}
const config = () =>
  JSON.parse(q("SELECT json FROM config").get()?.json || "{}");
const sessions = new Map(),
  limit = (max) =>
    rateLimit({
      windowMs: 600000,
      limit: max,
      message: "Muitas tentativas. Tente novamente em dez minutos.",
    });
setInterval(() => {
  for (const [k, v] of sessions) if (v < Date.now()) sessions.delete(k);
}, 60000).unref();
app.disable("x-powered-by");
app.use(
  "/api",
  (req, res, next) => {
    res.set({
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    if (req.method !== "GET" && req.get("X-Tirol") !== "1")
      return res.sendStatus(403);
    req.sid = req.headers.cookie?.match(/(?:^|; *)tirol=([a-f0-9]+)/)?.[1];
    next();
  },
  express.json({ limit: "32kb" }),
);
app.get("/api/config", (r, s) => s.json(config()));
app.post("/api/login", limit(8), (r, s) => {
  const user = q("SELECT * FROM auth").get();
  if (
    !user ||
    r.body.login !== "admin" ||
    !crypto.timingSafeEqual(
      hash(String(r.body.password), user.salt),
      Buffer.from(user.hash, "hex"),
    )
  )
    return s.status(401).send("Acesso inválido.");
  const id = crypto.randomBytes(32).toString("hex");
  sessions.set(id, Date.now() + 3600000);
  s.cookie("tirol", id, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.HTTPS === "1",
    maxAge: 3600000,
  }).json(true);
});
const check = (b) => {
  if (!b) throw Error();
};
app.post(
  "/api/send",
  limit(15),
  multer({
    limits: { fileSize: 4194304, fields: 25, fieldSize: 12000, files: 1 },
  }).single("file"),
  async (r, s) => {
    const { kind, unit, consent, website } = r.body;
    check(
      Object.hasOwn(forms, kind) &&
        ["1", "2"].includes(unit) &&
        consent === "on" &&
        !website &&
        (kind !== "vagas" || config()["Vagas abertas"]),
    );
    const data = {};
    for (const [k, t] of Object.entries(forms[kind][2])) {
      if (String(t).startsWith("file")) continue;
      const v = (
        r.body[k] ??
        r.body[Buffer.from(k).toString("latin1")] ??
        ""
      ).trim();
      if (!v && typeof t === "string" && t.endsWith("?")) continue;
      check(v && v.length <= (String(t).startsWith("area") ? 2000 : 200));
      if (Array.isArray(t)) check(t.includes(v));
      else if (t.startsWith("stars")) check(/^[1-5]$/.test(v));
      else if (t.startsWith("tel"))
        check(/^\d{10,13}$/.test(v.replace(/[ ()+-]/g, "")));
      else if (t.startsWith("email"))
        check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));
      data[k] = v;
    }
    let file = null;
    if (kind === "vagas") {
      check(r.file?.buffer.subarray(0, 5).toString() === "%PDF-");
      file = r.file.buffer;
    } else if (r.file) {
      check(kind === "contato");
      const img = sharp(r.file.buffer, { limitInputPixels: 25000000 });
      check(["jpeg", "png", "webp"].includes((await img.metadata()).format));
      file = await img
        .rotate()
        .resize(1800, 1800, { fit: "inside", withoutEnlargement: true })
        .jpeg()
        .toBuffer();
    }
    const entry = {
      kind,
      unit,
      data,
      date: new Date(),
      consent: "v1",
      status: statuses(kind)[0],
      history: [],
      attachment: !!file,
    };
    q("INSERT INTO tickets(json,file) VALUES(?,?)").run(
      JSON.stringify(entry),
      file,
    );
    s.json(true);
  },
);
app.use("/api", (r, s, next) =>
  sessions.get(r.sid) > Date.now() ? next() : s.sendStatus(401),
);
app.post("/api/logout", (r, s) => {
  sessions.delete(r.sid);
  s.clearCookie("tirol").json(true);
});
app.post("/api/config", (r, s) => {
  const c = {};
  for (const key of settings) {
    const v = String(r.body[key] || "").trim();
    if (!v) continue;
    check(v.length <= 500);
    if (/^(Foto|Instagram|Facebook)/.test(key))
      check(new URL(v).protocol === "https:");
    if (key.startsWith("WhatsApp")) check(/^55\d{10,11}$/.test(v));
    c[key] = v;
  }
  q("INSERT OR REPLACE INTO config VALUES(1,?)").run(JSON.stringify(c));
  s.json(c);
});
app.get("/api/list", (r, s) =>
  s.json(
    q("SELECT id,json FROM tickets ORDER BY id DESC")
      .all()
      .map(({ id, json }) => ({ id, ...JSON.parse(json) })),
  ),
);
app.get("/api/file/:id", (r, s) => {
  const row = q("SELECT * FROM tickets WHERE id=?").get(r.params.id);
  if (!row?.file) return s.sendStatus(404);
  s.attachment(
    JSON.parse(row.json).kind === "vagas" ? "curriculo.pdf" : "imagem.jpg",
  ).send(Buffer.from(row.file));
});
app.post("/api/edit/:id", (r, s) => {
  const { status, note } = r.body,
    id = r.params.id;
  const item = JSON.parse(
    q("SELECT json FROM tickets WHERE id=?").get(id).json,
  );
  check(
    statuses(item.kind).includes(status) &&
      typeof note === "string" &&
      note.length <= 2000,
  );
  item.status = status;
  item.history.push({ date: new Date(), status, note });
  q("UPDATE tickets SET json=? WHERE id=?").run(JSON.stringify(item), id);
  s.json(true);
});
app.delete("/api/item/:id", (r, s) => {
  q("DELETE FROM tickets WHERE id=?").run(r.params.id);
  s.json(true);
});
app.use((err, r, s, next) => {
  if (err.code?.startsWith("ERR_SQLITE"))
    return s.status(500).send("Falha ao salvar. Tente novamente.");
  s.status(400).send(
    "Confira os campos, links, telefone com DDD e arquivo de até 4 MB.",
  );
});
app.use(express.static("dist"));
app.get("/{*path}", (r, s) =>
  s.sendFile("dist/index.html", { root: process.cwd() }),
);
app.listen(process.env.PORT || 3000);
