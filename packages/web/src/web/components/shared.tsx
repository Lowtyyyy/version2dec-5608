import { Link, useLocation } from "wouter";
import { ArrowUpRight, ArrowRight, Menu, X, Check } from "lucide-react";
import { useState } from "react";
import { authClient } from "../lib/auth";
import type { Work } from "../queries/creative";
export const number = (id: number) => String(id).padStart(6, "0");
export function ButtonLink({
  to,
  children,
  secondary = false,
}: {
  to: string;
  children: React.ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link to={to} className={`button ${secondary ? "secondary" : ""}`}>
      {children}
      <ArrowUpRight size={17} />
    </Link>
  );
}
export function Header() {
  const [loc] = useLocation();
  const { data: session } = authClient.useSession();
  const [open, setOpen] = useState(false);
  return (
    <header>
      <Link to="/" className="logo" aria-label="Mesh home">
        mesh<span className="logo-star mesh-logo-symbol">✳</span>
      </Link>
      <div className="nav-caption">THE HUMAN CREATIVE ECONOMY</div>
      <nav className={open ? "open" : ""}>
        <Link
          onClick={() => setOpen(false)}
          to="/explore"
          className={loc === "/explore" ? "active" : ""}
        >
          Explore
        </Link>
        <Link onClick={() => setOpen(false)} to="/create">
          Create
        </Link>
        <Link onClick={() => setOpen(false)} to="/self">
          My Digital Self
        </Link>
        {session && (
          <Link onClick={() => setOpen(false)} to="/messages">
            Messages
          </Link>
        )}
        <Link onClick={() => setOpen(false)} to="/about">
          About
        </Link>
      </nav>
      <Link className="nav-join" to={session ? "/self" : "/join"}>
        {session ? "YOUR SPACE" : "JOIN MESH"}
        <ArrowUpRight size={14} />
      </Link>
      <button className="menu" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
export function Footer({ hideTagline = false }: { hideTagline?: boolean }) {
  return (
    <footer>
      <div className="footer-top">
        <Link to="/" className="logo">
          mesh<span className="logo-star mesh-logo-symbol">✳</span>
        </Link>
        <div>
          <Link to="/explore">Explore creations ↗</Link>
          <Link to="/join">Claim your Digital Self ↗</Link>
          <Link to="/about">Why we exist ↗</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© MESH 2026</span>
        {!hideTagline && <span>CREATIVITY IS HUMAN. TOOLS ARE OPTIONAL.</span>}
        <span>AN OPEN BEGINNING.</span>
      </div>
    </footer>
  );
}
export function SectionLabel({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <div className="section-label">
      <span>[ {n} ]</span>
      <span>{children}</span>
      <span>↘</span>
    </div>
  );
}
export function ArtMedia({ work, controls = false }: { work: Work; controls?: boolean }) {
  return work.mediaType.startsWith("video") ? (
    <video
      aria-label={work.title}
      src={work.url}
      controls={controls}
      muted={!controls}
      loop={!controls}
      autoPlay={!controls}
      playsInline
    >
      <track kind="captions" srcLang="en" label="Creator captions unavailable" />
    </video>
  ) : work.mediaType.startsWith("audio") ? (
    <div className="audio-art">
      <div className="waveform">
        {Array.from({ length: 35 }, (_, i) => (
          <i key={i} style={{ height: `${15 + Math.sin(i * 2.3) * 12 + ((i * 17) % 55)}%` }} />
        ))}
      </div>
      <p>{work.title}</p>
      {controls && (
        <audio aria-label={work.title} src={work.url} controls>
          <track kind="captions" srcLang="en" label="Creator captions unavailable" />
        </audio>
      )}
    </div>
  ) : (
    <img src={work.url} alt={work.title} loading="lazy" />
  );
}
export function ArtCard({ work }: { work: Work }) {
  return (
    <article className="art-card">
      <Link to={`/creation/${work.id}`} className="art-image">
        <ArtMedia work={work} />
        <span className="art-number">CREATION #{number(work.id)}</span>
        <span className="art-view">
          VIEW CREATION <ArrowUpRight size={18} />
        </span>
        {work.demo && <span className="demo-tag">DEMO WORK</span>}
      </Link>
      <div className="art-info">
        <Link to={`/creation/${work.id}`}>{work.title}</Link>
        {work.process?.length ? <span>PROCESS SHARED</span> : null}
      </div>
      <div className="art-meta">
        <Link to={`/creator/${work.creator.id}`}>
          {work.creator.name} <span> / DIGITAL SELF #{number(work.creator.id)}</span>
        </Link>
        <span>
          {work.ai === "HUMAN-MADE"
            ? "HUMAN-MADE"
            : "AI " + (work.ai === "AI-ASSISTED" ? "ASSISTED" : "GENERATED")}{" "}
          <Check size={10} />
        </span>
      </div>
    </article>
  );
}
export function Notice({
  children,
  error = false,
}: {
  children: React.ReactNode;
  error?: boolean;
}) {
  return (
    <div className={`notice ${error ? "error" : ""}`} role={error ? "alert" : "status"}>
      {children}
    </div>
  );
}
export function Loading() {
  return (
    <div className="loading">
      <span className="spinner" /> Bringing creativity into view.
    </div>
  );
}
export function Protected({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  if (isPending) return <Loading />;
  if (!session)
    return (
      <div className="gate">
        <span className="eyebrow">YOUR NEXT CHAPTER</span>
        <h1>
          Make it
          <br />
          yours.
        </h1>
        <p>Create an account to publish, claim your Digital Self, and connect with creators.</p>
        <ButtonLink to="/join">JOIN MESH</ButtonLink>
        <Link to="/join?mode=signin" className="text-link">
          Already here? Sign in <ArrowRight size={14} />
        </Link>
      </div>
    );
  return <>{children}</>;
}
