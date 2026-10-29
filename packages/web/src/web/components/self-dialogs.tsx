import { useEffect, useRef } from "react";
import { X, ArrowUpRight } from "lucide-react";
import { useMine, useSaveProfile, useEditWork } from "../queries/creative";
import type { Work } from "../queries/creative";
import { Notice, ArtMedia } from "./shared";
import { authClient } from "../lib/auth";
import { Link } from "wouter";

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
      onCancel={onClose}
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
  return (
    <SelfDialog title="YOUR DIGITAL SELF / IDENTITY" onClose={onClose}>
      <h2>{p ? "The person behind it." : "Start with you."}</h2>
      <p>
        Your name, your practice, your point of view. Set up your public identity before adding
        work.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save.mutate(
            {
              name: String(f.get("name")),
              location: String(f.get("location")),
              disciplines: String(f.get("disciplines")),
              bio: String(f.get("bio")),
              available: String(f.get("available")),
            },
            {
              onSuccess: () => {
                onClose();
                afterSave?.();
              },
            },
          );
        }}
      >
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
        {save.error && <Notice error>{save.error.message}</Notice>}
        <button className="self-primary" disabled={save.isPending}>
          {save.isPending ? "SAVING…" : "SAVE YOUR IDENTITY"}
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
              {[
                "ART",
                "DESIGN",
                "PHOTOGRAPHY",
                "MUSIC",
                "VIDEO",
                "3D",
                "AI",
                "FASHION",
                "OTHER",
              ].map((c) => (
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
