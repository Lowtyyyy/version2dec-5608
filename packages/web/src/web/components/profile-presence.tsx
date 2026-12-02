import { useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { portfolioEmbedUrl, safePortfolioUrl } from "../../shared/portfolio";
import type { PortfolioLink } from "../../shared/portfolio";
import "../profile-presence.css";

export function ProfilePhoto({ name, url, className = "" }: { name: string; url?: string; className?: string }) {
  const [failed, setFailed] = useState("");
  return (
    <div className={`profile-photo ${className}`}>
      {url && failed !== url ? <img src={url} alt={`Portrait of ${name}`} onError={() => setFailed(url)} /> : (
        <span aria-label={`${name}'s initials`}>{name.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join("") || "M"}</span>
      )}
    </div>
  );
}

function PortfolioPlayer({ link }: { link: PortfolioLink }) {
  const [loaded, setLoaded] = useState(false);
  const source = portfolioEmbedUrl(link);
  if (!source) return null;
  return (
    <div className={`portfolio-player portfolio-player-${link.platform.toLowerCase()}`}>
      {loaded ? (
        <iframe src={source} title={`${link.platform} portfolio player`} loading="lazy" allow="fullscreen; picture-in-picture" allowFullScreen referrerPolicy="no-referrer" />
      ) : (
        <div className="portfolio-player-consent">
          <p>{link.platform} player</p>
          <span>Loading connects to {link.platform}. Availability depends on the creator’s sharing settings.</span>
          <button type="button" onClick={() => setLoaded(true)}><Play size={15} /> Load {link.platform} player</button>
        </div>
      )}
      <a href={link.url} target="_blank" rel="noopener noreferrer">Open on {link.platform} <ArrowUpRight size={13} /></a>
    </div>
  );
}

export function PortfolioLinks({ links = [], embeds = false }: { links?: PortfolioLink[]; embeds?: boolean }) {
  const safe = links.filter((link) => safePortfolioUrl(link.url));
  if (!safe.length) return null;
  return (
    <div className="profile-portfolios">
      <div className="portfolio-links">
        {safe.map((link, i) => <a key={`${link.url}-${i}`} href={link.url} target="_blank" rel="noopener noreferrer">{link.platform === "Other" ? new URL(link.url).hostname : link.platform}<ArrowUpRight size={14} /></a>)}
      </div>
      {embeds && <div className="portfolio-players">{safe.filter((link) => link.embed).map((link, i) => <PortfolioPlayer key={`${link.url}-${i}`} link={link} />)}</div>}
    </div>
  );
}