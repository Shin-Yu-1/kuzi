import './Button.css';

import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    fullWidth?: boolean;
  }
>;

const Button = ({ children, className = '', variant = 'primary', fullWidth = false, ...props }: ButtonProps) => {
  const classes = ['ui-button', `ui-button--${variant}`, fullWidth ? 'ui-button--full' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <button type="button" {...props} className={classes}>
      {children}
    </button>
  );
};

export default Button;
