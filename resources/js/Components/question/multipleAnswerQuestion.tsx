import { useEffect, useState } from 'react';
import { ClientMessage } from '@/types/client';
import { MultipleAnswerQuestionType } from '@/types/test';
import { Socket } from 'socket.io-client';

type CheckAnswer = (index: number[], correctIndex: number[]) => boolean;

interface MultipleAnswerQuestionProps extends MultipleAnswerQuestionType {
    socket: Socket | null;
    CheckAnswer: CheckAnswer;
}

export default function MultipleAnswerQuestion({ statement, choices, indexCorrectChoices, socket, CheckAnswer }: MultipleAnswerQuestionProps) {
    const alphabet = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
    const name = Math.random();
    const [selected, setSelected] = useState<Set<number>>(() => new Set);

    useEffect(() => {
        socket?.on("receive_instructor_message", (msg) => {
            console.log("Instructor says:", msg);
        });

        return () => {
            socket?.off("disconnect");
        };
    }, [socket]);

    const sendDataToServer = (data: string) => {
        const message: ClientMessage = {
            questionType: 'MultipleAnswerQuestion',
            data: data
        }
        socket?.emit("student_message", { roomId: "", message });
    }

    return (
        <div className=' bg-white bg-opacity-30 backdrop-blur-md border border-white border-opacity-20 rounded-lg shadow-lg p-8'>
            <p>{statement}</p>
            {choices.map((choice, index) => {
                return (
                    <li className='w-full, flex justify-start items-center'>
                        <input type='checkbox' id={name.toString() + index} name={name.toString()} checked={selected.has(index)}
                            onChange={(e) => {
                                setSelected((prev) => {
                                    if (e.target.checked) {
                                        const next = new Set(prev);
                                        next.delete(index);
                                        e.target.checked = false;
                                        return next;
                                    }
                                    const next = new Set(prev);
                                    next.add(index);
                                    e.target.checked = true;
                                    return next;
                                }
                                );
                                sendDataToServer([...selected].toString());
                            }}
                        />
                        <label className='w-full' htmlFor={name.toString() + index}>{alphabet[index]}) {choice}</label>
                    </li>
                )
            })}
            <button onClick={() => { alert(CheckAnswer([...selected], [...indexCorrectChoices])) }}>Check Answer</button>
        </div>
    )
}
