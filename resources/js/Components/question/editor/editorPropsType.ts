import { UseFormRegister, FieldErrors, UseFormWatch, UseFormSetValue, Control, FieldValues } from "react-hook-form";

export interface QuestionEditorProps<T extends FieldValues> {
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  watch: UseFormWatch<T>;
  setValue: UseFormSetValue<T>;
  control: Control<T>;
}