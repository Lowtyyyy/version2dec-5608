import { useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Upload, ArrowUpRight, Check, FileImage, X } from "lucide-react";
import { useMine, usePublish } from "../queries/creative";
import { client } from "../lib/api";
import { Protected, Loading, Notice } from "../components/shared";
import { creationCategories } from "../../shared/categories";
import { mediaTypes, type ProcessBlock, type ProcessMedia } from "../../shared/process";
function PublishContent() {
  const mine = useMine();
  const publish = usePublish();
  const [, navigate] = useLocation();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [processFiles, setProcessFiles] = useState<File[]>([]);
  const ref = useRef<HTMLInputElement>(null);
  function choose(f: File | undefined) {
    if (!f) return;
    if (f.size > 50 * 1024 * 1024) {
      setError("Files must be smaller than 50 MB.");
      return;
    }
    if (
      !/^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm)|audio\/(mpeg|wav|x-wav|ogg))$/.test(f.type)
    ) {
      setError("Choose JPG, PNG, WebP, GIF, MP4, WebM, MP3, WAV or OGG.");
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError("");
  }
  if (mine.isLoading) return <Loading />;
  if (mine.error) return <Notice error>{mine.error.message}</Notice>;
  if (!mine.data)
    return (
      <div className="gate">
        <span className="eyebrow">FIRST, YOU.</span>
        <h1>
          Your work needs
          <br />a Digital Self.
        </h1>
        <p>Create your public creative identity before publishing your first work.</p>
        <Link to="/self" className="button">
          CREATE YOUR DIGITAL SELF <ArrowUpRight size={16} />
        </Link>
      </div>
    );
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) {
      setError("Add a file before publishing.");
      return;
    }
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      setStage("UPLOADING FILE…");
      const signed = await client.creative.presign({
        filename: file.name,
        contentType: file.type,
        size: file.size,
      });
      const response = await fetch(signed.url, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      if (!response.ok)
        throw new Error(
          `Upload failed (${response.status}). Your creation has not been published.`,
        );
      setStage("UPLOADING PROCESS…");
      const process: ProcessBlock[] = [];
      const story = String(f.get("story") ?? "").trim();
      if (story) process.push({ id: crypto.randomUUID(), kind: "text", text: story });
      if (processFiles.length) {
        const items: ProcessMedia[] = [];
        for (const pf of processFiles) {
          const type = mediaTypes.find((t) => t === pf.type && t.startsWith("image/"));
          if (!type || pf.size > 50 * 1024 * 1024)
            throw new Error("Process images must be JPG, PNG, WebP or GIF under 50 MB.");
          const s = await client.process.presign({ filename: pf.name, contentType: type, size: pf.size });
          const r = await fetch(s.url, {
            method: "PUT",
            body: pf,
            headers: { "Content-Type": type, "x-amz-acl": "public-read" },
          });
          if (!r.ok) throw new Error("A process image failed to upload. Nothing was published.");
          items.push({ key: s.key, type, caption: "" });
        }
        process.push({ id: crypto.randomUUID(), kind: "gallery", items, text: "" });
      }
      const link = String(f.get("processLink") ?? "").trim();
      if (link) process.push({ id: crypto.randomUUID(), kind: "link", url: link, text: "" });
      setStage("PUBLISHING YOUR CREATION…");
      const work = await publish.mutateAsync({
        title: String(f.get("title")),
        description: String(f.get("description")),
        category: String(f.get("category")) as "ART",
        asset: signed.key,
        mediaType: file.type,
        ai: String(f.get("ai")) as "AI-ASSISTED",
        tools: String(f.get("tools")),
        process,
        claim: true,
      });
      navigate(
        new URLSearchParams(location.search).get("from") === "self"
          ? "/self"
          : `/creation/${work.id}`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="page publish-page">
      <div className="page-kicker">
        <span>CREATE → SHOW THE PROCESS → PUBLISH</span>
        <span>THE HUMAN BEHIND THE WORK.</span>
      </div>
      <h1>Make it yours.</h1>
      <p className="page-intro">
        Made somewhere else. Belongs here.
        <br />
        Bring your creation into your Digital Self.
      </p>
      <form onSubmit={submit}>
        <div className="publish-layout">
          <div>
            <div
              className={`upload-zone ${dragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                choose(e.dataTransfer.files[0]);
              }}
            >
              {file ? (
                <>
                  <button
                    type="button"
                    className="upload-remove"
                    aria-label="Remove file"
                    onClick={() => {
                      setFile(null);
                      URL.revokeObjectURL(preview);
                      setPreview("");
                      if (ref.current) ref.current.value = "";
                    }}
                  >
                    <X />
                  </button>
                  {file.type.startsWith("image") ? (
                    <img src={preview} alt="Your creation preview" />
                  ) : file.type.startsWith("video") ? (
                    <video aria-label="Video preview" controls src={preview}>
                      <track kind="captions" srcLang="en" label="Preview captions unavailable" />
                    </video>
                  ) : (
                    <div className="audio-preview">
                      <FileImage size={42} />
                      <audio aria-label="Audio preview" controls src={preview}>
                        <track kind="captions" srcLang="en" label="Preview captions unavailable" />
                      </audio>
                    </div>
                  )}
                  <div className="file-bar">
                    <Check size={14} />
                    {file.name}
                    <span>{(file.size / 1024 / 1024).toFixed(1)} MB</span>
                  </div>
                </>
              ) : (
                <button type="button" onClick={() => ref.current?.click()}>
                  <Upload size={34} />
                  <h2>Drop your creation here.</h2>
                  <p>Or choose a file from your device.</p>
                  <span>IMAGE / VIDEO / AUDIO · MAX 50 MB</span>
                </button>
              )}
              <input
                aria-label="Upload creation file"
                type="file"
                ref={ref}
                hidden
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,audio/mpeg,audio/wav,audio/ogg"
                onChange={(e) => choose(e.target.files?.[0])}
              />
            </div>
            <div className="publish-philosophy">
              <span className="small-star">✳</span>
              <h3>
                Make sure your work is seen, connected and recognised as yours.
              </h3>
              <p>
                Photoshop, Blender, your camera, an AI tool or your own hands. We don’t make your
                work. We give it a place to belong.
              </p>
            </div>
          </div>
          <div className="publish-form">
            <span className="eyebrow">01 / THE CREATION</span>
            <label>
              TITLE
              <input
                aria-label="title"
                name="title"
                required
                minLength={2}
                maxLength={120}
                placeholder="Give your work a name"
              />
            </label>
            <label>
              DESCRIPTION
              <textarea
                aria-label="description"
                name="description"
                rows={3}
                maxLength={2000}
                placeholder="The idea, the story, the process."
              />
            </label>
            <label>
              CATEGORY
              <select name="category">
                {creationCategories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <span className="eyebrow form-divider">02 / THE PROCESS</span>
            <label>
              AI INVOLVEMENT
              <select name="ai">
                <option>HUMAN-MADE</option>
                <option>AI-ASSISTED</option>
                <option>AI-GENERATED</option>
              </select>
            </label>
            <label>
              TOOLS USED
              <input
                aria-label="tools"
                name="tools"
                maxLength={300}
                placeholder="Midjourney · Photoshop · Camera…"
              />
            </label>
            <span className="eyebrow form-divider">03 / BEHIND THIS CREATION</span>
            <p className="form-note">
              Show how it came together: the first idea, sketches, failed attempts, the moment it
              clicked. This sits at the centre of the creation page.
            </p>
            <label>
              THE STORY
              <textarea
                aria-label="The story behind this creation"
                name="story"
                rows={5}
                maxLength={10000}
                placeholder="Where did it start? What changed along the way? What did you decide, and why?"
              />
            </label>
            <label>
              PROCESS IMAGES (SKETCHES, ITERATIONS, WORK IN PROGRESS)
              <input
                aria-label="Process images"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => setProcessFiles(Array.from(e.target.files ?? []).slice(0, 12))}
              />
            </label>
            {processFiles.length > 0 && (
              <p className="form-note">{processFiles.length} process image(s) selected.</p>
            )}
            <label>
              A LINK FROM THE PROCESS (OPTIONAL)
              <input
                aria-label="Process link"
                name="processLink"
                type="url"
                maxLength={2000}
                placeholder="https:// a moodboard, a reel, a playlist…"
              />
            </label>
            <label className="check-label claim">
              <input aria-label="Confirm you made this work" type="checkbox" required />
              I made this work, or I was part of the team that did, and the credits above are honest.
            </label>
            {error && <Notice error>{error}</Notice>}
            <button className="button wide" disabled={busy || !file}>
              {busy ? stage : "PUBLISH CREATION"}
              <ArrowUpRight size={16} />
            </button>
            <p className="form-note">
              Published works, their process and metadata are public.
            </p>
          </div>
        </div>
      </form>
    </main>
  );
}
export default function Create() {
  return (
    <Protected>
      <PublishContent />
    </Protected>
  );
}
