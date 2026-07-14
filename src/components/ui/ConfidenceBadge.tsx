import { Chip } from "./Chip";

/**
 * Confidence semantics tied to the POC model gates:
 * >= 0.92 production-band gate (green), >= 0.88 shadow gate (amber), below (red).
 */
export function ConfidenceBadge({ confidence }: { confidence: number }) {
  const pct = Math.round(confidence * 100);
  const tone = confidence >= 0.92 ? "success" : confidence >= 0.88 ? "warning" : "danger";
  return (
    <Chip tone={tone} className="font-mono-nums whitespace-nowrap">
      {pct}% confidence
    </Chip>
  );
}
