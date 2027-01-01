import type { SVGProps } from "react";

export function Arrow(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" {...props}>
      <path d="M4 12h15M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Lock(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" {...props}>
      <path d="M12 2.8 4.5 5.6v5.6c0 4.8 3.1 8.4 7.5 10 4.4-1.6 7.5-5.2 7.5-10V5.6z" strokeLinejoin="round" />
      <path d="M9 11h6v4.6H9zM10.2 11V9.6a1.8 1.8 0 0 1 3.6 0V11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Tick(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <path d="M4 12.5 9.5 18 20 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
