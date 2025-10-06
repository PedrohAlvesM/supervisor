import {
  CodeQuestion,
  EssayQuestion,
  MultipleAnswerQuestion,
  MultipleChoiceQuestion,
  Test,
} from "@/types/test";

import { QType } from "@/types/test";

interface QuestionViewerProps {
  test: Test;
  onRemove: (id: string, type: QType) => void;
  onEdit: (type: QType, question: MultipleChoiceQuestion | MultipleAnswerQuestion | CodeQuestion | EssayQuestion) => void;
}

export default function QuestionViewer({ test, onRemove, onEdit }: QuestionViewerProps) {
  return (
    <div className="space-y-8">
      {test.MultipleChoiceQuestions.length > 0 && (
        <section>
          <h3 className="text-lg font-medium mb-3">Questões de Múltipla Escolha</h3>
          <ol className="space-y-4">
            {test.MultipleChoiceQuestions.map((q: MultipleChoiceQuestion, i) => (
              <li key={q.id} className="p-4 rounded border bg-white">
                <div className="flex justify-between">
                  <div>
                    <p className="font-medium whitespace-pre-wrap mb-2">
                      {i + 1}. {q.statement}
                    </p>
                    <ul className="list-decimal ml-6 space-y-1">
                      {q.choices.map((c, idx) => (
                        <li
                          key={idx}
                          className={
                            idx === q.answer
                              ? "text-success font-semibold"
                              : ""
                          }
                        >
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      className="px-2 py-1 rounded border text-sm"
                      onClick={()=> onEdit('multiple', q)}
                    >
                      Editar
                    </button>
                    <button
                      className="px-2 py-1 rounded border text-sm text-error"
                      onClick={() => onRemove(q.id, "multiple")}
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {test.MultipleAnswerQuestions.length > 0 && (
        <section>
          <h3 className="text-lg font-medium mb-3">Questões de Múltiplas Respostas</h3>
          <ol className="space-y-4">
            {test.MultipleAnswerQuestions.map((q: MultipleAnswerQuestion, i) => (
              <li key={q.id} className="p-4 rounded border bg-white">
                <div className="flex justify-between">
                  <div>
                    <p className="font-medium whitespace-pre-wrap mb-2">
                      {i + 1}. {q.statement}
                    </p>
                    <ul className="list-decimal ml-6 space-y-1">
                      {q.choices.map((c, idx) => (
                        <li
                          key={idx}
                          className={
                            q.answer.includes(idx)
                              ? "text-success font-semibold"
                              : ""
                          }
                        >
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      className="px-2 py-1 rounded border text-sm"
                      onClick={()=> onEdit('multiple_answer', q)}
                    >
                      Editar
                    </button>
                    <button
                      className="px-2 py-1 rounded border text-sm text-error"
                      onClick={() => onRemove(q.id, "multiple_answer")}
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {test.EssayQuestions.length > 0 && (
        <section>
          <h3 className="text-lg font-medium mb-3">Questões Dissertativas</h3>
          <ol className="space-y-4">
            {test.EssayQuestions.map((q: EssayQuestion, i) => (
              <li key={q.id} className="p-4 rounded border bg-white">
                <div className="flex justify-between">
                  <p className="font-medium whitespace-pre-wrap">
                    {i + 1}. {q.statement}
                  </p>
                  <div className="flex flex-col gap-2">
                    <button
                      className="px-2 py-1 rounded border text-sm"
                      onClick={()=> onEdit('essay', q)}
                    >
                      Editar
                    </button>
                    <button
                      className="px-2 py-1 rounded border text-sm text-error"
                      onClick={() => onRemove(q.id, "essay")}
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {test.CodeQuestions.length > 0 && (
        <section>
          <h3 className="text-lg font-medium mb-3">Questões de Código</h3>
          <ol className="space-y-4">
            {test.CodeQuestions.map((q: CodeQuestion, i) => (
              <li key={q.id} className="p-4 rounded border bg-white">
                <div className="flex justify-between">
                  <p className="font-medium whitespace-pre-wrap">
                    {i + 1}. {q.statement}
                  </p>
                  <div className="flex flex-col gap-2">
                    <button
                      className="px-2 py-1 rounded border text-sm"
                      onClick={()=> onEdit('code', q)}
                    >
                      Editar
                    </button>
                    <button
                      className="px-2 py-1 rounded border text-sm text-error"
                      onClick={() => onRemove(q.id, "code")}
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}