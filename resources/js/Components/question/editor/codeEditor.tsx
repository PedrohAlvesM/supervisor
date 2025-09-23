import { QuestionEditorProps } from "@/Components/question/editor/editorPropsType";
import Label from "@/Components/form/label";
import { CodeQuestion } from "@/types/test";

export default function CodeEditor ({ register, errors }: QuestionEditorProps<CodeQuestion>) {
  return (
    <div className="space-y-4">
      <div>
        <Label>Enunciado</Label>
        <textarea {...register("statement")} className="w-full min-h-[120px] rounded border px-3 py-2 font-mono" />
        {errors.statement && <p className="text-error text-sm mt-1">{String(errors.statement.message)}</p>}
      </div>
    </div>
  );
}
