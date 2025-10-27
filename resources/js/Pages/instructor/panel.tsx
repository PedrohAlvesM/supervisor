import HeaderLogo from "@/Components/headerLogo";
import SideBarMenu from "@/Components/sideBarMenu";
import { Link, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { PageProps, router } from '@inertiajs/core';
import ToastMessage from "@/Components/toastMessage";
import ConfirmActionModal from "@/Components/confirmActionModal";
import { useTests } from "@/hooks/useTest";

type CustomPageProps = PageProps & {
  user: {
    name: string;
    email: string;
    id: number;
  };
};

export default function InstructorPanel() {
  const { user } = usePage<CustomPageProps>().props;
  const { tests, error, deleteTest } = useTests();

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"normal" | "warning" | "error">("normal");

  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [deleteId, setDeleteId] = useState(0);
  const [onConfirmFn, setOnConfirmFn] = useState<(id: number) => void>(() => (id: number) => {});

  useEffect(() => {
    if (error) {
      setToastMessage(error);
      setToastType("error");
      setShowToast(true);
    }
  }, [error]); 

  async function handleDeleteTest (id: number) {
    const success = await deleteTest(id);
    if (success) {
      setToastMessage("Prova deletada com sucesso.");
      setToastType("normal");
      setShowToast(true);
    } else {
      setToastMessage("Prova não pode ser deletada.");
      setToastType("error");
      setShowToast(true);
    }
  }

  return (
    <div className="w-full min-h-screen bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark">
      <SideBarMenu />
      <HeaderLogo />
      <main className="min-h-[calc(100vh-60px)] m-y-[60px] p-4">
        <h1 className="text-3xl md:text-1xl font-semibold text-foreground dark:text-foreground-dark tracking-tight mb-[30px]">
          Bem-Vindo, {user.name && user.name.split(" ")[0]}!
        </h1>

        <section className="max-h-[50vh] overflow-y-auto mb-2">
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
                <th className="px-4 py-2">Relatório da prova</th>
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
                    <button 
                      className="bg-success rounded px-4 py-2 text-white font-bold"
                      onClick={() => {
                        setModalTitle("Tem certeza que deseja aplicar a prova?");
                        setOnConfirmFn( () => async (id: number) => {
                          router.post('/room', {
                            testId: test.id,
                            name: user.name
                          });
                        })
                        setShowModal(true);
                      }}
                    >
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
                      onClick={() => {
                        setModalTitle("Tem certeza que deseja deletar a Prova? Essa ação não poderá ser revertida.");
                        setDeleteId(test.id);
                        setOnConfirmFn(() => handleDeleteTest);
                        setShowModal(true);
                      }}
                    >
                      Remover prova
                    </button>
                  </td>
                  <td className="px-4 py-2">
                    <button
                      className="bg-success rounded px-4 py-2 text-white font-bold"
                      onClick={() => {
                        router.get(`/attempts/${test.id}`);
                      }}
                    >
                      Relatório da prova
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

        </section>
        
        <Link
          href="/test/create"
          className="bg-main hover:bg-main_hover rounded text-white font-bold cursor-pointer px-4 py-2 block w-max"
        >
          Criar nova prova
        </Link>

        {showToast &&
          <ToastMessage
            message={error ?? toastMessage ?? ""}
            type={toastType}
            duration={3000}
            onClose={() => setShowToast(false)}
          />
        }

        <ConfirmActionModal
          isOpen={showModal}
          title={modalTitle}
          id={deleteId}
          userId={user.id}
          onConfirm={onConfirmFn}
          onCancel={() => {
            setDeleteId(0);
            setModalTitle("");
            setShowModal(false);
            setOnConfirmFn(() => (id: number) => {});
          }}
        />
      </main>
    </div>
  );
}