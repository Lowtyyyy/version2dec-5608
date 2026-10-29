import { useState } from "react";
import { Link } from "wouter";
import { Search, ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { useCreations, useCreators } from "../queries/creative";
import { ArtCard, Loading, Notice, number } from "../components/shared";
const categories = [
  "ALL",
  "ART",
  "DESIGN",
  "PHOTOGRAPHY",
  "MUSIC",
  "VIDEO",
  "3D",
  "AI",
  "FASHION",
  "OTHER",
];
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
  const rows = works.data?.filter(
    (w) =>
      (category === "ALL" ||
        w.category === category ||
        (category === "AI" && w.ai !== "HUMAN-MADE")) &&
      (!licensable || w.commercial) &&
      (!ai || w.ai !== "HUMAN-MADE") &&
      `${w.title} ${w.creator.name} ${w.tools} ${w.creator.disciplines}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const people = creators.data?.filter(
    (p) =>
      `${p.name} ${p.disciplines} ${p.location}`.toLowerCase().includes(query.toLowerCase()) &&
      (region === "All locations" || p.location.includes(region)) &&
      (!licensable || p.available.toLowerCase().includes("licens")) &&
      (!ai || works.data?.some((w) => w.profileId === p.id && w.ai !== "HUMAN-MADE")),
  );
  return (
    <main className="page explore">
      <div className="page-kicker">
        <span>THE CREATIVE MARKETPLACE FOR THE AI AGE</span>
        <span>OPEN TO POSSIBILITY ↗</span>
      </div>
      <div className="explore-heading">
        <h1>
          Explore
          <br />
          <span className="muted">what’s possible.</span>
        </h1>
        <p>
          Original ideas. Independent humans.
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
        <span>
          {view === "works" ? (rows?.length ?? 0) : (people?.length ?? 0)}{" "}
          {view === "works" ? "CREATIONS" : "CREATORS"} DISCOVERED
        </span>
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
          <div className="art-grid">
            {rows.map((w) => (
              <ArtCard key={w.id} work={w} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <h2>A new possibility awaits.</h2>
            <p>No creations match these filters.</p>
            <button
              className="button"
              onClick={() => {
                setQuery("");
                setCategory("ALL");
                setLicensable(false);
                setAi(false);
              }}
            >
              RESET FILTERS
            </button>
          </div>
        )
      ) : people?.length ? (
        <div className="creator-grid">
          {people.map((p) => (
            <Link to={`/creator/${p.id}`} key={p.id} className="creator-card">
              <div className="creator-thumb">
                <img
                  src={works.data?.find((w) => w.profileId === p.id)?.url ?? "/images/arch.jpg"}
                  alt={`${p.name}'s work`}
                />
                <ArrowUpRight />
              </div>
              <span className="eyebrow">
                DIGITAL SELF #{number(p.id)}
                {p.demo ? " / DEMO" : ""}
              </span>
              <h2>{p.name}</h2>
              <p>{p.disciplines}</p>
              <span>{p.location}</span>
            </Link>
          ))}
        </div>
      ) : (
        <Notice>No creators match these filters.</Notice>
      )}
      <p className="collection-note">
        Demo profiles are fictional and cannot receive license requests. Join and publish to make
        this space yours.
      </p>
    </main>
  );
}
