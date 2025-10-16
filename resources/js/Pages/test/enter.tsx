import { useEffect, useRef, useState } from "react"
import HeaderLogo from "@/Components/headerLogo";
import Label from "@/Components/form/label";
import InputField from "@/Components/form/inputField";
import { router, usePage } from "@inertiajs/react";
import { PageProps } from "@inertiajs/core";

type CustomPageProps = PageProps & {
  flash?: {
    error?: string;
    success?: string;
  }
};


export default function EnterTest() {
  const pinRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const pageProps = usePage<CustomPageProps>().props;

  useEffect(() => {
    console.log(pageProps);
    if (pageProps.flash?.error) {
      setMessage(pageProps.flash.error);
    }
  }, [pageProps]);

  async function onSubmit() {
    if (!pinRef.current?.value) return
    if (!nameRef.current?.value) return

    router.post(
      `/room/${pinRef.current.value}/join`, { name: nameRef.current.value },
    );

    pinRef.current.value = "";
    nameRef.current.value = "";
  }

  return (
        <>
      <HeaderLogo/>
      <div className="w-full min-h-[calc(100vh-60px)] flex flex-col items-center justify-center">
        <h2 className="h-full text-2xl font-bold mb-6 text-center">Entrar na sala</h2>
        <div className="w-1/2 p-5 border rounded-xl shadow-lg space-y-3">
          <div>
            <Label htmlFor="email">PIN</Label>
            <InputField ref={pinRef} required id="pin" type="text" maxLength={10}/>
          </div>

          <div>
            <Label htmlFor="name">Nome</Label>
            <InputField ref={nameRef} required id="name" type="text" maxLength={50} />
          </div>

          {message !== "" 
            && <p>{message}</p>
          }

          <button
            className="w-full bg-main text-white p-2 rounded-md hover:bg-main_hover transition"
            onClick={onSubmit}
          >
            Entrar
          </button>

        </div>
      </div>
    </>
  )
}
