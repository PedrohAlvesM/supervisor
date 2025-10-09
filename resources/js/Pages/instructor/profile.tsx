import { useState, useEffect } from "react";
import z from "zod";
import InputField from "@/Components/form/inputField";
import Label from "@/Components/form/label";
import HeaderLogo from "@/Components/headerLogo";
import SideBarMenu from "@/Components/sideBarMenu";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const profileSchema = z.object({
  fullName: z.string().min(1, "O nome completo é obrigatório"),
  email: z.string().email("Digite um email válido"),
  institution1: z.string().optional(),
  institution2: z.string().optional(),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
  confirmPassword: z.string().min(6, "Confirme sua senha"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "As senhas não coincidem",
  path: ["confirmPassword"],
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function InstructorProfile() {
  const [isEditing, setIsEditing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: "",
      email: "",
      institution1: "",
      institution2: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    reset(getValues());
  }, [reset]);

  function onSubmit(data: ProfileFormData) {
    if (isEditing) {
      console.log("Dados salvos:", data);
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  }

  return (
    <div className="w-full min-h-screen">
      <SideBarMenu />
      <HeaderLogo />
      <main className="min-h-[calc(100vh-60px)] m-y-[60px] p-4 bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark">
        <h1 className="text-3xl md:text-1xl font-semibold text-foreground dark:text-foreground-dark tracking-tight mb-[30px]">
          Dados pessoais
        </h1>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full p-5 border rounded-tr-md shadow-lg space-y-3"
        >
          <div>
            <Label htmlFor="fullName">Nome completo</Label>
            <InputField {...register("fullName")} disabled={!isEditing} />
            {errors.fullName && (
              <p className="text-red-500 text-sm">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <InputField type="email" {...register("email")} disabled={!isEditing} />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="institution1">Instituição de Ensino 1</Label>
            <InputField {...register("institution1")} disabled={!isEditing} />
          </div>

          <div>
            <Label htmlFor="institution2">Instituição de Ensino 2</Label>
            <InputField {...register("institution2")} disabled={!isEditing} />
          </div>

          <div>
            <Label htmlFor="password">Senha</Label>
            <InputField
              type="password"
              {...register("password")}
              disabled={!isEditing}
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="confirmPassword">Confirmar Senha</Label>
            <InputField
              type="password"
              {...register("confirmPassword")}
              disabled={!isEditing}
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-main text-white p-2 rounded-md hover:bg-main_hover transition"
          >
            {isEditing ? "Salvar dados" : "Alterar dados"}
          </button>
        </form>
      </main>
    </div>
  );
}
