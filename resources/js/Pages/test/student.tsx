import Test from "@/Components/test";
import { FullTest, Test as TestType } from "@/types/test";
import { PageProps } from '@inertiajs/core';
import { router, usePage } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import { SavedTest, toFullTest } from "@/types/saved/savedSchemas";
import { io, Socket } from "socket.io-client";
import { RoomState, Student, studentSchema } from "@/types/room/room";
import Timer from "@/Components/question/timer";
import HeaderLogo from "@/Components/headerLogo";

type CustomPageProps = PageProps & {
    test: SavedTest,
    student?: Student;
    roomId: string,
};

export default function StudentTest(): JSX.Element {
    const pageProps = usePage<CustomPageProps>().props;
    const [test, setTest] = useState<FullTest | null>(null);
    const [socket, setSocket] = useState<Socket | null>(null);
    const [student, setStudent] = useState<Student | null>(null);
    const [room, setRoom] = useState<RoomState | null>(null);
    const studentList = useRef<Student[] | null>(null);
    const instructorId = useRef<string | null>(null);


    useEffect(() => {
        const newStudent = handleStudent();
        if (newStudent === null) return

        const newSocket = io('https://supervisor.local:3002', {
            secure: true,
            rejectUnauthorized: false,
        });

        newSocket.on("connect", () => {

            const payload = {
                roomId: pageProps.roomId,
                id: String(newStudent.id),
                name: newStudent.name,
                role: "student"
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
            });
        });


        newSocket.on("error", (error: any) => {
            console.error("Erro do Socket:", error);
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, [student]);

    function handleStudent(): Student | null {
        const savedStudentJson = localStorage.getItem(`student_session_${pageProps.roomId}`);
        const savedStudent = studentSchema.safeParse(savedStudentJson);
        if (!savedStudent.success && !pageProps.student) {
            //student dont exist
            router.visit('/test/enter');
            return null;
        }

        setStudent(pageProps.student ?? savedStudent.data!);

        return pageProps.student ?? savedStudent.data!;
    }

    useEffect(() => {
        instructorId.current = pageProps.test.instructor_id;
        setTest(toFullTest(pageProps.test));
    }, []);


    return (
        <div className="w-full min-h-screen bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark">
            <HeaderLogo />

            {socket && room?.time_limit && (
                <Timer socket={socket} initialTimeInSeconds={room.time_limit} />
            )}

            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {test && socket && room?.status === "in_progress" ? (
                    <Test
                        instructorId={room.instructor.id}
                        socket={socket}
                        id={test.id}
                        name={test.name}
                        MultipleChoiceQuestions={test.MultipleChoiceQuestions}
                        MultipleAnswerQuestions={test.MultipleAnswerQuestions}
                        EssayQuestions={test.EssayQuestions}
                        CodeQuestions={test.CodeQuestions}
                    />
                ) : (
                    <div className="mt-20 flex flex-col items-center justify-center p-8 bg-white dark:bg-slate-800 rounded-lg shadow-lg text-center">
                        <h1 className="text-2xl font-semibold tracking-tight mb-4">Aguardando o professor...</h1>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">A prova começará em breve. Por favor, não feche esta página.</p>
                        <svg className="animate-spin h-8 w-8 text-main" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    </div>
                )}
            </main>
        </div>
    );
}
