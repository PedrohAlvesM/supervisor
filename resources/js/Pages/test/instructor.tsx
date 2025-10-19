import Test from "@/Components/test";
import { FullTest, Test as TestType } from "@/types/test";
import { PageProps } from '@inertiajs/core';
import { usePage } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import { SavedTest, toFullTest } from "@/types/saved/savedSchemas";
import { io, Socket } from "socket.io-client";
import { Result } from "@/types/result";
import HeaderLogo from "@/Components/headerLogo";
import { RoomState, Student, Instructor, studentSchema, MapStudents } from "@/types/room/room";
import z from "zod";
import Timer from "@/Components/question/timer";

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
    const [room, setRoom] = useState<RoomState | null>(null);
    const studentList = useRef<Student[] | null>(null);

    useEffect(() => {
        const newSocket = io('https://supervisor.local:3002', {
            secure: true,
            rejectUnauthorized: false,
        });

        newSocket.on("connect", () => {

            const payload = {
                roomId: pageProps.roomId,
                id: String(pageProps.test.instructor_id),
                name: pageProps.user.name,
                role: "instructor"
            };

            newSocket.emit("join_room", payload);
        });

        newSocket.on("join_room", (res: any) => {
        });

        newSocket.on('room_update', (updatedRoomData: RoomState) => {
            const studentsMap = new Map(Object.entries(updatedRoomData.students || {}));    
            
            studentList.current = Array.from(studentsMap.values());
            setRoom({
                ...updatedRoomData,
                students: studentsMap,
            }
        );
    });

        newSocket.on("error", (error: any) => {
            console.error("Erro do Socket:", error);
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, []);

    useEffect(() => {
        setTest(toFullTest(pageProps.test));
    }, []);

    useEffect(() => {
        setTest(toFullTest(pageProps.test));
    }, []);

    function handleStartTest() {
        if (!socket || !room) return
            socket.emit("start_test", room.id, (res: any) => {
        });
    }
    function handleEndTest() {
        if (!socket || !room) return
            socket.emit("end_test", room.id, (res: any) => {
        });    
    }

    return (
        <div className="w-full min-h-screen bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark">
            <HeaderLogo />
            <h1 className="text-3xl md:text-1xl font-semibold text-foreground dark:text-foreground-dark tracking-tight mb-[30px]">
                Supervisor de provas
            </h1>

            { socket && room?.time_limit &&
                <Timer socket={socket} initialTimeInSeconds={room.time_limit}/>
            }
            {
            studentList.current &&
            <div className="p-4 border rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold text-foreground dark:text-foreground-dark tracking-tight">
                Estudantes Conectados: ({studentList.current.length})
                </h2>
                {studentList.current.length > 0 ? (
                <ul className="list-disc pl-5 space-y-2">
                    {studentList.current.map((student) => (
                    <li key={student.id} className="text-gray-800">
                        {student.name}
                    </li>
                    ))}
                </ul>
                ) : (
                <p className="text-gray-500">Nenhum estudante conectado até o momento.</p>
                )}
            </div>
            }

            {
                room?.status === 'waiting' ?
                    <div>
                        <button
                            className="px-4 py-2 bg-main text-white rounded hover:bg-main_hover"
                            onClick={handleStartTest}
                        >
                            Começar Prova
                        </button>
                    </div> :
                    <div>
                        <button
                            className="px-4 py-2 bg-main text-white rounded hover:bg-main_hover"
                            onClick={handleEndTest}
                        >
                            Finalizar prova
                        </button>
                    </div> 
            }    
    </div>
    );
}