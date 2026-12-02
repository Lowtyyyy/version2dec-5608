/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- A labelled carousel region needs focus and pointer/keyboard navigation; every card and transport action is a native button. */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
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
  const selectWork = useCallback((index: number) => onSelect(works[index] ?? null), [onSelect, works]);
  return <SelfRail
    count={Math.max(5, works.length + 1)}
    label="Your curved creation gallery"
    itemName="creation"
    onSelect={selectWork}
    onOpen={(index) => { const work = works[index]; if (work) onOpen(work); else onAdd(); }}
    getCard={(index) => {
      const work = works[index];
      return work ? { label: `Open ${work.title}`, content: <>
        <ArtMedia work={work} />
        <span className="self-card-caption"><span>{work.title}</span><ArrowUpRight size={15} /></span>
      </> } : { label: "Add a creation to this slot", className: "self-empty-card", content: <>
        <span className="self-slot-number">{String(index + 1).padStart(2, "0")} / OPEN SPACE</span>
        <span className="self-slot-plus"><Plus strokeWidth={1} size={40} /></span>
        <span className="self-slot-caption">Your next creation<br /><small>ADD YOUR WORK ↗</small></span>
      </> };
    }}
    action={<button className="self-add-text" onClick={onAdd}>ADD A CREATION <Plus size={14} /></button>}
    allowPlay
  />;
}

export function SelfRail({ count, label, itemName, onSelect, onOpen, getCard, action, allowPlay = false, snap = false }: {
  count: number;
  label: string;
  itemName: string;
  onSelect: (index: number) => void;
  onOpen?: (index: number) => void;
  getCard: (index: number) => { label: string; className?: string; content: ReactNode };
  action?: ReactNode;
  allowPlay?: boolean;
  snap?: boolean;
}) {
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [width, setWidth] = useState(1200);
  const host = useRef<HTMLElement>(null);
  const position = useRef(0);
  const target = useRef(0);
  const velocity = useRef(0);
  const hover = useRef(false);
  const suppressClickUntil = useRef(0);
  const drag = useRef<{ id: number; x: number; last: number; time: number; moved: boolean } | null>(null);
  const spacing = width < 600 ? 238 : Math.min(350, width * 0.25);
  const center = Math.round(phase);
  const index = ((center % count) + count) % count;
  const visibleSlots = snap ? Math.min(9, count) : 9;
  useEffect(() => {
    onSelect(index);
  }, [index, onSelect]);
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
        if (!reduced) target.current += velocity.current * dt;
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
    <section className="self-gallery-section" aria-label={label}>
      <div className="self-gallery-orbit" aria-hidden="true" />
      <section
        ref={host}
        className={`self-gallery ${drag.current ? "is-dragging" : ""}`}
        aria-roledescription="carousel"
        aria-label={`${label}. Drag or use arrow keys.`}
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
          if (e.button !== 0 || !e.isPrimary) return;
          drag.current = { id: e.pointerId, x: e.clientX, last: e.clientX, time: performance.now(), moved: false };
          velocity.current = 0;
          target.current = position.current;
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          if (!d.moved && Math.abs(e.clientX - d.x) > 6) {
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
        onClickCapture={(e) => {
          if (e.detail > 0 && performance.now() < suppressClickUntil.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        onPointerUp={(e) => {
          if (drag.current?.id !== e.pointerId) return;
          if (drag.current.moved) {
            if (snap || reduced) { velocity.current = 0; target.current = Math.round(position.current); }
            suppressClickUntil.current = performance.now() + 250;
            if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
          }
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
          velocity.current = 0;
          if (snap) target.current = Math.round(position.current);
        }}
      >
        {Array.from({ length: visibleSlots }, (_, i) => {
          const slot = center + i - Math.floor(visibleSlots / 2);
          const itemIndex = ((slot % count) + count) % count;
          const card = getCard(itemIndex);
          const distance = slot - phase;
          const absolute = Math.abs(distance);
          const x = distance * spacing;
          const y = Math.min(180, absolute * absolute * 22);
          const z = -Math.min(400, absolute * absolute * 42);
          const rotate = Math.max(-48, Math.min(48, distance * -15));
          return (
            <button
              key={slot}
              className={`self-flow-card ${card.className ?? ""} ${absolute < 0.5 ? "is-focused" : ""}`}
              tabIndex={slot === center ? 0 : -1}
              aria-label={card.label}
              aria-hidden={absolute > 2.5 || undefined}
              data-rail-active={slot === center ? "true" : undefined}
              style={{
                transform: `translate3d(calc(-50% + ${x}px), ${y}px, ${z}px) rotateY(${rotate}deg) rotateZ(${distance * 2.5}deg)`,
                opacity: Math.max(0, 1 - Math.max(0, absolute - 1) * 0.23),
                zIndex: 20 - Math.round(absolute * 2),
              }}
              onClick={() => {
                if (slot !== center || !onOpen) {
                  velocity.current = 0;
                  target.current = slot;
                } else onOpen(itemIndex);
              }}
            >
              {card.content}
            </button>
          );
        })}
      </section>
      <div className="self-gallery-controls">
        <span className="self-gallery-hint">
          DRAG TO EXPLORE <span> / </span> ARROW KEYS
        </span>
        <div className="self-transport">
          <button aria-label={`Previous ${itemName}`} onClick={() => step(-1)}>
            <ChevronLeft size={18} />
          </button>
          <span aria-live="polite">
            {String(index + 1).padStart(2, "0")} <i>/ {String(count).padStart(2, "0")}</i>
          </span>
          <button aria-label={`Next ${itemName}`} onClick={() => step(1)}>
            <ChevronRight size={18} />
          </button>
          {allowPlay && !reduced && (
            <button
              aria-label={playing ? "Pause gallery" : "Play gallery"}
              aria-pressed={playing}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
            </button>
          )}
        </div>
        {action}
      </div>
    </section>
  );
}
