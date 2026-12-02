import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, CircleUserRound, FlaskConical, Hammer, Lightbulb, Plus, SlidersHorizontal, Trash2 } from "lucide-react";
import { chapterInput, mediaTypes, processTopics, type Chapter, type ProcessBlock, type ProcessMedia } from "../../shared/process";
import { useMyChapters, usePublicChapters, useSaveChapter } from "../queries/process";
import { client } from "../lib/api";
import { ProcessBlocks } from "./process-blocks";
import { SelfRail } from "./self-gallery";
import "../process-chapters.css";

const chapterIcons = [Lightbulb, FlaskConical, Hammer, SlidersHorizontal, CircleUserRound] as const;

export function ProcessChapters({ preview = false, canSave, onIdentity }: { preview?: boolean; canSave: boolean; onIdentity: () => void }) {
  const chapters = useMyChapters(!preview);
  const [selected, setSelected] = useState(0);
  const editors = useRef<HTMLDivElement>(null);
  if (chapters.isLoading && !preview) return <output>Loading your chapters…</output>;
  if (chapters.error) return <p role="alert">Could not load your chapters. Please reload before editing.</p>;
  return <div className="process-chapters">
    <p className="process-guide">Explore five chapters. The selected chapter is ready to edit below.</p>
    <SelfRail count={processTopics.length} label="Creative chapters" itemName="chapter" onSelect={setSelected} snap
      onOpen={(index) => editors.current?.querySelector<HTMLElement>(`[data-chapter-heading="${index}"]`)?.focus()}
      getCard={(index) => {
        const Icon = chapterIcons[index];
        return { label: processTopics[index], className: "process-rail-card", content: <>
          <span className="self-slot-number">{String(index + 1).padStart(2, "0")} / CHAPTER</span>
          <span className="self-slot-plus"><Icon size={38} strokeWidth={1.2} aria-hidden="true" /></span>
          <span className="self-slot-caption">{processTopics[index]}</span>
        </> };
      }} />
    <div className="process-selected" ref={editors}>
      {processTopics.map((title, topic) => <ChapterEditor key={topic} topic={topic} title={title} active={topic === selected}
        saved={chapters.data?.find(c => c.topic === topic)} preview={preview} canSave={canSave} onIdentity={onIdentity} />)}
    </div>
  </div>;
}

