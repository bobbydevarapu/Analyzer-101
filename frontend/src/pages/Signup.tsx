import { API_BASE_URL } from "@/lib/api-config";
import { takeSignupDraft } from "@/lib/signup-draft";
import { ArrowRight } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AuthFormLayout, PasswordInput, RolePicker, authInputClass, authLabelClass, authSubmitClass } from "../components/AuthFormLayout";

const roles = ["student", "teacher"] as const;

export default function Signup() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState<(typeof roles)[number]>(params.get("role") === "teacher" ? "teacher" : "student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const draft = takeSignupDraft();
    if (draft) {
      setEmail(draft.email);
      setPassword(draft.password);
    }
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("The passwords don’t match.");
      return;
    }
    if (!name.trim() || !password.trim()) {
      setError("Enter your full name and a password.");
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.set("name", name.trim());
      body.set("email", email.trim());
      body.set("password", password);
      body.set("role", role);
      const response = await fetch(`${API_BASE_URL}/signup`, { method: "POST", body });
      const data = await response.json().catch(() => null);
      if (!data || response.status >= 500) throw new Error("The analyzer API is unavailable. Try again shortly.");
      if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Signup failed.");
      setPassword("");
      setConfirm("");
      if (role === "teacher") setPending(true);
      else navigate("/login?role=student", { replace: true, state: { email: email.trim(), created: true } });
    } catch (failure) {
      setError(failure instanceof TypeError ? "Couldn’t reach the analyzer. Check your connection and try again." :
        failure instanceof Error ? failure.message : "Signup failed.");
    } finally {
      setBusy(false);
    }
  }

  return <AuthFormLayout title={<>Create an <span className="text-gradient">account</span></>}
    description={role === "teacher" ? "Teacher accounts require administrator approval." : "Create a student account to submit assignments."}>
    {pending ? <p role="status" className="rounded-lg border border-emerald-400/30 p-3 text-sm text-emerald-200">Request submitted. You can sign in once an administrator approves your account.</p> :
      <form onSubmit={submit} className="space-y-4">
        <RolePicker<(typeof roles)[number]> roles={roles} value={role} onChange={setRole} disabled={busy} />
        <label className={authLabelClass}>Full name
          <input required autoComplete="name" className={authInputClass} value={name} onChange={event => setName(event.target.value)} />
        </label>
        <label className={authLabelClass}>Email
          <input type="email" required autoComplete="email" className={authInputClass} value={email} onChange={event => setEmail(event.target.value)} />
        </label>
        <PasswordInput label="Password" name="password" autoComplete="new-password" required value={password} onChange={event => setPassword(event.target.value)} />
        <PasswordInput label="Confirm password" name="confirmPassword" autoComplete="new-password" required value={confirm} onChange={event => setConfirm(event.target.value)} />
        {error && <p role="alert" className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
        <button type="submit" disabled={busy} className={authSubmitClass}>{busy ? "Creating account…" : "Create account"} <ArrowRight size={17} aria-hidden="true" /></button>
      </form>}
    <p className="mt-4 text-center text-sm text-muted-foreground">Already have an account?{" "}
      <Link to={`/login?role=${role}`} state={{ email }} className="font-semibold text-orange-200 underline-offset-4 hover:underline">Sign in</Link>
    </p>
  </AuthFormLayout>;
}
