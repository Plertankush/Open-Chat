"use client";

import { useCallback, useState } from "react";
import { Icon } from "@/components/icons/icon";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SKILL_LIMITATIONS, type Skill } from "@/lib/skills";

type SkillDetailDialogProps = {
  skill: Skill | null;
  enabled: boolean;
  onClose: () => void;
  onToggleEnabled: (skill: Skill) => void;
  onUseInChat: (skill: Skill) => void;
  onEdit: (skill: Skill) => void;
  onDelete: (skill: Skill) => void;
};

function DetailList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-1">
      <h3 className="font-semibold text-sm">{title}</h3>
      <ul className="list-disc pl-5 text-muted-foreground text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

/** Everything about one skill: what it does, what it needs, what it returns, its limits, plus Enable/Disable and Use in chat. */
export function SkillDetailDialog({
  skill,
  enabled,
  onClose,
  onToggleEnabled,
  onUseInChat,
  onEdit,
  onDelete,
}: SkillDetailDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        onClose();
      }
    },
    [onClose]
  );
  const handleToggle = useCallback(() => skill && onToggleEnabled(skill), [onToggleEnabled, skill]);
  const handleUse = useCallback(() => skill && onUseInChat(skill), [onUseInChat, skill]);
  const handleEdit = useCallback(() => skill && onEdit(skill), [onEdit, skill]);
  const handleAskDelete = useCallback(() => setIsDeleting(true), []);
  const handleDelete = useCallback(() => {
    if (skill) {
      onDelete(skill);
    }
  }, [onDelete, skill]);

  return (
    <>
      <Dialog onOpenChange={handleOpenChange} open={skill !== null}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          {skill ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Icon className="size-6" name={skill.icon} />
                  {skill.name}
                </DialogTitle>
                <DialogDescription>
                  {skill.category} • {enabled ? "On" : "Off"}
                </DialogDescription>
              </DialogHeader>

              <section className="flex flex-col gap-1">
                <h3 className="font-semibold text-sm">Purpose</h3>
                <p className="text-muted-foreground text-sm">{skill.description}</p>
              </section>
              {skill.instructions ? (
                <section className="flex flex-col gap-1">
                  <h3 className="font-semibold text-sm">Your instructions</h3>
                  <p className="whitespace-pre-wrap text-muted-foreground text-sm">
                    {skill.instructions}
                  </p>
                </section>
              ) : null}
              <DetailList items={skill.steps} title="How it works" />
              <DetailList items={skill.inputs} title="What you provide" />
              <DetailList items={skill.outputs} title="What you get" />
              <section className="flex flex-col gap-1">
                <h3 className="font-semibold text-sm">Needs</h3>
                <p className="text-muted-foreground text-sm">
                  Nothing outside the chat: no tools or connections.
                </p>
              </section>
              <section className="flex flex-col gap-1">
                <h3 className="font-semibold text-sm">Limits</h3>
                <p className="text-muted-foreground text-sm">{SKILL_LIMITATIONS}</p>
              </section>

              <DialogFooter className="gap-2 sm:flex-wrap">
                {skill.isCustom ? (
                  <>
                    <Button onClick={handleAskDelete} variant="outline">
                      Delete
                    </Button>
                    <Button onClick={handleEdit} variant="outline">
                      Edit
                    </Button>
                  </>
                ) : null}
                <Button onClick={handleToggle} variant="outline">
                  {enabled ? "Disable" : "Enable"}
                </Button>
                <Button onClick={handleUse}>Use in chat</Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog onOpenChange={setIsDeleting} open={isDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this skill?</AlertDialogTitle>
            <AlertDialogDescription>
              Only the skill is removed. Chats that used it keep their messages.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
