import { memo, useCallback } from "react";
import { initialArtifactData, useArtifact } from "@/hooks/use-artifact";
import { Icon } from "@/components/icons/icon";

function PureArtifactCloseButton() {
  const { setArtifact } = useArtifact();
  const handleClick = useCallback(() => {
    setArtifact((currentArtifact) =>
      currentArtifact.status === "streaming"
        ? {
            ...currentArtifact,
            isVisible: false,
          }
        : { ...initialArtifactData, status: "idle" }
    );
  }, [setArtifact]);

  return (
    <button
      className="group flex size-8 items-center justify-center rounded-lg border border-transparent text-foreground transition-all duration-150 hover:border-border hover:bg-muted hover:text-foreground active:scale-95"
      data-testid="artifact-close-button"
      onClick={handleClick}
      type="button"
    >
      <Icon name="close" size={20} />
    </button>
  );
}

export const ArtifactCloseButton = memo(PureArtifactCloseButton, () => true);
