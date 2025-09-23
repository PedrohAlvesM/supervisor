import { QuestionEditorProps } from "@/Components/question/editor/editorPropsType";
import { useFieldArray } from "react-hook-form";
import Label from "@/Components/form/label";
import TextAreaField from "@/Components/form/textArea";
import { MultipleChoiceQuestionForm } from "@/types/form/formSchemas";

export default function MultipleChoiceEditor ({ register, errors, watch, setValue, control }: QuestionEditorProps<MultipleChoiceQuestionForm>) {
  const { fields, append, remove } = useFieldArray<MultipleChoiceQuestionForm>({ control, name: "choices" });

  return (
    <div className="space-y-4">
      <div>
        <Label>Enunciado</Label>
        <TextAreaField {...register("statement")} className="w-full min-h-[120px] rounded border px-3 py-2" />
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
                type="radio"
                value={idx}
                checked={Number(watch("answer")) === idx}
                onChange={() => setValue("answer", idx)}
                className="mt-3"
              />
              <TextAreaField
                {...register(`choices.${idx}.value`)}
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