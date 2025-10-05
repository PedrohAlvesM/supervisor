import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import MultipleChoiceEditor from "@/Components/question/editor/multipleChoiceEditor";
import MultipleAnswerEditor from "@/Components/question/editor/multipleAnswerEditor";
import EssayEditor from "@/Components/question/editor/essayQuestionEditor";
import CodeEditor from "@/Components/question/editor/codeEditor";
import { CodeQuestion, EssayQuestion, fullTestSchema, MultipleAnswerQuestion, MultipleChoiceQuestion, QType, qTypeSchema, testSchema, TestSettings, testSettingsSchema } from "@/types/test";
import { codeDomainToForm, codeForm, codeFormToDomain, CodeQuestionForm, essayDomainToForm, essayForm, essayFormToDomain, EssayQuestionForm, formToDomainSettings, FullTestForm, fullTestFormSchema, multipleAnswerDomainToForm, multipleAnswerFormSchema, multipleAnswerFormToDomain, MultipleAnswerQuestionForm, multipleChoiceDomainToForm, multipleChoiceFormSchema, multipleChoiceFormToDomain, MultipleChoiceQuestionForm, settingsDomainToForm, TestSettingsForm, testSettingsFormSchema } from "@/types/form/formSchemas";
import QuestionViewer from "@/Components/question/questionViewer";
import InputField from "@/Components/form/inputField";
import z from "zod";
import SideBarMenu from "@/Components/sideBarMenu";
import HeaderLogo from "@/Components/headerLogo";
import SettingsModal from "@/Components/question/settingsModal";
import axios, { AxiosError } from "axios";
import { router } from "@inertiajs/react";

