import { PointerEvent, useRef, useState } from "react";
import { Certificate, Media } from "../api";
import { Photo } from "./Photo";

export function Deck({ items, media }: { items: Certificate[]; media: Media }) {
  const [top, setTop] = useState(0);
  const [drag, setDrag] = useState(0);
  const start = useRef<number | null>(null);
  const dragged = useRef(false);
  const next = () => setTop((t) => (t + 1) % items.length);

  const down = (e: PointerEvent) => {
    start.current = e.clientX;
    dragged.current = false;
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    if (start.current === null) return;
    const distance = e.clientX - start.current;
    if (Math.abs(distance) < 6) return;
    dragged.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(distance);
  };
  const up = () => {
    if (Math.abs(drag) > 100) next();
    start.current = null;
    setDrag(0);
  };

  return (
    <>
      <div className="deck">
        {items.map((item, i) => {
          const depth = (i - top + items.length) % items.length;
          const front = depth === 0;
          const x = front ? drag : depth * 14;
          const angle = front ? drag / 14 : ((i % 3) - 1) * 4;
          return (
            <figure
              key={item.title}
              style={{ zIndex: items.length - depth, transform: `translate(${x}px, ${depth * 6}px) rotate(${angle}deg)`, visibility: depth < 4 ? "visible" : "hidden" }}
              onPointerDown={front ? down : undefined}
              onPointerMove={front ? move : undefined}
              onPointerUp={front ? up : undefined}
              onPointerCancel={front ? up : undefined}
              onClickCapture={(e) => dragged.current && e.preventDefault()}
            >
              <Photo id={`sertifikat-${i}`} label={item.title} editable={media.editable} src={media.files[`sertifikat-${i}`] ?? (item.image || undefined)} />
              <figcaption><strong>{item.title}</strong><br />{item.issuer}</figcaption>
            </figure>
          );
        })}
      </div>
      <button onClick={next}>Lempar kartu</button>
    </>
  );
}
