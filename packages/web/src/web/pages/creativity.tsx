import { Link } from "wouter";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { useCreations } from "../queries/creative";
import { buyerImages } from "../lib/buyer-images";
import "../creativity.css";

const benefits = [
  [
    "01",
    "Find a different point of view.",
    "Explore work across disciplines. Start with a feeling, a colour or an idea—not another generic brief.",
  ],
  [
    "02",
    "Know the human behind it.",
    "Meet the creator through their Digital Self. Discover the identity and creative practice behind the work.",
  ],
  [
    "03",
    "Understand how it was made.",
    "See creator-declared human and AI involvement. Any tool can be part of the process. The person still matters.",
  ],
  [
    "04",
    "Make the terms part of the conversation.",
    "Review declared usage preferences and contact the creator about licensing or collaboration. Agree the scope together.",
  ],
];
const questions = [
  [
    "What can I find on Mesh?",
    "Discover creative work and the people behind it, across art, design, photography and other disciplines. Each published creation connects to its creator’s Digital Self.",
  ],
  [
    "Is every work human-made?",
    "Mesh welcomes human-created and AI-assisted creativity. Check each work’s creator-declared AI involvement and tools rather than assuming a single production method.",
  ],
  [
    "Can I use a work straight away?",
    "No. Discovering a work does not grant a license. Review its declared terms, contact the creator and agree permission for your intended use before using it.",
  ],
  [
    "How do licensing requests work?",
    "Open a creation to review its details and usage preferences. For eligible non-demo works, you can sign in and send a licensing or collaboration inquiry. A request is not a purchase or an executed license.",
  ],
  [
    "Does Mesh guarantee ownership or legal clearance?",
    "No. Ownership and usage preferences are creator-declared, not independently verified legal guarantees. Confirm the rights, releases and permissions your project needs with the creator.",
  ],
];

