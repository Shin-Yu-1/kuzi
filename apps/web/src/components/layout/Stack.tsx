import './Layout.css';

import type { CSSProperties, HTMLAttributes, PropsWithChildren } from 'react';

type StackProps = PropsWithChildren<
  HTMLAttributes<HTMLDivElement> & {
    gap?: string;
  }
>;

const Stack = ({ className = '', gap = 'var(--space-16)', style, children, ...props }: StackProps) => {
  const classes = ['l-stack', className].filter(Boolean).join(' ');
  const mergedStyle: CSSProperties = {
    gap,
    ...style,
  };

  return (
    <div {...props} className={classes} style={mergedStyle}>
      {children}
    </div>
  );
};

export default Stack;
