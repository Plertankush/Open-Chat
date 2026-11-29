"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import type { VoiceRecorder } from "@/hooks/use-voice-recorder";

const BAR_COUNT = 32;
const MIN_LEVEL = 0.12;
const BAR_IDS = Array.from({ length: BAR_COUNT }, (_, index) => `bar-${index}`);

/** 75 becomes "1:15". */
function formatElapsed(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/** Bars that follow the real microphone level. Heights are written straight to the DOM each frame to avoid re-renders. */
function Waveform({ analyser }: { analyser: AnalyserNode | null }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!(container && analyser)) {
      return;
    }
    const bars = Array.from(container.children) as HTMLElement[];
    const data = new Uint8Array(analyser.frequencyBinCount);
    let frame = 0;

    const draw = () => {
      analyser.getByteFrequencyData(data);
      bars.forEach((bar, index) => {
        const level = (data[index] ?? 0) / 255;
        bar.style.transform = `scaleY(${Math.max(MIN_LEVEL, level)})`;
      });
      frame = requestAnimationFrame(draw);
    };
    draw();

    return () => cancelAnimationFrame(frame);
  }, [analyser]);

  return (
    <div
      aria-hidden="true"
      className="flex h-8 min-w-0 flex-1 items-center justify-center gap-0.5"
      ref={containerRef}
    >
      {BAR_IDS.map((id) => (
        <span
          className="h-full max-w-1 min-w-0.5 flex-1 origin-center rounded-full bg-foreground/70"
          key={id}
          style={{ transform: `scaleY(${MIN_LEVEL})` }}
        />
      ))}
    </div>
  );
}

type VoiceRecorderBarProps = Pick<
  VoiceRecorder,
  "analyser" | "close" | "done" | "elapsed" | "state"
>;

/**
 * Replaces the composer's action row while recording.
 * Close stops and throws the recording away. Done stops and puts the text into the message box.
 */
export function VoiceRecorderBar({
  analyser,
  close,
  done,
  elapsed,
  state,
}: VoiceRecorderBarProps) {
  const isFinishing = state === "finishing";

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [close]);

  return (
    <div
      aria-label="Voice recording"
      className="flex w-full items-center gap-2"
      role="group"
    >
      <Button
        aria-label="Close and discard recording"
        disabled={isFinishing}
        onClick={close}
        size="icon"
        type="button"
        variant="outline"
      >
        <Icon className="size-5" name="close" />
      </Button>
      <div className="well flex h-9 min-w-0 flex-1 items-center gap-3 rounded-full px-3.5">
        <span
          aria-hidden="true"
          className="size-2 shrink-0 animate-pulse rounded-full bg-brand"
        />
        <span className="sr-only" role="status">
          {isFinishing ? "Finishing" : "Recording"}
        </span>
        <Waveform analyser={analyser} />
        <span className="shrink-0 font-medium text-sm tabular-nums">
          {formatElapsed(elapsed)}
        </span>
      </div>
      <Button
        aria-label="Done, insert text"
        disabled={isFinishing}
        onClick={done}
        size="icon"
        type="button"
        variant="default"
      >
        <Icon
          className={isFinishing ? "size-5 animate-spin" : "size-5"}
          name={isFinishing ? "spinner" : "check"}
        />
      </Button>
    </div>
  );
}