export default function Creativity() {
  const catalogue = useCreations();
  const [seed] = useState(() => Math.floor(Math.random() * 4294967296));
  const images = useMemo(() => buyerImages(catalogue.data ?? [], seed), [catalogue.data, seed]);
  const visuals = images.length ? Array.from({ length: 12 }, (_, i) => images[i % images.length]) : [];
  const showcase = images.length ? [images[12 % images.length], images[13 % images.length]].slice(0, Math.min(2, images.length)) : [];
  const visualKey = visuals.map((work) => work.id).join(",");
  const creators = [...new Map(images.map((work) => [work.creator.id, work.creator])).values()];
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = hero.current;
    if (!element) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
    const images = Array.from(element.querySelectorAll<HTMLElement>(".buyer-visual"));
    let frame = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    const animate = () => {
      x += (targetX - x) * 0.075;
      y += (targetY - y) * 0.075;
      images.forEach((image, i) => {
        const depth = 22 + (i % 5) * 13;
        image.style.translate = `${-x * depth}px ${-y * depth}px`;
      });
      frame =
        Math.abs(targetX - x) + Math.abs(targetY - y) > 0.001 ? requestAnimationFrame(animate) : 0;
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(animate);
    };
    const move = (event: PointerEvent) => {
      if (motion.matches || !finePointer.matches || event.pointerType !== "mouse") return;
      const rect = element.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      start();
    };
    const reset = () => {
      targetX = 0;
      targetY = 0;
      start();
    };
    const preferenceChanged = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      x = y = targetX = targetY = 0;
      images.forEach((image) => image.style.removeProperty("translate"));
    };
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", reset);
    motion.addEventListener("change", preferenceChanged);
    finePointer.addEventListener("change", preferenceChanged);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", reset);
      motion.removeEventListener("change", preferenceChanged);
      finePointer.removeEventListener("change", preferenceChanged);
    };
  }, [visualKey]);
  return (
    <main className="buyer-page">
      <section className="buyer-hero" ref={hero}>
        <div className="buyer-collage" aria-hidden="true">
          {visuals.map((visual, i) => (
            <img
              key={`${visual.id}-${i}`}
              className={`buyer-visual buyer-visual-${i}`}
              data-creation-id={visual.id}
              src={visual.url}
              alt=""
              onError={(e) => { e.currentTarget.style.visibility = "hidden"; }}
              onLoad={(e) => { e.currentTarget.style.removeProperty("visibility"); }}
            />
          ))}
        </div>
        <nav className="buyer-nav" aria-label="Buyer navigation">
          <Link to="/" className="buyer-logo">
            mesh<span className="mesh-logo-symbol">™</span>
          </Link>
          <div>
            <a href="#buyer-how">How it works</a>
            <Link to="/explore">Explore</Link>
            <Link to="/join">Join Mesh</Link>
          </div>
          <Link to="/explore" className="buyer-oval">
            FIND CREATIVITY <ArrowUpRight size={19} />
          </Link>
        </nav>
        <div className="buyer-hero-copy">
          <p className="buyer-kicker">For Brands, Businesses and the Curious</p>
          <h1>
            FIND EVERY FORM OF CREATIVITY FROM EVERY KIND OF CREATOR
          </h1>
          <p>
            Explore creativity across disciplines, from human-made to AI-assisted work. Discover the people, understand the process, build trusted connections and collaborate with confidence.
          </p>
          <Link to="/explore" className="buyer-text-link">
            EXPLORE THE WORK <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="buyer-hero-bottom">
          <span>ANY TOOL. A HUMAN POINT OF VIEW.</span>
          <span>{creators.length === 1 ? <Link to={`/creator/${creators[0].id}`}>IMAGES FROM {creators[0].name.toUpperCase()}’S DIGITAL SELF ↗</Link> : images.length ? "IMAGES FROM THE MESH COMMUNITY" : catalogue.isLoading ? "LOADING CREATOR IMAGES…" : catalogue.isError ? "CREATOR IMAGES UNAVAILABLE" : "DISCOVER THE MESH COMMUNITY"}</span>
          <a href="#buyer-intro" aria-label="Discover more">
            <ArrowDown size={22} />
          </a>
        </div>
      </section>

      <section className="buyer-intro" id="buyer-intro">
        <p className="buyer-kicker">NOT JUST ANOTHER IMAGE SEARCH.</p>
        <h2>
          YOUR NEXT IDEA
          <br />
          STARTS WITH
          <br />
          <span>SOMEONE.</span>
        </h2>
        <div className="buyer-intro-bottom">
          <span>THE HUMAN CREATIVE ECONOMY ↘</span>
          <p>
            Behind every creation is a perspective. Mesh brings the work, the identity and the
            conversation together—so you can find creativity that feels right for your project.
          </p>
        </div>
      </section>

      <section className="buyer-benefits" id="buyer-benefits">
        <div className="buyer-section-heading">
          <p className="buyer-kicker">A DIFFERENT WAY TO DISCOVER</p>
          <h2>
            GOOD WORK.
            <br />
            REAL CONNECTIONS.
          </h2>
        </div>
        <div className="buyer-benefit-grid">
          {benefits.map(([n, title, text]) => (
            <article key={n}>
              <span>({n})</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="buyer-showcase">
        <div className="buyer-showcase-art">
          {showcase.map((work) => <Link key={work.id} to={`/creation/${work.id}`} className="buyer-showcase-work" data-creation-id={work.id}>
            <img src={work.url} alt={`${work.title} — shared by ${work.creator.name}`} loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} onLoad={(e) => { e.currentTarget.style.removeProperty("visibility"); }} />
            <span>{work.title} / {work.creator.name} <ArrowUpRight size={14} /></span>
          </Link>)}
          {!showcase.length && <p className="buyer-art-status">{catalogue.isLoading ? "Loading creator images…" : catalogue.isError ? "Images couldn’t be loaded. You can still explore the catalogue." : "The next creative connection starts in the catalogue."}</p>}
        </div>
        <div className="buyer-showcase-copy">
          <p className="buyer-kicker">FOLLOW YOUR CURIOSITY</p>
          <h2>
            LESS SAME.
            <br />
            MORE
            <br />
            <em>SOMEONE.</em>
          </h2>
          <p>
            Find a visual language. Discover a different discipline. Meet the person who can bring a
            fresh perspective.
          </p>
          <Link to="/explore" className="buyer-oval">
            OPEN THE CATALOGUE <ArrowUpRight size={19} />
          </Link>
          <small>Images shared through their creators’ Digital Self. Display does not grant usage rights; agree permission with the creator.</small>
        </div>
      </section>

      <section className="buyer-how" id="buyer-how">
        <div className="buyer-section-heading">
          <p className="buyer-kicker">HOW IT WORKS</p>
          <h2>
            FROM A SPARK
            <br />
            TO A CONVERSATION.
          </h2>
        </div>
        <div className="buyer-steps">
          {[
            [
              "01",
              "Explore the work.",
              "Browse the catalogue and follow the creative directions that catch your eye.",
            ],
            [
              "02",
              "Meet the creator.",
              "Open their Digital Self. Understand their identity, practice and creative process.",
            ],
            [
              "03",
              "Discuss your project.",
              "Review declared terms and send an inquiry for eligible work. Agree the intended use directly with the creator.",
            ],
          ].map(([n, title, text]) => (
            <article key={n}>
              <span>STEP {n}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="buyer-faq" id="buyer-faq">
        <h2>
          GOOD
          <br />
          QUESTIONS.
        </h2>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>
                {question}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="buyer-final">
        <p className="buyer-kicker">YOUR NEXT CREATIVE CONNECTION IS OUT THERE.</p>
        <h2>
          GO FIND
          <br />
          YOUR <em>SPARK.</em>
        </h2>
        <Link to="/explore" className="buyer-oval">
          I’M LOOKING FOR CREATIVITY <ArrowUpRight size={21} />
        </Link>
      </section>
      <div className="buyer-footer">
        <Link to="/" className="buyer-logo">
          mesh<span className="mesh-logo-symbol">™</span>
        </Link>
        <div>
          <Link to="/">Home</Link>
          <Link to="/explore">Explore</Link>
          <Link to="/about">About Mesh</Link>
        </div>
        <span>© MESH 2026 · KNOW THE HUMAN.</span>
      </div>
    </main>
  );
}
