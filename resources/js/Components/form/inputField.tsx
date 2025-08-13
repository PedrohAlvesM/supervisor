import React from 'react';

export type InputFieldProps = React.InputHTMLAttributes<HTMLInputElement>;

const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  (props, ref) => {
    return (
      <input
        ref={ref}
        {...props}
        className={`w-full text-foreground dark:text-foreground-light p-2 border rounded-md focus:outline-none focus:ring focus:border-main ${props.className ?? ''}`}
      />
    );
  }
);

InputField.displayName = 'InputField'; 

export default InputField;
