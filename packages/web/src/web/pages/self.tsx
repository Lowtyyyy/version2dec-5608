import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Plus,
  LogOut,
  Pencil,
  Trash2,
  MessageSquare,
} from "lucide-react";
import { authClient } from "../lib/auth";
import { useMine, useMyWorks, useReorderWorks, useRemoveWork } from "../queries/creative";
import type { Work } from "../queries/creative";
import { Protected, Loading, Notice } from "../components/shared";
import { SelfGallery } from "../components/self-gallery";
import { IdentityDialog, WorkDialog, SelfDialog } from "../components/self-dialogs";
import { ConnectionsDialog } from "../components/connections-dialog";
import { ProcessChapters } from "../components/process-chapters";
import { ProfilePhoto, PortfolioLinks } from "../components/profile-presence";
import "../self-flow.css";
import "../self-paper.css";
import "../self-photo.css";
import "../self-process.css";

const previewWorks: Work[] = [
  ["CHROMATIC STUDY", "blue", "3D"],
  ["A DIFFERENT KIND OF DREAM", "orange", "ART"],
  ["CONCRETE SILENCE", "arch", "PHOTOGRAPHY"],
  ["UNTITLED 03", "chrome", "3D"],
  ["AFTER HOURS", "poster", "DESIGN"],
].map(([title, asset, category], i) => ({
  id: i + 1,
  profileId: 0,
  title,
  category,
  description:
    "Illustrative artwork with sample metadata. Not a real creator's portfolio or a license offer.",
  asset: `/images/${asset}.jpg`,
  url: `/images/${asset}.jpg`,
  mediaType: "image/jpeg",
  ai: "HUMAN-MADE",
  tools: "Illustrative sample metadata",
  personal: false,
  commercial: false,
  remix: false,
  training: false,
  price: 0,
  exclusivePrice: 0,
  createdAt: "2026-10-23",
  demo: true,
  position: i,
  hidden: false,
  creator: {
    id: 0,
    userId: "preview",
    name: "Your name",
    location: "Your location",
    disciplines: "Your creative practice",
    bio: "",
    available: "",
    avatarAsset: "",
    avatarUrl: "",
    portfolioLinks: [],
    demo: true,
  },
}));

