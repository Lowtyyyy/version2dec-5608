import { useEffect, useRef, useState } from "react";
import { X, ArrowUpRight } from "lucide-react";
import { useMine, useSaveProfile, useEditWork } from "../queries/creative";
import type { Work } from "../queries/creative";
import { Notice, ArtMedia } from "./shared";
import { authClient } from "../lib/auth";
import { Link } from "wouter";
import { client } from "../lib/api";
import { portfolioLinkSchema } from "../../shared/portfolio";
import { ProfilePhoto } from "./profile-presence";
import { PortfolioFields } from "./profile-fields";
import { AvatarCropper } from "./avatar-cropper";
import { creationCategories } from "../../shared/categories";

export function SelfDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="self-dialog"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
    >
      <div className="self-dialog-top">
        <span>{title}</span>
        <button aria-label="Close dialog" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function IdentityDialog({
  onClose,
  afterSave,
}: {
  onClose: () => void;
  afterSave?: () => void;
}) {
  const mine = useMine();
  const save = useSaveProfile();
  const p = mine.data;
  const { data: session } = authClient.useSession();
  const [links, setLinks] = useState(p?.portfolioLinks ?? []);
  const [photo, setPhoto] = useState<File | null>(null);
  const [cropSource, setCropSource] = useState<File | null>(null);
  const [checkingPhoto, setCheckingPhoto] = useState(false);
  const [photoPreview, setPhotoPreview] = useState("");
  const [removedPhoto, setRemovedPhoto] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const photoInput = useRef<HTMLInputElement>(null);
  const photoSelection = useRef(0);
  useEffect(() => () => { photoSelection.current += 1; }, []);
  useEffect(() => () => { if (photoPreview) URL.revokeObjectURL(photoPreview); }, [photoPreview]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (cropSource || checkingPhoto) { setError("Use or cancel the photo crop before saving your identity."); return; }
    const f = new FormData(e.currentTarget);
    const valid = portfolioLinkSchema.array().max(12).safeParse(links);
    if (!valid.success) { setError(valid.error.issues[0]?.message ?? "Check your portfolio links."); return; }
    setBusy(true); setError("");
    try {
      let avatarAsset = removedPhoto ? "" : (p?.avatarAsset ?? "");
      if (photo) {
        const signed = await client.creative.presignAvatar({ filename: photo.name, contentType: photo.type as "image/jpeg", size: photo.size });
        const response = await fetch(signed.url, { method: "PUT", body: photo, headers: { "Content-Type": photo.type, "x-amz-acl": "public-read" } });
        if (!response.ok) throw new Error(`Photo upload failed (${response.status}). Your profile has not been saved.`);
        avatarAsset = signed.key;
      }
      await save.mutateAsync({
        name: String(f.get("name")), location: String(f.get("location")),
        disciplines: String(f.get("disciplines")), bio: String(f.get("bio")),
        available: String(f.get("available")), avatarAsset, portfolioLinks: valid.data,
      });
      onClose(); afterSave?.();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save your profile."); }
    finally { setBusy(false); }
  }
  return (
    <SelfDialog title="YOUR DIGITAL SELF / IDENTITY" onClose={() => { if (!busy) onClose(); }}>
      <h2>{p ? "The person behind it." : "Start with you."}</h2>
      <p>
        Your name, your practice, your point of view. Add a photo and connect the places your work already lives. Uploading creations to Mesh is optional.
      </p>
      <form onSubmit={submit}>
        <fieldset className="profile-photo-fields" disabled={busy}>
          <legend>PROFILE PHOTO / OPTIONAL</legend>
          <ProfilePhoto name={p?.name ?? session?.user.name ?? "You"} url={photoPreview || (!removedPhoto ? p?.avatarUrl : "")} />
          <div className="profile-photo-buttons">
            <button type="button" onClick={() => photoInput.current?.click()}>{photoPreview || (!removedPhoto && p?.avatarUrl) ? "Change photo" : "Upload photo"}</button>
            {(photo || (!removedPhoto && p?.avatarUrl)) && <button type="button" onClick={() => { photoSelection.current += 1; setCheckingPhoto(false); setPhoto(null); setCropSource(null); setPhotoPreview(""); setRemovedPhoto(true); if (photoInput.current) photoInput.current.value = ""; }}>Remove photo</button>}
          </div>
          <input ref={photoInput} type="file" aria-label="Upload profile picture" accept="image/jpeg,image/png,image/webp" onChange={async (e) => {
            const file = e.target.files?.[0]; if (!file) return;
            const selection = ++photoSelection.current;
            e.target.value = "";
            setCheckingPhoto(false);
            if (!/^image\/(jpeg|png|webp)$/.test(file.type) || !file.size || file.size > 5 * 1024 * 1024) { setError("Choose a JPG, PNG or WebP profile photo under 5 MB."); return; }
            setCheckingPhoto(true);
            try { const image = await createImageBitmap(file); image.close(); } catch { if (selection === photoSelection.current) { setCheckingPhoto(false); setError("That file could not be opened as an image. Choose another photo."); } return; }
            if (selection !== photoSelection.current) return;
            setCheckingPhoto(false);
            setCropSource(file); setError("");
          }} />
          {cropSource && <AvatarCropper key={photoSelection.current} file={cropSource} onCancel={() => { setCropSource(null); setError(""); }} onApply={(cropped) => { setPhoto(cropped); setPhotoPreview(URL.createObjectURL(cropped)); setRemovedPhoto(false); setCropSource(null); setError(""); }} />}
          <p>JPG, PNG or WebP · up to 5 MB. Your photo is public after saving.</p>
        </fieldset>
        <label>
          NAME
          <input
            name="name"
            aria-label="name"
            required
            minLength={2}
            maxLength={60}
            defaultValue={p?.name ?? session?.user.name}
          />
        </label>
        <div className="self-field-pair">
          <label>
            LOCATION
            <input
              name="location"
              aria-label="location"
              required
              minLength={2}
              maxLength={100}
              defaultValue={p?.location}
              placeholder="City / Country"
            />
          </label>
          <label>
            DISCIPLINES
            <input
              name="disciplines"
              aria-label="disciplines"
              required
              minLength={2}
              maxLength={120}
              defaultValue={p?.disciplines}
              placeholder="Photography · 3D · Music"
            />
          </label>
        </div>
        <label>
          ABOUT YOU
          <textarea name="bio" aria-label="bio" maxLength={1200} rows={3} defaultValue={p?.bio} />
        </label>
        <label>
          AVAILABLE FOR
          <input
            name="available"
            aria-label="available"
            maxLength={200}
            defaultValue={p?.available ?? "Licensing · Creative collaborations"}
          />
        </label>
        <PortfolioFields links={links} onChange={setLinks} />
        {!p && (
          <label className="self-checkbox">
            <input
              type="checkbox"
              required
              aria-label="Confirm public profile and rights responsibility"
            />
            I understand my profile and published work are public. This does not verify identity or
            legal ownership.
          </label>
        )}
        {error && <Notice error>{error}</Notice>}
        <button className="self-primary" disabled={busy || checkingPhoto || Boolean(cropSource)}>
          {busy ? "SAVING…" : "SAVE YOUR IDENTITY"}
          <ArrowUpRight size={16} />
        </button>
      </form>
    </SelfDialog>
  );
}
export function WorkDialog({
  work,
  onClose,
  preview = false,
  onPreviewSave,
}: {
  work: Work;
  onClose: () => void;
  preview?: boolean;
  onPreviewSave?: (work: Work) => void;
}) {
  const edit = useEditWork();
  return (
    <SelfDialog
      title={preview ? "ILLUSTRATIVE WORK / LOCAL PREVIEW" : "YOUR CREATION / EDIT DETAILS"}
      onClose={onClose}
    >
      <div className="self-dialog-media">
        <ArtMedia work={work} controls />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const data = {
            id: work.id,
            title: String(f.get("title")),
            description: String(f.get("description")),
            category: String(f.get("category")) as "ART",
            ai: String(f.get("ai")) as "HUMAN-MADE",
            tools: String(f.get("tools")),
          };
          if (preview) {
            onPreviewSave?.({ ...work, ...data });
            onClose();
          } else edit.mutate(data, { onSuccess: onClose });
        }}
      >
        <label>
          TITLE
          <input
            name="title"
            aria-label="title"
            required
            minLength={2}
            maxLength={120}
            defaultValue={work.title}
          />
        </label>
        <label>
          DESCRIPTION
          <textarea
            name="description"
            aria-label="description"
            rows={3}
            maxLength={2000}
            defaultValue={work.description}
          />
        </label>
        <div className="self-field-pair">
          <label>
            CATEGORY
            <select name="category" defaultValue={work.category}>
              {creationCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            PROCESS
            <select name="ai" defaultValue={work.ai}>
              {["HUMAN-MADE", "AI-ASSISTED", "AI-GENERATED"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          TOOLS
          <input name="tools" aria-label="tools" maxLength={300} defaultValue={work.tools} />
        </label>
        {edit.error && <Notice error>{edit.error.message}</Notice>}
        <div className="self-dialog-actions">
          <button className="self-primary" disabled={edit.isPending}>
            {edit.isPending ? "SAVING…" : preview ? "SAVE IN PREVIEW" : "SAVE CHANGES"}
            <ArrowUpRight size={15} />
          </button>
          {!preview && <Link to={`/creation/${work.id}`}>VIEW PUBLIC PAGE ↗</Link>}
        </div>
      </form>
    </SelfDialog>
  );
}