function ChapterEditor({ topic, title, active, saved, preview, canSave, onIdentity }: { topic: number; title: string; active: boolean; saved?: Chapter; preview: boolean; canSave: boolean; onIdentity: () => void }) {
  const [blocks, setBlocks] = useState<ProcessBlock[]>(saved?.blocks ?? []);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [localUrls, setLocalUrls] = useState<Record<string, string>>({});
  const objectUrls = useRef<string[]>([]);
  const panel = useRef<HTMLElement>(null);
  const save = useSaveChapter();
  const busy = uploading || save.isPending;
  useEffect(() => { if (!dirty) setBlocks(saved?.blocks ?? []); }, [saved, dirty]);
  useEffect(() => () => objectUrls.current.forEach(url => URL.revokeObjectURL(url)), []);
  useEffect(() => { if (!active) panel.current?.querySelectorAll<HTMLMediaElement>("audio, video").forEach(media => media.pause()); }, [active]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function change(next: ProcessBlock[]) { setBlocks(next); setDirty(true); setMessage(""); setError(""); }
  function update(id: string, block: ProcessBlock) { change(blocks.map(b => b.id === id ? block : b)); }
  function move(index: number, delta: number) { const next = [...blocks]; [next[index], next[index + delta]] = [next[index + delta], next[index]]; change(next); }
  function add(kind: "text" | "link") {
    if (blocks.length >= 40) return;
    const id = crypto.randomUUID();
    change([...blocks, kind === "text" ? { id, kind, text: "" } : { id, kind, text: "", url: "" }]);
  }
  async function upload(files: FileList | null, kind: "gallery" | "video" | "audio", target?: string) {
    if (!files?.length) return;
    setError(""); setUploading(true);
    try {
      const selected = Array.from(files);
      const existing = blocks.find(b => b.id === target);
      const oldItems = existing && "items" in existing ? existing.items : [];
      if (kind !== "gallery" && selected.length !== 1 || kind === "gallery" && oldItems.length + selected.length > 12 || !target && blocks.length >= 40) throw new Error("Use up to 12 images per gallery, one file per audio/video block, and 40 blocks per chapter.");
      const items: ProcessMedia[] = [];
      const newUrls: Record<string, string> = {};
      for (const file of selected) {
        const type = mediaTypes.find(t => t === file.type);
        if (!type || !type.startsWith(kind === "gallery" ? "image/" : `${kind}/`) || !file.size || file.size > 50 * 1024 * 1024) throw new Error("Use a supported image, MP4/WebM, MP3/WAV/OGG under 50 MB.");
        let key: string;
        if (preview) {
          key = `preview/${crypto.randomUUID()}`;
          newUrls[key] = URL.createObjectURL(file); objectUrls.current.push(newUrls[key]);
        } else {
          const signed = await client.process.presign({ filename: file.name, contentType: type, size: file.size });
          const response = await fetch(signed.url, { method: "PUT", body: file, headers: { "Content-Type": type, "x-amz-acl": "public-read" } });
          if (!response.ok) throw new Error("Upload failed. Try again before saving.");
          key = signed.key; newUrls[key] = signed.publicUrl;
        }
        items.push({ key, type, caption: "" });
      }
      setLocalUrls(old => ({ ...old, ...newUrls }));
      if (existing && "items" in existing) update(existing.id, { ...existing, items: [...oldItems, ...items] });
      else change([...blocks, { id: crypto.randomUUID(), kind, items, text: "" }]);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not upload."); }
    finally { setUploading(false); }
  }
  async function publish() {
    setError("");
    if (!preview && !canSave) { onIdentity(); return; }
    const parsed = chapterInput.safeParse({ topic, blocks });
    if (!parsed.success) { setError("Complete each text block, enter a valid http/https link, and include media in each gallery before saving."); return; }
    if (preview) { setMessage("Preview only — content stays in this session and is not published."); return; }
    try { await save.mutateAsync(parsed.data); setDirty(false); setMessage("Saved to your public profile."); }
    catch (e) { setError(e instanceof Error ? e.message : "Save failed. Your edits are still here."); }
  }
  return <section ref={panel} className="process-chapter process-chapter-panel" hidden={!active} aria-labelledby={`process-chapter-${topic}`}>
    <div className="process-panel-heading">
      <span className="process-number">{String(topic + 1).padStart(2, "0")}</span>
      <div className="process-chapter-title">
        <h3 id={`process-chapter-${topic}`} data-chapter-heading={topic} tabIndex={-1}>{title}</h3>
        <small>{dirty ? "UNSAVED CHANGES" : blocks.length ? `${blocks.length} BLOCK${blocks.length === 1 ? "" : "S"} · ${preview ? "SESSION ONLY" : "PUBLIC"}` : "YOUR NEXT CHAPTER"}</small>
      </div>
    </div>
    <div className="process-editor">
      <p className="process-save-note">{preview ? "Try the editor. Nothing here is published." : "Saving makes this chapter public. Uploaded files use shareable URLs, even before saving."}</p>
      <fieldset disabled={busy}>
        {blocks.map((block, index) => <div className="process-edit-block" key={block.id}>
          <div className="process-block-toolbar"><span>{String(index + 1).padStart(2, "0")} / {block.kind === "gallery" ? "IMAGES" : block.kind.toUpperCase()}</span><div>
            <button type="button" aria-label={`Move block ${index + 1} up`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} /></button>
            <button type="button" aria-label={`Move block ${index + 1} down`} disabled={index === blocks.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} /></button>
            <button type="button" aria-label={`Remove block ${index + 1}`} onClick={() => change(blocks.filter(b => b.id !== block.id))}><Trash2 size={16} /></button>
          </div></div>
          {block.kind === "text" ? <label>Text<textarea aria-label="Text" maxLength={10000} value={block.text} placeholder="A thought, a story, a detail that matters…" onChange={e => update(block.id, { ...block, text: e.target.value })} /></label> : block.kind === "link" ? <>
            <label>Link URL<input aria-label="Link URL" type="url" maxLength={2000} placeholder="https://" value={block.url} onChange={e => update(block.id, { ...block, url: e.target.value })} /></label>
            <label>Link title or context<input aria-label="Link title or context" maxLength={1000} value={block.text} onChange={e => update(block.id, { ...block, text: e.target.value })} /></label>
          </> : <>
            <ProcessBlocks blocks={[{ ...block, text: "" }]} localUrls={localUrls} />
            {block.items.map((item, itemIndex) => <div className="process-media-edit" key={item.key}>
              <label>Caption {itemIndex + 1}<input aria-label={`Caption ${itemIndex + 1}`} maxLength={1000} value={item.caption} onChange={e => update(block.id, { ...block, items: block.items.map((old, i) => i === itemIndex ? { ...old, caption: e.target.value } : old) })} /></label>
              {block.kind === "gallery" && <div className="process-media-actions">
                <button type="button" disabled={itemIndex === 0} aria-label={`Move image ${itemIndex + 1} earlier`} onClick={() => { const items = [...block.items]; [items[itemIndex - 1], items[itemIndex]] = [items[itemIndex], items[itemIndex - 1]]; update(block.id, { ...block, items }); }}><ArrowUp size={14} /></button>
                <button type="button" disabled={itemIndex === block.items.length - 1} aria-label={`Move image ${itemIndex + 1} later`} onClick={() => { const items = [...block.items]; [items[itemIndex + 1], items[itemIndex]] = [items[itemIndex], items[itemIndex + 1]]; update(block.id, { ...block, items }); }}><ArrowDown size={14} /></button>
                <button type="button" aria-label={`Remove image ${itemIndex + 1}`} onClick={() => update(block.id, { ...block, items: block.items.filter((_, i) => i !== itemIndex) })}><Trash2 size={14} /></button>
              </div>}
            </div>)}
            {block.kind === "gallery" && <UploadButton label="Add more images" accept="image/jpeg,image/png,image/webp,image/gif" multiple onFiles={f => upload(f, "gallery", block.id)} />}
            <label>Context<textarea aria-label="Context" maxLength={2000} value={block.text} onChange={e => update(block.id, { ...block, text: e.target.value })} /></label>
          </>}
        </div>)}
        {!blocks.length && <div className="process-empty"><Plus size={24} /><p>A blank page, not a blank identity.</p><span>Start with a thought, a reference or a moment from your process.</span></div>}
        <div className="process-add-controls">
          <button type="button" onClick={() => add("text")} disabled={blocks.length >= 40}>+ Text</button>
          <UploadButton label="Images" multiple accept="image/jpeg,image/png,image/webp,image/gif" onFiles={f => upload(f, "gallery")} />
          <UploadButton label="Video" accept="video/mp4,video/webm" onFiles={f => upload(f, "video")} />
          <UploadButton label="Audio" accept="audio/mpeg,audio/wav,audio/x-wav,audio/ogg" onFiles={f => upload(f, "audio")} />
          <button type="button" onClick={() => add("link")} disabled={blocks.length >= 40}>+ Link</button>
        </div>
      </fieldset>
      {uploading && <output>Uploading media…</output>}
      {error && <p role="alert">{error}</p>}
      {message && <output>{message}</output>}
      <div className="process-save-actions"><button type="button" className="process-save" disabled={busy || !dirty} onClick={publish}>{save.isPending ? "Saving…" : preview ? "Save session preview" : "Save to public profile"}</button>
        {dirty && <button type="button" disabled={busy} onClick={() => { if (window.confirm("Discard unsaved changes in this chapter?")) { setBlocks(saved?.blocks ?? []); setDirty(false); setError(""); setMessage(""); } }}>Discard changes</button>}
      </div>
    </div>
  </section>;
}

function UploadButton({ label, accept, multiple = false, onFiles }: { label: string; accept: string; multiple?: boolean; onFiles: (files: FileList | null) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return <><button type="button" onClick={() => ref.current?.click()}>+ {label}</button><input ref={ref} type="file" accept={accept} multiple={multiple} aria-label={`Upload ${label.toLowerCase()}`} hidden onChange={e => { onFiles(e.target.files); e.target.value = ""; }} /></>;
}

export function PublicProcess({ profileId }: { profileId: number }) {
  const chapters = usePublicChapters(profileId);
  if (chapters.isLoading) return <output>Loading creative chapters…</output>;
  if (chapters.error) return <p role="alert">Creative chapters could not be loaded.</p>;
  if (!chapters.data?.length) return null;
  return <section className="public-process"><span className="eyebrow">BEHIND THE WORK</span><h2>A living record of creativity.</h2>
    {chapters.data.map(chapter => <details className="process-chapter" key={chapter.topic}><summary><span className="process-number">{String(chapter.topic + 1).padStart(2, "0")}</span><span className="process-chapter-title">{processTopics[chapter.topic]}</span><ChevronDown size={20} /></summary><div className="process-public-content"><ProcessBlocks blocks={chapter.blocks} /></div></details>)}
  </section>;
}