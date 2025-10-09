import { useState, useEffect } from "react";
import z from "zod";
import InputField from "@/Components/form/inputField";
import Label from "@/Components/form/label";
import HeaderLogo from "@/Components/headerLogo";
import SideBarMenu from "@/Components/sideBarMenu";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { userSchema, UserForm } from "@/types/form/formSchemas";
import { router, usePage } from "@inertiajs/react";
import { PageProps } from "@inertiajs/core";
import axios from "axios";
import ToastMessage from "@/Components/toastMessage";

type CustomPageProps = PageProps & {
  user: {
    name: string;
    email: string;
    id: number;
  };
};

export default function InstructorProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const { user } = usePage<CustomPageProps>().props;

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"normal" | "warning" | "error">("normal");


  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
  } = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || "",
        email: user.email || "",
        password: "",
        confirmPassword: "",
      });
    } else {
      reset(getValues());
    }
  }, [user, reset]);

  async function onSubmit(data: UserForm) {    
    await axios.put(`/user/${user.id}`, )
    .then((response) => {
      const { message, redirect } = response.data;
      router.visit(redirect);
    })
      .catch((error => {
        setToastMessage("Um erro inesperado aconteceu. Tente novamente.");
        setToastType("error");
        setShowToast(true);
      }));

    setIsEditing(false);
  }

  function handleEditClick() {
    setIsEditing(true);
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
            <Label htmlFor="name">Nome completo</Label>
            <InputField {...register("name", {disabled: !isEditing})} />
            {errors.name && (
              <p className="text-red-500 text-sm">{errors.name.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <InputField type="email" {...register("email", {disabled: !isEditing})} />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="password">Senha</Label>
            <InputField
              type="password"
              {...register("password", {disabled: !isEditing})}
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="confirmPassword">Confirmar Senha</Label>
            <InputField
              type="password"
              {...register("confirmPassword", {disabled: !isEditing})}
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {!isEditing ? (
            <button
              type="button"
              className="w-full bg-main text-white p-2 rounded-md hover:bg-main_hover transition"
              onClick={handleEditClick}
            >
              Alterar dados
            </button>
          ) : (
            <button
              type="submit"
              className="w-full bg-main text-white p-2 rounded-md hover:bg-main_hover transition"
            >
              Salvar dados
            </button>
          )}
        </form>
      </main>

      {showToast &&
        <ToastMessage
          message={toastMessage ?? ""}
          type={toastType}
          duration={3000}
          onClose={() => setShowToast(false)}
        />
      }
      
    </div>
  );
}
