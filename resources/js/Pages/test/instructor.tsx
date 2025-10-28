import Test from "@/Components/test";
import { FullTest, Test as TestType } from "@/types/test";
import { PageProps } from '@inertiajs/core';
import { Link, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { SavedTest, toFullTest } from "@/types/saved/savedSchemas";
import { io, Socket } from "socket.io-client";
import HeaderLogo from "@/Components/headerLogo";
import { RoomState, Student, StudentOffTestStatus } from "@/types/room/room";
import Timer from "@/Components/question/timer";
import { ClientMessage } from "@/types/room/client";
import submitBulkAttempts from "@/services/attemptService";

type CustomPageProps = PageProps & {
    test: SavedTest,
    roomId: string,
    user: {
        name: string;
        email: string;
        id: number;
    };
};

type RoomStatus = "waiting" | "in_progress" | "finished";

const statusText: Record<RoomStatus, string> = {
  waiting: "Esperando início",
  in_progress: "Em progresso",
  finished: "Finalizado",
};

export default function InstructorTest(): JSX.Element {
    const pageProps = usePage<CustomPageProps>().props;
    const [test, setTest] = useState<FullTest | null>(null);
    const [socket, setSocket] = useState<Socket | null>(null);
    const [room, setRoom] = useState<RoomState | null>(null);
    const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
    const [studentAnswers, setStudentAnswers] = useState<Map<string, Map<string, string | number[]>>>(new Map());
    const [offTestStudents, setOffTestStudents] = useState<Set<string>>(new Set());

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

        newSocket.on('room_update', (updatedRoomData: Omit<RoomState, 'students'> & { students: Record<string, Student> }) => {
            const studentsMap = new Map(Object.entries(updatedRoomData.students || {}));
            setRoom({
                ...updatedRoomData,
                students: studentsMap,
            });
        });

        newSocket.on('student_off_test', (payload: StudentOffTestStatus) => {
            setOffTestStudents(prevSet => {
                const newSet = new Set(prevSet);
                if (payload.status === true) { 
                    newSet.add(payload.studentId);
                } else {
                    newSet.delete(payload.studentId);
                }
                console.log(newSet);
                return newSet;
            });
        });
        newSocket.on("error", (error: any) => {
            console.error("Erro do Socket:", error);
        });

        setSocket(newSocket);
        setTest(toFullTest(pageProps.test));

        return () => {
            newSocket.disconnect();
        };
    }, [pageProps.roomId, pageProps.test.instructor_id, pageProps.user.name]);

    useEffect(() => {
        if (socket && room) {
            const handleMessage = (payload: ClientMessage) => {
                const studentSocketId = payload.id;
                
                const student = room.students!.get(studentSocketId);

                if (!student) return;

                const studentPersistentId = student.id; 
                const questionId = payload.questionId; 
                const answerData = payload.data;
                const uniqueQuestionKey = `${payload.questionType}-${payload.questionId}`;

                setStudentAnswers(prevAnswers => {
                    const newAnswers = new Map(prevAnswers);
                    const studentOldAnswers = newAnswers.get(studentPersistentId) || new Map<string, string | number[]>();
                    
                    const studentNewAnswers = new Map(studentOldAnswers).set(uniqueQuestionKey, answerData);
                    
                    newAnswers.set(studentPersistentId, studentNewAnswers);
                    return newAnswers;
                });
            };
            socket.on("receive_instructor_message", handleMessage);

            return () => {
                socket.off("receive_instructor_message", handleMessage);
            };
        }
    }, [socket, room]);
    useEffect(() => {
        setTest(toFullTest(pageProps.test));
    }, [pageProps.test]);

    function handleStartTest() {
        if (!socket || !room) return;
        socket.emit("start_test", room.id);
    }

    async function handleEndTest() {
        if (!socket || !room || !test) return;
        socket.emit("end_test", room.id);
        await submitBulkAttempts(room, test, studentAnswers, allQuestions);
    }

    const studentList: Student[] = room ? Array.from(room.students!.values()) : [];

    const selectedStudent = studentList.find(s => s.id === selectedStudentId);
    const selectedStudentAnswers = studentAnswers.get(selectedStudentId || '');

    const allQuestions = test ? [
        ...test.MultipleChoiceQuestions.map(q => ({ ...q, type: 'MultipleChoiceQuestion' })),
        ...test.MultipleAnswerQuestions.map(q => ({ ...q, type: 'MultipleAnswerQuestion' })),
        ...test.EssayQuestions.map(q => ({ ...q, type: 'EssayQuestion' })),
        ...test.CodeQuestions.map(q => ({ ...q, type: 'CodeQuestion' }))
    ] : [];

    return (
        <div className="w-full min-h-screen bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark">
            <HeaderLogo />
            {socket && room?.time_limit && <Timer socket={socket} initialTimeInSeconds={room.time_limit} />}

            <div className="p-4 md:p-6">
                <h1 className="text-3xl md:text-1xl font-semibold tracking-tight mb-6">
                    Supervisor de Provas
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

                    {/* --- Student List --- */}
                    <div className="lg:col-span-2 flex flex-col gap-6">
                        <div className="p-4 border rounded-lg shadow-md bg-white dark:bg-background-dark">
                            <h2 className="text-2xl font-semibold tracking-tight mb-4">Controles da Sala</h2>
                            <p className="mb-2">PIN: <span className="font-mono bg-gray-200 dark:bg-gray-700 p-1 rounded">{room?.id}</span></p>
                            <p className="mb-2">Link para os alunos: <span className="font-mono bg-gray-200 dark:bg-gray-700 p-1 rounded"><Link href='/test/enter'> supervisor/test/enter </Link></span></p>
                            <p className="mb-4">
                            <span className="font-semibold capitalize">
                            {
                                room && room.status && statusText.hasOwnProperty(room.status) 
                                ? statusText[room.status as RoomStatus] 
                                : "Carregando..." 
                            }
                            </span>                            </p>                            {room?.status === 'waiting' ? (
                                <button
                                    className="w-full px-4 py-2 bg-main text-white rounded hover:bg-main_hover transition-colors"
                                    onClick={handleStartTest}
                                >
                                    Começar Prova
                                </button>
                            ) : (
                                <button
                                    className="w-full px-4 py-2 bg-error text-white rounded hover:bg-red-700 transition-colors"
                                    onClick={handleEndTest}
                                >
                                    Finalizar Prova
                                </button>
                            )}
                        </div>

                        <div className="p-4 border rounded-lg shadow-md bg-white dark:bg-background-dark">
                            <h2 className="text-2xl font-semibold tracking-tight mb-3">
                                Estudantes Conectados: ({studentList.length})
                            </h2>
                            {studentList.length > 0 ? (
                                <ul className="space-y-1">
                                    {studentList.map((student) => {
                                        //show the name in red if off test page
                                        const isOffTest = offTestStudents.has(student.id);
                                        return (
                                            <li key={student.id}>
                                                <button
                                                    className={`w-full text-left p-2 rounded-md transition-colors ${
                                                        selectedStudentId === student.id
                                                            ? 'bg-main text-white'
                                                            : 'hover:bg-background-light dark:hover:bg-gray-700'
                                                    } ${
                                                        isOffTest ? 'text-error dark:text-red-400 font-semibold' : ''
                                                    }`}
                                                    onClick={() => setSelectedStudentId(student.id)}
                                                >
                                                    {student.name}
                                                    {isOffTest && <span className="ml-2 text-xs">(Fora da Aba)</span>}
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            ) : (
                                <p className="text-gray-500">Nenhum estudante conectado até o momento.</p>
                            )}
                        </div>
                    </div>

                    {/* --- Student answers --- */}
                    <div className="lg:col-span-3">
                        {selectedStudent ? (
                            <div className="p-4 border rounded-lg shadow-md bg-white dark:bg-slate-800 sticky top-6">
                                <h2 className="text-2xl font-semibold tracking-tight mb-1 border-b pb-2 dark:border-gray-700">
                                    Respostas de: {selectedStudent.name}
                                </h2>
                                {offTestStudents.has(selectedStudent.id) && (
                                    <p className="text-sm text-error dark:text-red-400 font-semibold mb-3">
                                        Aluno está fora da página da prova
                                    </p>
                                )}
                                <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
                                    {allQuestions.length > 0 ? allQuestions.map((question, index) => {
                                        const answer = selectedStudentAnswers?.get(`${question.type}-${question.id}`);
                                        const displayAnswer = answer ? (Array.isArray(answer) ? answer.join(', ') : answer) : null;

                                        return (
                                            <div key={`${question.type}-${question.id}`} className="p-3 bg-background-light dark:bg-gray-700 rounded-md">
                                                <h3 className="font-semibold text-foreground dark:text-foreground-dark">{index + 1}. {question.statement}</h3>
                                                {displayAnswer ? (
                                                    <p className="text-main dark:text-blue-300 mt-1 pl-4 border-l-2 border-main dark:border-blue-300">
                                                        {displayAnswer}
                                                    </p>
                                                ) : (
                                                    <p className="text-gray-500 mt-1 pl-4">
                                                        * Sem resposta *
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    }) : (
                                        <p className="text-gray-500">A prova não contém questões.</p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="p-4 border rounded-lg shadow-md bg-white dark:bg-background-dark sticky top-6 flex items-center justify-center h-64">
                                <p className="text-gray-500 text-lg">Selecione um aluno à esquerda para ver suas respostas.</p>
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}