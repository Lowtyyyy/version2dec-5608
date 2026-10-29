import { Link } from "wouter";
import { ArrowUpRight, ArrowDown, Check, Plus } from "lucide-react";
import { useCreations } from "../queries/creative";
import { ButtonLink, SectionLabel, ArtCard, Notice, Loading } from "../components/shared";
const collage = [
  { image: "poster", id: 4 },
  { image: "family/colour-grid", title: "Colour, in conversation" },
  { image: "blue", id: 5 },
  { image: "family/vertical-rhythm", title: "A rhythm made by hand" },
  { image: "family/interlocking", title: "Forms that connect" },
  { image: "orange", id: 6 },
  { image: "chrome", id: 1 },
  { image: "family/soft-grid", title: "Every square, a little different" },
  { image: "red", id: 2 },
];
export default function Home({
  heroOnly = false,
  hideHero = false,
}: { heroOnly?: boolean; hideHero?: boolean } = {}) {
  const works = useCreations();
  return (
    <>
      {!hideHero && (
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <i className="live-dot" /> A NEW HOME FOR HUMAN CREATIVITY
            </span>
            <h1>
              CREATE.
              <br />
              OWN.
              <br />
              <span>EARN.</span>
            </h1>
            <div className="hero-sub">
              <h2>
                Your creativity,
                <br />
                in the AI age.
              </h2>
              <p>
                Use any tool. Create anything.
                <br />
                Bring your work to Mesh. Share your rights. Open new opportunities.
              </p>
            </div>
            <div className="hero-actions">
              <ButtonLink to="/join">CREATE YOUR DIGITAL SELF</ButtonLink>
              <Link className="text-link" to="/explore">
                Explore creations <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
          <div className="hero-gallery">
            <div className="gallery-grid">
              {collage.map((a, i) =>
                a.id ? (
                  <Link to={`/creation/${a.id}`} key={a.image} className={`gallery-tile tile-${i}`}>
                    <img
                      src={`/images/${a.image}.jpg`}
                      alt={`Illustrative creative exploration ${i + 1}`}
                    />
                    <div>
                      <span>CREATION #{String(a.id).padStart(6, "0")}</span>
                      <span>ILLUSTRATIVE DEMO WORK ↗</span>
                    </div>
                  </Link>
                ) : (
                  <div key={a.image} className={`gallery-tile family-tile tile-${i}`}>
                    <img src={`/images/${a.image}.jpg`} alt={`${a.title} — original painting`} />
                    <div>
                      <span>ORIGINAL PAINTING</span>
                      <span>PAINTING / VISUAL INSPIRATION</span>
                    </div>
                  </div>
                ),
              )}
            </div>
            <div className="gallery-marker">
              <span className="marker-star">✳</span>
              <span>
                MADE BY HUMANS.
                <br />
                WITH POSSIBILITIES.
              </span>
            </div>
            <span className="gallery-caption">ORIGINAL PAINTINGS / ALONGSIDE DEMO WORKS</span>
          </div>
          <div className="hero-bottom">
            <span>CREATE → OWN → SHARE → LICENSE → SELL</span>
            <span>
              SCROLL TO DISCOVER <ArrowDown size={12} />
            </span>
          </div>
        </section>
      )}
      {!heroOnly && (
        <>
          <section className="tools-strip">
            <span>
              YOUR TOOLS.
              <br />
              YOUR RULES.
            </span>
            <div>ChatGPT</div>
            <div>Midjourney</div>
            <div>Runway</div>
            <div>ElevenLabs</div>
            <div>Photoshop</div>
            <div>Blender</div>
            <div>
              Camera <Plus size={15} />
            </div>
          </section>
          <section className="belong section">
            <SectionLabel n="01">A PLACE TO BELONG</SectionLabel>
            <div className="editorial-row">
              <h2>
                You already have
                <br />
                the tools.
                <br />
                <span className="muted">
                  Now own what
                  <br />
                  you create.
                </span>
              </h2>
              <div className="editorial-side">
                <span className="small-star">✳</span>
                <h3>
                  AI gave everyone new creative tools.
                  <br />
                  But where does your creativity belong?
                </h3>
                <p>
                  Mesh is not another generation tool. It connects your identity, your creations and
                  your rights—so the value of your work can lead back to you.
                </p>
                <Link className="text-link" to="/about">
                  Meet the human creative economy <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
            <div className="process">
              {[
                "IDENTITY",
                "CREATE / PUBLISH",
                "OWN / CONTROL",
                "OPPORTUNITIES",
                "COLLABORATE",
              ].map((t, i) => (
                <div key={t}>
                  <span>0{i + 1}</span>
                  <strong>{t}</strong>
                  {i < 4 && <ArrowUpRight size={22} />}
                </div>
              ))}
            </div>
          </section>
          <section className="featured section">
            <SectionLabel n="02">CREATIVITY, OUT IN THE WORLD</SectionLabel>
            <div className="section-title">
              <h2>
                Not just made.
                <br />
                Made yours.
              </h2>
              <ButtonLink to="/explore" secondary>
                EXPLORE ALL CREATIONS
              </ButtonLink>
            </div>
            {works.isLoading ? (
              <Loading />
            ) : works.error ? (
              <Notice error>{works.error.message}</Notice>
            ) : (
              <div className="art-grid home-art">
                {works.data?.slice(0, 3).map((w) => (
                  <ArtCard key={w.id} work={w} />
                ))}
              </div>
            )}
            <p className="collection-note">
              A curated demo collection. Artwork is illustrative; creator identities and licensing
              metadata are fictional.
            </p>
          </section>
          <section id="digital-self" className="identity section">
            <SectionLabel n="03">YOUR DIGITAL SELF</SectionLabel>
            <div className="identity-layout">
              <div>
                <h2>
                  This is you.
                  <br />
                  <span className="muted">Not an algorithm.</span>
                </h2>
                <p>
                  A creative identity that connects who you are
                  <br />
                  with everything you make.
                </p>
                <ButtonLink to="/join">CREATE YOUR DIGITAL SELF</ButtonLink>
                <div className="identity-features">
                  <div>
                    <span>IDENTITY</span>
                    <p>Name. Voice. Creative profile.</p>
                  </div>
                  <div>
                    <span>CREATIONS</span>
                    <p>Your work, collected in one place.</p>
                  </div>
                  <div>
                    <span>RIGHTS</span>
                    <p>Usage preferences. AI disclosure. Your terms.</p>
                  </div>
                  <div>
                    <span>ECONOMY</span>
                    <p>Licensing inquiries. New creative opportunities.</p>
                  </div>
                  <div>
                    <span>CONNECTIONS</span>
                    <p>Direct conversations with future collaborators.</p>
                  </div>
                </div>
              </div>
              <Link to="/creator/1" className="identity-card">
                <div className="id-card-top">
                  <span>DIGITAL SELF #{"000001"}</span>
                  <ArrowUpRight size={19} />
                </div>
                <div className="id-visual">
                  <img src="/images/chrome.jpg" alt="Tom’s illustrative creative identity" />
                  <span>✳</span>
                </div>
                <div className="id-name">
                  <h3>Tom</h3>
                  <span>BARCELONA / EUROPE</span>
                </div>
                <p>Designer · Music · Visuals</p>
                <div className="id-status">
                  <i className="live-dot" /> HUMAN CREATIVITY. DIGITAL POSSIBILITY.
                </div>
                <div className="id-stats">
                  <div>
                    <strong>02</strong>
                    <span>CREATIONS</span>
                  </div>
                  <div>
                    <strong>03</strong>
                    <span>DISCIPLINES</span>
                  </div>
                  <div>
                    <strong>∞</strong>
                    <span>POSSIBILITIES</span>
                  </div>
                </div>
                <span className="id-demo">ILLUSTRATIVE DIGITAL SELF / DEMO PROFILE</span>
              </Link>
            </div>
          </section>
          <section className="creation-layer section">
            <SectionLabel n="04">CREATION DNA / THE RIGHTS LAYER</SectionLabel>
            <div className="layer-layout">
              <div className="layer-copy">
                <h2>
                  Every creation
                  <br />
                  has a story.
                  <br />
                  <span className="muted">And its own terms.</span>
                </h2>
                <p>
                  Who made it. How it was made. What it can be used for. Put the important details
                  alongside the work, not in the small print.
                </p>
                <div className="dna-options">
                  <span>HUMAN-CREATED</span>
                  <span>AI-ASSISTED</span>
                  <span>AI-GENERATED</span>
                </div>
                <p>
                  Disclose the tools you used. Declare the rights you hold. Let people understand
                  what they can request—and which uses are off limits.
                </p>
                <ButtonLink to="/create">GIVE YOUR WORK CONTEXT</ButtonLink>
              </div>
              <div className="rights-specimen">
                <div className="specimen-head">
                  <span>CREATION #008231</span>
                  <span>ILLUSTRATIVE EXAMPLE</span>
                </div>
                <div className="specimen-work">
                  <img
                    src="/images/chrome.jpg"
                    alt="Illustrative chrome sculpture for the Creation DNA example"
                    loading="lazy"
                  />
                  <div>
                    <span>CREATION DNA</span>
                    <h3>Form, reimagined.</h3>
                    <p>By Tom / Digital Self #004821</p>
                    <span className="dna-tag">AI-ASSISTED</span>
                    <p>Midjourney · Photoshop</p>
                  </div>
                </div>
                <div className="specimen-rights">
                  <div>
                    <span>PERSONAL USE</span>
                    <strong>€10</strong>
                  </div>
                  <div>
                    <span>COMMERCIAL USE</span>
                    <strong>€250</strong>
                  </div>
                  <div>
                    <span>EXCLUSIVE RIGHTS</span>
                    <strong>€1,500</strong>
                  </div>
                  <div>
                    <span>AI TRAINING</span>
                    <strong>Not permitted</strong>
                  </div>
                  <div>
                    <span>REMIX</span>
                    <strong>10% royalty / planned</strong>
                  </div>
                </div>
                <p className="specimen-note">
                  A vision of the Rights Layer, not an offer to buy. Creator, tools and prices are
                  fictional. Today, Mesh supports declared usage preferences and direct inquiries;
                  agreements happen outside the platform. Royalties are planned.
                </p>
              </div>
            </div>
            <p className="collection-note">
              Creator-declared information, not verification of ownership or a certificate of
              authenticity.
            </p>
          </section>
          <section className="manifesto">
            <SectionLabel n="05">WHY THIS EXISTS</SectionLabel>
            <div className="manifesto-heading">
              <span>
                THE FUTURE IS NOT
                <br />
                SOMEONE ELSE’S.
              </span>
              <h2>
                The AI economy
                <br />
                should belong
                <br />
                to <em>everyone.</em>
              </h2>
            </div>
            <div className="manifesto-bottom">
              <span className="manifesto-star">✳</span>
              <div>
                <p>
                  The internet was built around platforms.
                  <br />
                  The AI era needs a new layer:
                </p>
                <h3>
                  Identity. Ownership.
                  <br />
                  Transparency. Opportunity.
                </h3>
                <p>
                  Everyone should be able to create with the tools of the future—and participate in
                  the value they create.
                </p>
                <ButtonLink to="/about" secondary>
                  WHY WE’RE HERE
                </ButtonLink>
              </div>
            </div>
          </section>
          <section id="creative-connections" className="brands section">
            <SectionLabel n="06">YOUR WORK. YOUR OPPORTUNITIES.</SectionLabel>
            <div className="editorial-row">
              <h2>
                Extraordinary work.
                <br />
                Real humans
                <br />
                behind it.
              </h2>
              <div className="editorial-side">
                <h3>
                  For brands. For agencies.
                  <br />
                  For your next big idea.
                </h3>
                <p>
                  Discover creators by discipline, location and how they create. See their work and
                  usage preferences. Send a licensing or collaboration inquiry directly to the human
                  behind it.
                </p>
                <ButtonLink to="/explore?view=creators">DISCOVER CREATORS</ButtonLink>
              </div>
            </div>
            <div className="opportunity-stages">
              <div>
                <span className="eyebrow">
                  <i className="live-dot" /> ON MESH TODAY
                </span>
                <h3>
                  Be discovered.
                  <br />
                  Start a conversation.
                </h3>
                <p>
                  Publish a creative universe. Make your preferences visible. Receive licensing and
                  collaboration requests in your inbox.
                </p>
              </div>
              <div>
                <span className="eyebrow">THE ROAD AHEAD / PLANNED</span>
                <h3>
                  More ways to earn.
                  <br />
                  More ways to connect.
                </h3>
                <p>
                  Direct sales, commissions, remix royalties and brand-opportunity matching. A
                  future where your work can keep opening doors.
                </p>
              </div>
            </div>
            <p className="collection-note">
              Mesh does not process payments or issue licenses today. Inquiries are the first step;
              creators and clients agree terms directly. Planned features are not yet available.
            </p>
          </section>
          <section className="first section">
            <SectionLabel n="07">AN OPEN INVITATION</SectionLabel>
            <div className="first-top">
              <h2>
                The first
                <br />
                1,000<span>↗</span>
              </h2>
              <div>
                <p>
                  The first 1,000 humans building
                  <br />
                  the creative economy of the AI age.
                </p>
                <p className="muted">Not followers. Founding creatives.</p>
                <ButtonLink to="/join">CLAIM YOUR DIGITAL SELF</ButtonLink>
              </div>
            </div>
            <div className="number-wall">
              {Array.from({ length: 40 }, (_, i) => (
                <Link
                  to={i < 3 ? `/creator/${i + 1}` : "/join"}
                  key={i}
                  className={i < 3 ? "claimed" : ""}
                >
                  #{String(i + 1).padStart(4, "0")}
                  {i < 3 && <Check size={11} />}
                </Link>
              ))}
            </div>
            <div className="wall-foot">
              <span>YOUR PLACE IN SOMETHING NEW.</span>
              <span>ILLUSTRATIVE FOUNDING WALL / OPEN FOR YOU ↗</span>
            </div>
          </section>
          <section className="closing">
            <span className="eyebrow">MAKE SOMETHING. MAKE IT YOURS.</span>
            <h2>
              Create with any tool.
              <br />
              Own what you make.
            </h2>
            <ButtonLink to="/join">THIS IS WHERE YOU BELONG</ButtonLink>
          </section>
        </>
      )}
    </>
  );
}
