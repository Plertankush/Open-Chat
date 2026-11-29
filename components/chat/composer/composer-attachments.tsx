"use client";

import Image from "next/image";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import type { Attachment } from "@/lib/types";

const IMAGE_SIZE = 40;

/** Short readable type for the chip: Image, PDF, or the file extension. */
function describeType({ contentType, name }: Attachment): string {
  if (contentType?.startsWith("image/")) {
    return "Image";
  }
  if (contentType === "application/pdf") {
    return "PDF";
  }
  const extension = name?.split(".").pop();
  return extension && extension !== name ? extension.toUpperCase() : "File";
}

type ComposerAttachmentProps = {
  attachment: Attachment;
  isUploading?: boolean;
  onRemove?: () => void;
};

/** A file inside the composer: thumbnail or icon, name, type, and its own remove button. */
export function ComposerAttachment({
  attachment,
  isUploading = false,
  onRemove,
}: ComposerAttachmentProps) {
  const { name, url, contentType } = attachment;
  const isImage = !isUploading && contentType?.startsWith("image/");

  return (
    <div
      className="well flex h-14 w-56 max-w-full shrink-0 items-center gap-2.5 rounded-xl p-2"
      data-testid="input-attachment-preview"
    >
      <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
        {isImage ? (
          <Image
            alt={name ?? "attachment"}
            className="size-full object-cover"
            height={IMAGE_SIZE}
            src={url}
            width={IMAGE_SIZE}
          />
        ) : (
          <Icon
            className={isUploading ? "size-5 animate-spin" : "size-5"}
            name={isUploading ? "spinner" : "file"}
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium text-sm">{name}</span>
        <span className="text-muted-foreground text-xs">
          {isUploading ? "Uploading..." : describeType(attachment)}
        </span>
      </div>
      {onRemove && !isUploading ? (
        <Button
          aria-label={`Remove ${name}`}
          onClick={onRemove}
          size="icon-xs"
          type="button"
          variant="ghost"
        >
          <Icon className="size-4" name="close" />
        </Button>
      ) : null}
    </div>
  );
}
