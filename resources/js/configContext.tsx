import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Theme = "system" | "white" | "black";
export type FontSize = 0 | 1 | 2 | 3 | 4;

interface ConfigContextProps {
  theme: Theme;
  fontSize: FontSize;
  setTheme: (theme: Theme) => void;
  setFontSize: (size: FontSize) => void;
}

const ConfigContext = createContext<ConfigContextProps | null>(null);

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("system");
  const [fontSize, setFontSize] = useState<FontSize>(2);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as Theme;
    const savedFontSize = Number(localStorage.getItem("fontSize")) as FontSize;

    if (savedTheme) setTheme(savedTheme);
    if (!isNaN(savedFontSize)) setFontSize(savedFontSize);
  }, []);

  useEffect(() => {
    localStorage.setItem("theme", theme);
    localStorage.setItem("fontSize", fontSize.toString());
  }, [theme, fontSize]);

  return (
    <ConfigContext.Provider value={{ theme, fontSize, setTheme, setFontSize }}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error("useConfig must be used inside <ConfigProvider>");
  }
  return context;
}