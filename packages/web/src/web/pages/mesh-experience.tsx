import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X, Bookmark, ArrowLeft } from "lucide-react";
import "../mesh-experience.css";

type Piece = {
  id: string;
  title: string;
  image: string;
  discipline: string;
  creator: string;
  family?: boolean;
  description: string;
  x: number;
  y: number;
  width: number;
  rotate: number;
};
const pieces: Piece[] = [
  {
    id: "00124",
    title: "CHROMATIC STUDY / 01",
    image: "family/interlocking",
    discipline: "ART",
    creator: "From the founder's family",
    family: true,
    description:
      "Colour becomes architecture. Interlocking planes of blue, red and yellow find their own balance. A painting from the founder’s family, brought into this digital exhibition.",
    x: 9,
    y: 8,
    width: 21,
    rotate: -6,
  },
  {
    id: "00125",
    title: "SOFT MACHINES",
    image: "orange",
    discipline: "3D",
    creator: "Alex / Digital Self #000003",
    description:
      "An illustrative exploration of translucent forms. Somewhere between a digital object and a movement caught in time.",
    x: 67,
    y: 3,
    width: 23,
    rotate: 8,
  },
  {
    id: "00126",
    title: "A RHYTHM MADE BY HAND",
    image: "family/vertical-rhythm",
    discipline: "ART",
    creator: "From the founder's family",
    family: true,
    description:
      "Vertical fields of colour, with the human mark still visible. A tactile counterpoint to the digital world.",
    x: 41,
    y: 25,
    width: 12,
    rotate: 3,
  },
  {
    id: "00127",
    title: "AFTER THE OBJECT",
    image: "chrome",
    discipline: "3D",
    creator: "Tom / Digital Self #000001",
    description:
      "A fictional demo study in material, reflection and unexpected form. What happens when the familiar becomes something else?",
    x: 72,
    y: 51,
    width: 20,
    rotate: -5,
  },
  {
    id: "00128",
    title: "EVERY SQUARE, DIFFERENT",
    image: "family/soft-grid",
    discipline: "ART",
    creator: "From the founder's family",
    family: true,
    description:
      "A grid that refuses to be mechanical. Subtle textures and imperfect colour give every square its own identity.",
    x: 12,
    y: 62,
    width: 22,
    rotate: 5,
  },
  {
    id: "00129",
    title: "OTHER POSSIBILITIES",
    image: "blue",
    discipline: "DESIGN",
    creator: "Maya / Digital Self #000002",
    description:
      "An illustrative visual experiment in colour and impossible geometry. Part of our curated prototype collection.",
    x: 43,
    y: 75,
    width: 17,
    rotate: -8,
  },
];
const disciplines = [
  "ART",
  "DESIGN",
  "MUSIC",
  "PHOTOGRAPHY",
  "VIDEO",
  "3D",
  "WRITING",
  "AI EXPERIMENTS",
  "OTHER",
];

