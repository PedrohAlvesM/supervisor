export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

export default function Label(props: LabelProps) {
  return (
    <label {...props} className="block mb-1 text-sm font-medium text-foreground dark:text-foreground-dark"> {props.children} </label>
  );
}
