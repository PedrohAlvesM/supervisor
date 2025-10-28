import React, { useEffect, useState } from "react"; 
import Test from "@/Components/test"; 
import { FullTest } from "@/types/test"; 
import { PageProps } from '@inertiajs/core';
import { Head, router, usePage } from "@inertiajs/react"; 
import { SavedTest, toFullTest } from "@/types/saved/savedSchemas"; 
import { io, Socket } from "socket.io-client";
import { RoomState, Student, studentSchema } from "@/types/room/room"; 
import Timer from "@/Components/question/timer"; 
import HeaderLogo from "@/Components/headerLogo"; 

type CustomPageProps = PageProps & {
    test: SavedTest & {
        settings?: {
            randomize_questions?: boolean;
            block_copy_paste?: boolean;
        }
    },
    student?: Student;
    roomId: string,
};

// Fisher-Yates algorythm 
function shuffleArray<T>(array: T[]): T[] {
    let currentIndex = array.length, randomIndex;
    const newArray = [...array];
    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [newArray[currentIndex], newArray[randomIndex]] = [
            newArray[randomIndex], newArray[currentIndex]];
    }
    return newArray;
}

const originalTitle = document.title;
export default function StudentTest(): JSX.Element {
    const pageProps = usePage<CustomPageProps>().props;
    const [testData, setTestData] = useState<FullTest | null>(null);
    const [socket, setSocket] = useState<Socket | null>(null);
    const [room, setRoom] = useState<RoomState | null>(null);
    const [showVisibilityWarning, setShowVisibilityWarning] = useState(false);
    const [pageTitle, setPageTitle] = useState(originalTitle);

    useEffect(() => {
        let studentData: Student | null = null;
        const savedStudentJson = localStorage.getItem(`student_session_${pageProps.roomId}`);
        const parseResult = studentSchema.safeParse(savedStudentJson ? JSON.parse(savedStudentJson) : null);

        if (pageProps.student) {
            localStorage.setItem(`student_session_${pageProps.roomId}`, JSON.stringify(pageProps.student));
            studentData = pageProps.student;
        } else if (parseResult.success) {
            studentData = parseResult.data;
        }

        if (!studentData) {
            router.visit('/test/enter');
            return; 
        }

        let processedTestData = { ...pageProps.test };

        if (pageProps.test.settings?.randomize_questions && pageProps.test.questions) {
            const shuffledRawQuestions = shuffleArray(pageProps.test.questions);
            processedTestData = { ...processedTestData, questions: shuffledRawQuestions };
        }

        const fullTest = toFullTest(processedTestData);
        setTestData(fullTest);

        const newSocket = io('https://supervisor.local:3002', { secure: true, rejectUnauthorized: false });
        newSocket.on("connect", () => {
            const payload = {
                roomId: pageProps.roomId,
                id: String(studentData!.id), 
                name: studentData!.name,
                role: "student"
            };
            newSocket.emit("join_room", payload);
        });
        
        newSocket.on('room_update', (updatedRoomData: Omit<RoomState, 'students'> & { students: Record<string, Student> }) => {
            const studentsMap = new Map(Object.entries(updatedRoomData.students || {}));
            
            setRoom(prevRoom => ({ ...(prevRoom || {} as RoomState), ...updatedRoomData, students: studentsMap }));
        });
        newSocket.on("error", (error: any) => console.error("Erro do Socket:", error));
        setSocket(newSocket);

        return () => { newSocket.disconnect(); };
        
    }, [pageProps.roomId, pageProps.test]);

    useEffect(() => {
        if (pageProps.test.settings?.block_copy_paste) {
            const preventAction = (e: Event) => {
                e.preventDefault();
            };
            document.addEventListener('copy', preventAction);
            document.addEventListener('paste', preventAction);
            document.addEventListener('cut', preventAction);
            document.addEventListener('contextmenu', preventAction);
            return () => {
                document.removeEventListener('copy', preventAction);
                document.removeEventListener('paste', preventAction);
                document.removeEventListener('cut', preventAction);
                document.removeEventListener('contextmenu', preventAction);
            };
        }
    }, [pageProps.test.settings?.block_copy_paste]);

    useEffect(() => {
        let studentIdForEvent: string | undefined; 
        const savedStudentJson = localStorage.getItem(`student_session_${pageProps.roomId}`);
        const parseResult = studentSchema.safeParse(savedStudentJson ? JSON.parse(savedStudentJson) : null);
        if (pageProps.student) {
             studentIdForEvent = pageProps.student.id;
        } else if (parseResult.success) {
             studentIdForEvent = parseResult.data.id;
        }

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                setShowVisibilityWarning(true);
                socket?.emit('student_off_test', { status: true, roomId: pageProps.roomId, studentId: studentIdForEvent, instructorId: room?.instructor.id });
            } else {
                setShowVisibilityWarning(false);
                socket?.emit('student_off_test', { status: false, roomId: pageProps.roomId, studentId: studentIdForEvent, instructorId: room?.instructor.id });
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [room, socket, pageProps.roomId, pageProps.student]);

    
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setPageTitle("Volte para a prova imediatamente!");
      } else {
        setPageTitle(originalTitle);
        setShowVisibilityWarning(true);
        const timer = setTimeout(() => setShowVisibilityWarning(false), 5000); 
        return () => clearTimeout(timer);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.title = originalTitle;
    };
  }, [originalTitle]);


    return (
        <div className="w-full min-h-screen bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark">
            <Head title={pageTitle}/>
            <HeaderLogo />

            {socket && room?.time_limit && (
                <Timer socket={socket} initialTimeInSeconds={room.time_limit} />
            )}

            {showVisibilityWarning && (
                <div className="fixed top-[60px] left-0 right-0 bg-error text-white p-3 text-center z-50 shadow-lg">
                    <strong>Atenção:</strong> Sair da aba da prova pode invalidar sua tentativa. Volte imediatamente.
                </div>
            )}

            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
                {testData && socket && room?.status === "in_progress" ? (
                    <Test
                        instructorId={room.instructor.id} 
                        socket={socket}
                        id={testData.id}
                        name={testData.name}
                        MultipleChoiceQuestions={testData.MultipleChoiceQuestions}
                        MultipleAnswerQuestions={testData.MultipleAnswerQuestions}
                        EssayQuestions={testData.EssayQuestions}
                        CodeQuestions={testData.CodeQuestions}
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