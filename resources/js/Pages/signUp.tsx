import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Label from '@/Components/form/label';
import InputField from '@/Components/form/inputField';

import { UserForm, userSchema } from '@/types/form/formSchemas';
import { usePage } from '@inertiajs/react';
import HeaderLogo from '@/Components/headerLogo';
import { useEffect, useState } from 'react';
import { PageProps } from "@inertiajs/core";
import ToastMessage from '@/Components/toastMessage';

type CustomPageProps = PageProps & {
  flash?: {
    error?: string;
    success?: string;
  }
  errors?: {
    name: string;
    email: string;
    password: string;
  }
};

export default function SignUp() {
  const props = usePage().props;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    mode: 'onChange'
  });

  const pageProps = usePage<CustomPageProps>().props;

  const [message, setMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastType, setToastType] = useState<"normal" | "warning" | "error">("normal");

  useEffect(() => {
    if (pageProps.flash?.error) {
      setMessage(pageProps.flash.error);
      setToastType("error");
      setShowToast(true);
    }
  }, [pageProps.flash?.error]);

  useEffect(() => {
    if (!pageProps.errors) {
      return
    }

    if (pageProps.errors.name) {
      setError('name', {
        type: 'server',
        message: pageProps.errors.name,
      });
    }
    if (pageProps.errors.email) {
      setError('email', {
        type: 'server',
        message: pageProps.errors.email,
      });
    }
    if (pageProps.errors.password) {
      setError('password', {
        type: 'server',
        message: pageProps.errors.password,
      });
    }
  }, [pageProps?.errors]);

  return (
    <>
      <HeaderLogo />

      <div className="w-full min-h-[calc(100vh-60px)] flex flex-col items-center justify-center">
        <h2 className="h-full text-2xl font-bold mb-6 text-center">Criar Conta</h2>
        <form method='POST' action='/signup' className="w-1/2 p-5 border rounded-xl shadow-lg space-y-3">
          <input type="hidden" name="_token" value={document.querySelector('meta[name="csrf-token"]')!.getAttribute('content')!} />
          <div>
            <Label htmlFor="name">Nome completo</Label>
            <InputField type="text" required {...register('name')} />
            {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <InputField type="email" required {...register('email')} />
            {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
          </div>

          <div>
            <Label htmlFor="password">Senha</Label>
            <InputField type="password" required {...register('password')} />
            {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
          </div>

          <div>
            <Label htmlFor="confirmPassword">Confirmar Senha</Label>
            <InputField type="password" required {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="text-red-500 text-sm">{errors.confirmPassword.message}</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-main text-white p-2 rounded-md hover:bg-main_hover transition"
          >
            Criar conta
          </button>

        </form>

        <p className="text-center mt-4 text-sm">
          Já tem uma conta?{' '}
          <a href="/login" className="text-blue-600 hover:underline">
            Login
          </a>
        </p>
      </div>

      {showToast &&
        <ToastMessage
          message={message}
          type={toastType}
          duration={3000}
          onClose={() => setShowToast(false)}
        />
      }

    </>
  );
}