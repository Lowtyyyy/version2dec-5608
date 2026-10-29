import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import { MeshLandingContent } from "./landing";
import "../transition-options.css";

const options = [
  { id: "dissolve", name: "01 / SOFT DISSOLVE", description: "Water becomes Aura. The question lifts away; the manifesto arrives quietly." },
  { id: "reveal", name: "02 / VERTICAL REVEAL", description: "An edge-to-edge rise. Direct, architectural, no interstitial." },
  { id: "depth", name: "03 / DEPTH", description: "Move into the water. Aura settles into view with a subtle sense of depth." },
] as const;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => { const x = clamp(value); return x * x * (3 - 2 * x); };

export default function TransitionOptions() {
  const [option, setOption] = useState<(typeof options)[number]["id"]>("dissolve");
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const animation = useRef<number | null>(null);
  const incoming = useRef<HTMLDivElement>(null);
  const selected = options.find((item) => item.id === option)!;

  const stop = () => {
    if (animation.current !== null) cancelAnimationFrame(animation.current);
    animation.current = null;
    setPlaying(false);
  };

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setReduced(media.matches);
    preference();
    const scroll = () => {
      if (animation.current !== null) cancelAnimationFrame(animation.current);
      animation.current = null;
      setPlaying(false);
      setProgress(clamp(window.scrollY / window.innerHeight));
    };
    window.addEventListener("scroll", scroll, { passive: true });
    media.addEventListener("change", preference);
    return () => {
      window.removeEventListener("scroll", scroll);
      media.removeEventListener("change", preference);
      if (animation.current !== null) cancelAnimationFrame(animation.current);
    };
  }, []);

  const reset = () => {
    stop();
    window.scrollTo({ top: 0, behavior: "instant" });
    incoming.current?.scrollTo({ top: 0, behavior: "instant" });
    setProgress(0);
  };

  const play = () => {
    stop();
    if (reduced) { setProgress(1); return; }
    incoming.current?.scrollTo({ top: 0, behavior: "instant" });
    setPlaying(true);
    setProgress(0);
    let start: number | null = null;
    const tick = (time: number) => {
      start ??= time;
      const p = clamp((time - start) / 2600);
      setProgress(p);
      if (p < 1) animation.current = requestAnimationFrame(tick);
      else { animation.current = null; setPlaying(false); }
    };
    animation.current = requestAnimationFrame(tick);
  };

  const p = reduced ? (progress >= 0.5 ? 1 : 0) : progress;
  const blend = smooth((p - 0.12) / 0.76);
  const style = {
    "--transition-p": p,
    "--transition-blend": blend,
    "--question-alpha": option === "reveal" ? 1 : 1 - smooth(p / 0.42),
    "--manifesto-alpha": option === "reveal" ? 1 : smooth((p - 0.44) / 0.46),
  } as CSSProperties;

  return (
    <div className={`transition-options transition-${option}${p === 1 ? " transition-complete" : ""}`} style={style}>
      <div className="transition-controls">
        <Link to="/" className="transition-back">← MESH</Link>
        <nav aria-label="Transition options">
          {options.map((item) => (
            <button key={item.id} type="button" aria-pressed={option === item.id} onClick={() => { reset(); setOption(item.id); }}>
              {item.name}
            </button>
          ))}
        </nav>
        <span className="transition-disclaimer">STUDIES ONLY / HOME UNCHANGED</span>
      </div>
      <div className="transition-stage" aria-label={`${selected.name} motion preview`}>
        <div className="transition-outgoing" aria-hidden={p === 1} inert={p === 1}>
          <div className="mesh-prologue">
            <img className="mesh-prologue-photo" src="/images/mesh-opening-water.jpg" alt="" fetchPriority="high" />
            <div className="mesh-prologue-copy">
              <h2 id="transition-question">
                <span className="mesh-prologue-line">AI CHANGES HOW</span>
                <span className="mesh-prologue-line">WE CREATE.</span>
                <span className="mesh-prologue-line">WHAT HAPPENS TO</span>
                <span className="mesh-prologue-line">THE <em>HUMAN</em><span className="mesh-prologue-ending"> BEHIND IT?</span></span>
              </h2>
            </div>
            <button type="button" className="mesh-prologue-hit" aria-label="Play transition to Own Connect Earn" onClick={play} />
          </div>
        </div>
        <div className="transition-incoming" ref={incoming} aria-hidden={p !== 1} inert={p !== 1}>
          <MeshLandingContent />
        </div>
      </div>
      <div className="transition-dock">
        <div className="transition-description"><strong>{selected.name}</strong><span>{selected.description}</span></div>
        <div className="transition-transport">
          <button type="button" onClick={play} disabled={playing}>{playing ? "PLAYING…" : "PLAY / REPLAY"}</button>
          <button type="button" onClick={reset}>RESET</button>
          <label htmlFor="transition-progress">{Math.round(progress * 100)}%</label>
          <input id="transition-progress" aria-label="Transition progress" type="range" min="0" max="100" step="1" value={Math.round(progress * 100)} onChange={(event) => { stop(); setProgress(Number(event.target.value) / 100); }} />
        </div>
        <p>{reduced ? "Reduced motion: a direct transition." : "Scroll, tap the question, or play. Drag the slider to inspect any moment."}</p>
      </div>
    </div>
  );
}