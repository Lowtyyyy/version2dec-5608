/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- A labelled carousel region needs focus and pointer/keyboard navigation; every card and transport action is a native button. */
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, ArrowUpRight, Pause, Play } from "lucide-react";
import type { Work } from "../queries/creative";
import { ArtMedia } from "./shared";

export function SelfGallery({
  works,
  onAdd,
  onSelect,
  onOpen,
}: {
  works: Work[];
  onAdd: () => void;
  onSelect: (work: Work | null) => void;
  onOpen: (work: Work) => void;
}) {
  const count = Math.max(5, works.length + 1);
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [width, setWidth] = useState(1200);
  const host = useRef<HTMLElement>(null);
  const position = useRef(0);
  const target = useRef(0);
  const velocity = useRef(0);
  const hover = useRef(false);
  const drag = useRef<{ x: number; last: number; time: number; moved: boolean } | null>(null);
  const spacing = width < 600 ? 238 : Math.min(350, width * 0.25);
  const center = Math.round(phase);
  const index = ((center % count) + count) % count;
  const active = works[index] ?? null;
  useEffect(() => {
    onSelect(active);
  }, [active, onSelect]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(media.matches);
    change();
    media.addEventListener("change", change);
    const observer = new ResizeObserver((entries) => setWidth(entries[0].contentRect.width));
    if (host.current) observer.observe(host.current);
    return () => {
      media.removeEventListener("change", change);
      observer.disconnect();
    };
  }, []);
  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    let rendered = position.current;
    const tick = (time: number) => {
      const dt = Math.min(32, time - last) / 16.67;
      last = time;
      if (!drag.current) {
        if (playing && !hover.current && !reduced) target.current += 0.0035 * dt;
        target.current += velocity.current * dt;
        velocity.current *= Math.pow(0.92, dt);
        position.current +=
          (target.current - position.current) * (reduced ? 1 : 1 - Math.pow(0.84, dt));
      }
      if (Math.abs(position.current - rendered) > 0.0001) {
        rendered = position.current;
        setPhase(rendered);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, reduced]);
  useEffect(() => {
    const el = host.current;
    const wheel = (e: WheelEvent) => {
      // Let vertical page scrolling pass through; shift+wheel and trackpads move the rail.
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        e.preventDefault();
        velocity.current = 0;
        target.current += (e.deltaX || e.deltaY) / spacing;
      }
    };
    el?.addEventListener("wheel", wheel, { passive: false });
    return () => el?.removeEventListener("wheel", wheel);
  }, [spacing]);
  function step(direction: number) {
    velocity.current = 0;
    target.current = Math.round(target.current) + direction;
  }
  return (
    <section className="self-gallery-section" aria-label="Your curved creation gallery">
      <div className="self-gallery-orbit" aria-hidden="true" />
      <section
        ref={host}
        className={`self-gallery ${drag.current ? "is-dragging" : ""}`}
        aria-roledescription="carousel"
        aria-label="Creations. Drag or use arrow keys."
        tabIndex={0}
        onMouseEnter={() => {
          hover.current = true;
        }}
        onMouseLeave={() => {
          hover.current = false;
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            step(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          drag.current = { x: e.clientX, last: e.clientX, time: performance.now(), moved: false };
          velocity.current = 0;
          target.current = position.current;
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          if (Math.abs(e.clientX - d.x) > 6) {
            d.moved = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          if (!d.moved) return;
          const now = performance.now();
          const dx = (d.last - e.clientX) / spacing;
          target.current += dx;
          position.current = target.current;
          setPhase(position.current);
          velocity.current = Math.max(
            -0.16,
            Math.min(0.16, (dx * 16.67) / Math.max(1, now - d.time)),
          );
          d.last = e.clientX;
          d.time = now;
        }}
        onPointerUp={(e) => {
          if (drag.current?.moved) {
            e.currentTarget.releasePointerCapture(e.pointerId);
            // Avoid a click opening the card after a drag.
            const stop = (ev: MouseEvent) => {
              ev.preventDefault();
              ev.stopPropagation();
            };
            e.currentTarget.addEventListener("click", stop, { once: true, capture: true });
          }
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
          velocity.current = 0;
        }}
      >
        {Array.from({ length: 9 }, (_, i) => {
          const slot = center + i - 4;
          const itemIndex = ((slot % count) + count) % count;
          const work = works[itemIndex];
          const distance = slot - phase;
          const absolute = Math.abs(distance);
          const x = distance * spacing;
          const y = Math.min(180, absolute * absolute * 22);
          const z = -Math.min(400, absolute * absolute * 42);
          const rotate = Math.max(-48, Math.min(48, distance * -15));
          return (
            <button
              key={slot}
              className={`self-flow-card ${work ? "" : "self-empty-card"} ${absolute < 0.5 ? "is-focused" : ""}`}
              tabIndex={absolute < 0.5 ? 0 : -1}
              aria-label={work ? `Open ${work.title}` : "Add a creation to this slot"}
              style={{
                transform: `translate3d(calc(-50% + ${x}px), ${y}px, ${z}px) rotateY(${rotate}deg) rotateZ(${distance * 2.5}deg)`,
                opacity: Math.max(0, 1 - Math.max(0, absolute - 1) * 0.23),
                zIndex: 20 - Math.round(absolute * 2),
              }}
              onClick={() => {
                if (absolute >= 0.5) {
                  velocity.current = 0;
                  target.current = slot;
                } else if (work) onOpen(work);
                else onAdd();
              }}
            >
              {work ? (
                <>
                  <ArtMedia work={work} />
                  <span className="self-card-caption">
                    <span>{work.title}</span>
                    <ArrowUpRight size={15} />
                  </span>
                </>
              ) : (
                <>
                  <span className="self-slot-number">
                    {String(itemIndex + 1).padStart(2, "0")} / OPEN SPACE
                  </span>
                  <span className="self-slot-plus">
                    <Plus strokeWidth={1} size={40} />
                  </span>
                  <span className="self-slot-caption">
                    Your next creation
                    <br />
                    <small>ADD YOUR WORK ↗</small>
                  </span>
                </>
              )}
            </button>
          );
        })}
      </section>
      <div className="self-gallery-controls">
        <span className="self-gallery-hint">
          DRAG TO EXPLORE <span> / </span> ARROW KEYS
        </span>
        <div className="self-transport">
          <button aria-label="Previous creation" onClick={() => step(-1)}>
            <ChevronLeft size={18} />
          </button>
          <span aria-live="polite">
            {String(index + 1).padStart(2, "0")} <i>/ {String(count).padStart(2, "0")}</i>
          </span>
          <button aria-label="Next creation" onClick={() => step(1)}>
            <ChevronRight size={18} />
          </button>
          {!reduced && (
            <button
              aria-label={playing ? "Pause gallery" : "Play gallery"}
              aria-pressed={playing}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
            </button>
          )}
        </div>
        <button className="self-add-text" onClick={onAdd}>
          ADD A CREATION <Plus size={14} />
        </button>
      </div>
    </section>
  );
}
