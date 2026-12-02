/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- Labelled carousel region provides keyboard and pointer navigation; slides are native links. */
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import "../arc-carousel.css";

export type ArcSlide = { id: number; title: string; subtitle: string; href: string; media: ReactNode; details?: ReactNode };

export function ArcCarousel({ slides, label, singular }: { slides: ArcSlide[]; label: string; singular: string }) {
  const count = slides.length;
  const [phase, setPhase] = useState(0);
  const [width, setWidth] = useState(1200);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const host = useRef<HTMLElement>(null);
  const position = useRef(0);
  const target = useRef(0);
  const velocity = useRef(0);
  const hover = useRef(false);
  const suppressedUntil = useRef(0);
  const drag = useRef<{ id: number; start: number; last: number; time: number; moved: boolean } | null>(null);
  const cardWidth = width < 600 ? Math.min(300, width * .75) : Math.min(380, width * .31);
  const spacing = cardWidth + 18;
  const radius = spacing / (24 * Math.PI / 180);
  const center = Math.round(phase);
  const index = ((center % count) + count) % count;
  const active = slides[index];
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => { setReduced(media.matches); if (media.matches) setPlaying(false); };
    change(); media.addEventListener("change", change);
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    if (host.current) observer.observe(host.current);
    return () => { media.removeEventListener("change", change); observer.disconnect(); };
  }, []);
  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    let rendered = position.current;
    const tick = (time: number) => {
      const dt = Math.min(32, time - last) / 16.67; last = time;
      if (!drag.current) {
        if (playing && !hover.current && !reduced && count > 1 && !document.hidden) target.current += .0035 * dt;
        if (!reduced) { target.current += velocity.current * dt; velocity.current *= Math.pow(.9, dt); }
        else velocity.current = 0;
        position.current += (target.current - position.current) * (reduced ? 1 : 1 - Math.pow(.8, dt));
      }
      if (Math.abs(position.current - rendered) > .0001) { rendered = position.current; setPhase(rendered); }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [count, playing, reduced]);
  useEffect(() => {
    const element = host.current;
    const wheel = (e: WheelEvent) => {
      if (count < 2 || (Math.abs(e.deltaX) <= Math.abs(e.deltaY) && !e.shiftKey)) return;
      e.preventDefault(); velocity.current = 0;
      target.current += ((e.deltaX || e.deltaY) * (e.deltaMode === 1 ? 16 : 1)) / spacing;
    };
    element?.addEventListener("wheel", wheel, { passive: false });
    return () => element?.removeEventListener("wheel", wheel);
  }, [count, spacing]);
  function step(direction: number) { if (count > 1) { velocity.current = 0; target.current = Math.round(target.current) + direction; } }
  function end(pointerId: number, cancelled = false) {
    if (drag.current?.id !== pointerId) return;
    if (drag.current.moved) suppressedUntil.current = performance.now() + 250;
    drag.current = null;
    if (cancelled) velocity.current = 0;
    if (host.current?.hasPointerCapture(pointerId)) host.current.releasePointerCapture(pointerId);
  }
  return <section className="arc-carousel" aria-label={label}>
    <section ref={host} className="arc-stage" tabIndex={0} aria-roledescription="carousel" aria-label={`${label}. Drag, use arrow keys, or Shift and mouse wheel.`}
      style={{ "--arc-card-width": `${cardWidth}px` } as React.CSSProperties}
      onMouseEnter={() => { hover.current = true; }} onMouseLeave={() => { hover.current = false; }}
      onFocusCapture={() => { hover.current = true; }} onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) hover.current = false; }}
      onKeyDown={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1); } }}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => { if (performance.now() < suppressedUntil.current) { e.preventDefault(); e.stopPropagation(); } }}
      onPointerDown={(e) => { if (e.button !== 0 || count < 2) return; drag.current = { id: e.pointerId, start: e.clientX, last: e.clientX, time: performance.now(), moved: false }; velocity.current = 0; target.current = position.current; }}
      onPointerMove={(e) => {
        const d = drag.current; if (!d || d.id !== e.pointerId) return;
        if (Math.abs(e.clientX - d.start) > 6 && !d.moved) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
        if (!d.moved) return;
        const time = performance.now(); const dx = (d.last - e.clientX) / spacing;
        target.current += dx; position.current = target.current; setPhase(position.current);
        velocity.current = Math.max(-.13, Math.min(.13, dx * 16.67 / Math.max(1, time - d.time)));
        d.last = e.clientX; d.time = time;
      }} onPointerUp={(e) => end(e.pointerId)} onPointerCancel={(e) => end(e.pointerId, true)} onLostPointerCapture={(e) => { if (drag.current?.id === e.pointerId) end(e.pointerId, true); }}>
      {Array.from({ length: Math.min(7, count) }, (_, i) => {
        const slot = center + i - Math.floor(Math.min(7, count) / 2);
        const itemIndex = ((slot % count) + count) % count;
        const slide = slides[itemIndex]; const distance = slot - phase; const angle = distance * 24; const radians = angle * Math.PI / 180;
        const hidden = Math.abs(distance) > 2.7;
        return <Link key={slot} to={slide.href} className={`arc-card ${itemIndex === index ? "is-active" : ""}`} data-slide-id={slide.id} data-active={itemIndex === index ? "true" : "false"}
          tabIndex={itemIndex === index ? 0 : -1} aria-hidden={hidden || undefined} aria-label={`Open ${slide.title}`}
          style={{ transform: `translate3d(calc(-50% + ${radius * Math.sin(radians)}px), 0, ${radius * (Math.cos(radians) - 1)}px) rotateY(${angle}deg)`, opacity: hidden ? 0 : Math.max(.3, 1 - Math.abs(distance) * .2), zIndex: 20 - Math.round(Math.abs(distance) * 2), pointerEvents: hidden ? "none" : "auto" }}>
          <div className="arc-card-media">{slide.media}</div>
          <div className="arc-card-caption"><span><strong>{slide.title}</strong><small>{slide.subtitle}</small></span><ArrowUpRight size={20} /></div>
        </Link>;
      })}
    </section>
    <div className="arc-controls">
      <span className="arc-hint">{count > 1 ? "DRAG TO EXPLORE / ARROW KEYS" : `ONE ${singular.toUpperCase()}. MORE TO COME.`}</span>
      <div className="arc-transport"><button aria-label={`Previous ${singular}`} disabled={count < 2} onClick={() => step(-1)}><ChevronLeft size={20} /></button><span aria-live={playing ? "off" : "polite"}>{String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span><button aria-label={`Next ${singular}`} disabled={count < 2} onClick={() => step(1)}><ChevronRight size={20} /></button>{count > 1 && !reduced && <button aria-label={playing ? "Pause carousel" : "Play carousel"} aria-pressed={playing} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>}</div>
    </div>
    <div className="arc-selection" key={active.id}>
      <div><Link to={active.href}>{active.title}<ArrowUpRight size={18} /></Link><p>{active.subtitle}</p></div>
      {active.details}
    </div>
  </section>;
}