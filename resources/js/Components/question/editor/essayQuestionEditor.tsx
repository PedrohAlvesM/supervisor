import { QuestionEditorProps } from "@/Components/question/editor/editorPropsType";
import Label from "@/Components/form/label";
import { EssayQuestion } from "@/types/test";

export default function EssayEditor ({ register, errors }: QuestionEditorProps<EssayQuestion>) {
  return (
    <div className="space-y-4">
      <div>
        <Label>Enunciado</Label>
        <textarea {...register("statement")} className="w-full min-h-[120px] rounded border px-3 py-2" />
        {errors.statement && <p className="text-error text-sm mt-1">{String(errors.statement.message)}</p>}
      </div>
    </div>
  );
}