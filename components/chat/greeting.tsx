"use client";

import { motion } from "framer-motion";
import { Logo } from "@/components/brand/logo";
import { useMode } from "@/hooks/use-mode";
import type { AppMode } from "@/lib/mode";

const ENTER = { duration: 0.5, ease: [0.22, 1, 0.36, 1] } as const;

const GREETINGS: Record<AppMode, { title: string; subtitle: string }> = {
  ask: {
    subtitle: "Chat, learn, write and research.",
    title: "What are we working on?",
  },
  create: {
    subtitle: "Create documents, files and more. Coming soon.",
    title: "What are we creating?",
  },
};

/** Empty-chat title: logo and name on one line, then a short line under it. Changes with the mode. */
export const Greeting = () => {
  const { mode } = useMode();
  const { title, subtitle } = GREETINGS[mode];

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-3 px-4"
      initial={{ opacity: 0, y: 10 }}
      transition={ENTER}
    >
      <div className="flex items-center gap-3">
        <Logo className="text-foreground" size={32} />
        <h1 className="font-semibold text-2xl text-foreground tracking-tight md:text-3xl">
          {title}
        </h1>
      </div>
      <p className="text-center text-muted-foreground text-sm">{subtitle}</p>
    </motion.div>
  );
};
