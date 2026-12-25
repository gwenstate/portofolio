import { useState } from "react";

type Props = { id: string; label: string; src?: string; editable: boolean };

async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail()), "image/jpeg", 0.85));
}

export function Photo({ id, label, src, editable }: Props) {
  const [preview, setPreview] = useState("");
  const [note, setNote] = useState("");
  const shown = preview || src;

  async function save(file?: File) {
    if (!file) return;
    setNote("Menyimpan…");
    try {
      const blob = await shrink(file);
      const res = await fetch(`/api/media/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "image/jpeg" },
        body: blob,
      });
      if (!res.ok) throw new Error();
      setPreview(URL.createObjectURL(blob));
      setNote("");
    } catch {
      setNote("Gagal menyimpan foto.");
    }
  }

  if (!editable)
    return shown ? (
      <div className="photo">
        <img src={shown} alt={label} />
      </div>
    ) : null;
  return (
    <label
      className="photo editable"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        save(e.dataTransfer.files[0]);
      }}
    >
      {shown ? (
        <img src={shown} alt={label} />
      ) : (
        <span>
          {label}
          <br />
          Seret foto ke sini
        </span>
      )}
      {note && <small>{note}</small>}
      <input type="file" accept="image/*" hidden onChange={(e) => save(e.target.files?.[0])} />
    </label>
  );
}
