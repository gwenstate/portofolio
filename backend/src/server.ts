import express from "express";
import path from "node:path";
import { existsSync } from "node:fs";
import { appendFile, mkdir, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { profile, certificates } from "./data.js";
import { experience } from "./experience.js";

type Repo = {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  fork: boolean;
  full_name: string;
};

const app = express();
let cache: { at: number; data: unknown[] } | null = null;

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(root, "../frontend/public");
app.use(express.json({ limit: "10kb" }));

app.get("/api/profile", (_req, res) => {
  const found = ["foto.jpg", "foto.jpeg", "foto.png"].find((f) => existsSync(path.join(pub, f)));
  res.json({ ...profile, photo: found ? `/${found}` : profile.photo });
});

const uploads = path.join(pub, "unggahan");
const editable = process.env.EDIT === "1";

app.get("/api/media", async (_req, res) => {
  const built = path.join(root, "../frontend/dist/unggahan");
  const dir = editable ? uploads : built;
  const names = existsSync(dir) ? await readdir(dir) : [];
  const files = Object.fromEntries(names.map((n) => [path.parse(n).name, `/unggahan/${n}`]));
  res.json({ editable, files });
});

app.put("/api/media/:id", express.raw({ type: "image/jpeg", limit: "3mb" }), async (req, res) => {
  const { id } = req.params;
  if (!editable) return res.sendStatus(403);
  if (!/^(profil|dok-\d|sertifikat-\d{1,2})$/.test(id) || !Buffer.isBuffer(req.body))
    return res.sendStatus(400);
  await mkdir(uploads, { recursive: true });
  await writeFile(path.join(uploads, `${id}.jpg`), req.body);
  res.json({ ok: true });
});

const recent = new Map<string, number>();

app.post("/api/contact", async (req, res) => {
  const ip = req.ip ?? "";
  if (Date.now() - (recent.get(ip) ?? 0) < 30_000) return res.status(429).json({ error: "Tunggu sebentar" });
  recent.set(ip, Date.now());
  const { name, email, message } = req.body ?? {};
  const ok = [name, email, message].every((v) => typeof v === "string" && v.trim() && v.length <= 2000);
  if (!ok) return res.status(400).json({ error: "Data tidak lengkap" });
  try {
    await appendFile(
      path.join(root, "pesan.jsonl"),
      JSON.stringify({ name, email, message, at: new Date().toISOString() }) + "\n",
    );
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Gagal simpan pesan" });
  }
});
app.get("/api/certificates", (_req, res) => res.json(certificates));

app.get("/api/projects", async (_req, res) => {
  const user = profile.githubUsername;
  if (!user) return res.json([]);
  if (cache && Date.now() - cache.at < 10 * 60_000) return res.json(cache.data);
  try {
    const r = await fetch(`https://api.github.com/users/${user}/repos?sort=updated&per_page=100`);
    if (!r.ok) throw new Error(`GitHub ${r.status}`);
    const data = ((await r.json()) as Repo[])
      .filter((p) => !p.fork)
      .slice(0, 9)
      .map((p) => ({
        name: p.name,
        description: p.description,
        url: p.html_url,
        demo: p.homepage,
        language: p.language,
        image: `https://opengraph.githubassets.com/1/${p.full_name}`,
      }));
    cache = { at: Date.now(), data };
    res.json(data);
  } catch (e) {
    console.error(e);
    if (cache) return res.json(cache.data);
    res.status(502).json({ error: "Gagal ambil data GitHub" });
  }
});

app.get("/api/experience", (_req, res) => res.json(experience));

const readmes = new Map<string, { at: number; text: string }>();

app.get("/api/projects/:name/readme", async (req, res) => {
  const { name } = req.params;
  const user = profile.githubUsername;
  if (!user || !/^[\w.-]{1,100}$/.test(name)) return res.sendStatus(404);
  const saved = readmes.get(name);
  if (saved && Date.now() - saved.at < 10 * 60_000) return res.json({ text: saved.text });
  try {
    const response = await fetch(`https://api.github.com/repos/${user}/${name}/readme`, {
      headers: { Accept: "application/vnd.github.raw+json" },
    });
    if (!response.ok) return res.sendStatus(404);
    const text = (await response.text()).slice(0, 6000);
    readmes.set(name, { at: Date.now(), text });
    res.json({ text });
  } catch (error) {
    console.error(error);
    res.sendStatus(502);
  }
});

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../frontend/dist");
app.use(express.static(dist));

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`Backend jalan di http://localhost:${port}`));
