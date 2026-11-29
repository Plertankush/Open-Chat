"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LOCAL_USER } from "@/lib/auth";
import { signIn, type StoredUser } from "@/lib/fake-auth";
import { cn } from "@/lib/utils";
import { SigningIn } from "./signing-in";

type AuthMode = "register" | "login";

const MIN_PASSWORD_LENGTH = 8;
/** How long the loading page shows before the person is let in (a pretend wait, there is no server yet). */
const SIGN_IN_DELAY_MS = 2000;

const STEPS = [
  "Sign up your account",
  "Set up your workspace",
  "Set up your profile",
] as const;

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24">
      <text
        fill="currentColor"
        fontFamily="inherit"
        fontSize="20"
        fontWeight="700"
        textAnchor="middle"
        x="12"
        y="18"
      >
        G
      </text>
    </svg>
  );
}

function StepList() {
  return (
    <ol className="flex w-full max-w-xs flex-col gap-3">
      {STEPS.map((step, index) => (
        <li
          className={cn(
            "flex h-11 items-center gap-3 rounded-lg px-4 text-sm font-medium",
            index === 0
              ? "bg-foreground text-background"
              : "bg-foreground/10 text-foreground/80"
          )}
          key={step}
        >
          <span
            className={cn(
              "flex size-5 items-center justify-center rounded-full text-[11px]",
              index === 0 ? "bg-background text-foreground" : "bg-foreground/15"
            )}
          >
            {index + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  );
}

function BrandPanel({ mode }: { mode: AuthMode }) {
  return (
    <section className="dark relative m-4 hidden flex-1 flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl bg-[image:var(--brand-gradient)] px-8 text-center text-foreground md:flex">
      <div className="relative flex flex-col items-center gap-6">
        <div className="flex items-center gap-2.5">
          <Logo className="text-foreground" size={26} />
          <span className="font-semibold text-lg">Planwise</span>
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="font-semibold text-3xl tracking-tight">
            {mode === "register" ? "Get Started with Us" : "Welcome back"}
          </h2>
          <p className="mx-auto max-w-xs text-foreground/85 text-sm">
            {mode === "register"
              ? "Complete these easy steps to register your account."
              : "Log in to continue planning your software."}
          </p>
        </div>
        {mode === "register" ? <StepList /> : null}
      </div>
    </section>
  );
}

type FieldProps = {
  label: string;
  children: React.ReactNode;
  className?: string;
};

function Field({ label, children, className }: FieldProps) {
  return (
    <label className={cn("flex flex-col gap-2 text-sm font-medium", className)}>
      {label}
      {children}
    </label>
  );
}

const INPUT_CLASS = "h-11 bg-muted/50";

/** Sign up and log in screen. Pretend only: it remembers a name in this browser and lets you in. */
export function AuthScreen({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingUser, setPendingUser] = useState<Omit<StoredUser, "avatar"> | null>(null);
  const isRegister = mode === "register";

  useEffect(() => {
    if (!pendingUser) {
      return;
    }
    const timer = window.setTimeout(() => {
      signIn(pendingUser);
      router.replace("/");
    }, SIGN_IN_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [pendingUser, router]);

  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault();

      if (!email.includes("@")) {
        setError("Enter a valid email address.");
        return;
      }
      if (isRegister && password.length < MIN_PASSWORD_LENGTH) {
        setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
        return;
      }
      if (!password) {
        setError("Enter your password.");
        return;
      }

      const typedName = `${firstName} ${lastName}`.trim();
      setPendingUser({ email, name: typedName || email.split("@")[0] });
    },
    [email, firstName, isRegister, lastName, password]
  );

  const handleProvider = useCallback(() => {
    setPendingUser({ email: LOCAL_USER.email, name: LOCAL_USER.name });
  }, []);

  const handleToggleVisibility = useCallback(() => {
    setShowPassword((value) => !value);
  }, []);

  if (pendingUser) {
    return <SigningIn />;
  }

  return (
    <div className="flex min-h-dvh bg-background">
      <BrandPanel mode={mode} />

      <section className="flex flex-1 items-center justify-center px-6 py-10">
        <form
          className="flex w-full max-w-sm flex-col gap-5"
          onSubmit={handleSubmit}
        >
          <div className="flex items-center justify-center gap-2.5 md:hidden">
            <Logo className="text-foreground" size={26} />
            <span className="font-semibold text-lg">Planwise</span>
          </div>

          <header className="flex flex-col items-center gap-2 text-center">
            <h1 className="font-semibold text-2xl tracking-tight">
              {isRegister ? "Sign Up Account" : "Log In"}
            </h1>
            <p className="text-muted-foreground text-sm">
              {isRegister
                ? "Enter your personal data to create your account."
                : "Enter your email and password to continue."}
            </p>
          </header>

          <div className="grid grid-cols-2 gap-3">
            <Button
              className="h-11"
              onClick={handleProvider}
              type="button"
              variant="outline"
            >
              <GoogleMark className="size-5" />
              Google
            </Button>
            <Button
              className="h-11"
              onClick={handleProvider}
              type="button"
              variant="outline"
            >
              <GitHubMark className="size-5" />
              Github
            </Button>
          </div>

          <div className="flex items-center gap-3 text-muted-foreground text-xs">
            <span className="h-px flex-1 bg-border" />
            Or
            <span className="h-px flex-1 bg-border" />
          </div>

          {isRegister ? (
            <div className="grid grid-cols-2 gap-3">
              <Field label="First Name">
                <Input
                  className={INPUT_CLASS}
                  onChange={(event) => setFirstName(event.target.value)}
                  placeholder="eg. John"
                  value={firstName}
                />
              </Field>
              <Field label="Last Name">
                <Input
                  className={INPUT_CLASS}
                  onChange={(event) => setLastName(event.target.value)}
                  placeholder="eg. Francisco"
                  value={lastName}
                />
              </Field>
            </div>
          ) : null}

          <Field label="Email">
            <Input
              autoComplete="email"
              className={INPUT_CLASS}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="eg. johnfrans@gmail.com"
              type="email"
              value={email}
            />
          </Field>

          <Field label="Password">
            <span className="relative block">
              <Input
                autoComplete={isRegister ? "new-password" : "current-password"}
                className={cn(INPUT_CLASS, "pr-11")}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                type={showPassword ? "text" : "password"}
                value={password}
              />
              <button
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2"
                onClick={handleToggleVisibility}
                type="button"
              >
                <Icon className="size-5" name={showPassword ? "eye" : "lock"} />
              </button>
            </span>
          </Field>

          {isRegister ? (
            <p className="-mt-2 text-muted-foreground text-xs">
              Must be at least {MIN_PASSWORD_LENGTH} characters.
            </p>
          ) : null}
          {error ? (
            <p className="-mt-2 text-destructive text-xs" role="alert">
              {error}
            </p>
          ) : null}

          <Button className="h-11 text-[15px]" type="submit">
            {isRegister ? "Sign Up" : "Log In"}
          </Button>

          <p className="text-center text-muted-foreground text-sm">
            {isRegister ? "Already have an account? " : "New to Planwise? "}
            <Link
              className="font-semibold text-foreground"
              href={isRegister ? "/login" : "/register"}
            >
              {isRegister ? "Log in" : "Sign up"}
            </Link>
          </p>

          <p className="text-center text-[11px] text-muted-foreground/70">
            Preview only: nothing is sent to a server.
          </p>
        </form>
      </section>
    </div>
  );
}
