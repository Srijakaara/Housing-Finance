import * as ToastPrimitive from "@radix-ui/react-toast";
import { create } from "zustand";
import { cn } from "@/lib/cn";

interface ToastItem {
  id: number;
  title: string;
  description?: string;
  tone: "default" | "success" | "danger";
}

interface ToastStore {
  toasts: ToastItem[];
  push: (t: Omit<ToastItem, "id">) => void;
  dismiss: (id: number) => void;
}

let counter = 0;

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  push: (t) =>
    set((s) => ({ toasts: [...s.toasts, { ...t, id: ++counter }] })),
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function toast(title: string, opts?: { description?: string; tone?: ToastItem["tone"] }) {
  useToastStore.getState().push({ title, description: opts?.description, tone: opts?.tone ?? "default" });
}

export function Toaster() {
  const { toasts, dismiss } = useToastStore();
  return (
    <ToastPrimitive.Provider swipeDirection="right">
      {toasts.map((t) => (
        <ToastPrimitive.Root
          key={t.id}
          duration={4000}
          onOpenChange={(open) => !open && dismiss(t.id)}
          className={cn(
            "rounded-lg border border-border bg-surface-raised p-4 shadow-lg data-[state=open]:animate-in data-[state=open]:slide-in-from-right-4",
            t.tone === "success" && "border-l-4 border-l-success",
            t.tone === "danger" && "border-l-4 border-l-danger"
          )}
        >
          <ToastPrimitive.Title className="text-sm font-semibold text-ink">{t.title}</ToastPrimitive.Title>
          {t.description && (
            <ToastPrimitive.Description className="mt-1 text-xs text-ink-muted">
              {t.description}
            </ToastPrimitive.Description>
          )}
        </ToastPrimitive.Root>
      ))}
      <ToastPrimitive.Viewport className="fixed bottom-4 right-4 z-[100] flex w-96 max-w-full flex-col gap-2" />
    </ToastPrimitive.Provider>
  );
}
