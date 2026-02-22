import './Layout.css';

import type { HTMLAttributes, PropsWithChildren } from 'react';

type ContainerProps = PropsWithChildren<HTMLAttributes<HTMLDivElement>>;

const Container = ({ className = '', children, ...props }: ContainerProps) => {
  const classes = ['l-container', className].filter(Boolean).join(' ');

  return (
    <div {...props} className={classes}>
      {children}
    </div>
  );
};

export default Container;
