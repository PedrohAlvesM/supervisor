import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Label from '@/Components/form/label';
import InputField from '@/Components/form/inputField';

import { UserForm, userSchema } from '@/types/form/formSchemas';
import { usePage } from '@inertiajs/react';
import HeaderLogo from '@/Components/headerLogo';

export default function SignUp() {
  const props = usePage().props;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    mode: 'onChange'
  });

  return (
    <>
      <HeaderLogo/>
      
      <div className="w-full min-h-[calc(100vh-60px)] flex flex-col items-center justify-center">
        <h2 className="h-full text-2xl font-bold mb-6 text-center">Criar Conta</h2>
        <form method='POST' action='/signup' className="w-1/2 p-5 border rounded-xl shadow-lg space-y-3">
          <input type="hidden" name="_token" value={document.querySelector('meta[name="csrf-token"]')!.getAttribute('content')!} />
          <div>
            <Label htmlFor="name">Nome completo</Label>
            <InputField {...register('name')} />
            {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
          </div>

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

          <div>
            <Label htmlFor="confirmPassword">Confirmar Senha</Label>
            <InputField type="password" {...register('confirmPassword')} />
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
    </>
  );
}