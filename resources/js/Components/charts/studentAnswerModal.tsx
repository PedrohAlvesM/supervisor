import { QType } from '@/types/test';
import React from 'react';

interface ChoiceDetail {
    text: string;
    is_correct: boolean;
    choice_index: number;
}

interface DetailedAnswerData {
    question_id: number;
    question_text: string;
    type: QType;
    choices?: ChoiceDetail[]; 
    student_answer: string | number | number[] | null;
}

interface StudentPerformanceData {
    id: number; 
    student_name: string;
    student_registration?: string | null;
    score: number;
    detailed_answers: DetailedAnswerData[]; 
}

interface StudentAnswersModalProps {
  student: StudentPerformanceData | null; 
  onClose: () => void; 
}

const StudentAnswersModal: React.FC<StudentAnswersModalProps> = ({ student, onClose }) => {
  if (!student) {
    return null; 
  }

  const formatStudentAnswer = (
      answer: string | number | number[] | null,
      choices: ChoiceDetail[] | undefined, 
      questionType: string
  ): string => {

    if (answer === null || answer === undefined || (Array.isArray(answer) && answer.length === 0)) {
      return '* Sem resposta *';
    }

    if (questionType === 'essay' || questionType === 'code') {
        return String(answer); 
    }

    if (Array.isArray(answer)) {
        if (choices && Array.isArray(choices) && choices.length > 0) {
            return answer.map(index =>
                choices.find(c => c.choice_index === index)?.text || `Índice ${index}?` 
            ).join(', ');
        } else {
            return `Índices selecionados: ${answer.join(', ')}`;
        }
    }

    if (typeof answer === 'number') {
        if (choices && Array.isArray(choices) && choices.length > 0) {
            return choices.find(c => c.choice_index === answer)?.text || `Índice ${answer}?`;
        } else {
            return `Índice selecionado: ${answer}`;
        }
    }

    return String(answer);
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-40 flex items-center justify-center p-4"
      onClick={onClose} 
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()} 
      >
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
          <h2 className="text-xl font-semibold text-foreground dark:text-foreground-dark">
            Prova Respondida: {student.student_name}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {student.detailed_answers.map((detail, index) => (
            <div key={detail.question_id} className="p-3 bg-background-light dark:bg-gray-700 rounded-md">
              <h3 className="font-semibold text-foreground dark:text-foreground-dark">
                  {index + 1}. {detail.question_text} 
              </h3>
              <p className={`mt-1 pl-4 border-l-2 ${
                    formatStudentAnswer(detail.student_answer, detail.choices, detail.type) === '* Sem resposta *'
                    ? 'text-gray-500 border-gray-400'
                    : 'text-main dark:text-blue-300 border-main dark:border-blue-300'
                }`}>
                  {formatStudentAnswer(detail.student_answer, detail.choices, detail.type)}
              </p>
            </div>
          ))}
        </div>

         <div className="p-4 border-t dark:border-gray-700 text-right bg-background-light dark:bg-gray-700">
             <p className="text-lg font-bold text-foreground dark:text-foreground-dark">
                 Nota Final: <span className="text-main dark:text-blue-300">{student.score}</span>
             </p>
         </div>
      </div>
    </div>
  );
};

export default StudentAnswersModal;

