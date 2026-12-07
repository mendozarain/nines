import type { ReactNode } from "react";
import { BrandMark } from "~/components/pixel-art";
import { ThemeToggle } from "~/components/theme-toggle";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 py-14">
      <div className="absolute right-5 top-5">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-[400px]">
        <div className="mb-7 flex flex-col items-center text-center">
          <BrandMark size="lg" />
          <p className="mt-2.5 text-[13.5px] text-muted-foreground">Books for Philippine small businesses</p>
        </div>
        <div className="nines-panel p-6 sm:p-7">
          <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-foreground">{title}</h1>
          <p className="mt-1 text-[13.5px] text-muted-foreground">{subtitle}</p>
          <div className="mt-6 grid gap-4">{children}</div>
        </div>
      </div>
    </main>
  );
}

export function friendlyAuthError(message?: string | null) {
  if (!message) return "Something went wrong. Please try again.";
  if (/already exists/i.test(message)) return "An account with this email already exists. Sign in instead.";
  if (/invalid email or password/i.test(message)) return "Email or password is incorrect.";
  if (/password/i.test(message)) return "Use at least 8 characters for the password.";
  return message;
}
