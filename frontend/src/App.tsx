import { useState } from "react";
import { Certificate, Media, Profile, Project, useApi } from "./api";
import { Contact } from "./components/Contact";
import { Journey } from "./components/Journey";
import { Field } from "./components/Field";
import { Deck } from "./components/Deck";
import { Showcase } from "./components/Showcase";
import { Photo } from "./components/Photo";
import { Terminal } from "./components/Terminal";

const slots = [1, 2, 3, 4, 5, 6];

export default function App() {
  const profile = useApi<Profile>("/api/profile");
  const projects = useApi<Project[]>("/api/projects");
  const certificates = useApi<Certificate[]>("/api/certificates");
  const media = useApi<Media>("/api/media").data;
  const [filter, setFilter] = useState("Semua");

  if (profile.failed) return <p className="info">Server belum jalan.</p>;
  const me = profile.data;
  if (!me || !media) return <p className="info">Memuat…</p>;

  const { editable, files } = media;
  const all = projects.data ?? [];
  const languages = ["Semua", ...new Set(all.flatMap((p) => p.language ?? []))];
  const visible = all.filter((p) => filter === "Semua" || p.language === filter);
  const links = Object.entries({
    GitHub: me.githubUsername && `https://github.com/${me.githubUsername}`,
    ...me.links,
  }).filter(([, url]) => url);
  const hasDocs = editable || slots.some((n) => files[`dok-${n}`]);

  return (
    <>
      <Field />
      <header>
        <nav>
          <a href="#tentang">Tentang</a>
          <a href="#project">Project</a>
          <a href="#sertifikat">Sertifikat</a>
          <a href="#kontak">Kontak</a>
        </nav>
        <div>
          <h1>
            {me.name.split(" ").map((word) => (
              <span key={word}>{word}</span>
            ))}
          </h1>
          <p>
            {me.role}, {me.campus}. {me.about}
          </p>
          {me.cvUrl && (
            <a className="button" href={me.cvUrl} target="_blank" rel="noreferrer">
              Unduh CV
            </a>
          )}
        </div>
        <Terminal />
      </header>
      <div className="band" aria-hidden="true">
        <div>{[0, 1, 2, 3].flatMap((round) => me.skills.map((skill) => <span key={skill + round}>{skill}</span>))}</div>
      </div>

      <section id="tentang" className="about">
        <Photo
          id="profil"
          label={`Foto ${me.name}`}
          editable={editable}
          src={files.profil ?? (me.photo.endsWith(".svg") ? undefined : me.photo)}
        />
        <div>
          <h2>Tentang</h2>
          <ul>
            {me.skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </div>
      </section>

      <Journey />

      <section id="project">
        <h2>Project</h2>
        <div className="filters">
          {languages.map((l) => (
            <button key={l} aria-pressed={l === filter} onClick={() => setFilter(l)}>
              {l}
            </button>
          ))}
        </div>
        {!all.length && (
          <p>{projects.failed ? "GitHub sedang tidak bisa diakses." : "Project segera hadir."}</p>
        )}
        {visible.length > 0 && <Showcase projects={visible} />}
      </section>

      <section id="sertifikat">
        <h2>Sertifikat</h2>
        <Deck items={certificates.data ?? []} media={media} />
      </section>

      {hasDocs && (
        <section>
          <h2>Dokumentasi</h2>
          <div className="gallery">
            {slots.map((n) => (
              <Photo
                key={n}
                id={`dok-${n}`}
                label={`Dokumentasi ${n}`}
                editable={editable}
                src={files[`dok-${n}`]}
              />
            ))}
          </div>
        </section>
      )}

      <Contact links={links} />
    </>
  );
}
