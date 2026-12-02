import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import { flushSync } from "react-dom";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "../mesh-landing.css";
import "../mesh-editorial.css";
import "../mesh-consolidated.css";
import "../mesh-prologue.css";
import "../mesh-photographic.css";
import "../mesh-urbanist.css";
import "../mesh-direct-home.css";

function Prologue({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="mesh-prologue" aria-labelledby="mesh-prologue-question">
      <img
        className="mesh-prologue-photo"
        src="/images/mesh-opening-water.jpg"
        alt=""
        fetchPriority="high"
      />
      <div className="mesh-prologue-copy">
        <h2 id="mesh-prologue-question">
          <span className="mesh-prologue-line">AI CHANGES HOW</span>
          <span className="mesh-prologue-line">WE CREATE.</span>
          <span className="mesh-prologue-line mesh-prologue-turn">WHAT HAPPENS TO</span>
          <span className="mesh-prologue-line mesh-prologue-turn">
            THE <em>HUMAN</em><span className="mesh-prologue-ending"> BEHIND IT?</span>
          </span>
        </h2>
      </div>
      <button
        className="mesh-prologue-hit"
        type="button"
        onClick={onEnter}
        aria-label="Continue to Origin Process Connection"
      />
    </div>
  );
}

const smooth = (value: number) => {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
};

function SoftDissolveOpening({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const playback = useRef<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [height, setHeight] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame: number | null = null;
    const update = () => {
      frame = null;
      const top = (host.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
      setProgress(Math.max(0, Math.min(1, (window.scrollY - top) / window.innerHeight)));
    };
    const scroll = () => { if (frame === null) frame = requestAnimationFrame(update); };
    const preference = () => {
      setReduced(media.matches);
      if (playback.current !== null) cancelAnimationFrame(playback.current);
      playback.current = null;
      update();
    };
    const measure = () => { setHeight(stage.current?.getBoundingClientRect().height ?? innerHeight); update(); };
    const observer = new ResizeObserver(measure);
    if (stage.current) observer.observe(stage.current);
    preference();
    measure();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", measure);
    media.addEventListener("change", preference);
    const cancelPlayback = () => {
      if (playback.current !== null) cancelAnimationFrame(playback.current);
      playback.current = null;
    };
    window.addEventListener("wheel", cancelPlayback, { passive: true });
    window.addEventListener("touchstart", cancelPlayback, { passive: true });
    return () => {
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
      cancelPlayback();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", measure);
      window.removeEventListener("wheel", cancelPlayback);
      window.removeEventListener("touchstart", cancelPlayback);
      media.removeEventListener("change", preference);
    };
  }, []);

  const enter = () => {
    if (playback.current !== null) cancelAnimationFrame(playback.current);
    const heading = stage.current?.querySelector<HTMLElement>("h1");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stage.current?.querySelector(".mesh-dissolve-incoming")?.scrollIntoView({ behavior: "instant", block: "start" });
      heading?.focus({ preventScroll: true });
      return;
    }
    const from = window.scrollY;
    const top = (host.current?.getBoundingClientRect().top ?? 0) + from;
    const destination = top + window.innerHeight;
    let start: number | null = null;
    const tick = (time: number) => {
      start ??= time;
      const elapsed = Math.min(1, (time - start) / 800);
      window.scrollTo({ top: from + (destination - from) * smooth(elapsed), behavior: "instant" });
      if (elapsed < 1) playback.current = requestAnimationFrame(tick);
      else {
        playback.current = null;
        // Remove the incoming panel’s inert state before moving focus into it.
        flushSync(() => setProgress(1));
        heading?.focus({ preventScroll: true });
      }
    };
    playback.current = requestAnimationFrame(tick);
  };

  const style = {
    "--dissolve-p": progress,
    "--dissolve-blend": smooth((progress - 0.12) / 0.76),
    "--question-alpha": 1 - smooth(progress / 0.42),
    "--manifesto-alpha": smooth((progress - 0.44) / 0.46),
    "--dissolve-height": height ? `${height}px` : "100svh",
  } as CSSProperties;

  return (
    <div ref={host} className={`mesh-dissolve-opening${reduced ? " mesh-dissolve-reduced" : ""}`} style={style}>
      <div ref={stage} className="mesh-dissolve-stage">
        <div className="mesh-dissolve-outgoing" aria-hidden={!reduced && progress === 1} inert={!reduced && progress === 1}>
          <Prologue onEnter={enter} />
        </div>
        <div className="mesh-dissolve-incoming" aria-hidden={!reduced && progress < 1} inert={!reduced && progress < 1}>
          {children}
        </div>
      </div>
    </div>
  );
}

