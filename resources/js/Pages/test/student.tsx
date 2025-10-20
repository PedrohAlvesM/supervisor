import Test from "@/Components/test";
import { FullTest, Test as TestType } from "@/types/test";
import { PageProps } from '@inertiajs/core';
import { router, usePage } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import { SavedTest, toFullTest } from "@/types/saved/savedSchemas";
import { io, Socket } from "socket.io-client";
import { RoomState, Student, studentSchema } from "@/types/room/room";
import Timer from "@/Components/question/timer";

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
        <div className="grid grid-cols-2 gap-1 min-h-screen bg-gray-950 text-white">
            { socket && room?.time_limit &&
                <Timer socket={socket} initialTimeInSeconds={room.time_limit}/>
            }
            {test && socket && room?.status === "in_progress" ? 
                (<Test
                    instructorId={room.instructor.id}
                    socket={socket}
                    id={test.id}
                    name={test.name}
                    MultipleChoiceQuestions={test.MultipleChoiceQuestions}
                    MultipleAnswerQuestions={test.MultipleAnswerQuestions}
                    EssayQuestions={test.EssayQuestions}
                    CodeQuestions={test.CodeQuestions}
                /> ) : <h1>Espere o professor começar a prova...</h1>
            }
        </div>
    );
}