export default function MeshExperience() {
  const [active, setActive] = useState<Piece | null>(null);
  const [view, setView] = useState("story");
  const [saved, setSaved] = useState<string[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [step, setStep] = useState(-1);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [upload, setUpload] = useState("");
  const [image, setImage] = useState("");
  const [ai, setAi] = useState("Human-created");
  const detail = useRef<HTMLDialogElement>(null);
  const onboarding = useRef<HTMLDialogElement>(null);
  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  const open = (piece: Piece) => {
    setActive(piece);
    setView("story");
    detail.current?.showModal();
  };
  const start = () => {
    setStep(-1);
    onboarding.current?.showModal();
  };
  const rows = pieces.filter(
    (p) =>
      (filter === "ALL" ||
        p.discipline === filter ||
        (filter === "SAVED" && saved.includes(p.id))) &&
      `${p.title} ${p.discipline} ${p.creator}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <main className="mesh-experience">
      <Opening scrollTo={scrollTo} start={start} />
      <section id="universe" className="mesh-universe">
        <div className="mesh-universe-heading">
          <span>[ 01 / THE LIVING COMPOSITION ]</span>
          <h2>
            Nothing exists
            <br />
            <em>in isolation.</em>
          </h2>
          <p>
            Follow a form. Find a human.
            <br />
            See where it takes you.
          </p>
        </div>
        <div className="mesh-discovery">
          <label>
            <span>WHAT ARE YOU LOOKING FOR?</span>
            <input
              aria-label="Search the creative universe"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="A colour. A discipline. Something new."
            />
          </label>
          <div className="mesh-filters">
            {["ALL", "ART", "DESIGN", "3D", "SAVED"].map((f) => (
              <button
                key={f}
                className={filter === f ? "selected" : ""}
                onClick={() => setFilter(f)}
              >
                {f}
                {f === "SAVED" ? ` (${saved.length})` : ""}
              </button>
            ))}
          </div>
        </div>
        <div className={`mesh-constellation ${filter !== "ALL" || query ? "is-filtered" : ""}`}>
          <svg
            className="mesh-connections"
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M200 200 Q500 50 790 140 M200 200 Q220 550 460 470 M460 470 Q600 420 810 650 M460 470 Q180 420 230 820 M230 820 Q400 920 520 900" />
            <circle cx="460" cy="470" r="5" />
            <circle cx="200" cy="200" r="4" />
          </svg>
          {rows.map((p, i) => (
            <button
              key={p.id}
              className={`mesh-piece piece-${p.id}`}
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.width}%`,
                transform: `rotate(${p.rotate}deg)`,
                animationDelay: `${i * -1.8}s`,
              }}
              onClick={() => open(p)}
              aria-label={`Explore ${p.title}`}
            >
              <img src={`/images/${p.image}.jpg`} alt={p.title} loading="lazy" />
              <span className="mesh-piece-index">
                {p.family ? "FROM THE FOUNDER'S FAMILY" : `CREATION #${p.id}`}
              </span>
              <span className="mesh-piece-reveal">
                <strong>{p.title}</strong>
                <span>{p.creator}</span>
                <span>
                  {p.family ? "HUMAN-CREATED / PAINTING" : "ILLUSTRATIVE DEMO"}{" "}
                  <ArrowUpRight size={14} />
                </span>
              </span>
            </button>
          ))}
          {!rows.length && (
            <div className="mesh-no-results">
              Nothing here yet.
              <br />
              <button
                onClick={() => {
                  setQuery("");
                  setFilter("ALL");
                }}
              >
                Explore everything ↗
              </button>
            </div>
          )}
          {filter === "ALL" && !query && (
            <>
              <span className="mesh-thread thread-a">COLOUR ↔ FORM</span>
              <span className="mesh-thread thread-b">HUMAN MARK ↔ DIGITAL POSSIBILITY</span>
              <span className="mesh-node-label">● AN IDEA CAN GO ANYWHERE.</span>
            </>
          )}
        </div>
        <div className="mesh-universe-foot">
          <span>CURATED THEMATIC CONNECTIONS / VISUAL PROTOTYPE</span>
          <span>FAMILY PAINTINGS + FICTIONAL DEMO WORKS</span>
        </div>
      </section>
      <section id="portals" className="mesh-portals">
        <div className="mesh-section-meta">
          <span>[ 02 / CHOOSE YOUR ENTRY POINT ]</span>
          <span>ONE UNIVERSE. YOUR WAY IN.</span>
        </div>
        <div className="mesh-portal-pair">
          <button className="mesh-portal portal-create" onClick={start}>
            <span className="portal-orbit" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="portal-number">01 / MAKE</span>
            <h2>
              I make
              <br />
              <em>things.</em>
            </h2>
            <p>
              Create your identity.
              <br />
              Put your creativity in motion.
            </p>
            <span className="portal-cta">
              CREATE YOUR DIGITAL SELF <ArrowUpRight />
            </span>
          </button>
          <button
            className="mesh-portal portal-explore"
            onClick={() => {
              setFilter("ALL");
              setQuery("");
              scrollTo("universe");
            }}
          >
            <span className="portal-orbit" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="portal-number">02 / FIND</span>
            <h2>
              I'm looking
              <br />
              for <em>something.</em>
            </h2>
            <p>
              Discover the work. Find your people.
              <br />
              Make something happen.
            </p>
            <span className="portal-cta">
              EXPLORE THE MESH <ArrowUpRight />
            </span>
          </button>
        </div>
      </section>
      <section className="mesh-statement">
        <span>[ A NEW IDENTITY FOR CREATIVITY ]</span>
        <h2>
          You are more
          <br />
          than <em>data.</em>
          <br />
          You are a creator.
        </h2>
        <div>
          <p>
            Your creativity belongs in the future.
            <br />
            Your identity should belong to you.
          </p>
          <button onClick={start}>
            CLAIM YOUR DIGITAL SELF <ArrowUpRight size={18} />
          </button>
        </div>
      </section>
      <footer className="mesh-footer">
        <span>MESH<span className="mesh-logo-symbol">✳</span></span>
        <p>A network of people, ideas and possibilities.</p>
        <span>VISUAL PROTOTYPE / NO LIVE TRANSACTIONS</span>
      </footer>

      <dialog ref={detail} className="mesh-dialog" aria-label="Creation detail preview">
        {active && (
          <div className="mesh-detail">
            <button
              className="mesh-close"
              aria-label="Close creation detail"
              onClick={() => detail.current?.close()}
            >
              <X />
            </button>
            <div className="mesh-detail-art">
              <img src={`/images/${active.image}.jpg`} alt={active.title} />
              <span>
                {active.family ? "From the founder's family" : "Illustrative demo artwork"}
              </span>
            </div>
            <div className="mesh-detail-copy">
              <span className="mesh-mono">
                {active.family ? "FAMILY COLLECTION / PAINTING" : `CREATION #${active.id} / DEMO`}
              </span>
              <h2>{active.title}</h2>
              <p>{active.description}</p>
              <button
                className="mesh-creator-link"
                onClick={() => setView(view === "creator" ? "story" : "creator")}
              >
                {active.creator}
                <ArrowUpRight size={18} />
              </button>
              {view === "creator" && (
                <div className="mesh-demo-message">
                  {active.family
                    ? "Original paintings supplied by the founder’s family. Displayed as visual inspiration, not offered for licensing."
                    : "A fictional Digital Self in this prototype. Identity, work and creative connections come together here."}
                </div>
              )}
              <dl>
                <div>
                  <dt>DISCIPLINE</dt>
                  <dd>{active.discipline}</dd>
                </div>
                <div>
                  <dt>CREATION DNA</dt>
                  <dd>{active.family ? "Human-created" : "Not verified / demo"}</dd>
                </div>
                <div>
                  <dt>USAGE</dt>
                  <dd>
                    {active.family ? "Inspiration only" : "Illustrative licensing preferences"}
                  </dd>
                </div>
              </dl>
              {!active.family && (
                <button className="mesh-primary" onClick={() => setView("request")}>
                  REQUEST A LICENSE <ArrowUpRight size={17} />
                </button>
              )}
              {view === "request" && (
                <div className="mesh-demo-message">
                  Preview only. No request was sent. A live flow would let you discuss usage,
                  attribution and terms directly with the creator.
                </div>
              )}
              <button
                className="mesh-save"
                onClick={() =>
                  setSaved(
                    saved.includes(active.id)
                      ? saved.filter((id) => id !== active.id)
                      : [...saved, active.id],
                  )
                }
              >
                <Bookmark size={16} fill={saved.includes(active.id) ? "currentColor" : "none"} />
                {saved.includes(active.id)
                  ? "SAVED TO THIS SESSION"
                  : "SAVE FOR LATER / SESSION ONLY"}
              </button>
              <div className="mesh-related">
                <span>FOLLOW THE COLOUR / CURATED CONNECTION</span>
                {pieces
                  .filter((p) => p.id !== active.id && p.discipline === active.discipline)
                  .slice(0, 2)
                  .map((p) => (
                    <button onClick={() => open(p)} key={p.id}>
                      <img src={`/images/${p.image}.jpg`} alt={p.title} />
                      <ArrowUpRight size={16} />
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </dialog>

      <dialog
        ref={onboarding}
        className="mesh-dialog mesh-onboarding"
        aria-label="Digital Self visual preview"
      >
        <div className="mesh-onboard-inner">
          <button
            className="mesh-close"
            aria-label="Close Digital Self preview"
            onClick={() => onboarding.current?.close()}
          >
            <X />
          </button>
          <span className="mesh-mono">
            DIGITAL SELF / INTERACTIVE PREVIEW / NOTHING IS PUBLISHED
          </span>
          {step === -1 ? (
            <>
              <h2>
                You are more
                <br />
                than data.
                <br />
                <em>You are a creator.</em>
              </h2>
              <p>
                We believe the people behind creativity deserve a place of their own. A place to
                establish an identity, bring creations together and communicate how their work can
                be used.
              </p>
              <p>Welcome to MESH.</p>
              <button className="mesh-primary" onClick={() => setStep(0)}>
                CLAIM YOUR DIGITAL SELF <ArrowUpRight size={17} />
              </button>
            </>
          ) : step < 3 ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStep(step + 1);
              }}
            >
              <div className="mesh-step-track">
                {["IDENTITY", "UNIVERSE", "CREATION"].map((s, i) => (
                  <span key={s} className={i === step ? "current" : ""}>
                    0{i + 1} / {s}
                  </span>
                ))}
              </div>
              <h2>
                {["Establish your identity.", "Define your universe.", "Bring your work."][step]}
              </h2>
              {step === 0 && (
                <>
                  <label>
                    CREATOR NAME
                    <input
                      aria-label="Creator name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="What should we call you?"
                    />
                  </label>
                  <label>
                    USERNAME
                    <input
                      aria-label="Username"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Your place in the network"
                    />
                  </label>
                  <label>
                    LOCATION / OPTIONAL
                    <input aria-label="Location" placeholder="Somewhere on Earth" />
                  </label>
                </>
              )}
              {step === 1 && (
                <>
                  <p>Creativity doesn't fit in one box. Choose your worlds.</p>
                  <div className="mesh-discipline-picker">
                    {disciplines.map((d) => (
                      <button
                        type="button"
                        key={d}
                        className={selected.includes(d) ? "selected" : ""}
                        onClick={() =>
                          setSelected(
                            selected.includes(d)
                              ? selected.filter((s) => s !== d)
                              : [...selected, d],
                          )
                        }
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <label className="mesh-upload">
                    {upload || "DROP YOUR FIRST CREATION INTO THE MESH ↗"}
                    <input
                      aria-label="Choose creation image"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setUpload(f.name);
                          const reader = new FileReader();
                          reader.onload = () => setImage(String(reader.result));
                          reader.readAsDataURL(f);
                        }
                      }}
                    />
                  </label>
                  <label>
                    TITLE
                    <input
                      aria-label="Creation title"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Give it a name"
                    />
                  </label>
                  <label>
                    CREATION DNA
                    <select
                      aria-label="Creation DNA"
                      value={ai}
                      onChange={(e) => setAi(e.target.value)}
                    >
                      <option>Human-created</option>
                      <option>AI-assisted</option>
                      <option>AI-generated</option>
                    </select>
                  </label>
                  <label>
                    DESCRIPTION / ATTRIBUTION
                    <textarea
                      aria-label="Description and attribution"
                      placeholder="The story, tools and credit behind the work"
                    />
                  </label>
                  <label>
                    USAGE PREFERENCE
                    <select aria-label="Usage preference">
                      <option>Contact me to discuss usage</option>
                      <option>Personal use only</option>
                      <option>Commercial licensing inquiries welcome</option>
                      <option>Not available for licensing</option>
                    </select>
                  </label>
                  <p className="mesh-fine-print">
                    Local preview only. Files never leave your browser. A Digital Self does not
                    prove legal ownership or prevent AI training.
                  </p>
                </>
              )}
              <div className="mesh-onboard-actions">
                <button type="button" onClick={() => setStep(step - 1)}>
                  <ArrowLeft size={16} /> BACK
                </button>
                <button className="mesh-primary" type="submit">
                  {step === 2 ? "PREVIEW YOUR DIGITAL SELF" : "CONTINUE"}
                  <ArrowUpRight size={16} />
                </button>
              </div>
            </form>
          ) : (
            <div className="mesh-identity-preview">
              <span className="mesh-identity-symbol">✳</span>
              <h2>{name || "Your Digital Self"}</h2>
              <span>@{username} / DIGITAL SELF #PREVIEW</span>
              <p>{selected.join(" / ") || "A creative universe, yours to define."}</p>
              {image && <img src={image} alt={title || "Your local creation preview"} />}
              <h3>{title}</h3>
              <span>{ai}</span>
              <p>
                IDENTITY ENVISIONED.
                <br />
                CREATION CONNECTED.
                <br />
                WELCOME TO THE MESH.
              </p>
              <p className="mesh-fine-print">
                Session-only visual demo. No public profile, account or upload was created.
              </p>
              <button
                className="mesh-primary"
                onClick={() => {
                  onboarding.current?.close();
                  scrollTo("universe");
                }}
              >
                EXPLORE THE NETWORK <ArrowUpRight size={16} />
              </button>
            </div>
          )}
        </div>
      </dialog>
    </main>
  );
}
export function Opening({
  scrollTo,
  start,
  children,
  prologue,
}: {
  scrollTo: (id: string) => void;
  start: () => void;
  children?: React.ReactNode;
  prologue?: React.ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (!section.current) return;
      const progress = reduced.matches
        ? 0
        : Math.max(
            0,
            Math.min(prologue ? 5 : 4, -section.current.getBoundingClientRect().top / innerHeight),
          );
      const offset = prologue ? 1 : 0;
      const clamp = (value: number) => Math.max(0, Math.min(1, value));
      const intro = prologue ? clamp(progress / 0.95) : 1;
      const logoAppear = prologue ? clamp((progress - 0.48) / 0.42) : 1;
      section.current.style.setProperty("--prologue-progress", String(intro));
      section.current.style.setProperty("--logo-appear", String(logoAppear));
      section.current.classList.toggle("logo-active", !prologue || logoAppear > 0.9);
      section.current.style.setProperty(
        "--reveal",
        String(clamp((progress - offset - 0.12) / 0.45)),
      );
      section.current.style.setProperty(
        "--zoom",
        String(1.08 - Math.max(0, progress - offset) * 0.08),
      );
      section.current.style.setProperty(
        "--second-reveal",
        String(clamp((progress - offset - 0.8) / 0.5)),
      );
      section.current.style.setProperty(
        "--third-reveal",
        String(clamp((progress - offset - 1.65) / 0.5)),
      );
      const homeReveal = clamp((progress - offset - 2.5) / 0.75);
      section.current.style.setProperty("--home-reveal", String(homeReveal));
      section.current.classList.toggle("home-active", homeReveal > 0.95);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [prologue]);
  return (
    <section
      ref={section}
      id="entrance"
      className={`heat-opening${prologue ? " has-prologue" : ""}`}
    >
      <div className="heat-stage">
        <div className="heat-art" aria-hidden="true">
          <img src="/images/family/interlocking.jpg" alt="" />
          <div className="heat-art-shade" />
        </div>
        <div className="heat-extra-art heat-second-art" aria-hidden="true">
          <img src="/images/family/impasto-clean.jpg" alt="" />
          <div className="heat-art-shade" />
        </div>
        <div className="heat-extra-art heat-third-art" aria-hidden="true">
          <img src="/images/family/concentric-clean.jpg" alt="" />
          <div className="heat-art-shade" />
        </div>
        {prologue}
        <nav className="heat-nav" aria-label="Opening navigation">
          <button onClick={() => scrollTo("entrance")}>MESH<span className="mesh-logo-symbol">™</span></button>
          <div>
            <button onClick={() => scrollTo("universe")}>EXPLORE</button>
            <button onClick={start}>OWN</button>
            <button onClick={() => scrollTo("portals")}>CONNECT</button>
          </div>
          <span>©2026</span>
        </nav>
        <button
          className="heat-logo"
          aria-label="Enter the Mesh"
          onClick={() => scrollTo("universe")}
        >
          {prologue && <span className="heat-enter-label">enter the</span>}
          mesh<span className="heat-trademark mesh-logo-symbol">™</span>
        </button>
        {!prologue && (
          <button className="heat-caption" onClick={() => scrollTo("universe")}>
            <span>ENTER</span> THE MESH.
          </button>
        )}
        {children && <div className="heat-home-reveal">{children}</div>}
      </div>
    </section>
  );
}
