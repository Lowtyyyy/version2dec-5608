import { Plus, X } from "lucide-react";
import { portfolioPlatforms, portfolioEmbedUrl } from "../../shared/portfolio";
import type { PortfolioLink } from "../../shared/portfolio";

export function PortfolioFields({ links, onChange }: { links: PortfolioLink[]; onChange: (links: PortfolioLink[]) => void }) {
  function update(index: number, patch: Partial<PortfolioLink>) {
    onChange(links.map((link, i) => i === index ? { ...link, ...patch } : link));
  }
  return (
    <fieldset className="portfolio-fields">
      <legend>YOUR PORTFOLIOS / OPTIONAL</legend>
      <p>Bring your existing work together. Link an artist profile, personal website or featured piece—you don’t need to upload work to Mesh.</p>
      {links.map((link, i) => (
        <div className="portfolio-field" key={i}>
          <div className="portfolio-field-row">
            <label>PLATFORM<select aria-label={`Portfolio ${i + 1} platform`} value={link.platform} onChange={(e) => update(i, { platform: e.target.value as PortfolioLink["platform"], embed: false })}>{portfolioPlatforms.map((platform) => <option key={platform}>{platform}</option>)}</select></label>
            <button type="button" aria-label={`Remove portfolio ${i + 1}`} onClick={() => onChange(links.filter((_, n) => n !== i))}><X size={17} /></button>
          </div>
          <label>LINK<input type="url" aria-label={`Portfolio ${i + 1} URL`} maxLength={2048} required value={link.url} placeholder="https://…" onChange={(e) => update(i, { url: e.target.value })} /></label>
          {["SoundCloud", "Vimeo"].includes(link.platform) && <>
            <label className="self-checkbox"><input type="checkbox" checked={link.embed} aria-label={`Embed portfolio ${i + 1}`} onChange={(e) => update(i, { embed: e.target.checked })} />Offer a click-to-load {link.platform} player</label>
            <p className="portfolio-field-help">{link.platform === "Vimeo" ? "Use a Vimeo video URL, not an account URL." : "Use a full soundcloud.com profile, track or playlist URL—not a shortened link."} {!portfolioEmbedUrl(link) && link.embed ? "This URL cannot be embedded yet; check the link or turn the player off." : "Sharing permissions on the original service still apply."}</p>
          </>}
        </div>
      ))}
      <button className="portfolio-add" type="button" disabled={links.length >= 12} onClick={() => onChange([...links, { platform: "Website", url: "", embed: false }])}><Plus size={16} /> Add portfolio link</button>
    </fieldset>
  );
}