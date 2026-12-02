import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useMine, useSaveProfile } from "../queries/creative";
import { portfolioLinkSchema } from "../../shared/portfolio";
import { PortfolioFields } from "./profile-fields";
import { SelfDialog } from "./self-dialogs";
import { Notice } from "./shared";

type Profile = NonNullable<ReturnType<typeof useMine>["data"]>;

export function ConnectionsDialog({ profile, onClose }: { profile: Profile; onClose: () => void }) {
  const [links, setLinks] = useState(profile.portfolioLinks.length ? profile.portfolioLinks : [{ platform: "Website" as const, url: "", embed: false }]);
  const [error, setError] = useState("");
  const save = useSaveProfile();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (save.isPending) return;
    const valid = portfolioLinkSchema.array().max(12).safeParse(links);
    if (!valid.success) { setError(valid.error.issues[0]?.message ?? "Check your website links."); return; }
    setError("");
    try {
      await save.mutateAsync({
        name: profile.name, location: profile.location, disciplines: profile.disciplines,
        bio: profile.bio, available: profile.available, avatarAsset: profile.avatarAsset,
        portfolioLinks: valid.data,
      });
      onClose();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save your connections."); }
  }
  return (
    <SelfDialog title="YOUR DIGITAL SELF / CONNECTIONS" onClose={() => { if (!save.isPending) onClose(); }}>
      <h2>Your work, connected.</h2>
      <p>Add links to the places your work already lives. Saved links appear on your public creator profile. This shares a link—not access to your account.</p>
      <form onSubmit={submit}>
        <fieldset className="connections-editor-fields" disabled={save.isPending}>
          <legend className="sr-only">Edit website connections</legend>
          <PortfolioFields links={links} onChange={setLinks} />
        </fieldset>
        {error && <Notice error>{error}</Notice>}
        <div className="self-dialog-actions">
          <button className="self-primary" disabled={save.isPending}>{save.isPending ? "SAVING…" : "SAVE CONNECTIONS"}<ArrowUpRight size={16} /></button>
          <button type="button" disabled={save.isPending} onClick={onClose}>CANCEL</button>
        </div>
      </form>
    </SelfDialog>
  );
}