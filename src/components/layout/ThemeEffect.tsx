import { useEffect } from "react";
import { useConfigStore } from "@/store/configStore";

export function ThemeEffect() {
  const theme = useConfigStore((s) => s.theme);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  return null;
}
