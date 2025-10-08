import axios from "axios";
import { useState } from "react";

interface ConfirmActionModalProps {
  isOpen: boolean;
  title: string;
  id: number;
  userId: number;
  onConfirm: (id: number) => void;
  onCancel: () => void;
}

export default function ConfirmActionModal({
  isOpen,
  title,
  id,
  userId,
  onConfirm,
  onCancel,
}: ConfirmActionModalProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  async function handleConfirm() {
    if (password.trim() === "") {
      setError("Por favor, insira sua senha.");
      return;
    }

    //check user credentials
    await axios.post('/user', {password: password, id: userId})
    .then((res) => {
      const { success } = res.data;
      if (success) {
        setError("");
        setPassword("");
        onConfirm(id);
        onCancel();
      } else {
        setError("Senha incorreta.");
        setPassword("");
      }
    })
    .catch((error) => {
      setError("Um erro inesperado aconteceu, tente novamente.");
      setPassword("");
    });
  };

  const handleCancel = () => {
    setError("");
    setPassword("");
    onCancel();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white p-6 rounded-2xl shadow-lg w-[350px] space-y-4">
        <h2 className="text-lg font-semibold text-gray-800">{title}</h2>

        <div className="flex flex-col space-y-2">
          <label className="text-sm text-gray-600">Confirme sua senha:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
            placeholder="Digite sua senha"
          />
          {error && <span className="text-red-500 text-sm">{error}</span>}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={handleCancel}
            className="px-4 py-2 rounded-lg bg-gray-300 hover:bg-gray-400 transition"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition"
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}