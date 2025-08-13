import { ClientMessage } from "@/types/client";
import { EssayQuestionType } from "@/types/test";
import { useEffect } from "react";
import { Socket } from "socket.io-client";

interface EssayQuestionProps extends EssayQuestionType {
  index: number;
  answers: string[];
  socket: Socket | null;
  setAnswers: (text: string[]) => void;
}


export default function EssayQuestion({ statement, answers, index, socket, setAnswers }: EssayQuestionProps) {
  const name = Math.random();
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
      questionType: 'EssayQuestion',
      data: data
    }
    socket?.emit("student_message", { roomId: "", message });
  }

  return (
    <div className=' bg-white bg-opacity-30 backdrop-blur-md border border-white border-opacity-20 rounded-lg shadow-lg p-8'>
      <p>{statement}</p>
      <textarea className="w-full h-full resize-none text-black" name={name.toString()}
        onChange={(e) => {
          const updateAnswer = [...answers];
          updateAnswer[index] = e.target.value;
          setAnswers(updateAnswer);

          sendDataToServer(updateAnswer[index]);
        }}>

      </textarea>
    </div>
  )
}
