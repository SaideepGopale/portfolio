import { useState, useEffect, useRef, Children, cloneElement, isValidElement } from 'react';

interface SectionProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
  /** When true, direct children animate in with a stagger instead of the whole section */
  stagger?: boolean;
}

export default function Section({ id, children, className = '', stagger = false }: SectionProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setVisible(true);
      },
      { threshold: 0.08 },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  if (stagger) {
    return (
      <section id={id} ref={ref} className={className}>
        {Children.map(children, (child, i) => {
          if (!isValidElement(child)) return child;
          return cloneElement(child as React.ReactElement<{ className?: string; style?: React.CSSProperties }>, {
            className: [
              (child.props as { className?: string }).className ?? '',
              'transition-all duration-700',
              visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6',
            ].join(' '),
            style: {
              ...(child.props as { style?: React.CSSProperties }).style,
              animationDelay: `${i * 100}ms`,
              transitionDelay: `${i * 80}ms`,
            },
          });
        })}
      </section>
    );
  }

  return (
    <section
      id={id}
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
    >
      {children}
    </section>
  );
}
