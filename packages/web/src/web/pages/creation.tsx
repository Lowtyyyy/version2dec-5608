import { useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowUpRight, Check, X, ArrowLeft } from "lucide-react";
import { useCreation } from "../queries/creative";
import { ArtMedia, Loading, Notice, number } from "../components/shared";
import { RequestDialog } from "../components/request-dialog";
export default function Creation() {
  const { id } = useParams<{ id: string }>();
  const q = useCreation(Number(id));
  const [dialog, setDialog] = useState(false);
  const [license, setLicense] = useState("Commercial use");
  if (q.isLoading) return <Loading />;
  if (q.error || !q.data)
    return (
      <main className="page">
        <Notice error>This creation could not be found.</Notice>
        <Link to="/explore">Back to Explore</Link>
      </main>
    );
  const w = q.data;
  return (
    <main className="page">
      <div className="detail-top">
        <Link to="/explore">
          <ArrowLeft size={14} /> BACK TO EXPLORE
        </Link>
        <span>CREATION #{number(w.id)}</span>
        <span>{w.category}</span>
      </div>
      <div className="detail-layout">
        <div>
          <div className="detail-art">
            <ArtMedia work={w} controls />
          </div>
          <div className="detail-description">
            <span className="eyebrow">ABOUT THIS WORK</span>
            <p>{w.description || "An independent creative work, made and shared on Mesh."}</p>
          </div>
        </div>
        <div className="detail-panel">
          <span className="eyebrow">
            {w.demo ? "DEMO COLLECTION" : "REGISTERED CREATION"} / #{number(w.id)}
          </span>
          <h1>{w.title}</h1>
          <Link className="byline" to={`/creator/${w.creator.id}`}>
            <span className="creator-monogram">{w.creator.name[0]}</span>
            <div>
              Created by <strong>{w.creator.name}</strong>
              <span>DIGITAL SELF #{number(w.creator.id)}</span>
            </div>
            <ArrowUpRight size={18} />
          </Link>
          <dl className="metadata">
            <div>
              <dt>CREATED</dt>
              <dd>
                {new Date(w.createdAt).toLocaleDateString("en-GB", {
                  month: "long",
                  year: "numeric",
                })}
              </dd>
            </div>
            <div>
              <dt>AI INVOLVEMENT</dt>
              <dd>{w.ai}</dd>
            </div>
            <div>
              <dt>TOOLS</dt>
              <dd>{w.tools || "Not specified"}</dd>
            </div>
            <div>
              <dt>OWNERSHIP</dt>
              <dd>
                {w.demo ? "DEMO CLAIM" : "CREATOR-CLAIMED"} <Check size={12} />
              </dd>
            </div>
          </dl>
          <span className="eyebrow">USAGE RIGHTS</span>
          <div className="rights">
            {[
              [w.personal, "Personal use"],
              [w.commercial, "Commercial licensing"],
              [w.remix, "Remixing"],
              [w.training, "AI training"],
            ].map(([v, t]) => (
              <div key={String(t)}>
                {v ? <Check size={14} /> : <X size={14} />}
                <span>{t}</span>
                <span>{v ? "ALLOWED" : "NOT ALLOWED"}</span>
              </div>
            ))}
          </div>
          <div className="licenses">
            <span className="eyebrow">
              {w.demo ? "EXAMPLE LICENSE PRICING" : "REQUEST A LICENSE"}
            </span>
            {[
              ...(w.personal ? ["Personal use"] : []),
              ...(w.commercial ? ["Commercial use"] : []),
              "Exclusive license",
            ].map((k) => (
              <button
                className={license === k ? "selected" : ""}
                key={k}
                onClick={() => setLicense(k)}
              >
                <span className="radio-dot" />
                {k}
                <strong>
                  €{k === "Personal use" ? 10 : k === "Commercial use" ? w.price : w.exclusivePrice}
                </strong>
              </button>
            ))}
          </div>
          <button className="button wide" onClick={() => setDialog(true)}>
            REQUEST LICENSE <ArrowUpRight size={16} />
          </button>
          <button
            className="button secondary wide"
            onClick={() => {
              setLicense("Collaboration");
              setDialog(true);
            }}
          >
            CONTACT CREATOR <ArrowUpRight size={16} />
          </button>
          <p className="form-note">
            {w.demo
              ? "Illustrative demo only. Source artwork is not licensed through this profile."
              : "Rights and ownership are declared by the creator, not independently verified. License terms are agreed directly with the creator. No checkout or automatic license issuance."}
          </p>
        </div>
      </div>
      {dialog && (
        <RequestDialog
          name={w.creator.name}
          profileId={w.profileId}
          creationId={w.id}
          demo={w.demo}
          personal={w.personal}
          commercial={w.commercial}
          initial={license}
          onClose={() => setDialog(false)}
        />
      )}
    </main>
  );
}