function MeshManifesto() {
  return (
      <div className="mesh-home-manifesto">
        <img className="mesh-home-background" src="/images/mesh-home-aura.jpg" alt="" />
      <div className="mesh-new-masthead">
        <span>MESH<span className="mesh-logo-symbol">®</span></span>
        <span>A NEW HOME FOR HUMAN CREATIVITY</span>
      </div>
      <div className="mesh-new-intro">
        <div className="mesh-new-manifesto">
          <p className="mesh-new-promise">
            In a world where almost anyone can generate creative output, what makes your work worth discovering?
          </p>
          <p className="mesh-new-asset-copy">
            Creativity is more than the output. It's about who imagined it, and how it came to life.
          </p>
          <p className="mesh-new-asset-copy">
            Mesh is a space for creators exploring new forms of expression, with or without AI.
          </p>
          <p className="mesh-new-human">
            Bring your identity, work and creative process together, and connect with the people who see value in what you create.
          </p>
        </div>
        <h1 className="mesh-new-themes" tabIndex={-1}>
          <span className="mesh-new-theme">ORIGIN</span>
          <small className="mesh-new-human">Who is behind the work?</small>
          <span className="mesh-new-theme">PROCESS</span>
          <small className="mesh-new-human">How did it come to life?</small>
          <span className="mesh-new-theme">CONNECTION</span>
          <small className="mesh-new-human">Where can it go next?</small>
        </h1>
        <div className="mesh-new-invitation">
          <p>
            We are just getting started. Whether you are here to own your identity or discover
            creativity, join the movement to put identity, trust and value back in the hands of
            the people behind the work.
          </p>
          <p>NO FEES &amp; NO CREDIT CARD REQUIRED</p>
          <p>Choose your path below.</p>
        </div>
      </div>
      </div>
  );
}

export function MeshLandingContent({ dissolve = false }: { dissolve?: boolean }) {
  return (
    <main className="mesh-new-landing" id="mesh-home">
      {dissolve ? <SoftDissolveOpening><MeshManifesto /></SoftDissolveOpening> : <MeshManifesto />}
      <div className="mesh-new-portals" id="mesh-portals">
        <section id="digital-self">
          <img
            className="mesh-home-background"
            src="/images/mesh-home-shadow.jpg"
            alt=""
            loading="lazy"
          />
          <p className="mesh-new-label">FOR CREATORS</p>
          <h2>OWN YOUR DIGITAL SELF.</h2>
          <p>
            For those who imagine, experiment and create beyond boundaries. Whether working with
            traditional tools, AI or a combination of both, MESH gives your creative identity and
            work a place to connect.
          </p>
          <p>
            Be among the first to join MESH. Together, we are building a future where creators can
            explain their process and showcase their uniqueness through their way of working,
            aspirations, and approach.
          </p>
          <Link to="/join" className="mesh-new-cta">
            I’M A CREATOR <ArrowUpRight size={19} />
          </Link>
        </section>
        <section id="creative-connections">
          <img
            className="mesh-home-background"
            src="/images/mesh-home-philia.jpg"
            alt=""
            loading="lazy"
          />
          <p className="mesh-new-label">FOR BUSINESSES &amp; CREATIVE BUYERS</p>
          <h2>ACCESS CREATIVITY.</h2>
          <p>
            Discover human-made and AI-assisted work across photography, 3D, music, architecture,
            and beyond. Connect with the people behind the work and understand how it was created.
            <br />
            Discover creativity with a point of view, not just more AI slop.
          </p>
          <Link to="/creativity" className="mesh-new-cta mesh-new-cta-secondary">
            I’M LOOKING FOR CREATIVITY <ArrowUpRight size={19} />
          </Link>
        </section>
      </div>
      <div className="mesh-new-signoff">
        WHETHER HUMAN-MADE OR AI-ASSISTED, THIS IS YOUR CREATIVITY &amp; YOUR IDENTITY.
      </div>
    </main>
  );
}

export default function Landing() {
  return (
    <div className="mesh-direct-home">
      <MeshLandingContent dissolve />
    </div>
  );
}
