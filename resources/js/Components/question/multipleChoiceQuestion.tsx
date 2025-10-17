import { useEffect, useState } from 'react';
import { ClientMessage } from '@/types/room/client';
import { MultipleChoiceQuestion as MCQType } from '@/types/test';
import { Socket } from 'socket.io-client';

type CheckAnswer = (index: number[], correctIndex: number[]) => boolean;

interface MultipleChoiceQuestionProps extends MCQType {
    socket: Socket;
}

export default function MultipleChoiceQuestion({ statement, choices, answer, socket }: MultipleChoiceQuestionProps) {
    const alphabet = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
    const name = Math.random();
    const [selected, setSelected] = useState<number>(0);
    useEffect(() => {
        socket.on("receive_instructor_message", (msg) => {
            console.log("Instructor says:", msg);
        });

        return () => {
            socket.off("disconnect");
            socket.off("receive_instructor_message");
        };
    }, [socket]);

    const sendDataToServer = (data: string) => {
        const message: ClientMessage = {
            questionType: 'MultipleChoiceQuestion',
            data: data
        }
        socket.emit("student_message", { roomId: "", message });
    }


    return (
        <div className=' bg-white bg-opacity-30 backdrop-blur-md border border-white border-opacity-20 rounded-lg shadow-lg p-8'>
            <p>{statement}</p>
            {choices.map((choice, index) => {
                return (
                    <li className='w-full, flex justify-start items-center'>
                        <input type='radio' id={name.toString() + index} name={name.toString()} checked={index === selected}
                            onChange={
                                () => {
                                    setSelected(index);
                                    sendDataToServer(String(index));
                                }
                            } />
                        <label className='w-full' htmlFor={name.toString() + index}>{alphabet[index]}) {choice}</label>
                    </li>
                )
            })}
            <button onClick={() => {}}>Check Answer</button>
        </div>
    )
}
