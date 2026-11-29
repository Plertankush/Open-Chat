"use client";

import { type ChangeEvent, type FormEvent, useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { checkConsistency, FACT_KEYS, normalizeFacts, type ProjectFacts } from "@/lib/artifacts/facts";
import { SectionCard } from "./cluster-sections";

type FactsCardProps = {
  facts: Record<string, string>;
  /** The newest version of every artifact made in this cluster's chats. */
  artifacts: readonly { title: string; content: string }[];
  onChange: (facts: Record<string, string>) => void;
};

/** Keys to show in the form: the standard ones first, then any custom fact already saved. */
function formKeys(facts: ProjectFacts): string[] {
  const custom = Object.keys(facts).filter((key) => !(FACT_KEYS as readonly string[]).includes(key));
  return [...FACT_KEYS, ...custom];
}

/** The project's fixed names and numbers, plus a check that no artifact in the cluster states one differently. */
export function FactsCard({ facts, artifacts, onChange }: FactsCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>(facts);
  const known = Object.entries(facts);
  const problems = useMemo(() => checkConsistency(facts, artifacts), [facts, artifacts]);

  const handleOpen = useCallback(() => {
    setDraft(facts);
    setIsOpen(true);
  }, [facts]);

  const handleClose = useCallback(() => setIsOpen(false), []);

  const handleFieldChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
  }, []);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onChange(normalizeFacts(draft));
      setIsOpen(false);
    },
    [draft, onChange]
  );

  return (
    <SectionCard
      hint="Names and numbers every artifact in this cluster must agree on."
      icon="checklist"
      status={known.length > 0 ? `${known.length} set` : undefined}
      title="Project facts"
    >
      {known.length > 0 ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {known.map(([key, value]) => (
            <div className="contents" key={key}>
              <dt className="text-muted-foreground">{key}</dt>
              <dd className="min-w-0 break-words">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <button className="w-fit font-medium text-brand text-sm" onClick={handleOpen} type="button">
        {known.length > 0 ? "Edit facts" : "Add facts"}
      </button>

      {known.length > 0 ? (
        <div className="flex flex-col gap-1 border-t pt-3 text-sm">
          {problems.length === 0 ? (
            <p className="text-muted-foreground">
              {artifacts.length === 0
                ? "No artifacts to check yet."
                : `All ${artifacts.length} ${artifacts.length === 1 ? "artifact agrees" : "artifacts agree"} with these facts.`}
            </p>
          ) : (
            <>
              <p className="font-medium">
                {problems.length} {problems.length === 1 ? "mismatch" : "mismatches"} found
              </p>
              <ul className="flex flex-col gap-1">
                {problems.map((problem) => (
                  <li key={`${problem.artifactTitle}:${problem.key}:${problem.line}`}>
                    <span className="font-medium">{problem.artifactTitle}</span>: {problem.key} says “{problem.found}”, expected “
                    {problem.expected}”
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : null}

      <Dialog onOpenChange={setIsOpen} open={isOpen}>
        <DialogContent>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Project facts</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-3">
              {formKeys(facts).map((key) => (
                <label className="flex flex-col gap-1 text-sm" key={key}>
                  <span className="font-medium">{key}</span>
                  <Input maxLength={300} name={key} onChange={handleFieldChange} value={draft[key] ?? ""} />
                </label>
              ))}
            </div>
            <DialogFooter>
              <Button onClick={handleClose} type="button" variant="outline">
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </SectionCard>
  );
}
