import { AppRouter } from "@/router";
import { ThemeEffect } from "@/components/layout/ThemeEffect";
import { Toaster } from "@/components/ui/Toast";

export default function App() {
  return (
    <>
      <ThemeEffect />
      <AppRouter />
      <Toaster />
    </>
  );
}