export default function QuestionCreator() {
  const [questions, setQuestions] = useState<{
    multiple: MultipleChoiceQuestion[];
    multiple_answer: MultipleAnswerQuestion[];
    essay: EssayQuestion[];
    code: CodeQuestion[];
  }>({
    multiple: [],
    multiple_answer: [],
    essay: [],
    code: [],
  });

  const ID = useRef<string>(crypto.randomUUID());

  const [title, setTitle] = useState<string>("Prova sem nome");

  const [selectedType, setSelectedType] = useState<QType>("multiple");

  const [openSettings, setOpenSettings] = useState(false);
  const [settings, setSettings] = useState<TestSettings>(testSettingsSchema.parse({}));

  const schema = useMemo(() => {
    switch (selectedType) {
      case "multiple":
        return multipleChoiceFormSchema;
      case "multiple_answer":
        return multipleAnswerFormSchema;
      case "essay":
        return essayForm;
      case "code":
        return codeForm;
    }
  }, [selectedType]);

  const defaultValues = useMemo(() => {
    switch (selectedType) {
      case "multiple":
        return {
          id: crypto.randomUUID(),
          statement: "",
          choices: [{ value: "" }, { value: "" }],
          answer: 0,
        } satisfies MultipleChoiceQuestionForm;
      case "multiple_answer":
        return {
          id: crypto.randomUUID(),
          statement: "",
          choices: [{ value: "" }, { value: "" }],
          answer: [],
        } satisfies MultipleAnswerQuestionForm;
      case "essay":
        return {
          id: crypto.randomUUID(),
          statement: "",
        } satisfies EssayQuestionForm;
      case "code":
        return {
          id: crypto.randomUUID(),
          statement: "",
        } satisfies CodeQuestionForm;
    }
  }, [selectedType]);

  const form = useForm<any>({
    resolver: (values, context, options) => zodResolver(schema)(values, context, options),
    defaultValues,
    mode: "onChange",
  });

  useEffect(() => {
    form.reset(defaultValues);
  }, [form, defaultValues, selectedType]);

  async function saveTest() {
    if (
      questions.code.length === 0 &&
      questions.essay.length === 0 &&
      questions.multiple.length === 0 &&
      questions.multiple_answer.length === 0 &&
      title.length > 0
    ) {
      return false;
    }

    const newTest = fullTestSchema.safeParse({
      id: ID.current,
      name: title,
      MultipleChoiceQuestions: questions.multiple,
      MultipleAnswerQuestions: questions.multiple_answer,
      EssayQuestions: questions.essay,
      CodeQuestions: questions.code,
      settings: settings,
    });

    if (newTest.error) {
      setQuestions((prev) => ({
        ...prev,
        multiple: [],
        multiple_answer: [],
        essay: [],
        code: [] 
      }));

      setTitle("");
      setSettings(testSettingsSchema.parse({}));
      return false;
    }

    const temp: FullTestForm = {
      MultipleChoiceQuestions: newTest.data.MultipleChoiceQuestions.map((q) => multipleChoiceDomainToForm(q)),
      MultipleAnswerQuestions: newTest.data.MultipleAnswerQuestions.map((q) => multipleAnswerDomainToForm(q)),
      CodeQuestions: newTest.data.CodeQuestions.map((q) => codeDomainToForm(q)),
      EssayQuestions: newTest.data.EssayQuestions.map((q) => essayDomainToForm(q)),
      name: newTest.data.name,
      settings: settingsDomainToForm(settings),
    }

    await axios.post('/test/create', {
      ...temp,
    }).then(response => {
      const { redirect, message } = response.data;
      router.visit(redirect, {
        data: message
      }); 
    });

    return true;
  }

  function saveTestLocal() {
    if (
      questions.code.length === 0 &&
      questions.essay.length === 0 &&
      questions.multiple.length === 0 &&
      questions.multiple_answer.length === 0 &&
      title.length > 0
    ) {
      return;
    }

    const rawTests = localStorage.getItem("tests");
    const fullTestsArraySchema = z.array(fullTestSchema);

    let tests: z.infer<typeof fullTestSchema>[] = [];

    if (rawTests) {
      const parsed = fullTestsArraySchema.safeParse(JSON.parse(rawTests));
      if (parsed.success) {
        tests = parsed.data;
      } else {
        setQuestions((prev) => ({
         ...prev,
         multiple: [],
         multiple_answer: [],
         essay: [],
         code: [] 
        }));
        setTitle("");
        setSettings(testSettingsSchema.parse({}));
        return
      }
    }

    const newTest = fullTestSchema.parse({
      id: ID.current,
      name: title,
      MultipleChoiceQuestions: questions.multiple,
      MultipleAnswerQuestions: questions.multiple_answer,
      EssayQuestions: questions.essay,
      CodeQuestions: questions.code,
      settings: settings,
    });

    const updatedTests = [...tests, newTest];
    localStorage.setItem("tests", JSON.stringify(updatedTests));
  }

  const onSubmit = (data: any) => {
    if (selectedType === "multiple") {
      const domain = multipleChoiceFormToDomain(data as MultipleChoiceQuestionForm);
      setQuestions((prev) => ({
        ...prev,
        multiple: [...prev.multiple, domain],
      }));
    }

    if (selectedType === "multiple_answer") {
      const domain = multipleAnswerFormToDomain(data as MultipleAnswerQuestionForm);
      setQuestions((prev) => ({
        ...prev,
        multiple_answer: [...prev.multiple_answer, domain],
      }));
    }

    if (selectedType === "essay") {
      const domain = essayFormToDomain(data as EssayQuestionForm);
      setQuestions((prev) => ({
        ...prev,
        essay: [...prev.essay, domain],
      }));
    }

    if (selectedType === "code") {
      const domain = codeFormToDomain(data as CodeQuestionForm);
      setQuestions((prev) => ({
        ...prev,
        code: [...prev.code, domain],
      }));
    }
  };

  return (
    <div className="w-full min-h-screen bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark">
      <SideBarMenu />
      <HeaderLogo />
      <SettingsModal
        open={openSettings}
        initialValues={settings}
        onClose={() => setOpenSettings(false)}
        onSave={async (formValues) => {
          setSettings(formToDomainSettings(formValues))
          if (await saveTest()) {
            saveTestLocal();
          }
          form.reset();
        }
        }
      />


      <div className="p-4 w-full bg-background-light rounded-xl shadow">
        <div className="flex justify-between">
          <h2 className="text-xl font-bold">Criador de Questões</h2>
          <InputField
            placeholder="Prova de ..."
            onChange={(e) => setTitle(e.target.value)}
          />
          <select
            value={selectedType}
            onChange={(e) => {
              form.reset();
              if (qTypeSchema.safeParse(e.target.value).success) {
                setSelectedType(e.target.value as QType);
              } else {
                setSelectedType("multiple"); //default 
              }
            }}
            className="border px-2 py-1 rounded"
          >
            <option value="multiple">Múltipla Escolha</option>
            <option value="multiple_answer">Múltiplas Respostas</option>
            <option value="essay">Dissertativa</option>
            <option value="code">Código</option>
          </select>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {selectedType === "multiple" &&
            <MultipleChoiceEditor
              register={form.register}
              control={form.control}
              watch={form.watch}
              setValue={form.setValue}
              errors={form.formState.errors}
            />
          }
          {selectedType === "multiple_answer" &&
            <MultipleAnswerEditor
              register={form.register}
              control={form.control}
              watch={form.watch}
              setValue={form.setValue}
              errors={form.formState.errors}
            />
          }
          {selectedType === "essay" &&
            <EssayEditor
              register={form.register}
              control={form.control}
              watch={form.watch}
              setValue={form.setValue}
              errors={form.formState.errors}
            />
          }
          {selectedType === "code" &&
            <CodeEditor
              register={form.register}
              control={form.control}
              watch={form.watch}
              setValue={form.setValue}
              errors={form.formState.errors}
            />
          }

          <button
            type="submit"
            className="px-4 py-2 bg-main text-white rounded hover:bg-main/90"
          >
            Confirmar Questão
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              //must have at least one question
              if (
                questions.code.length === 0 &&
                questions.essay.length === 0 &&
                questions.multiple.length === 0 &&
                questions.multiple_answer.length === 0 &&
                title.length > 0
              ) {
                return;
              }

              setOpenSettings(true);
            }}
            className="px-4 py-2 bg-main text-white rounded hover:bg-main/90 float-right"
          >
            Confirmar prova
          </button>

        </form>

        <QuestionViewer
          test={{
            id: ID.current,
            MultipleChoiceQuestions: questions.multiple,
            MultipleAnswerQuestions: questions.multiple_answer,
            EssayQuestions: questions.essay,
            CodeQuestions: questions.code,
            name: title,
          }}
          onRemove={(id: string, q: QType) => {
            setQuestions(
              prev => ({
                ...prev,
                [q]: prev[q].filter(item => item.id !== id)
              })
            );
          }}
        />

      </div>
    </div>
  );
}
