import { API_BASE_URL } from "@/lib/api-config";
import { stageSignupDraft } from "@/lib/signup-draft";
import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { AuthFormLayout, PasswordInput, RolePicker, authInputClass, authLabelClass, authSubmitClass } from "../components/AuthFormLayout";
import { useAuth } from "../context/AuthContext";

const roles = ["student", "teacher", "admin"] as const;

export default function Login() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { login } = useAuth();
  const [params] = useSearchParams();
  const requestedRole = params.get("role");
  const [role, setRole] = useState<(typeof roles)[number]>(requestedRole === "teacher" || requestedRole === "admin" ? requestedRole : "student");
  const [identifier, setIdentifier] = useState<string>(typeof state?.email === "string" ? state.email : "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function openSignup() {
    const email = identifier.trim();
    if (role !== "admin" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) stageSignupDraft({ email, password });
    navigate(`/signup?role=${role === "teacher" ? "teacher" : "student"}`);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.set("username", identifier.trim());
      body.set("password", password);
      const endpoint = role === "admin" ? "/admin/login" : "/login";
      const response = await fetch(`${API_BASE_URL}${endpoint}`, { method: "POST", body });
      const data = await response.json().catch(() => null);
      if (!data || response.status >= 500) throw new Error("The analyzer API is unavailable. Try again shortly.");
      if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Sign-in failed.");
      const accountRole = role === "admin" ? "admin" : data.role;
      if (!data.token || !roles.includes(accountRole)) throw new Error("The analyzer did not return a valid session.");
      localStorage.setItem(accountRole === "admin" ? "adminToken" : "authToken", data.token);
      if (accountRole === "teacher") localStorage.setItem("teacherToken", data.token);
      login({ username: data.display_name || identifier.trim(), email: data.email || identifier.trim(), role: accountRole });
      navigate(`/${accountRole}-dashboard`, { replace: true });
    } catch (failure) {
      setError(failure instanceof TypeError ? "Couldn’t reach the analyzer. Check your connection and try again." :
        failure instanceof Error ? failure.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  return <AuthFormLayout title={<>Sign <span className="text-gradient">in</span></>} description="Continue to your AiA workspace.">
    <form onSubmit={submit} className="space-y-4">
      <RolePicker<(typeof roles)[number]> roles={roles} value={role} disabled={busy} onChange={value => { setRole(value); setError(""); }} />
      <label className={authLabelClass}>{role === "admin" ? "Admin username" : "Email or username"}
        <input name="username" autoComplete="username" autoCapitalize="none" required className={authInputClass}
          value={identifier} onChange={event => setIdentifier(event.target.value)} />
      </label>
      <PasswordInput label="Password" name="password" autoComplete="current-password" required
        value={password} onChange={event => setPassword(event.target.value)} />
      {state?.created && !error && <p role="status" className="text-sm text-emerald-300">Account created. Sign in to continue.</p>}
      {error && <p role="alert" className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
      <button type="submit" disabled={busy} className={authSubmitClass}>{busy ? "Signing in…" : "Sign in"} <ArrowRight size={17} aria-hidden="true" /></button>
      {role !== "admin" && <p className="text-center text-sm text-muted-foreground">New to AiA?{" "}
        <button type="button" disabled={busy} onClick={openSignup} className="font-semibold text-orange-200 underline-offset-4 hover:underline">Create an account</button>
      </p>}
    </form>
  </AuthFormLayout>;
}
