import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Label from '@/Components/form/label';
import InputField from '@/Components/form/inputField';
import GoogleLoginButton from '@/Components/form/googleLogin';
import { Link } from '@inertiajs/react';

const signUpSchema = z.object({
  email: z.string().email('Digite um email válido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

type SignUpFormData = z.infer<typeof signUpSchema>;

export default function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  });

  function onSubmit(data: SignUpFormData) {
    console.log('Form submitted:', data);
  }

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center">
      <h2 className="h-full text-2xl font-bold mb-6 text-center">Criar Conta</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="w-1/2 p-5 border rounded-xl shadow-lg space-y-3">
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
          className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition"
        >
          Criar conta
        </button>

        <GoogleLoginButton />
      </form>

      <p className="text-center mt-4 text-sm">
        Não tem uma conta?{' '}
        <Link href="/signup" className="text-blue-600 hover:underline"> Login </Link>
        {/* <a href="/signUp" className="text-blue-600 hover:underline">
          Login
        </a> */}
      </p>
    </div>
  );
}