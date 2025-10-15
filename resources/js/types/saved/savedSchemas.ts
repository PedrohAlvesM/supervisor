import { z } from "zod";
import { FullTest } from "../test";
import { qTypeSchema } from "../test";

const booleanFromNumber = z.union([z.boolean(), z.literal(0), z.literal(1)])
    .transform((v) => (typeof v === "boolean" ? v : v === 1));

export const savedChoiceSchema = z.object({
    choice_index: z.number(),
    text: z.string(),
    is_correct: booleanFromNumber,
});

export const savedQuestionSchema = z.object({
    id: z.number(),
    type: qTypeSchema,
    statement: z.string(),
    choices: z.array(savedChoiceSchema),
    answer: z.any(),
});

export const savedSettingsSchema = z.object({
    time_limit: z.number(),
    max_students: z.number(),
    randomize_questions: booleanFromNumber,
    block_copy_paste: booleanFromNumber,
});

export const savedTestSchema = z.object({
    id: z.number(),
    name: z.string(),
    instructor_id: z.string(),
    settings: savedSettingsSchema,
    questions: z.array(savedQuestionSchema),
});

export type SavedChoice = z.infer<typeof savedChoiceSchema>;
export type SavedQuestion = z.infer<typeof savedQuestionSchema>;
export type SavedSettings = z.infer<typeof savedSettingsSchema>;
export type SavedTest = z.infer<typeof savedTestSchema>;

export function toFullTest(raw: SavedTest): FullTest {
    const MultipleChoiceQuestions = raw.questions
        .filter((q) => q.type === "multiple")
        .map((q, index) => ({
            id: String(index + 1),
            statement: q.statement,
            choices: q.choices.map((c) => c.text),
            answer: q.choices.find((c) => c.is_correct)?.choice_index ?? -1,
        }));

    const MultipleAnswerQuestions = raw.questions
        .filter((q) => q.type === "multiple_answer")
        .map((q, index) => ({
            id: String(index + 1),
            statement: q.statement,
            choices: q.choices.map((c) => c.text),
            answer: q.choices
                .filter((c) => c.is_correct)
                .map((c) => c.choice_index),
        }));

    const EssayQuestions = raw.questions
        .filter((q) => q.type === "essay")
        .map((q, index) => ({
            id: String(index + 1),
            statement: q.statement,
            answer: "",
        }));

    const CodeQuestions = raw.questions
        .filter((q) => q.type === "code")
        .map((q, index) => ({
            id: String(index + 1),
            statement: q.statement,
            answer: "",
        }));

    return {
        id: String(raw.id),
        name: raw.name,
        MultipleChoiceQuestions,
        MultipleAnswerQuestions,
        EssayQuestions,
        CodeQuestions,
        settings: {
            timeLimit: raw.settings.time_limit,
            maxStudents: raw.settings.max_students,
            randomizeQuestions: raw.settings.randomize_questions,
            blockCopyPaste: raw.settings.block_copy_paste,
        },
    };
}