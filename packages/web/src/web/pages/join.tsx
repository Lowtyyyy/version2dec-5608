import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { authClient } from "../lib/auth";
import { Notice } from "../components/shared";
export default function Join() {
  const [, navigate] = useLocation();
  const { data: session } = authClient.useSession();
  const [mode, setMode] = useState(
    new URLSearchParams(location.search).get("mode") === "signin" ? "signin" : "join",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  if (session)
    return (
      <div className="gate">
        <span className="eyebrow">YOU’RE IN.</span>
        <h1>
          Your creative
          <br />
          life starts here.
        </h1>
        <Link className="button" to="/self">
          MY DIGITAL SELF <ArrowUpRight size={16} />
        </Link>
      </div>
    );
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(e.currentTarget);
    try {
      const input = { email: String(data.get("email")), password: String(data.get("password")) };
      const opts = {
        onSuccess: async (ctx: { response: Response }) => {
          const token = ctx.response.headers.get("set-auth-token");
          if (token) localStorage.setItem("runable.managed-auth.token", token);
        },
      };
      const r =
        mode === "join"
          ? await authClient.signUp.email({ ...input, name: String(data.get("name")) }, { ...opts })
          : await authClient.signIn.email(input, { ...opts });
      if (r.error) setError(r.error.message ?? "Unable to sign in.");
      else navigate("/self");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not connect. Try again.");
    } finally {
      setBusy(false);
    }
  }
  async function google() {
    setBusy(true);
    setError("");
    try {
      const r = await authClient.managedAuth.signIn({ provider: "google" });
      if (r.error && r.error.code !== "POPUP_CLOSED")
        setError(r.error.message ?? "Google sign-in failed.");
      else if (!r.error) navigate("/self");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-layout">
      <div className="auth-visual auth-visual-portrait">
        <div>
          <span className="eyebrow">YOUR CREATIVITY IS THE BEGINNING.</span>
          <h2>
            Bring your work together and own your digital identity.
          </h2>
          <p className="auth-art-caption">
            Whether you create with AI, a camera, a brush or a combination of tools, you decide how
            your work can be used, shared and monetized.
          </p>
        </div>
      </div>
      <div className="auth-form">
        <span className="eyebrow">THE HUMAN CREATIVE ECONOMY</span>
        <h1>
          {mode === "join" ? (
            <>
              Your digital self
              <br />
              starts here.
            </>
          ) : (
            <>
              Good to
              <br />
              have you back.
            </>
          )}
        </h1>
        <p>
          {mode === "join" ? (
            <>
              We're just getting started. Join the first creators helping shape a future where human
              creativity is protected, recognised and valued. MESH is at an early stage, and your
              participation helps us turn that ambition into reality.
              <br />
              <strong>Join MESH as a founding creator and get free founder membership for life.</strong>{" "}
              Help shape the platform from day one.
            </>
          ) : (
            "Sign in to your creative life."
          )}
        </p>
        <div className="view-tabs">
          <button
            className={mode === "join" ? "selected" : ""}
            onClick={() => {
              setMode("join");
              setError("");
            }}
          >
            Join Mesh
          </button>
          <button
            className={mode === "signin" ? "selected" : ""}
            onClick={() => {
              setMode("signin");
              setError("");
            }}
          >
            Sign in
          </button>
        </div>
        <button disabled={busy} className="button secondary wide google" onClick={google}>
          <b>G</b> CONTINUE WITH GOOGLE <ArrowUpRight size={15} />
        </button>
        <div className="or">
          <span />
          OR USE EMAIL
          <span />
        </div>
        <form onSubmit={submit}>
          {mode === "join" && (
            <label>
              YOUR NAME
              <input
                aria-label="name"
                name="name"
                required
                minLength={2}
                maxLength={60}
                autoComplete="name"
                placeholder="What should we call you?"
              />
            </label>
          )}
          <label>
            EMAIL
            <input
              aria-label="email"
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
            />
          </label>
          <label>
            PASSWORD
            <div className="password-input">
              <input
                aria-label="password"
                name="password"
                type={show ? "text" : "password"}
                required
                minLength={8}
                maxLength={128}
                autoComplete={mode === "join" ? "new-password" : "current-password"}
                placeholder="At least 8 characters"
              />
              <button
                type="button"
                aria-label="Show or hide password"
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          {mode === "join" && (
            <label className="check-label">
              <input
                aria-label="Confirm public profile and rights responsibility"
                type="checkbox"
                required
              />
              I understand published profiles and creations are public. I’m responsible for the
              rights to work I publish.
            </label>
          )}
          {error && <Notice error>{error}</Notice>}
          <button disabled={busy} className="button wide">
            {busy ? "CONNECTING…" : mode === "join" ? "CREATE ACCOUNT" : "SIGN IN"}
            <ArrowUpRight size={16} />
          </button>
        </form>
        <p className="form-note">
          Your participation helps us prove that creators need better protection and build the
          foundations to make it happen.
        </p>
      </div>
    </main>
  );
}
