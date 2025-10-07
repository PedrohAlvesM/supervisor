import React, { useEffect, useState } from "react";

type ToastType = "normal" | "warning" | "error";

interface ToastMessageProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onClose?: () => void;
}

export default function ToastMessage({
  message,
  type = "normal",
  duration = 3000,
  onClose,
}: ToastMessageProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      if (onClose) onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!visible) return null;

  const typeStyles = {
    normal: "bg-blue-500 text-white",
    warning: "bg-yellow-500 text-black",
    error: "bg-red-600 text-white",
  }[type];

  return (
    <div
      className={`absolute top-[50%] right-[50%] translate-x-[50%] translate-y-[50%] px-4 py-2 rounded-lg shadow-lg text-sm font-medium transition-opacity duration-500 ${typeStyles}`}
    >
      {message}
    </div>
  );
}