import type { ProcessBlock } from "../../shared/process";
import { useMediaUrls } from "../queries/process";
export function ProcessBlocks({ blocks, localUrls = {} }: { blocks: ProcessBlock[]; localUrls?: Record<string, string> }) {
  const keys = blocks.flatMap(b => "items" in b ? b.items.map(i => i.key) : []).filter(k => !localUrls[k]);
  const urls = useMediaUrls(keys);
  const mediaUrl = (key: string) => localUrls[key] || urls.data?.[keys.indexOf(key)];
  return <div className="process-blocks">
    {urls.isLoading && keys.length > 0 && <output>Loading media…</output>}
    {urls.error && <p role="alert">Could not load media. Try again.</p>}
    {blocks.map(block => <div className={`process-block process-block-${block.kind}`} key={block.id}>
      {block.kind === "text" ? <p>{block.text}</p> : block.kind === "link" ? <a href={block.url} target="_blank" rel="noopener noreferrer">{block.text || block.url}<span aria-hidden="true"> ↗</span></a> : <>
        <div className="process-media-grid">{block.items.map(item => <figure key={item.key}>
          {/* Creator-supplied media has no timed caption file; context and captions appear alongside it. */}
          {/* oxlint-disable jsx-a11y/media-has-caption */}
          {mediaUrl(item.key) && (block.kind === "gallery" ? <img src={mediaUrl(item.key)} alt={item.caption || "Creative process image"} loading="lazy" /> : block.kind === "video" ? <video aria-label={item.caption || "Creative process video"} src={mediaUrl(item.key)} controls preload="metadata" /> : <audio aria-label={item.caption || "Creative process audio"} src={mediaUrl(item.key)} controls preload="metadata" />)}
          {/* oxlint-enable jsx-a11y/media-has-caption */}
          {item.caption && <figcaption>{item.caption}</figcaption>}
        </figure>)}</div>
        {block.text && <p>{block.text}</p>}
      </>}
    </div>)}
  </div>;
}