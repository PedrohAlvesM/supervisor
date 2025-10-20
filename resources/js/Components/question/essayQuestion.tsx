import { ClientMessage } from "@/types/room/client";
import { EssayQuestion as EQType } from "@/types/test";
import { useEffect } from "react";
import { Socket } from "socket.io-client";

interface EssayQuestionProps extends EQType {
  index: number;
  answers: string[];
  socket: Socket;
  instructorId: string;
}


export default function EssayQuestion({ statement, answers, index, socket, instructorId, id }: EssayQuestionProps) {
  const name = Math.random();
  useEffect(() => {
    console.log(socket);
    socket.on("receive_instructor_message", (msg) => {
      console.log("Instructor says:", msg);
    });

    return () => {
      socket.off("disconnect");
    };
  }, [socket]);

  const sendDataToServer = (data: string) => {
    console.log(socket);
    const message: ClientMessage = {
      id: socket.id!,
      questionType: 'EssayQuestion',
      questionId: id,
      data: data
    }
    socket.emit("student_message", { instructorSocketId: instructorId, message });
  }

  return (
    <div className=' bg-white bg-opacity-30 backdrop-blur-md border border-white border-opacity-20 rounded-lg shadow-lg p-8'>
      <p className="font-blod">{statement}</p>
      <textarea className="w-full h-full resize-none text-black" name={name.toString()}
        onChange={(e) => {
          const updateAnswer = [...answers];
          updateAnswer[index] = e.target.value;

          sendDataToServer(updateAnswer[index]);
        }}>

      </textarea>
    </div>
  )
}
