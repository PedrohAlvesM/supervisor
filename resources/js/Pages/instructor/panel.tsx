import HeaderLogo
    from "@/Components/headerLogo";
import SideBarMenu from "@/Components/sideBarMenu";
import { Link } from "@inertiajs/react";
export default function InstructorPanel() {

    return (
        <div className="w-full min-h-screen bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark">
            <SideBarMenu />
            <HeaderLogo />
            <main className="min-h-[calc(100vh-60px)] m-y-[60px] p-4">
                <h1 className="text-3xl md:text-1xl font-semibold text-foreground dark:text-foreground-dark tracking-tight mb-[30px]">
                    Bem-vindo, PROFESSOR!
                </h1>

                <section className="h-1/2 overflow-y-auto">
                    <h2 className="bg-main text-white px-4 py-2 font-bold rounded-tr-md">
                        Provas
                    </h2>
                    <table className="min-w-full text-left text-foreground dark:text-foreground-dark mb-2">
                        <thead className="bg-table-head-light dark:bg-table-head-dark">
                            <tr>
                                <th className="px-4 py-2">Instituição</th>
                                <th className="px-4 py-2">Nome</th>
                                <th className="px-4 py-2">Aplicar prova</th>
                                <th className="px-4 py-2">Editar prova</th>
                                <th className="px-4 py-2">Remover prova</th>
                            </tr>
                        </thead>
                        <tbody className="">
                            <tr className="even:bg-table-row-light-even odd:bg-table-row-light-odd dark:even:bg-table-row-dark-even dark:odd:bg-table-row-dark-odd">
                                <td className="px-4 py-2 dark:border-none">UFSP</td>
                                <td className="px-4 py-2 dark:border-none">Compiladores I</td>
                                <td className="px-4 py-2">
                                    <button className="bg-success rounded px-4 py-2 text-white font-bold">Aplicar prova</button>
                                </td>
                                <td className="px-4 py-2">
                                    <button className="bg-warning rounded px-4 py-2 text-white font-bold">Editar prova</button>
                                </td>
                                <td className="px-4 py-2">
                                    <button className="bg-error rounded px-4 py-2 text-white font-bold">Remover prova</button>
                                </td>
                            </tr>

                            <tr className="even:bg-table-row-light-even odd:bg-table-row-light-odd dark:even:bg-table-row-dark-even dark:odd:bg-table-row-dark-odd">
                                <td className="px-4 py-2 dark:border-none">USP</td>
                                <td className="px-4 py-2 dark:border-none">Matemática Discreta I</td>
                                <td className="px-4 py-2">
                                    <button className="bg-success rounded px-4 py-2 text-white font-bold">Aplicar prova</button>
                                </td>
                                <td className="px-4 py-2">
                                    <button className="bg-warning rounded px-4 py-2 text-white font-bold">Editar prova</button>
                                </td>
                                <td className="px-4 py-2">
                                    <button className="bg-error rounded px-4 py-2 text-white font-bold">Remover prova</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <Link href="/test/create" className="bg-cyan-500 rounded px-4 py-2 text-white font-bold cursor-pointer"> Criar nova prova </Link>
                </section>
            </main>
        </div>
    );
}