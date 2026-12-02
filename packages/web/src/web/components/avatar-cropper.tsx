import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { Move } from "lucide-react";
import "../avatar-cropper.css";

type Source = { url: string; width: number; height: number };
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function AvatarCropper({ file, onApply, onCancel }: { file: File; onApply: (file: File) => void; onCancel: () => void }) {
  const [source, setSource] = useState<Source | null>(null);
  const [center, setCenter] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState(85);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const circle = useRef<HTMLButtonElement>(null);
  const generation = useRef(0);
  const drag = useRef<{ id: number; x: number; y: number; center: typeof center } | null>(null);
  useEffect(() => {
    generation.current += 1;
    const url = URL.createObjectURL(file);
    const photo = new Image();
    let alive = true;
    photo.onload = () => {
      if (!alive) return;
      setSource({ url, width: photo.naturalWidth, height: photo.naturalHeight });
      setCenter({ x: photo.naturalWidth / 2, y: photo.naturalHeight / 2 });
      requestAnimationFrame(() => circle.current?.focus());
    };
    photo.onerror = () => { if (alive) setError("Could not open this photo. Choose another file."); };
    photo.src = url;
    return () => { alive = false; generation.current += 1; URL.revokeObjectURL(url); };
  }, [file]);
  const diameter = source ? Math.min(source.width, source.height) * size / 100 : 0;
  const radius = diameter / 2;
  function move(x: number, y: number, r = radius) {
    if (source) setCenter({ x: clamp(x, r, source.width - r), y: clamp(y, r, source.height - r) });
  }
  function pointerMove(e: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    const bounds = stage.current?.getBoundingClientRect();
    if (!start || start.id !== e.pointerId || !source || !bounds) return;
    move(start.center.x + (e.clientX - start.x) * source.width / bounds.width, start.center.y + (e.clientY - start.y) * source.height / bounds.height);
  }
  async function apply() {
    if (!source || !image.current || busy) return;
    const current = generation.current;
    setBusy(true); setError("");
    try {
      await image.current.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = Math.max(1, Math.min(512, Math.floor(diameter)));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Your browser could not prepare the crop.");
      context.drawImage(image.current, center.x - radius, center.y - radius, diameter, diameter, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Could not crop this photo.")), "image/png"));
      if (generation.current === current) onApply(new File([blob], "profile-crop.png", { type: "image/png" }));
    } catch (err) { if (generation.current === current) setError(err instanceof Error ? err.message : "Could not crop this photo."); }
    finally { if (generation.current === current) setBusy(false); }
  }
  return (
    <section className="avatar-cropper" aria-label="Choose your profile picture crop">
      <h3>Choose your circle.</h3>
      <p id="avatar-crop-instructions">Drag the circle onto the area you want. Adjust its size below. You can also use arrow keys to move it.</p>
      {source ? <>
        <div ref={stage} className="avatar-crop-stage" style={{ aspectRatio: `${source.width} / ${source.height}`, width: `min(100%, ${360 * source.width / source.height}px)` }}>
          <img ref={image} src={source.url} alt="Full original for cropping" draggable={false} />
          <button ref={circle} type="button" className="avatar-crop-circle" aria-label="Move crop circle" aria-describedby="avatar-crop-instructions" disabled={busy}
            style={{ left: `${(center.x - radius) / source.width * 100}%`, top: `${(center.y - radius) / source.height * 100}%`, width: `${diameter / source.width * 100}%`, height: `${diameter / source.height * 100}%` }}
            onPointerDown={(e) => { e.preventDefault(); e.currentTarget.focus(); e.currentTarget.setPointerCapture(e.pointerId); drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, center }; }}
            onPointerMove={pointerMove}
            onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}
            onKeyDown={(e) => {
              const directions: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
              const direction = directions[e.key];
              if (direction) { e.preventDefault(); const step = Math.min(source.width, source.height) * (e.shiftKey ? .05 : .01); move(center.x + direction[0] * step, center.y + direction[1] * step); }
            }}><Move size={22} aria-hidden="true" /></button>
        </div>
        <label className="avatar-crop-size">CIRCLE SIZE · {size}%<input type="range" aria-label="Crop circle size" min={20} max={100} value={size} disabled={busy} onChange={(e) => { const next = Number(e.target.value); setSize(next); move(center.x, center.y, Math.min(source.width, source.height) * next / 200); }} /></label>
      </> : !error && <p>Opening your photo…</p>}
      {error && <p role="alert">{error}</p>}
      <div className="avatar-crop-actions"><button type="button" className="self-primary" disabled={!source || busy} onClick={apply}>{busy ? "PREPARING…" : "Use this crop"}</button><button type="button" disabled={busy} onClick={onCancel}>Cancel crop</button></div>
      <p className="avatar-crop-note">Nothing changes on your public profile until you save your identity.</p>
    </section>
  );
}