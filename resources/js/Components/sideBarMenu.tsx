import { useState } from "react";
import { LogOut, Menu, Notebook, Settings, User2, X } from "lucide-react"; 
import { useConfig } from "@/configContext";
import { Link, router } from "@inertiajs/react";

export default function SidebarMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const { theme } = useConfig();

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-[10px] right-4 z-50 text-foreground dark:text-foreground-light p-2 rounded-md bg-white shadow-md"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <div
        className={`fixed top-0 left-0 h-screen w-64 bg-background dark:bg-background-dark text-foreground dark:text-foreground-light transform transition-transform duration-300 z-40 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 text-lg bg-main text-white font-bold">
          Menu
        </div>
        <nav className="flex flex-col gap-4 w-full">
          <div className="w-full flex items-center justify-between">
            <Notebook size={24} color={theme === "black" ? "#e0e6ff" : "#0f1c3f"}/> {/*foreground light or dark*/}
            <Link href="/instructor/panel" className="w-full rounded px-4 py-2 font-semibold text-foreground dark:text-foreground-dark">Provas</Link>
          </div>
          <div className="w-full flex items-center justify-between">
            <User2 size={24} color={theme === "black" ? "#e0e6ff" : "#0f1c3f"}/> {/*foreground light or dark*/}
            <Link href="/instructor/profile" className="w-full rounded px-4 py-2 font-semibold text-foreground dark:text-foreground-dark">Perfil</Link>
          </div>
          <div className="w-full flex items-center justify-between">
            <Settings size={24} color={theme === "black" ? "#e0e6ff" : "#0f1c3f"}/> {/*foreground light or dark*/}
            <Link href="/instructor/settings" className="w-full rounded px-4 py-2 font-semibold text-foreground dark:text-foreground-dark">Configurações</Link>
          </div>
          <div className="w-full flex items-center justify-between">
            <LogOut size={24} color={theme === "black" ? "#e0e6ff" : "#0f1c3f"}/> {/*foreground light or dark*/}
            <button
              className="w-full text-start rounded px-4 py-2 font-semibold text-foreground dark:text-foreground-dark"
              onClick={()=>{router.post('/logout')}}
            >
              Sair
            </button>
          </div>
        </nav>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
