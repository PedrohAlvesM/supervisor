import { z } from 'zod';
import { router } from '@inertiajs/core';
import { FullTest } from '@/types/test'; 
import { RoomState, Student } from '@/types/room/room'; 

const answerPayloadSchema = z.object({
  question_id: z.number(),
  type: z.enum(['multiple', 'multiple_answer', 'essay', 'code']),
  answer: z.union([z.string(), z.number(), z.array(z.number())]),
});

const studentAttemptSchema = z.object({
    student_name: z.string(),
    student_registration: z.string().nullable(),
    answers: z.array(answerPayloadSchema),
});

const bulkAttemptPayloadSchema = z.object({
  test_id: z.number(),
  students: z.array(studentAttemptSchema),
});

type BulkAttemptPayload = z.infer<typeof bulkAttemptPayloadSchema>;
type StudentAttemptPayload = z.infer<typeof studentAttemptSchema>;

function mapQuestionType(type: string): StudentAttemptPayload['answers'][0]['type'] {
    const mapping: Record<string, any> = {
        'MultipleChoiceQuestion': 'multiple',
        'MultipleAnswerQuestion': 'multiple_answer',
        'Essay': 'essay',
        'Code': 'code',
    };
    return mapping[type] || 'essay'; 
}

function formatStudentAttempt(
    student: Student,
    allQuestions: any[],
    studentAnswers: Map<string, string | number[]> | undefined
): StudentAttemptPayload {
    const answersPayload = allQuestions.map(question => {
        const uniqueQuestionKey = `${question.type}-${question.id}`;
        const answer = studentAnswers?.get(uniqueQuestionKey);

        let finalAnswer: string | number | number[] = ""; 
        
        if (answer !== undefined && answer !== null) {
            finalAnswer = answer;
        } else if (mapQuestionType(question.type) === 'multiple_answer') {
            finalAnswer = [];
        }

        return {
            question_id: parseInt(question.id, 10), 
            type: mapQuestionType(question.type),
            answer: finalAnswer, 
        };
    });

    return {
        student_name: student.name,
        student_registration: null,
        answers: answersPayload,
    };
}

export default function submitBulkAttempts(
    room: RoomState,
    test: FullTest,
    allStudentAnswers: Map<string, Map<string, string | number[]>>,
    allQuestions: any[]
): Promise<void> {
    return new Promise((resolve, reject) => {
        const students = Array.from(room.students!.values());

        if (students.length === 0) {
            resolve();
            return;
        }

        try {
            const studentPayloads = students.map(student => {
                const studentAnswers = allStudentAnswers.get(student.id);
                return formatStudentAttempt(student, allQuestions, studentAnswers);
            });

            const bulkPayload: BulkAttemptPayload = {
                test_id: parseInt(test.id, 10), 
                students: studentPayloads,
            };

            bulkAttemptPayloadSchema.parse(bulkPayload);

            router.post('/attempts', bulkPayload, {
                onSuccess: () => {
                    resolve();
                },
                onError: (errors) => {
                    reject(new Error(`Falha ao enviar o relatório.`));
                },
            });

        } catch (error) {
            console.error(`Erro ao formatar o payload em lote:`, error);
            reject(error);
        }
    });
}

