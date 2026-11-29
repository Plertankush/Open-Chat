import { Mascot } from "@/components/brand/mascot";

/** Full-screen page shown for a moment after sign-up or log-in: the loader jumps while the account is set up. */
export function SigningIn() {
  return (
    <div
      className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background"
      role="status"
    >
      <Mascot size={160} variant="jump" />
      <p className="font-medium text-muted-foreground text-sm">
        Setting things up for you
      </p>
    </div>
  );
}
