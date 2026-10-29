import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import "../mesh-landing.css";
import "../mesh-editorial.css";
import "../mesh-consolidated.css";
import "../mesh-prologue.css";
import "../mesh-photographic.css";
import "../mesh-urbanist.css";
import "../mesh-direct-home.css";

function Prologue() {
  const enter = () => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("mesh-home")?.scrollIntoView({
      behavior: reduced ? "instant" : "smooth",
      block: "start",
    });
  };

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
        onClick={enter}
        aria-label="Continue to Own Connect Earn"
      />
    </div>
  );
}

export function MeshLandingContent() {
  return (
    <main className="mesh-new-landing" id="mesh-home">
      <div className="mesh-home-manifesto">
        <img className="mesh-home-background" src="/images/mesh-home-aura.jpg" alt="" />
      <div className="mesh-new-masthead">
        <span>MESH®</span>
        <span>A NEW HOME FOR HUMAN CREATIVITY</span>
      </div>
      <div className="mesh-new-intro">
        <h1>
          OWN
          <br />
          CONNECT
          <br />
          <span>EARN</span>
        </h1>
        <div className="mesh-new-manifesto">
          <p className="mesh-new-promise">
            MESH is the platform to OWN your creativity and CONNECT with the people who value it.
          </p>
          <h2>
            AI CAN MAKE ALMOST ANYTHING.
            <br />
            THE HUMAN BEHIND IT MAKES THE DIFFERENCE.
          </h2>
          <p className="mesh-new-human">
            You are no longer the data. By joining MESH, you reclaim control over your creativity.
          </p>
        </div>
        <div className="mesh-new-invitation">
          <p>
            We're just getting started. Whether you're here to create or discover creativity, join
            the movement to put identity, trust and value back in the hands of the people behind
            the work.
          </p>
          <p>NO FEES &amp; NO CREDIT CARD REQUIRED</p>
          <p>Choose your path below.</p>
        </div>
      </div>
      </div>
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
            Establish your Identity. Bring all your work together. Define how your work can be
            licensed. Protect your creation.
            <br />
            OWN YOUR IDENTITY &amp; PROTECT YOUR LIKENESS IN THE AGE OF AI.
          </p>
          <p>
            Be among the first to join MESH. Together, we are building towards a future where
            creators have legal and technological tools to defend their identity, protect their
            work and decide how it's used.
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
      <Prologue />
      <MeshLandingContent />
    </div>
  );
}
