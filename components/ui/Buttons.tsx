import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

const base =
  "inline-flex min-h-[42px] items-center justify-center gap-2.5 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
  href: string;
};
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  href?: never;
};

export function PrimaryButton(props: LinkProps | ButtonProps) {
  const { children, className = "", ...rest } = props;
  const classes = `${base} bg-[var(--theme-primary)] text-white shadow-md hover:bg-[var(--theme-primary-hover)] ${className}`;
  if ("href" in props && props.href) {
    return <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} href={props.href} className={classes}>{children}</a>;
  }
  return <button {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} className={classes}>{children}</button>;
}

export function SecondaryButton(props: LinkProps | ButtonProps) {
  const { children, className = "", ...rest } = props;
  const classes = `${base} border border-[var(--theme-border)] bg-white text-[var(--theme-text)] hover:border-[var(--theme-primary)] hover:bg-slate-50 ${className}`;
  if ("href" in props && props.href) {
    return <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} href={props.href} className={classes}>{children}</a>;
  }
  return <button {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} className={classes}>{children}</button>;
}
