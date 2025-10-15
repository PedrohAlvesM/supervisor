import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { z } from "zod";
import { TestSummary, testSummarySchema } from "@/types/test";
import { usePage } from "@inertiajs/react";
import { PageProps } from "@inertiajs/core";

type CustomPageProps = PageProps & {
    user: {
        name: string;
        email: string;
        id: number;
    };
}
export function useTests() {
    const [tests, setTests] = useState<TestSummary[]>([]);
    const [error, setError] = useState<string | null>(null);
    const user = usePage<CustomPageProps>().props

    const loadLocalTests = useCallback(() => {
        const raw = localStorage.getItem("tests");
        if (!raw) return [];

        try {
            const parsed = JSON.parse(raw);
            const schema = z.array(testSummarySchema);
            const result = schema.safeParse(parsed);

            if (!result.success) return [];

            return result.data.filter(test => test.instructor_id === user.id);
        } catch {
            setError("Falha ao ler Provas locais.");
            return [];
        }
    }, [user.id]);
    const saveLocalTests = useCallback((tests: TestSummary[]) => {
        localStorage.setItem("tests", JSON.stringify(tests));
    }, []);

    const loadServerTests = useCallback(async () => {
        try {
            const { data } = await axios.get("/test");

            const schema = z.array(testSummarySchema);
            const parsed = schema.safeParse(data);
            if (!parsed.success) throw new Error("Formato inválido dos dados do servidor");

            setTests((prev) => {
                const merged = [
                    ...prev.filter((t) => !parsed.data.some((nt) => nt.id === t.id)),
                    ...parsed.data,
                ];
                saveLocalTests(merged);
                return merged;
            });
        } catch (err: any) {
            setError("Erro ao carregar dados do servidor. Verifique sua conexão de internet.");
        }
    }, [saveLocalTests]);

    const deleteTest = useCallback(async (id: number): Promise<TestSummary | null> => {
        try {
            const testToDelete = tests.find((t) => t.id === id) ?? null;

            await axios.delete(`/test/${id}`); //db

            //local
            setTests((prev) => {
                const updated = prev.filter((t) => t.id !== id);
                saveLocalTests(updated);
                return updated;
            });

            setError(null);
            return testToDelete;
        } catch (err) {
            console.error(err);
            setError("Erro ao deletar a Prova. Verifique sua conexão de internet.");
            return null;
        }
    }, [tests, saveLocalTests]);

    useEffect(() => {
        const local = loadLocalTests();
        if (local.length > 0) setTests(local);
        loadServerTests();
    }, [loadLocalTests, loadServerTests]);


    return { tests, error, deleteTest, reload: loadServerTests };
}