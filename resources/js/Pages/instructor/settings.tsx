import { useEffect, useState } from "react";
import HeaderLogo from "@/Components/headerLogo";
import SideBarMenu from "@/Components/sideBarMenu";
import { FontSize, Theme, useConfig } from "@/configContext";

export default function Settings() {
  const { theme, setTheme, fontSize, setFontSize } = useConfig();

  const [localTheme, setLocalTheme] = useState("white");
  const [localFontSize, setLocalFontSize] = useState(2);

  useEffect(()=>{
    setLocalTheme(theme);
    setLocalFontSize(fontSize);
  }, [theme, fontSize]);

  const handleSaveSettings = () => {
    setTheme(localTheme as Theme);
    setFontSize(localFontSize as FontSize);

    localStorage.setItem("userTheme", localTheme);
    localStorage.setItem("userFontSize", String(localFontSize));

  };

  return (
    <div className="w-full min-h-screen bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark">
      <SideBarMenu />
      <HeaderLogo />

      <main className="min-h-[calc(100vh-60px)] m-y-[60px] p-4">
        <h1 className="text-3xl font-semibold text-foreground dark:text-foreground-dark tracking-tight mb-8">
          Configurações
        </h1>

        <section className="flex flex-col mb-8">
          <h2 className="bg-main text-white px-4 py-2 font-bold rounded-tr-md">
            Tamanho do texto
          </h2>
          <span className={`mt-2 text-foreground dark:text-foreground-dark ${["text-sm", "text-base", "text-lg", "text-xl", "text-2xl"][localFontSize]}`}>
            Texto de exemplo
          </span>
          <label className="font-semibold text-foreground dark:text-foreground-dark mt-2" htmlFor="font-size">Tamanho do texto</label>
          <input
            className="w-1/2"
            type="range"
            name="font-size"
            min="0"
            max="4"
            value={localFontSize}
            onChange={(e) => setLocalFontSize(Number(e.target.value))}
          />
        </section>

        <section className="flex flex-col mb-8">
          <h2 className="bg-main text-white px-4 py-2 font-bold rounded-tr-md">
            Tema do site
          </h2>
          <div className="w-1/2 grid grid-cols-2 grid-rows-2 gap-y-2 items-center">
            <label className="font-semibold text-foreground dark:text-foreground-dark" htmlFor="system">Padrão do sistema</label>
            <input
              type="radio"
              name="theme"
              id="system"
              value="system"
              checked={localTheme === "system"}
              onChange={(e) => setLocalTheme(e.target.value)}
            />

            <label className="font-semibold text-foreground dark:text-foreground-dark" htmlFor="white">Claro</label>
            <input
              type="radio"
              name="theme"
              id="white"
              value="white"
              checked={localTheme === "white"}
              onChange={(e) => setLocalTheme(e.target.value)}
            />

            <label className="font-semibold text-foreground dark:text-foreground-dark" htmlFor="black">Escuro</label>
            <input
              type="radio"
              name="theme"
              id="black"
              value="black"
              checked={localTheme === "black"}
              onChange={(e) => setLocalTheme(e.target.value)}
            />
          </div>
        </section>

        <button
          className="w-full bg-main hover:bg-main_hover text-white rounded px-4 py-2 font-bold transition"
          onClick={handleSaveSettings}
        >
          Salvar
        </button>
      </main>
    </div>
  );
}