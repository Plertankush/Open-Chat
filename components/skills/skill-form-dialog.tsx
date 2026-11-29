"use client";

import {
  type ChangeEvent,
  type FormEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { CustomSkill } from "@/lib/preferences";
import { SKILL_CATEGORIES } from "@/lib/skills";
import { generateUUID } from "@/lib/utils";

type SkillForm = Omit<CustomSkill, "id">;

const EMPTY_FORM: SkillForm = {
  category: "Other",
  description: "",
  expectedOutput: "",
  inputs: "",
  instructions: "",
  name: "",
};

type SkillFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The skill being edited, or `null` to write a new one. */
  skill: CustomSkill | null;
  onSave: (skill: CustomSkill) => void;
};

/** Dialog to write your own skill, or edit one you wrote. The instructions are sent with your messages; they do not create a new tool. */
export function SkillFormDialog({ open, onOpenChange, skill, onSave }: SkillFormDialogProps) {
  const [form, setForm] = useState<SkillForm>(EMPTY_FORM);

  useEffect(() => {
    if (open) {
      setForm(skill ?? EMPTY_FORM);
    }
  }, [open, skill]);

  const handleField = useCallback(
    (field: keyof SkillForm) =>
      (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm((current) => ({ ...current, [field]: event.target.value }));
      },
    []
  );

  const handleCategory = useCallback((category: string) => {
    const match = SKILL_CATEGORIES.find((candidate) => candidate === category);
    if (match) {
      setForm((current) => ({ ...current, category: match }));
    }
  }, []);

  const handleClose = useCallback(() => onOpenChange(false), [onOpenChange]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onSave({
        ...form,
        description: form.description.trim(),
        expectedOutput: form.expectedOutput.trim(),
        id: skill?.id ?? generateUUID(),
        inputs: form.inputs.trim(),
        instructions: form.instructions.trim(),
        name: form.name.trim(),
      });
      onOpenChange(false);
    },
    [form, onOpenChange, onSave, skill?.id]
  );

  const isValid = Boolean(form.name.trim() && form.description.trim() && form.instructions.trim());

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{skill ? "Edit skill" : "Add a skill"}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="skill-name">Name</Label>
            <Input id="skill-name" maxLength={60} onChange={handleField("name")} value={form.name} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="skill-category">Category</Label>
            <Select onValueChange={handleCategory} value={form.category}>
              <SelectTrigger id="skill-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SKILL_CATEGORIES.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="skill-description">Description</Label>
            <Input
              id="skill-description"
              maxLength={160}
              onChange={handleField("description")}
              placeholder="One line about what it does"
              value={form.description}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="skill-instructions">Instructions</Label>
            <Textarea
              className="min-h-24"
              id="skill-instructions"
              maxLength={2000}
              onChange={handleField("instructions")}
              placeholder="What should Planwise do when this skill is on?"
              value={form.instructions}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="skill-inputs">Required inputs (optional)</Label>
            <Input
              id="skill-inputs"
              maxLength={200}
              onChange={handleField("inputs")}
              placeholder="Separate with ;"
              value={form.inputs}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="skill-output">Expected output (optional)</Label>
            <Input
              id="skill-output"
              maxLength={200}
              onChange={handleField("expectedOutput")}
              placeholder="Separate with ;"
              value={form.expectedOutput}
            />
          </div>

          <DialogFooter>
            <Button onClick={handleClose} type="button" variant="outline">
              Cancel
            </Button>
            <Button disabled={!isValid} type="submit">
              {skill ? "Save" : "Add skill"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
