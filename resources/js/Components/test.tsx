import { useEffect, useRef, useState } from "react";

import CodeQuestion from "./question/codeQuestion";
import EssayQuestion from "./question/essayQuestion";
import MultipleAnswerQuestion from "./question/multipleAnswerQuestion";
import MultipleChoiceQuestion from "./question/multipleChoiceQuestion";

import { TestType, MultipleAnswerQuestionType, MultipleChoiceQuestionType, EssayQuestionType, CodeQuestionType } from "@/types/test";
import { io, Socket } from "socket.io-client";

export default function Test({ MultipleChoiceQuestions, MultipleAnswerQuestions, EssayQuestions, CodeQuestions, name }: TestType): JSX.Element {
    const [answers, setAnswers] = useState<string[]>([""]);
    const socketRef = useRef<Socket | null>(null);

    function CheckAnswer(indexes: number[], correctIndexes: number[]): boolean {
        for (let n of indexes) {
            if (!correctIndexes.includes(n)) {
                return false;
            }
        }
        return true;
    }

    return (
        <>
            <h1 className="text-center text-xl w-full col-start-1 col-end-3">{name}</h1>

            {MultipleChoiceQuestions?.map((q: MultipleChoiceQuestionType) => (
                <MultipleChoiceQuestion
                    key={`multiple-choice-${q.id}`}
                    statement={q.statement}
                    indexCorrectChoice={q.indexCorrectChoice}
                    choices={q.choices}
                    socket={socketRef.current}
                    CheckAnswer={CheckAnswer}
                    id={q.id}
                />
            ))}
            {EssayQuestions?.map((q: EssayQuestionType, index: number) => (
                <EssayQuestion
                    key={`essay-${q.id}`}
                    statement={q.statement}
                    answers={answers}
                    index={index}
                    socket={socketRef.current}
                    setAnswers={setAnswers}
                    answer={q.answer}
                    id={q.id}
                />
            ))}
            {MultipleAnswerQuestions?.map((q: MultipleAnswerQuestionType) => (
                <MultipleAnswerQuestion
                    key={`multiple-answer-${q.id}`}
                    statement={q.statement}
                    indexCorrectChoices={q.indexCorrectChoices}
                    choices={q.choices}
                    socket={socketRef.current}
                    CheckAnswer={CheckAnswer}
                    id={q.id}
                />
            ))}


            {CodeQuestions?.map((q: CodeQuestionType) => (
                <CodeQuestion
                    key={`code-question-${q.id}`}
                    theme="vs-dark"
                    value={q.statement}
                    socket={socketRef.current}
                    statement={q.statement}
                    id={q.id}
                />
            ))}
        </>
    )
}
