import { useEffect } from "react";
import { Project, useApi } from "../api";

export function Detail({ project, onClose }: { project: Project; onClose: () => void }) {
  const readme = useApi<{ text: string }>(`/api/projects/${encodeURIComponent(project.name)}/readme`);

  useEffect(() => {
    const escape = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", escape);
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", escape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="panel" role="dialog" aria-modal="true" aria-label={project.name} onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} autoFocus>Tutup</button>
        <h3>{project.name}</h3>
        <img src={project.image} alt="" />
        <p>{project.description}</p>
        <p>{project.language}</p>
        <a href={project.url} target="_blank" rel="noreferrer">Buka di GitHub</a>
        <pre>{readme.data?.text ?? (readme.failed ? "README belum ada." : "Memuat README…")}</pre>
      </div>
    </div>
  );
}
