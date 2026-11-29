import Image from "next/image";
import Link from "next/link";
import { BackButton } from "@/components/shared/back-button";
import { Button } from "@/components/ui/button";
import { getAvatarSrc } from "@/lib/avatars";

type ComingSoonPageProps = {
  /** Headline, for example "Create mode is on its way". */
  title: string;
  /** One or two sentences about what will live here. */
  description: string;
  /** Profile picture id shown above the text. */
  avatar: number;
};

/** Full page for a feature that is not built yet. Create and Projects both open it. */
export function ComingSoonPage({
  title,
  description,
  avatar,
}: ComingSoonPageProps) {
  return (
    <div className="flex h-dvh flex-col bg-background">
      <div className="p-4 md:hidden">
        <BackButton className="md:hidden" variant="outline" />
      </div>
      <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 pb-16 text-center">
        <Image
          alt=""
          className="size-28 rounded-full"
          height={112}
          priority
          src={getAvatarSrc(avatar)}
          width={112}
        />
        <span className="rounded-full border border-border px-3 py-1 font-medium text-xs">
          Coming soon
        </span>
        <h1 className="font-semibold text-3xl tracking-tight">{title}</h1>
        <p className="max-w-md text-muted-foreground text-sm leading-relaxed">
          {description}
        </p>
        <Button asChild size="lg">
          <Link href="/">Back to chat</Link>
        </Button>
      </main>
    </div>
  );
}
