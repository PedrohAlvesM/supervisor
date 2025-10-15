import { useEffect, useRef, useState } from "react";

import CodeQuestion from "./question/codeQuestion";
import EssayQuestion from "./question/essayQuestion";
import MultipleAnswerQuestion from "./question/multipleAnswerQuestion";
import MultipleChoiceQuestion from "./question/multipleChoiceQuestion";

import { Test as TestType, MultipleAnswerQuestion as MAQType, MultipleChoiceQuestion as MCQType, EssayQuestion as EQType, CodeQuestion as CQType } from "@/types/test";
import { io, Socket } from "socket.io-client";

export default function Test({ MultipleChoiceQuestions, MultipleAnswerQuestions, EssayQuestions, CodeQuestions, name }: TestType): JSX.Element {
    const [answers, setAnswers] = useState<string[]>([""]);
    const [socket, setSocket] = useState<Socket | null>(null);

    useEffect(() => {
        const s = io('https://supervisor.local:3002', {
            secure: true,
            rejectUnauthorized: false,
        });
        setSocket(s);

        return () => {
            s.disconnect();
        };
    }, []);
    
    return (
        <>
            <h1 className="text-center text-xl w-full col-start-1 col-end-3">{name}</h1>

            {MultipleChoiceQuestions?.map((q: MCQType) => (
                <MultipleChoiceQuestion
                    key={`multiple-choice-${q.id}`}
                    statement={q.statement}
                    answer={q.answer}
                    choices={q.choices}
                    socket={socket}
                    id={q.id}
                />
            ))}
            {EssayQuestions?.map((q: EQType, index: number) => (
                <EssayQuestion
                    key={`essay-${q.id}`}
                    statement={q.statement}
                    answers={answers}
                    index={index}
                    socket={socket}
                    answer={q.answer}
                    id={q.id}
                />
            ))}
            {MultipleAnswerQuestions?.map((q: MAQType) => (
                <MultipleAnswerQuestion
                    key={`multiple-answer-${q.id}`}
                    statement={q.statement}
                    answer={q.answer}
                    choices={q.choices}
                    socket={socket}
                    id={q.id}
                />
            ))}


            {CodeQuestions?.map((q: CQType) => (
                <CodeQuestion
                    key={`code-question-${q.id}`}
                    theme="vs-dark"
                    value={q.statement}
                    socket={socket}
                    statement={q.statement}
                    id={q.id}
                    answer={""}
                />
            ))}
        </>
    )
}
