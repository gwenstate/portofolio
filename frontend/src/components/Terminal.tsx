import { FormEvent, useRef, useState } from "react";

const help = "Perintah: about, skill, project, kontak, kodok, clear";

function frogs() {
  for (let i = 0; i < 18; i++) {
    const f = document.createElement("i");
    f.className = "frog";
    f.textContent = "🐸";
    f.style.left = `${Math.random() * 95}vw`;
    f.style.animationDelay = `${Math.random()}s`;
    f.onanimationend = () => f.remove();
    document.body.appendChild(f);
  }
}

async function run(cmd: string): Promise<string> {
  if (cmd === "kodok") {
    frogs();
    return "Kwok! Kodoknya keluar semua.";
  }
  try {
    if (cmd === "project") {
      const list: { name: string; language: string | null }[] = await (await fetch("/api/projects")).json();
      return list.length
        ? list.map((p) => `${p.name}  ${p.language ?? ""}`).join("\n")
        : "Belum ada project.";
    }
    if (["about", "skill", "kontak"].includes(cmd)) {
      const me = await (await fetch("/api/profile")).json();
      if (cmd === "about") return `${me.name}\n${me.role}, ${me.campus}\n${me.about}`;
      if (cmd === "skill") return me.skills.join("\n");
      return (
        Object.entries<string>(me.links)
          .filter(([, v]) => v)
          .map(([k, v]) => `${k}: ${v.replace("mailto:", "")}`)
          .join("\n") || "Belum diisi."
      );
    }
    return cmd === "help" ? help : `Perintah "${cmd}" nggak ada. ${help}`;
  } catch {
    return "Gagal ambil data.";
  }
}

export function Terminal() {
  const [log, setLog] = useState<{ cmd: string; out: string }[]>([]);
  const [text, setText] = useState("");
  const screen = useRef<HTMLDivElement>(null);

  async function exec(raw: string) {
    const cmd = raw.trim().toLowerCase();
    setText("");
    if (!cmd) return;
    if (cmd === "clear") return setLog([]);
    const out = await run(cmd);
    setLog((l) => [...l, { cmd, out }]);
    requestAnimationFrame(() =>
      screen.current?.scrollTo({ top: screen.current.scrollHeight, behavior: "smooth" }),
    );
  }
  const submit = (e: FormEvent) => {
    e.preventDefault();
    exec(text);
  };

  return (
    <div className="term">
      <div className="bar">gwen𓆏fer: FRECIAX</div>
      <div className="screen" ref={screen}>
        <p>{help}</p>
        {log.map((l, i) => (
          <div key={i}>
            <b>𓆝 𓆟 𓆞 ➤ {l.cmd}</b>
            <pre>{l.out}</pre>
          </div>
        ))}
      </div>
      <form onSubmit={submit}>
        <span>➤</span>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="ketik project lalu Enter"
          aria-label="Perintah terminal"
        />
      </form>
      <div className="quick">
        {["about", "skill", "project", "kontak", "kodok"].map((c) => (
          <button key={c} onClick={() => exec(c)}>
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
