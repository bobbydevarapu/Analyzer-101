import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import AiALogo from "./AiALogo";

export const authInputClass = "w-full rounded-xl border border-white/15 bg-input px-4 py-3 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-orange-300 sm:text-sm";
export const authLabelClass = "grid gap-1.5 text-sm font-medium";
export const authSubmitClass = "landing-access-btn flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold disabled:opacity-60";

export function AuthFormLayout({ title, description, children }: { title: ReactNode; description: string; children: ReactNode }) {
  return <main className="landing-page isolate flex min-h-svh flex-col px-4 pb-8 pt-5 sm:px-8">
    <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between">
      <Link to="/" aria-label="AiA home"><AiALogo size="text-xl" /></Link>
      <Link to="/" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} aria-hidden="true" /> Home
      </Link>
    </header>
    <section aria-labelledby="auth-title" className="relative z-10 mx-auto my-auto mt-5 w-full min-w-0 max-w-md sm:mt-auto rounded-2xl border border-white/15 bg-background/95 p-5 shadow-2xl sm:p-8">
      <h1 id="auth-title" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mb-5 mt-2 text-sm text-muted-foreground">{description}</p>
      {children}
    </section>
  </main>;
}

export function RolePicker<T extends string>({ roles, value, onChange, disabled }: {
  roles: readonly T[]; value: T; onChange: (role: T) => void; disabled: boolean;
}) {
  return <div role="group" aria-label="Account type" className="flex gap-1 rounded-xl border border-white/15 bg-black/20 p-1">
    {roles.map(role => <button key={role} type="button" aria-pressed={role === value} disabled={disabled}
      onClick={() => onChange(role)}
      className="min-h-11 flex-1 rounded-lg px-2 text-sm capitalize text-muted-foreground transition-colors hover:text-white aria-pressed:bg-orange-400/15 aria-pressed:text-orange-100">
      {role}
    </button>)}
  </div>;
}

export function PasswordInput({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const Glyph = visible ? EyeOff : Eye;
  return <div className="grid gap-1.5">
    <label htmlFor={id} className={authLabelClass}>{label}</label>
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] items-center">
      <input {...props} id={id} type={visible ? "text" : "password"} className={`${authInputClass} col-start-1 row-start-1 min-w-0 pr-14`} />
      <button type="button" aria-controls={id} aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
        onClick={() => setVisible(value => !value)}
        className="z-10 col-start-1 row-start-1 mr-1 grid h-11 w-11 place-items-center justify-self-end rounded-lg text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-orange-300">
        <Glyph size={18} aria-hidden="true" />
      </button>
    </div>
  </div>;
}
