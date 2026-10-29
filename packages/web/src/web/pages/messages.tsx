import { Link } from "wouter";
import { Mail, ArrowUpRight } from "lucide-react";
import { useInbox, useMine } from "../queries/creative";
import { Protected, Loading, Notice, number } from "../components/shared";
function MessagesContent() {
  const q = useInbox();
  const mine = useMine();
  return (
    <main className="page messages">
      <div className="page-kicker">
        <span>CREATIVE CONNECTIONS</span>
        <span>HUMAN TO HUMAN</span>
      </div>
      <h1>
        Conversations.
        <br />
        <span className="muted">Possibilities.</span>
      </h1>
      <p className="page-intro">License requests and collaboration briefs, all in one place.</p>
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <Notice error>{q.error.message}</Notice>
      ) : q.data?.length ? (
        <div className="message-list">
          {q.data.map((r) => (
            <article key={r.id}>
              <div className="message-header">
                <span className="eyebrow">
                  {r.profileId === mine.data?.id ? "RECEIVED" : "SENT"} / {r.kind.toUpperCase()}
                </span>
                <time>{new Date(r.createdAt).toLocaleDateString()}</time>
              </div>
              <h2>
                {r.profileId === mine.data?.id ? r.name : `To Digital Self #${number(r.profileId)}`}
              </h2>
              <p className="message-body">{r.message}</p>
              <div className="message-links">
                {r.creationId && (
                  <Link to={`/creation/${r.creationId}`}>
                    CREATION #{number(r.creationId)} <ArrowUpRight size={14} />
                  </Link>
                )}
                {r.profileId === mine.data?.id && (
                  <a
                    href={`mailto:${r.email}?subject=${encodeURIComponent("Re: Your Mesh " + r.kind + " request")}`}
                  >
                    <Mail size={14} /> REPLY BY EMAIL
                  </a>
                )}
              </div>
              <p className="form-note">
                An inquiry, not an issued license. Agree scope, fees and rights directly before
                proceeding.
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty">
          <Mail size={36} />
          <h2>Room for a new connection.</h2>
          <p>
            Received and sent requests will appear here.
            <br />
            Discover a creator to start a conversation.
          </p>
          <Link className="button" to="/explore?view=creators">
            DISCOVER CREATORS <ArrowUpRight size={16} />
          </Link>
        </div>
      )}
    </main>
  );
}
export default function Messages() {
  return (
    <Protected>
      <MessagesContent />
    </Protected>
  );
}
