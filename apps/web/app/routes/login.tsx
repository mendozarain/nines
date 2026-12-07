import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { AuthShell, friendlyAuthError } from "~/components/auth-shell";
import { Field, FormError } from "~/components/field";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { authClient } from "~/lib/auth-client";
import { DEMO_MODE, demoSignIn, setDemoProfile } from "~/lib/demo-api";

export function meta() {
  return [{ title: "Sign in · Nines" }];
}

export default function Login() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    setPending(true);
    setError("");
    if (DEMO_MODE) {
      const res = demoSignIn(email);
      setPending(false);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      navigate("/");
      return;
    }
    const result = await authClient.signIn.email({ email, password });
    setPending(false);
    if (result.error) {
      setError(friendlyAuthError(result.error.message));
      return;
    }
    navigate("/");
  }

  return (
    <AuthShell title="Sign in" subtitle="Open your books for the day.">
      <form className="grid gap-4" onSubmit={onSubmit}>
        <FormError message={error} />
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={DEMO_MODE ? "demo@nines.local" : undefined}
            required
          />
        </Field>
        <Field label="Password" htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            defaultValue={DEMO_MODE ? "station123" : undefined}
            required
          />
        </Field>
        <Button type="submit" size="lg" className="mt-1 w-full" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      {DEMO_MODE ? (
        <div className="grid gap-2 border-t border-border pt-4">
          <p className="text-center text-[12px] text-muted-foreground">Instant preview</p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setDemoProfile("fuel");
                navigate("/");
              }}
            >
              Fuel station
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setDemoProfile("shop");
                navigate("/");
              }}
            >
              General store
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-center text-[13px] text-muted-foreground">
          New business?{" "}
          <Link className="font-medium text-[var(--blue)] underline-offset-4 hover:underline" to="/signup">
            Create an account
          </Link>
        </p>
      )}
      <p className="text-center font-mono text-[11px] text-muted-foreground">
        demo@nines.local / station123 · shop@nines.local / shop123
      </p>
    </AuthShell>
  );
}
