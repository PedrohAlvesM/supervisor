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

type CustomPageProps = PageProps & {
  flash?: {
    error?: string;
    success?: string;
  };
  errors?: {
    email: string;
    password: string;
  }
};


export default function Login() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    mode: 'onChange'
  });

  const pageProps = usePage<CustomPageProps>().props;

  const [message, setMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastType, setToastType] = useState<"normal" | "warning" | "error">("normal");

  useEffect(()=> {
    if (pageProps.flash?.error) {
      console.log("sim tá achando que tem erro");
      setMessage(pageProps.flash.error);
      setToastType("error");
      setShowToast(true);
    }
  }, [pageProps.flash?.error]);

  useEffect(() => {
    if (!pageProps.errors) {
      return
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
      <HeaderLogo/>
      <div className="w-full min-h-[calc(100vh-60px)] flex flex-col items-center justify-center">
        <h2 className="h-full text-2xl font-bold mb-6 text-center">Entrar</h2>
        <form method='POST' action='/login' className="w-1/2 p-5 border rounded-xl shadow-lg space-y-3">
          <input type="hidden" name="_token" value={document.querySelector('meta[name="csrf-token"]')!.getAttribute('content')!} />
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