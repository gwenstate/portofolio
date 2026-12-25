import { FormEvent, useState } from "react";

export function Contact({ links }: { links: [string, string][] }) {
  const [status, setStatus] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("Mengirim…");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setStatus("Pesan terkirim. Makasih!");
    } catch {
      setStatus("Gagal kirim. Coba lewat link di bawah.");
    }
  }

  return (
    <footer id="kontak">
      <h2>Ngobrol yuk</h2>
      <form onSubmit={send}>
        <input name="name" placeholder="Nama" required maxLength={100} />
        <input name="email" type="email" placeholder="Email" required maxLength={200} />
        <textarea name="message" placeholder="Pesan" rows={3} required maxLength={2000} />
        <button>Kirim pesan</button>
        <p role="status">{status}</p>
      </form>
      {links.map(([label, url]) => (
        <a className="contact" key={label} href={url} target="_blank" rel="noreferrer">
          {label}
        </a>
      ))}
    </footer>
  );
}
