import HeaderLogo from "@/Components/headerLogo";
import SideBarMenu from "@/Components/sideBarMenu";
import { FullTest, fullTestSchema, SavedTest, savedTestSchema, TestSummary, testSummarySchema } from "@/types/test";
import { Link, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import {PageProps, router} from '@inertiajs/core';
import z from "zod";
import axios from "axios";
import ToastMessage from "@/Components/toastMessage";

type CustomPageProps = PageProps & {
  user: { name: string; email: string };
};

export default function InstructorPanel() {
  const { user } = usePage<CustomPageProps>().props;
  const [tests, setTests] = useState<TestSummary[] | undefined>();

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"normal" | "warning" | "error">("normal");

  useEffect(() => {
    const rawTests = localStorage.getItem("tests");
    const testSummaryArraySchema = z.array(testSummarySchema);

    if (rawTests) {
      const parsed = testSummaryArraySchema.safeParse(JSON.parse(rawTests));
      if (parsed.success) {
        setTests(parsed.data);
      }
    }
  }, []);
  
  function removeTestLocal(id: number) {
    const rawTests = localStorage.getItem("tests");
    const testSummaryArraySchema = z.array(testSummarySchema);
  
    if (rawTests) {
      const parsed = testSummaryArraySchema.safeParse(JSON.parse(rawTests));
      if (parsed.success) {
        const updatedTests = parsed.data.filter((t) => t.id !== id);
        localStorage.setItem('tests', JSON.stringify(updatedTests));
        setTests(updatedTests);
      }
    }
  }

  return (
    <div className="w-full min-h-screen bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark">
      <SideBarMenu />
      <HeaderLogo />
      <main className="min-h-[calc(100vh-60px)] m-y-[60px] p-4">
        <h1 className="text-3xl md:text-1xl font-semibold text-foreground dark:text-foreground-dark tracking-tight mb-[30px]">
          Bem-vindo, {user.name && user.name}!
        </h1>

        <section className="h-1/2 overflow-y-auto">
          <h2 className="bg-main text-white px-4 py-2 font-bold rounded-tr-md">
            Provas
          </h2>
          <table className="min-w-full text-left text-foreground dark:text-foreground-dark mb-2">
            <thead className="bg-table-head-light dark:bg-table-head-dark">
              <tr>
                <th className="px-4 py-2">Nome</th>
                <th className="px-4 py-2">Aplicar prova</th>
                <th className="px-4 py-2">Editar prova</th>
                <th className="px-4 py-2">Remover prova</th>
              </tr>
            </thead>
            <tbody>
              {tests?.map((test, i) => (
                <tr
                  key={test.id}
                  className="even:bg-table-row-light-even odd:bg-table-row-light-odd dark:even:bg-table-row-dark-even dark:odd:bg-table-row-dark-odd"
                >
                  <td className="px-4 py-2 dark:border-none">{test.name}</td>
                  <td className="px-4 py-2">
                    <button className="bg-success rounded px-4 py-2 text-white font-bold">
                      Aplicar prova
                    </button>
                  </td>
                  <td className="px-4 py-2">
                    <button 
                      className="bg-warning rounded px-4 py-2 text-white font-bold"
                      onClick={() => router.visit(`/test/${test.id}/edit`)}
                    >
                      Editar prova
                    </button>
                  </td>
                  <td className="px-4 py-2">
                    <button 
                      className="bg-error rounded px-4 py-2 text-white font-bold"
                      onClick={async ()=> {
                        await axios.delete(`/test/${test.id}`)
                        .then((response) => {
                          removeTestLocal(test.id);

                          setToastMessage("Prova excluída com sucesso.");
                          setToastType("normal");
                          setShowToast(true);
                        })
                        .catch ((error) => {
                          setToastMessage("Não foi possível excluir a prova.");
                          setToastType("error");
                          setShowToast(true);                          
                          removeTestLocal(test.id);
                        })
                      }}
                    >
                      Remover prova
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <Link
            href="/test/create"
            className="bg-cyan-500 rounded px-4 py-2 text-white font-bold cursor-pointer"
          >
            Criar nova prova
          </Link>
        </section>
        {showToast && 
          <ToastMessage
            message={toastMessage}
            type={toastType}
            duration={3000}
            onClose={() => setShowToast(false)}
          />
        }
      </main>
    </div>
  );
}