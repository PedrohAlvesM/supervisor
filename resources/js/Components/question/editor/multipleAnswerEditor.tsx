import { QuestionEditorProps } from "@/Components/question/editor/editorPropsType";
import { FieldValues, useFieldArray } from "react-hook-form";
import Label from "@/Components/form/label";
import { MultipleAnswerQuestionForm } from "@/types/form/formSchemas";
import TextAreaField from "@/Components/form/textArea";

export default function MultipleAnswerEditor ({ register, errors, watch, setValue, control }: QuestionEditorProps<MultipleAnswerQuestionForm>) {
  const { fields, append, remove } = useFieldArray<MultipleAnswerQuestionForm, "choices">({ control, name: "choices" });

  return (
    <div className="space-y-4">
      <div>
        <Label>Enunciado</Label>
        <textarea {...register("statement" as any)} className="w-full min-h-[120px] rounded border px-3 py-2" />
        {errors.statement && <p className="text-error text-sm mt-1">{String(errors.statement.message)}</p>}
      </div>

      <div className="bg-white p-4 rounded border border-main">
        <div className="flex items-center justify-between mb-2">
          <Label>Alternativas</Label>
          <button type="button" onClick={() => append({value: ""})} className="px-3 py-1 rounded bg-main text-white">
            + Alternativa
          </button>
        </div>

        <div className="space-y-2">
          {fields.map((field, idx) => (
            <div key={field.id} className="flex items-start gap-2">
              <input
                type="checkbox"
                checked={(watch("answer" as any) || []).includes(idx)}
                onChange={(e) => {
                  const arr: number[] = Array.isArray(watch("answer" as any)) ? [...watch("answer" as any)] : [];
                  if (e.target.checked) arr.push(idx);
                  else arr.splice(arr.indexOf(idx), 1);
                  setValue("answer" as any, arr);
                }}
                className="mt-3"
              />
              <TextAreaField
                {...register(`choices.${idx}.value` as any)}
                placeholder={`Alternativa ${idx + 1}`}
                className="flex-1 min-h-[60px] rounded border px-3 py-2"
              />
              {Array.isArray(errors.choices) && errors.choices[idx]?.message && (
                <p className="text-error text-sm mt-1">{String(errors.choices[idx]?.message)}</p>
              )}
              <button type="button" onClick={() => remove(idx)} className="px-2 py-1 rounded border text-sm">
                Remover
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}