import { AppRouter } from "@/router";
import { Toaster } from "@/components/ui/Toast";

export default function App() {
  return (
    <>
      <AppRouter />
      <Toaster />
    </>
  );
}
