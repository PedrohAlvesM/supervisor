import { useEffect, useState } from "react";
import { Socket } from "socket.io-client";

interface TestManagerProps {
    roomId: string;
    instructorId: string;
    socket: Socket;
}
export default function TestManager({ roomId, instructorId, socket }: TestManagerProps): JSX.Element {
    useEffect(() => {
        socket?.on("receive_student_message", (msg) => {
            console.log("student says:", msg);
        });

        return () => {
            socket?.off("disconnect");
        };
    }, [socket]);

    return (
        <h1></h1>
    )
}