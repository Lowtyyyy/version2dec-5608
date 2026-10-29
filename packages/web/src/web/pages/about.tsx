import { ButtonLink, SectionLabel } from "../components/shared";
export default function About() {
  return (
    <main>
      <section className="about-hero section">
        <div className="page-kicker">
          <span>WHY MESH EXISTS</span>
          <span>THE FUTURE IS HUMAN</span>
        </div>
        <h1>
          The AI economy
          <br />
          should belong
          <br />
          to everyone.
        </h1>
        <div className="about-intro">
          <span className="manifesto-star">✳</span>
          <p>
            AI has made extraordinary creative tools accessible to almost everyone. But where does
            the value of that creativity go?
          </p>
        </div>
      </section>
      <section className="section about-story">
        <SectionLabel n="01">A NEW LAYER</SectionLabel>
        <div className="editorial-row">
          <h2>
            The internet was
            <br />
            built around
            <br />
            platforms.
            <br />
            <span className="muted">
              This is built
              <br />
              around you.
            </span>
          </h2>
          <div className="editorial-side">
            <h3>
              Identity. Ownership.
              <br />
              Provenance. Opportunity.
            </h3>
            <p>
              Mesh is a home for the human creative economy. Use the tools you love. Bring what you
              make. Connect your creative identity with your work and the opportunities around it.
            </p>
            <p>
              We are not an AI generation tool. We are the identity, ownership-claim and marketplace
              layer around creativity.
            </p>
            <ButtonLink to="/join">MAKE YOUR PLACE</ButtonLink>
          </div>
        </div>
      </section>
      <section className="section principles">
        <SectionLabel n="02">WHAT WE BELIEVE</SectionLabel>
        {[
          [
            "Tools don’t define you.",
            "A camera. A prompt. A paintbrush. A thousand possibilities. Creativity belongs to the person, not the tool.",
          ],
          [
            "Your work needs a home.",
            "A coherent creative identity helps others discover your work, understand its story and connect with you.",
          ],
          [
            "Rights should be visible.",
            "Declare your process and the uses you allow. A creator claim is not proof of ownership; licenses and legal rights still need care.",
          ],
          [
            "Opportunity should be open.",
            "Discover independent humans. Request a license. Start a collaboration. Make new creative connections.",
          ],
        ].map(([t, p], i) => (
          <div className="principle" key={t}>
            <span>0{i + 1}</span>
            <h2>{t}</h2>
            <p>{p}</p>
          </div>
        ))}
      </section>
      <section className="section product-notes">
        <h2>An honest beginning.</h2>
        <p>
          This MVP supports accounts, public creative profiles, uploads, rights declarations,
          discovery and inquiries. It does not verify legal ownership or human identity, process
          payments, issue licenses, or provide a formal provenance certification.
        </p>
        <p>
          The demo collection uses illustrative source artworks and fictional creator metadata. Demo
          works cannot be licensed through Mesh. Member-created profiles can receive real requests
          through their inbox.
        </p>
      </section>
      <section className="closing">
        <h2>
          Make something.
          <br />
          Make it yours.
        </h2>
        <ButtonLink to="/join">CREATE YOUR DIGITAL SELF</ButtonLink>
      </section>
    </main>
  );
}
