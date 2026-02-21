import './Layout.css';

import type { CSSProperties, HTMLAttributes, PropsWithChildren } from 'react';

type GridColumns = 2 | 3 | 4;

type GridProps = PropsWithChildren<
  HTMLAttributes<HTMLDivElement> & {
    columns?: GridColumns;
    gap?: string;
  }
>;

const Grid = ({ columns = 3, gap = 'var(--space-24)', className = '', style, children, ...props }: GridProps) => {
  const classes = ['l-grid', `l-grid--${columns}`, className].filter(Boolean).join(' ');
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

export default Grid;
