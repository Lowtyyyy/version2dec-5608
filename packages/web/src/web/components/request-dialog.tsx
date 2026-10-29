import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { X, ArrowUpRight, Check } from "lucide-react";
import { authClient } from "../lib/auth";
import { useRequest } from "../queries/creative";
import { Notice } from "./shared";
export function RequestDialog({
  profileId,
  creationId,
  name,
  demo,
  onClose,
  initial = "Collaboration",
  personal = true,
  commercial = true,
}: {
  profileId: number;
  creationId?: number;
  name: string;
  demo: boolean;
  onClose: () => void;
  initial?: string;
  personal?: boolean;
  commercial?: boolean;
}) {
  const { data: session } = authClient.useSession();
  const request = useRequest();
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  const [kind, setKind] = useState(initial);
  const [message, setMessage] = useState("");
  return (
    <div className="modal-overlay">
      <dialog
        ref={dialogRef}
        onCancel={onClose}
        className="modal"
        aria-modal="true"
        aria-label="Contact creator"
      >
        <button className="modal-close" aria-label="Close dialog" onClick={onClose}>
          <X />
        </button>
        <span className="eyebrow">A CONVERSATION STARTS HERE</span>
        <h2>{request.isSuccess ? "Message sent." : `Work with ${name}.`}</h2>
        {request.isSuccess ? (
          <>
            <div className="success-icon">
              <Check />
            </div>
            <p>
              Your request is now in the creator’s inbox. You can see it in Messages. No payment has
              been taken and no license has been issued.
            </p>
            <Link className="button" to="/messages">
              VIEW MESSAGES <ArrowUpRight size={16} />
            </Link>
          </>
        ) : demo ? (
          <>
            <Notice>
              This is a fictional demo creator. This artwork is illustrative and is not available to
              license on Mesh.
            </Notice>
            <p>
              Member profiles can receive real inquiries. Create your Digital Self to join the
              creative economy.
            </p>
            <Link className="button" to="/join">
              CREATE YOUR DIGITAL SELF <ArrowUpRight size={16} />
            </Link>
          </>
        ) : !session ? (
          <>
            <p>
              Sign in to send a brief or request a license. Your name and email will be shared with
              the creator.
            </p>
            <Link className="button" to="/join">
              SIGN IN TO CONTINUE <ArrowUpRight size={16} />
            </Link>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              request.mutate({
                profileId,
                creationId,
                kind: kind as
                  | "Personal use"
                  | "Commercial use"
                  | "Exclusive license"
                  | "Collaboration",
                message,
              });
            }}
          >
            <label>
              TYPE OF REQUEST
              <select value={kind} onChange={(e) => setKind(e.target.value)}>
                {(creationId
                  ? [
                      ...(personal ? ["Personal use"] : []),
                      ...(commercial ? ["Commercial use"] : []),
                      "Exclusive license",
                      "Collaboration",
                    ]
                  : ["Collaboration"]
                ).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label>
              YOUR BRIEF
              <textarea
                aria-label="Your brief"
                required
                minLength={10}
                maxLength={4000}
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell them about your project, intended use, timeline and budget."
              />
            </label>
            <p className="form-note">
              Sending as {session.user.name}. Your email is shared with the creator for their reply.
              Requests are not binding licenses.
            </p>
            {request.error && <Notice error>{request.error.message}</Notice>}
            <button disabled={request.isPending} className="button">
              {request.isPending ? "SENDING…" : "SEND REQUEST"}
              <ArrowUpRight size={16} />
            </button>
          </form>
        )}
      </dialog>
    </div>
  );
}
