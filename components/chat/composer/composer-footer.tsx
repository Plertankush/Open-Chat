"use client";

import { Icon } from "@/components/icons/icon";
import { PromptInputSubmit } from "@/components/ai-elements/prompt-input";
import { Button } from "@/components/ui/button";
import type { VoiceRecorder } from "@/hooks/use-voice-recorder";
import { cn } from "@/lib/utils";
import { AttachMenu } from "./attach-menu";
import type { ComposerToolId } from "./composer-tools";
import { SkillsMenu } from "./skills-menu";
import { ToolsMenu } from "./tools-menu";
import { VoiceRecorderBar } from "./voice-recorder-bar";

type ComposerFooterProps = {
  /** Files can be added (not while a reply is being written). */
  canAttach: boolean;
  canSubmit: boolean;
  /** A reply is being written: the send button turns into stop. */
  isBusy: boolean;
  onPickFiles: (accept: string) => void;
  onStop: () => void;
  onToolChange: (tool: ComposerToolId | null) => void;
  tool: ComposerToolId | null;
  voice: VoiceRecorder;
};

function VoiceButton({ voice }: { voice: VoiceRecorder }) {
  const label = voice.supported
    ? "Voice input"
    : "Voice input is not supported in this browser";

  return (
    <Button
      aria-label={label}
      className={cn(
        "h-9 w-9 gap-1.5 rounded-full px-0",
        "sm:w-auto sm:px-3.5"
      )}
      disabled={!voice.supported || voice.state === "starting"}
      onClick={voice.start}
      title={label}
      type="button"
      variant="outline"
    >
      <Icon
        className={voice.state === "starting" ? "size-5 animate-pulse" : "size-5"}
        name="waveform"
      />
      <span className="hidden sm:inline">Voice</span>
    </Button>
  );
}

/**
 * The action row under the message box:
 * "+", Tools and Skills on the left, Voice and the round send button on the right.
 * While recording, the whole row is replaced by the recording screen.
 */
export function ComposerFooter({
  canAttach,
  canSubmit,
  isBusy,
  onPickFiles,
  onStop,
  onToolChange,
  tool,
  voice,
}: ComposerFooterProps) {
  if (voice.active) {
    return (
      <VoiceRecorderBar
        analyser={voice.analyser}
        close={voice.close}
        done={voice.done}
        elapsed={voice.elapsed}
        state={voice.state}
      />
    );
  }

  return (
    <>
      <div className="flex min-w-0 items-center gap-1.5">
        <AttachMenu disabled={!canAttach} onPick={onPickFiles} />
        <ToolsMenu onChange={onToolChange} value={tool} />
        <SkillsMenu />
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <VoiceButton voice={voice} />
        {isBusy ? (
          <Button
            aria-label="Stop"
            className="size-10 rounded-full p-0"
            data-testid="stop-button"
            onClick={onStop}
            type="button"
            variant="default"
          >
            <Icon className="size-5" name="stop" />
          </Button>
        ) : (
          <PromptInputSubmit
            className="size-10 rounded-full p-0 disabled:cursor-not-allowed"
            disabled={!canSubmit}
            variant="default"
          >
            <Icon className="size-5" name="arrowUp" />
          </PromptInputSubmit>
        )}
      </div>
    </>
  );
}
