interface LabelProps {
  htmlFor: string;
  children: React.ReactNode;
}

export default function Label({ htmlFor, children }: LabelProps) {
  return (
    <label htmlFor={htmlFor} className="block mb-1 text-sm font-medium text-foreground dark:text-foreground-dark">
      {children}
    </label>
  );
}
