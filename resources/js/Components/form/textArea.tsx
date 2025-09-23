import React, { TextareaHTMLAttributes } from 'react';

export type TextAreaFieldProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const TextAreaField = React.forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(
  (props, ref) => {
    return (
      <textarea
        ref={ref}
        {...props}
        className={`w-full text-foreground dark:text-foreground-light p-2 border rounded-md focus:outline-none focus:ring focus:border-main ${props.className ?? ''}`}
      />
    );
  }
);

TextAreaField.displayName = 'TextAreaField'; 

export default TextAreaField;