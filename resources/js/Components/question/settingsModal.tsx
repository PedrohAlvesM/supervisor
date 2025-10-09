import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { formToDomainSettings, TestSettingsForm, testSettingsFormSchema } from "@/types/form/formSchemas";
import { TestSettings } from "@/types/test";

interface SettingsModalProps {
  open: boolean;
  initialValues?: TestSettings;
  onClose: () => void;
  onSave: (values: TestSettingsForm) => void;
}


export default function SettingsModal({
  open,
  onClose,
  onSave,
}: SettingsModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm ({
    resolver: zodResolver(testSettingsFormSchema),
    defaultValues: testSettingsFormSchema.parse({}),
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg max-w-lg w-full p-6">
        <h2 className="text-xl font-semibold mb-4 text-foreground-default">
          Configurações da Prova
        </h2>

        <form
          onSubmit={handleSubmit((data: TestSettingsForm) => {
            onSave(data);
            onClose();
          })}
          className="space-y-4 max-h-[70vh] overflow-y-auto pr-2"
        >
          {/* Tempo limite */}
          <div>
            <label htmlFor="timeLimit" className="block text-sm font-medium">Tempo limite (min)</label>
            <input
              type="number"
              {...register("timeLimit")}
              // value={60}
              className="mt-1 w-full border rounded px-3 py-2"
            />
            {errors.timeLimit && (
              <p className="text-error text-sm mt-1">{errors.timeLimit.message}</p>
            )}
          </div>

          {/* Máximo de alunos */}
          <div>
            <label htmlFor="maxStudents" className="block text-sm font-medium">Máx. de alunos</label>
            <input
              type="number"
              {...register("maxStudents")}
              // value={30}
              className="mt-1 w-full border rounded px-3 py-2"
            />
            {errors.maxStudents && (
              <p className="text-error text-sm mt-1">{errors.maxStudents.message}</p>
            )}
          </div>

          {/* Randomizar */}
          <div className="flex items-center gap-2">
            <input type="checkbox" {...register("randomizeQuestions")}  />
            <label htmlFor="randomizeQuestions">Embaralhar questões</label>
          </div>
          {errors.randomizeQuestions && (
            <p className="text-error text-sm mt-1">{errors.randomizeQuestions.message}</p>
          )}

          {/* Segurança */}
          <fieldset className="border rounded p-3">
            <legend className="text-sm font-medium">Segurança</legend>
            <div className="flex items-center gap-2">
              <input type="checkbox" {...register("blockCopyPaste")}  />
              <label>Bloquear copiar/colar</label>
            </div>
            {errors && (
              <p className="text-error text-sm mt-1">
                {errors.blockCopyPaste?.message}
              </p>
            )}
          </fieldset>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border bg-gray-300 hover:bg-gray-400"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-main hover:bg-main_hover text-white"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
