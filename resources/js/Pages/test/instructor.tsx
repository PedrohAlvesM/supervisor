import Test from "@/Components/test";
import { FullTest, Test as TestType } from "@/types/test";
import { PageProps } from '@inertiajs/core';
import { usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { SavedTest, toFullTest } from "@/types/saved/savedSchemas";
import { io, Socket } from "socket.io-client";
import { Result } from "@/types/result";
import HeaderLogo from "@/Components/headerLogo";

type CustomPageProps = PageProps & {
    test: SavedTest,
    roomId: string,
    user: { //Inertia::share
        name: string;
        email: string;
        id: number;
    };
};

export default function InstructorTest(): JSX.Element {
    const pageProps = usePage<CustomPageProps>().props;
    const [test, setTest] = useState<FullTest | null>(null);
    const [socket, setSocket] = useState<Socket | null>(null);

    useEffect(() => {
        const newSocket = io('https://supervisor.local:3002', {
            secure: true,
            rejectUnauthorized: false,
        });
        console.log(pageProps)

        newSocket.on("connect", () => {
            console.log("Conectado ao servidor com ID:", newSocket.id);

            const payload = {
                roomId: pageProps.roomId,
                id: String(pageProps.test.instructor_id),
                name: pageProps.user.name,
                role: "instructor"
            };

            newSocket.emit("join_room", payload);
        });

        newSocket.on("join_room", (res: any) => {
            console.log("Evento 'join_room' recebido:", res);
        });

        newSocket.on("error", (error: any) => {
            console.error("Erro do Socket:", error);
        });

        setSocket(newSocket);

        return () => {
            console.log("Desconectando socket...");
            newSocket.disconnect();
        };
    }, []);

    useEffect(() => {
        setTest(toFullTest(pageProps.test));
    }, []);

    useEffect(() => {
        setTest(toFullTest(pageProps.test));
    }, []);


    return (
        <div className="w-full min-h-screen bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark">
            <HeaderLogo />
            <h1 className="text-3xl md:text-1xl font-semibold text-foreground dark:text-foreground-dark tracking-tight mb-[30px]">
                Supervisor de provas
            </h1>
        </div>
    );
}