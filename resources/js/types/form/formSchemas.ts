import { z } from "zod";
import { CodeQuestion, codeSchema, EssayQuestion, essaySchema, MultipleAnswerQuestion, multipleAnswerSchema, MultipleChoiceQuestion, multipleChoiceSchema, TestSettings, testSettingsSchema } from "@/types/test";

//modified schemas to use in RHF
export const multipleChoiceFormSchema = multipleChoiceSchema.extend({
  choices: z.array(z.object({ value: z.string().min(1) })).min(2),
});
export type MultipleChoiceQuestionForm = z.infer<typeof multipleChoiceFormSchema>;

export const multipleAnswerFormSchema = multipleAnswerSchema.extend({
  choices: z.array(z.object({ value: z.string().min(1) })).min(2),
});
export type MultipleAnswerQuestionForm = z.infer<typeof multipleAnswerFormSchema>;

export const essayForm = essaySchema.omit({answer: true});
export type EssayQuestionForm = z.infer<typeof essayForm>;

export const codeForm = codeSchema.omit({answer: true});
export type CodeQuestionForm = z.infer<typeof codeForm>;

export const testSettingsFormSchema = z.object({
  timeLimit: z.string().default(""), 
  maxStudents: z.string().default(""),

  randomizeQuestions: z.boolean().default(false),

  security: z.object({
    blockCopyPaste: z.boolean().default(false),
  }).default({ blockCopyPaste: false}),
});

export const userSchema = z
  .object({
    name: z
      .string()
      .min(3, "O nome completo deve ter no mínimo 3 caracteres"),

    email: z.string().email("E-mail inválido"),

    password: z
      .string()
      .min(8, "A senha deve ter no mínimo 8 caracteres")
      .regex(/[A-Z]/, "A senha deve conter pelo menos uma letra maiúscula")
      .regex(/[a-z]/, "A senha deve conter pelo menos uma letra minúscula")
      .regex(/[0-9]/, "A senha deve conter pelo menos um número")
      .regex(/[^A-Za-z0-9]/, "A senha deve conter pelo menos um caractere especial"),

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não coincidem",
  });

export type UserForm = z.infer<typeof userSchema>;


export type TestSettingsForm = z.infer<typeof testSettingsFormSchema>;

//functions to transform the RHF schemas to base schemas

export function multipleChoiceFormToDomain(form: MultipleChoiceQuestionForm): MultipleChoiceQuestion {
  return {
    id: crypto.randomUUID(),
    statement: form.statement,
    choices: form.choices.map(c => c.value),
    answer: form.answer,
  };
}

export function multipleChoiceDomainToForm(domain: MultipleChoiceQuestion): MultipleChoiceQuestionForm {
  return {
    ...domain,
    choices: domain.choices.map(c => ({ value: c })),
  };
}

export function multipleAnswerFormToDomain(form: MultipleAnswerQuestionForm): MultipleAnswerQuestion {
  return {
    id: crypto.randomUUID(),
    statement: form.statement,
    choices: form.choices.map(c => c.value),
    answer: form.answer
  };
}

export function multipleAnswerDomainToForm(domain: MultipleAnswerQuestion): MultipleAnswerQuestionForm {
  return {
    ...domain,
    choices: domain.choices.map(c => ({ value: c })),
  };
}

export function essayFormToDomain(data: EssayQuestionForm): EssayQuestion {
  return {
    id: crypto.randomUUID(),
    statement: data.statement,
    answer: "", 
  };
}

export function codeFormToDomain(data: CodeQuestionForm): CodeQuestion {
  return {
    id: crypto.randomUUID(),
    statement: data.statement,
    answer: "",
  };
}

export function formToDomainSettings(form: TestSettingsForm): TestSettings {
  return testSettingsSchema.parse({
    timeLimit: form.timeLimit ? Number(form.timeLimit) : 1,
    maxStudents: form.maxStudents ? Number(form.maxStudents) : 1,

    randomizeQuestions: form.randomizeQuestions,

    security: form.security,
  });
}