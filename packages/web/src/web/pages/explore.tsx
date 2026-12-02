import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { useCreations, useCreators } from "../queries/creative";
import { ArtMedia, Loading, Notice, number } from "../components/shared";
import { ArcCarousel } from "../components/arc-carousel";
import "../explore.css";
import { ProfilePhoto, PortfolioLinks } from "../components/profile-presence";
import { creationCategories } from "../../shared/categories";
const categories = ["ALL", ...creationCategories];
export default function Explore() {
  const works = useCreations();
  const creators = useCreators();
  const [category, setCategory] = useState("ALL");
  const [query, setQuery] = useState("");
  const [view, setView] = useState(
    new URLSearchParams(location.search).get("view") === "creators" ? "creators" : "works",
  );
  const [licensable, setLicensable] = useState(false);
  const [region, setRegion] = useState("All locations");
  const [ai, setAi] = useState(false);
  const [aiGenerated, setAiGenerated] = useState(false);
  const matchesAi = (type: string) =>
    (!ai && !aiGenerated) ||
    (ai && type === "AI-ASSISTED") ||
    (aiGenerated && type === "AI-GENERATED");
  const rows = works.data?.filter(
    (w) =>
      !w.demo && !w.hidden && !w.creator.demo &&
      (category === "ALL" ||
        w.category === category ||
        (category === "AI" && w.ai !== "HUMAN-MADE")) &&
      (!licensable || w.commercial) &&
      matchesAi(w.ai) &&
      `${w.title} ${w.creator.name} ${w.tools} ${w.creator.disciplines}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const people = creators.data?.filter(
    (p) =>
      !p.demo &&
      `${p.name} ${p.disciplines} ${p.location}`.toLowerCase().includes(query.toLowerCase()) &&
      (region === "All locations" || p.location.includes(region)) &&
      (!licensable || p.available.toLowerCase().includes("licens")) &&
      ((!ai && !aiGenerated) || works.data?.some((w) =>
        !w.demo && !w.hidden && !w.creator.demo && w.profileId === p.id && matchesAi(w.ai))),
  );
  return (
    <main className="page explore">
      <div className="page-kicker">
        <span>THE CREATIVE MARKETPLACE FOR THE AI AGE</span>
        <span>OPEN TO POSSIBILITY ↗</span>
      </div>
      <div className="explore-heading">
        <h1>Explore what’s possible.</h1>
        <p>
          Original ideas made by humans, no matter which tools they use.
          <br />
          Find something that speaks to you.
        </p>
      </div>
      <div className="explore-toolbar">
        <div className="view-tabs">
          <button className={view === "works" ? "selected" : ""} onClick={() => setView("works")}>
            Creations
          </button>
          <button
            className={view === "creators" ? "selected" : ""}
            onClick={() => setView("creators")}
          >
            Creators
          </button>
        </div>
        <label className="search">
          <Search size={16} />
          <input
            aria-label="Search creations or creators"
            placeholder={
              view === "works"
                ? "Search work, tools, creators…"
                : "Search discipline, name, location…"
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      {view === "works" ? (
        <div className="categories">
          {categories.map((c) => (
            <button
              key={c}
              className={category === c ? "selected" : ""}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      ) : (
        <div className="creator-filters">
          <SlidersHorizontal size={16} />
          <select
            aria-label="Creator location"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
          >
            <option>All locations</option>
            <option>Europe</option>
            <option>Barcelona</option>
            <option>Berlin</option>
            <option>London</option>
          </select>
          <span>Try “design” or “photography”</span>
        </div>
      )}
      <div className="results-bar">
        <div>
          <label>
            <input
              aria-label="AI-assisted"
              type="checkbox"
              checked={ai}
              onChange={(e) => setAi(e.target.checked)}
            />{" "}
            AI-assisted
          </label>
          <label>
            <input
              aria-label="AI-generated"
              type="checkbox"
              checked={aiGenerated}
              onChange={(e) => setAiGenerated(e.target.checked)}
            />{" "}
            AI-generated
          </label>
          <label>
            <input
              aria-label="Commercial licensing"
              type="checkbox"
              checked={licensable}
              onChange={(e) => setLicensable(e.target.checked)}
            />{" "}
            Commercial licensing
          </label>
        </div>
      </div>
      {works.isLoading || creators.isLoading ? (
        <Loading />
      ) : works.error || creators.error ? (
        <Notice error>Could not load the collection. Refresh to try again.</Notice>
      ) : view === "works" ? (
        rows?.length ? (
          <ArcCarousel key={`works-${rows.map((w) => w.id).join(",")}`} label="Explore creations" singular="creation" slides={rows.map((w) => ({
            id: w.id, title: w.title, subtitle: `${w.creator.name} / ${w.category} / ${w.ai === "HUMAN-MADE" ? "Human-made" : w.ai === "AI-ASSISTED" ? "AI-assisted" : "AI-generated"}`,
            href: `/creation/${w.id}`, media: <ArtMedia work={w} />,
          }))} />
        ) : (
          <div className="empty">
            <h2>A new possibility awaits.</h2>
            <p>{works.data?.some((w) => !w.demo && !w.creator.demo)
              ? "No creations match these filters."
              : "No published creations yet. Explore the creators, or publish your first work."}</p>
            <button
              className="button"
              onClick={() => {
                setQuery("");
                setCategory("ALL");
                setLicensable(false);
                setAi(false);
                setAiGenerated(false);
              }}
            >
              RESET FILTERS
            </button>
          </div>
        )
      ) : people?.length ? (
        <ArcCarousel key={`creators-${people.map((p) => p.id).join(",")}`} label="Explore creators" singular="creator" slides={people.map((p) => {
          const image = works.data?.find((w) => !w.demo && !w.hidden && w.profileId === p.id && w.mediaType.startsWith("image/"));
          return { id: p.id, title: p.name, subtitle: `${p.disciplines} / ${p.location} / DIGITAL SELF #${number(p.id)}`,
            href: `/creator/${p.id}`, media: p.avatarUrl ? <ProfilePhoto name={p.name} url={p.avatarUrl} /> : image ? <img src={image.url} alt={`${p.name}'s work`} draggable={false} /> : <div className="creator-placeholder"><span aria-hidden="true">{p.name.trim().split(/\s+/).map((word) => word[0]).slice(0, 2).join("")}</span><p>{works.data?.some((w) => !w.demo && !w.hidden && w.profileId === p.id) ? p.disciplines : "No published work yet."}</p></div>,
            details: <PortfolioLinks links={p.portfolioLinks} />,
          };
        })} />
      ) : (
        <Notice>No creators match these filters.</Notice>
      )}
      <p className="collection-note">
        Join and publish to make this space yours.
      </p>
    </main>
  );
}
