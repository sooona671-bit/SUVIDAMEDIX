import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

const base =
  "inline-flex min-h-[42px] items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
  href: string;
  glass?: "photo";
};
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  href?: never;
  glass?: "photo";
};

export function PrimaryButton(props: LinkProps | ButtonProps) {
  const { children, className = "", glass, ...rest } = props;
  const classes = `${base} relative isolate overflow-hidden bg-[var(--theme-primary)] text-white shadow-md transition-all duration-200 before:pointer-events-none before:absolute before:inset-x-1 before:top-px before:h-1/2 before:rounded-full before:bg-gradient-to-b before:from-white/15 before:to-transparent before:content-[''] hover:-translate-y-px hover:bg-[var(--theme-primary-hover)] hover:shadow-lg [&>*]:relative [&>*]:z-10 ${className}`;
  const content = (
    <span className="relative z-10 inline-flex items-center gap-2.5">
      {children}
    </span>
  );
  if ("href" in props && props.href) {
    return (
      <a
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        href={props.href}
        data-glass={glass}
        className={classes}
      >
        {content}
      </a>
    );
  }
  return (
    <button
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
      data-glass={glass}
      className={classes}
    >
      {content}
    </button>
  );
}

export function SecondaryButton(props: LinkProps | ButtonProps) {
  const { children, className = "", glass, ...rest } = props;
  const background = glass === "photo" ? "bg-white/20" : "bg-white/60";
  const classes = `${base} relative isolate overflow-hidden border border-white/40 ${background} text-[var(--theme-text)] shadow-sm backdrop-blur-md transition-all duration-200 before:pointer-events-none before:absolute before:inset-x-1 before:top-px before:h-1/2 before:rounded-full before:bg-gradient-to-b before:from-white/35 before:to-transparent before:content-[''] hover:-translate-y-px hover:border-white/60 hover:bg-white/75 hover:shadow-md ${className}`;
  const content = (
    <span className="relative z-10 inline-flex items-center gap-2.5">
      {children}
    </span>
  );
  if ("href" in props && props.href) {
    return (
      <a
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        href={props.href}
        className={classes}
      >
        {content}
      </a>
    );
  }
  return (
    <button
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
      className={classes}
    >
      {content}
    </button>
  );
}
