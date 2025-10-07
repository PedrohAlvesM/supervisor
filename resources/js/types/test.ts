import { z } from "zod";

export const multipleChoiceSchema = z.object({
  id: z.string(),
  statement: z.string().min(5, "Enunciado deve ter ao menos 5 caracteres"),
  choices: z
    .array(z.string().min(1, "Alternativa não pode ser vazia"))
    .min(2, "Deve haver ao menos 2 opções"),
  answer: z.number().int().nonnegative(),
});
export type MultipleChoiceQuestion = z.infer<typeof multipleChoiceSchema>;

export const multipleAnswerSchema = z.object({
  id: z.string(),
  statement: z.string().min(5, "Enunciado deve ter ao menos 5 caracteres"),
  choices: z
    .array(z.string().min(1, "Alternativa não pode ser vazia"))
    .min(2, "Deve haver ao menos 2 opções"),
  answer: z
    .array(z.number().int().nonnegative())
    .min(1, "Deve selecionar ao menos 1 opção correta"),
});
export type MultipleAnswerQuestion = z.infer<typeof multipleAnswerSchema>;

export const essaySchema = z.object({
  id: z.string(),
  statement: z.string().min(5, "Enunciado deve ter ao menos 5 caracteres"),
  answer: z.string()
});
export type EssayQuestion = z.infer<typeof essaySchema>;

export const codeSchema = z.object({
  id: z.string(),
  statement: z.string().min(5, "Enunciado deve ter ao menos 5 caracteres"),
  answer: z.string()
});
export type CodeQuestion = z.infer<typeof codeSchema>;

export const testSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Nome da prova é obrigatório"),
  MultipleChoiceQuestions: z.array(multipleChoiceSchema),
  MultipleAnswerQuestions: z.array(multipleAnswerSchema),
  EssayQuestions: z.array(essaySchema),
  CodeQuestions: z.array(codeSchema),
});

export type Test = z.infer<typeof testSchema>;

export const testSettingsSchema = z.object({
  timeLimit: z.number().int().positive().default(1), // minutes
  maxStudents: z.number().int().positive().default(1),
  
  randomizeQuestions: z.boolean().default(false),
  blockCopyPaste: z.boolean().default(false),
});

export type TestSettings = z.infer<typeof testSettingsSchema>;

export const fullTestSchema = testSchema.merge(
  z.object({
    settings: testSettingsSchema,
  })
);

export type FullTest = z.infer<typeof fullTestSchema>;

export const qTypeSchema = z.enum(["multiple", "multiple_answer", "essay", "code"]);
export type QType = z.infer<typeof qTypeSchema>;

export const savedChoiceSchema = z.object({
  id: z.number(),
  text: z.string().min(1),
  is_correct: z.number().int().min(0).max(1),
});

export type SavedChoice = z.infer<typeof savedChoiceSchema>;

export const savedQuestionSchema = z.object({
  id: z.number(),
  type: qTypeSchema,
  statement: z.string().min(1),
  choices: z.array(savedChoiceSchema),
  answer: z.any(), 
});

export type SavedQuestion = z.infer<typeof savedQuestionSchema>;

export const savedTestSchema = z.object({
  id: z.number(),
  name: z.string().min(1),
  settings: testSettingsSchema, 
  questions: z.array(savedQuestionSchema),
});

export type SavedTest = z.infer<typeof savedTestSchema>;

export const testSummarySchema = z.object({
  id: z.number(),
  name: z.string().min(1),
  instructor_id: z.number(),
  updated_at: z.string().refine(
    (val) => !isNaN(Date.parse(val))
  ),
  created_at: z.string().refine(
    (val) => !isNaN(Date.parse(val))
  )
});

export type TestSummary = z.infer<typeof testSummarySchema>;