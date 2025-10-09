import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Label from '@/Components/form/label';
import InputField from '@/Components/form/inputField';
import { Link, usePage } from '@inertiajs/react';
import { userSchema } from '@/types/form/formSchemas';
import HeaderLogo from '@/Components/headerLogo';
import { PageProps } from "@inertiajs/core";
import { useEffect, useState } from 'react';
import ToastMessage from '@/Components/toastMessage';


const signUpSchema = userSchema.omit({name: true, confirmPassword: true});

type SignUpFormData = z.infer<typeof signUpSchema>;

export default function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    mode: 'onChange'
  });

  return (
    <>
      <HeaderLogo/>
      <div className="w-full min-h-[calc(100vh-60px)] flex flex-col items-center justify-center">
        <h2 className="h-full text-2xl font-bold mb-6 text-center">Entrar</h2>
        <form method='POST' action='/login' className="w-1/2 p-5 border rounded-xl shadow-lg space-y-3">
          <input type="hidden" name="_token" value={document.querySelector('meta[name="csrf-token"]')!.getAttribute('content')!} />
          <div>
            <Label htmlFor="email">Email</Label>
            <InputField type="email" {...register('email')} />
            {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
          </div>

          <div>
            <Label htmlFor="password">Senha</Label>
            <InputField type="password" {...register('password')} />
            {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-main text-white p-2 rounded-md hover:bg-main_hover transition"
          >
            Entrar
          </button>

        </form>

        <p className="text-center mt-4 text-sm">
          Não tem uma conta?{' '}
          <Link href="/signup" className="text-blue-600 hover:underline"> Registre-se </Link>
        </p>
      </div>
    </>
  );
}