function SelfContent({ preview = false }: { preview?: boolean }) {
  const mine = useMine(!preview);
  return preview ? (
    <SelfExperience preview />
  ) : mine.isLoading ? (
    <div className="self-flow self-photo">
      <Loading />
    </div>
  ) : mine.error ? (
    <div className="self-flow self-photo">
      <Notice error>{mine.error.message}</Notice>
    </div>
  ) : (
    <SelfExperience />
  );
}
function SelfExperience({ preview = false }: { preview?: boolean }) {
  const mine = useMine(!preview);
  const works = useMyWorks(!preview);
  const reorder = useReorderWorks();
  const remove = useRemoveWork();
  const { data: session } = authClient.useSession();
  const [, navigate] = useLocation();
  const [samples, setSamples] = useState(previewWorks);
  const [active, setActive] = useState<Work | null>(null);
  const [identity, setIdentity] = useState(false);
  const [connections, setConnections] = useState(false);
  const [editing, setEditing] = useState<Work | null>(null);
  const [removing, setRemoving] = useState<Work | null>(null);
  const [outBusy, setOutBusy] = useState(false);
  const [error, setError] = useState("");
  const [previewAdd, setPreviewAdd] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const p = mine.data;
  const myWorks = preview ? samples : (works.data ?? []);
  function add() {
    if (preview) setPreviewAdd(true);
    else if (!p) setIdentity(true);
    else navigate("/create?from=self");
  }
  function move(direction: number) {
    if (!active) return;
    const index = myWorks.findIndex((w) => w.id === active.id);
    const next = index + direction;
    if (next < 0 || next >= myWorks.length) return;
    const sorted = [...myWorks];
    [sorted[index], sorted[next]] = [sorted[next], sorted[index]];
    if (preview) setSamples(sorted);
    else reorder.mutate({ ids: sorted.map((w) => w.id) });
  }
  return (
    <main className={`self-flow${preview ? "" : " self-photo"}`}>
      <nav className="self-nav" aria-label="Digital Self navigation">
        <Link to="/" className="self-logo">
          MESH<span className="mesh-logo-symbol">®</span>
        </Link>
        <span className="self-nav-center">YOUR CREATIVITY. YOUR IDENTITY.</span>
        <div>
          <Link to="/explore">
            DISCOVER <ArrowUpRight size={13} />
          </Link>
          {!preview && (
            <Link to="/messages" aria-label="Messages">
              <MessageSquare size={16} />
            </Link>
          )}
          {preview ? (
            <Link to="/join" className="self-nav-pill">
              MAKE IT YOURS <ArrowUpRight size={13} />
            </Link>
          ) : (
            <button
              aria-label="Sign out"
              disabled={outBusy}
              onClick={async () => {
                setOutBusy(true);
                try {
                  await authClient.signOut();
                  navigate("/");
                } catch {
                  setError("Could not sign out. Try again.");
                  setOutBusy(false);
                }
              }}
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </nav>
      {preview && (
        <div className="self-preview-notice">
          DESIGN PREVIEW / ILLUSTRATIVE ARTWORK · EDITS & UPLOADS STAY IN THIS SESSION{" "}
          <Link to="/self">OPEN MY REAL DIGITAL SELF ↗</Link>
        </div>
      )}
      <div className="self-heading">
        <div>
          <span className="self-eyebrow">
            {preview
              ? "A SPACE FOR YOUR CREATIVE LIFE"
              : p
                ? "DIGITAL SELF / 00001"
                : "YOUR FIRST CHAPTER"}
          </span>
          <h1>Your identity, expressed through your work.</h1>
        </div>
        <div className="self-identity-summary">
          <button className="self-profile-photo-button" aria-label="Update profile picture" onClick={() => preview ? navigate("/join") : setIdentity(true)}>
            <ProfilePhoto name={p?.name ?? session?.user.name ?? "You"} url={p?.avatarUrl} />
          </button>
          <div>
            <span>
              {preview
                ? "Your name belongs here"
                : (p?.name ?? session?.user.name ?? "Your creative identity")}
            </span>
            <p>
              {preview
                ? "Your practice. Your perspective."
                : (p?.disciplines ?? "Start with you. Fill this space with what you create.")}
            </p>
          </div>
          <button
            className="self-circle"
            aria-label={p ? "Edit your identity" : "Set up your identity"}
            onClick={() => (preview ? navigate("/join") : setIdentity(true))}
          >
            <Pencil size={15} />
          </button>
        </div>
      </div>
      {!preview && <section className="self-connected-portfolios" aria-label="Your connected portfolios">
        <div className="self-connections-heading">
          <div>
            <span className="self-eyebrow">YOUR CONNECTED PORTFOLIOS</span>
            <h2>Connect your digital self.</h2>
            <p>Connect your work across platforms, from Instagram to Vimeo and beyond.</p>
          </div>
          <button className="self-connections-edit" onClick={() => p ? setConnections(true) : setIdentity(true)}>
            {p?.portfolioLinks.length ? "Edit connections" : "Add connection"}
            {p?.portfolioLinks.length ? <Pencil size={15} /> : <Plus size={16} />}
          </button>
        </div>
        {p?.portfolioLinks.length ? <PortfolioLinks links={p.portfolioLinks} embeds /> : <p className="self-connections-empty">No websites linked yet. Add a profile, portfolio or featured piece. Your work can stay where it is.</p>}
      </section>}
      {error && <Notice error>{error}</Notice>}
      {!preview && works.error && <Notice error>{works.error.message}</Notice>}
      <SelfGallery works={myWorks} onAdd={add} onSelect={setActive} onOpen={setEditing} />
      <section className="self-work-panel">
        <div className="self-current-work">
          <span className="self-eyebrow">{active ? "IN FOCUS" : "AN OPEN SPACE"}</span>
          <h2>{active?.title ?? "Make room for what’s next."}</h2>
          <p>
            {active
              ? `${active.category} / ${preview ? "SAMPLE PROCESS METADATA" : active.ai} / ${active.tools || "Tools not specified"}`
              : "Photography, 3D, music, video, or something entirely your own."}
          </p>
        </div>
        {active ? (
          <div className="self-work-actions">
            <button onClick={() => setEditing(active)}>
              <Pencil size={14} /> EDIT DETAILS
            </button>
            <div className="self-order-actions">
              <button
                aria-label="Move creation earlier"
                disabled={reorder.isPending || myWorks[0]?.id === active.id}
                onClick={() => move(-1)}
              >
                <ArrowLeft size={16} />
              </button>
              <span>ORDER</span>
              <button
                aria-label="Move creation later"
                disabled={reorder.isPending || myWorks.at(-1)?.id === active.id}
                onClick={() => move(1)}
              >
                <ArrowRight size={16} />
              </button>
            </div>
            <button
              className="self-remove"
              aria-label="Remove selected creation"
              onClick={() => setRemoving(active)}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ) : (
          <button className="self-primary" onClick={add}>
            {!preview && !p ? "SET UP & ADD YOUR WORK" : "ADD YOUR CREATION"}
            <Plus size={16} />
          </button>
        )}
      </section>
      {(reorder.error || remove.error) && (
        <Notice error>{reorder.error?.message ?? remove.error?.message}</Notice>
      )}
      <section className="self-process" aria-labelledby="self-process-heading">
        <div className="self-process-intro">
          <span className="self-eyebrow">BEYOND THE FINISHED WORK</span>
          <h2 id="self-process-heading">What creators could share on MESH</h2>
          <p>
            Your Digital Self can become more than a static profile or portfolio:
            a living record of your creativity.
          </p>
        </div>
        <ProcessChapters preview={preview} canSave={!!p} onIdentity={() => setIdentity(true)} />
        <p className="self-process-statement">
          <span>The finished work proves what you made.</span>
          <strong>The process reveals why it’s yours.</strong>
        </p>
      </section>
      <div className="self-bottom">
        <span>
          {String(myWorks.length).padStart(2, "0")} CREATIONS <i>/</i> ONE DIGITAL SELF
        </span>
        <p>
          Your own space.
          <br />A connection to who you are.
        </p>
        {p && (
          <Link to={`/creator/${p.id}`}>
            YOUR PUBLIC PROFILE <ArrowUpRight size={14} />
          </Link>
        )}
        {!p && !preview && (
          <button onClick={() => setIdentity(true)}>
            DEFINE YOUR IDENTITY <ArrowUpRight size={14} />
          </button>
        )}
      </div>
      {identity && (
        <IdentityDialog
          onClose={() => setIdentity(false)}
        />
      )}
      {connections && p && <ConnectionsDialog profile={p} onClose={() => setConnections(false)} />}
      {editing && (
        <WorkDialog
          key={editing.id}
          work={editing}
          preview={preview}
          onClose={() => setEditing(null)}
          onPreviewSave={(w) => setSamples((s) => s.map((old) => (old.id === w.id ? w : old)))}
        />
      )}
      {removing && (
        <SelfDialog title="REMOVE FROM YOUR GALLERY" onClose={() => setRemoving(null)}>
          <h2>Take this work out?</h2>
          <p>
            “{removing.title}” will leave your gallery
            {preview ? " for this preview session" : " and public discovery"}.{" "}
            {preview
              ? "Nothing is deleted from the real app."
              : "The original file and existing inquiries are retained; the public creation page is no longer available."}
          </p>
          <div className="self-dialog-actions">
            <button
              className="self-primary"
              disabled={remove.isPending}
              onClick={() => {
                if (preview) {
                  setSamples((s) => s.filter((w) => w.id !== removing.id));
                  setRemoving(null);
                } else remove.mutate({ id: removing.id }, { onSuccess: () => setRemoving(null) });
              }}
            >
              {remove.isPending ? "REMOVING…" : "REMOVE CREATION"}
              <Trash2 size={15} />
            </button>
            <button onClick={() => setRemoving(null)}>KEEP IT</button>
          </div>
          {remove.error && <Notice error>{remove.error.message}</Notice>}
        </SelfDialog>
      )}
      {previewAdd && (
        <SelfDialog
          title="ADD A CREATION / LOCAL PREVIEW"
          onClose={() => {
            setPreviewAdd(false);
            setUploadError("");
          }}
        >
          <h2>Put your work in the frame.</h2>
          <p>
            Try the gallery with an image, video or audio file. This preview uses a local file URL
            only; it isn’t saved or published. Sign in for real uploads.
          </p>
          <label className="self-local-upload">
            CHOOSE A FILE
            <input
              type="file"
              aria-label="Preview creation file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,audio/mpeg,audio/wav,audio/ogg"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (
                  file.size > 50 * 1024 * 1024 ||
                  !/^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm)|audio\/(mpeg|wav|x-wav|ogg))$/.test(
                    file.type,
                  )
                ) {
                  setUploadError("Choose a supported image, video or audio file under 50 MB.");
                  return;
                }
                const w = {
                  ...previewWorks[0],
                  id: Date.now(),
                  title: file.name.replace(/\.[^.]+$/, ""),
                  url: URL.createObjectURL(file),
                  asset: "local-preview",
                  mediaType: file.type,
                  description: "Your local preview upload. Not saved or published.",
                  category: "OTHER",
                  tools: "Local preview upload",
                  demo: false,
                };
                setSamples((s) => [...s, w]);
                setPreviewAdd(false);
                setUploadError("");
              }}
            />
          </label>
          {uploadError && <Notice error>{uploadError}</Notice>}
          <Link to="/join" className="self-primary">
            SIGN IN TO SAVE YOUR WORK <ArrowUpRight size={16} />
          </Link>
        </SelfDialog>
      )}
    </main>
  );
}
export function SelfPreview() {
  return <SelfContent preview />;
}
export default function SelfPage() {
  return (
    <Protected>
      <SelfContent />
    </Protected>
  );
}
