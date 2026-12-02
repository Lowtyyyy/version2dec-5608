import { useState } from "react";
import { useParams } from "wouter";
import { ArrowUpRight, MapPin } from "lucide-react";
import { useProfile, useCreations } from "../queries/creative";
import { ArtCard, Loading, Notice, number } from "../components/shared";
import { RequestDialog } from "../components/request-dialog";
import { ProfilePhoto, PortfolioLinks } from "../components/profile-presence";
import { PublicProcess } from "../components/process-chapters";
export default function Creator() {
  const { id } = useParams<{ id: string }>();
  const profile = useProfile(Number(id));
  const works = useCreations();
  const [dialog, setDialog] = useState(false);
  if (profile.isLoading || works.isLoading) return <Loading />;
  if (profile.error || !profile.data)
    return (
      <main className="page">
        <Notice error>Creator not found.</Notice>
      </main>
    );
  const p = profile.data;
  const creations = works.data?.filter((w) => w.profileId === p.id) ?? [];
  return (
    <main className="page creator-page">
      <div className="page-kicker">
        <span>DIGITAL SELF #{number(p.id)}</span>
        <span>{p.demo ? "ILLUSTRATIVE DEMO PROFILE" : "INDEPENDENT CREATIVE"}</span>
      </div>
      <div className="creator-heading">
        <div className="creator-public-identity">
          <ProfilePhoto name={p.name} url={p.avatarUrl} />
          <div>
          <h1>
            {p.name}
            <span>✳</span>
          </h1>
          <p>{p.disciplines}</p>
          <span className="creator-location">
            <MapPin size={13} />
            {p.location}
          </span>
          </div>
        </div>
        <div>
          <div className="creator-stats">
            <strong>{String(creations.length).padStart(2, "0")}</strong>
            <span>PUBLISHED CREATIONS</span>
          </div>
          <button className="button" onClick={() => setDialog(true)}>
            WORK WITH {p.name.toUpperCase()} <ArrowUpRight size={17} />
          </button>
        </div>
      </div>
      <div className="profile-about">
        <div>
          <span className="eyebrow">ABOUT</span>
          <p>{p.bio || "Making a place for creativity."}</p>
        </div>
        <div>
          <span className="eyebrow">AVAILABLE FOR</span>
          <p>{p.available}</p>
        </div>
        <div>
          <span className="eyebrow">IDENTITY</span>
          <p>
            Human creativity.
            <br />
            Digital possibility.
          </p>
          <span className="form-note">No human verification claimed.</span>
        </div>
      </div>
      {p.portfolioLinks.length > 0 && <section className="creator-connected-portfolios" aria-label={`${p.name}'s connected portfolios`}><span className="eyebrow">CONNECTED PORTFOLIOS</span><PortfolioLinks links={p.portfolioLinks} embeds /></section>}
      <div className="results-bar">
        <span>CREATIONS / {creations.length}</span>
        <span>MADE BY {p.name.toUpperCase()}</span>
      </div>
      {works.error ? (
        <Notice error>Could not load creations.</Notice>
      ) : creations.length ? (
        <div className="art-grid">
          {creations.map((w) => (
            <ArtCard key={w.id} work={w} />
          ))}
        </div>
      ) : (
        <Notice>{p.portfolioLinks.length ? "Explore this creator’s connected portfolios above. No creations have been uploaded to Mesh yet." : "This creator’s first work is on its way."}</Notice>
      )}
      <PublicProcess profileId={p.id} />
      {p.demo && (
        <p className="collection-note">
          Fictional creator with illustrative source artwork. Statistics reflect demo records; no
          completed licenses or earnings are claimed.
        </p>
      )}
      {dialog && (
        <RequestDialog
          profileId={p.id}
          name={p.name}
          demo={p.demo}
          onClose={() => setDialog(false)}
        />
      )}
    </main>
  );
}
