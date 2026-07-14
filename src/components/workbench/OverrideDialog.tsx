import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/Dialog";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

const REASON_CODES = [
  { value: "additional_docs_provided", label: "Additional documents provided outside AI review" },
  { value: "local_knowledge", label: "Reviewer local-market knowledge supersedes model" },
  { value: "policy_exception", label: "Policy exception approved by desk" },
  { value: "data_quality_issue", label: "Suspected data-quality issue in source feed" },
  { value: "borrower_relationship", label: "Existing borrower relationship context" },
];

export function OverrideDialog({
  trigger,
  onConfirm,
}: {
  trigger: React.ReactNode;
  onConfirm: (reasonCode: string, note: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [reasonCode, setReasonCode] = useState("");
  const [note, setNote] = useState("");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogTitle>Override AI Recommendation</DialogTitle>
        <DialogDescription>
          A reason code is mandatory for every override. This rationale is captured as a labelled training signal
          and feeds the next model refresh.
        </DialogDescription>
        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">Reason code *</label>
            <Select value={reasonCode} onValueChange={setReasonCode}>
              <SelectTrigger>
                <SelectValue placeholder="Select a reason code" />
              </SelectTrigger>
              <SelectContent>
                {REASON_CODES.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">Note (optional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-border bg-surface-raised p-2 text-sm text-ink"
              placeholder="Add supporting context for the audit trail…"
            />
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            disabled={!reasonCode}
            onClick={() => {
              onConfirm(reasonCode, note);
              setOpen(false);
              setReasonCode("");
              setNote("");
            }}
          >
            Confirm Override
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
