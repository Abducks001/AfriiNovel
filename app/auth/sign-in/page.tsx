"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function SignInPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function resetCodeStep() {
    setSent(false);
    setCode("");
    setSentTo("");
    setError(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const body = sent ? { action: "verify-otp", code } : { action: "send-otp", intent: "signin", identifier };
      const response = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Unable to sign in.");
      if (!sent) {
        setSentTo(data.destination ?? identifier.trim());
        setSent(true);
      }
      else router.push(data.role === "ADMIN" ? "/admin" : data.role === "PUBLISHER" ? "/publisher" : "/dashboard/reader");
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to sign in."); } finally { setLoading(false); }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-6 py-16 sm:px-8">
      <div className="w-full rounded-[2rem] border border-slate-700/80 bg-card p-10 shadow-2xl shadow-black/30 backdrop-blur">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.3em] text-muted">Sign in</p>
          <h1 className="text-3xl font-semibold tracking-tight">Welcome back to AfriiNovel</h1>
          <p className="text-sm leading-6 text-muted">Access your dashboard to manage novels, chapters, or reading lists.</p>
        </div>
        <form onSubmit={submit} className="mt-10 space-y-6">
          <div className="grid gap-4">
            <label className="space-y-2 text-sm text-muted">
              <span>Email or phone number</span>
              <input required value={identifier} onChange={(event) => setIdentifier(event.target.value)} type="text" autoComplete="username" placeholder="you@example.com or +1234567890" className="w-full rounded-3xl border border-slate-700 bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30 read-only:opacity-70" readOnly={sent} />
            </label>
            {sent && <label className="space-y-2 text-sm text-muted"><span>Verification code</span><input required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} className="w-full rounded-3xl border border-slate-700 bg-background px-4 py-3 text-sm tracking-[0.35em] text-foreground outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30" /></label>}
          </div>
          {sent && <p className="text-sm text-muted">A verification code was sent to <span className="font-semibold text-foreground">{sentTo}</span>. Check your email or phone.</p>}
          {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={loading} className="inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-hover disabled:opacity-60">{loading ? "Please wait..." : sent ? "Verify and sign in" : "Send verification code"}</button>
            {sent && <button type="button" onClick={resetCodeStep} disabled={loading} className="text-sm font-semibold text-accent transition hover:text-hover disabled:opacity-60">Use a different identifier</button>}
          </div>
        </form>
      </div>
    </div>
  );
}
