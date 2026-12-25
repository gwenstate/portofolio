import { useCallback, useEffect, useRef, useState } from "react";
import { Detail } from "./Detail";
import { Project } from "../api";

export function Showcase({ projects }: { projects: Project[] }) {
  const section = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  const [selected, setSelected] = useState<Project | null>(null);
  const close = useCallback(() => setSelected(null), []);

  useEffect(() => {
    const outer = section.current!;
    const row = track.current!;
    let distance = 0;
    const move = () => {
      const passed = Math.min(Math.max(-outer.getBoundingClientRect().top, 0), distance);
      row.style.transform = `translateX(${-passed}px)`;
    };
    const measure = () => {
      distance = Math.max(row.scrollWidth - document.documentElement.clientWidth, 0);
      outer.style.height = `${distance + innerHeight}px`;
      move();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    addEventListener("scroll", move, { passive: true });
    addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      removeEventListener("scroll", move);
      removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div ref={section}>
      <div className="pin">
        <div className="track" ref={track}>
          {projects.map((project, i) => (
            <article key={project.name}>
              <b>{i + 1}</b>
              <img src={project.image} alt="" />
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <button onClick={() => setSelected(project)}>Detail</button>
              <a href={project.url} target="_blank" rel="noreferrer">Kode</a>
              {project.demo && <a href={project.demo} target="_blank" rel="noreferrer">Demo</a>}
            </article>
          ))}
        </div>
      </div>
      {selected && <Detail project={selected} onClose={close} />}
    </div>
  );
}
