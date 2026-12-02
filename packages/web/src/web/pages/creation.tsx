import { useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowUpRight, ArrowLeft } from "lucide-react";
import { ProcessBlocks } from "../components/process-blocks";
import "../process-chapters.css";
import { useCreation } from "../queries/creative";
import { ArtMedia, Loading, Notice, number } from "../components/shared";
import { RequestDialog } from "../components/request-dialog";
export default function Creation() {
  const { id } = useParams<{ id: string }>();
  const q = useCreation(Number(id));
  const [dialog, setDialog] = useState(false);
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
          <section className="detail-process public-process" aria-labelledby="creation-process-heading">
            <span className="eyebrow">BEHIND THIS CREATION</span>
            <h2 id="creation-process-heading">How it came together.</h2>
            {w.process?.length ? (
              <ProcessBlocks blocks={w.process} />
            ) : (
              <p className="form-note">
                {w.creator.name} hasn’t shared the process behind this piece yet.
              </p>
            )}
          </section>
        </div>
        <div className="detail-panel">
          <span className="eyebrow">
            {w.demo ? "DEMO COLLECTION" : "CREATION"} / #{number(w.id)}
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
          </dl>
          <button className="button wide" onClick={() => setDialog(true)}>
            GET IN TOUCH <ArrowUpRight size={16} />
          </button>
          <Link className="button secondary wide" to={`/creator/${w.creator.id}`}>
            {w.creator.name.toUpperCase()}’S FULL PROCESS <ArrowUpRight size={16} />
          </Link>
          {w.demo && <p className="form-note">Illustrative demo creation.</p>}
        </div>
      </div>
      {dialog && (
        <RequestDialog
          name={w.creator.name}
          profileId={w.profileId}
          creationId={w.id}
          demo={w.demo}
          onClose={() => setDialog(false)}
        />
      )}
    </main>
  );
}
