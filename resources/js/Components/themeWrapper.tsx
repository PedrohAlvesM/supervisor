import { useEffect } from "react";
import { useConfig } from "@/configContext";

export default function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const { theme, fontSize } = useConfig();

  useEffect(() => {
    const root = document.documentElement;

    if (theme === "black") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    const fontClasses = ["text-sm", "text-base", "text-lg", "text-xl", "text-2xl"];
    root.classList.remove(...fontClasses);
    root.classList.add(fontClasses[fontSize] || "text-base");
  }, [theme, fontSize]);

  return <>{children}</>;
}
