import './Layout.css';

import type { HTMLAttributes, PropsWithChildren } from 'react';

type SectionProps = PropsWithChildren<
  HTMLAttributes<HTMLElement> & {
    tight?: boolean;
  }
>;

const Section = ({ className = '', tight = false, children, ...props }: SectionProps) => {
  const classes = ['l-section', tight ? 'l-section--tight' : '', className].filter(Boolean).join(' ');

  return (
    <section {...props} className={classes}>
      {children}
    </section>
  );
};

export default Section;
