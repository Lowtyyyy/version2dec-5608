import { useState } from "react";
import { Link } from "wouter";
import "../opening-options.css";

const options = [
  {
    id: "human",
    label: "01 / HUMAN",
    title: "Human editorial",
    font: "Newsreader + Manrope",
    description: "A human voice, not a technology brand. Authorship comes first.",
  },
  {
    id: "manifesto",
    label: "02 / MANIFESTO",
    title: "Creative manifesto",
    font: "Archivo Narrow + Manrope",
    description: "A confident creative movement. A point of view worth owning.",
  },
  {
    id: "identity",
    label: "03 / IDENTITY",
    title: "Identity system",
    font: "Manrope",
    description: "Identity, attribution, clarity. Trust without the bureaucracy.",
  },
] as const;

export default function OpeningOptions() {
  const [option, setOption] = useState<(typeof options)[number]["id"]>("human");
  const selected = options.find((item) => item.id === option)!;

  return (
    <main className={`opening-options opening-option-${option}`}>
      <img
        className="opening-option-photo"
        src="/images/mesh-opening-spanier.jpg"
        alt=""
        fetchPriority="high"
      />
      <div className="opening-option-shade" aria-hidden="true" />
      <header className="opening-options-bar">
        <Link to="/" className="opening-options-back">MESH</Link>
        <nav aria-label="Opening typography options">
          {options.map((item) => (
            <button key={item.id} type="button" onClick={() => setOption(item.id)} aria-pressed={option === item.id}>
              {item.label}
            </button>
          ))}
        </nav>
        <span className="opening-options-note">OPENING / TYPE STUDIES</span>
      </header>
      <section
        className="opening-option-stage"
        aria-label={`${selected.title} opening preview`}
      >
        <h1 className="opening-option-copy">
          <span className="opening-option-first">AI CHANGES HOW<br />WE CREATE.</span>
          <span className="opening-option-second">WHAT HAPPENS TO<br />THE <em>HUMAN</em><span className="opening-option-ending"> BEHIND IT?</span></span>
        </h1>
      </section>
      <footer className="opening-options-description" aria-live="polite">
        <div><p className="opening-options-title">{selected.title} <span> / {selected.font}</span></p><p>{selected.description}</p></div>
        <p className="opening-options-status">01 / HUMAN SELECTED<br />Applied to homepage</p>
      </footer>
    </main>
  );
}
