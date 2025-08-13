export default function GoogleLoginButton() {
  return (
    <button
      type="button"
      onClick={() => console.log('Login com Google')}
      className="w-full bg-red-500 text-white p-2 rounded-md hover:bg-red-600 transition"
    >
      Entrar com o Google
    </button>
  );
}