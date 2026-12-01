import Image from "next/image";

type BrandProps = {
  className?: string;
  imageClassName?: string;
  wordmarkClassName?: string;
  priority?: boolean;
};

export function Brand({
  className = "",
  imageClassName = "h-9 w-9 sm:h-11 sm:w-11",
  wordmarkClassName = "",
  priority = false,
}: BrandProps) {
  return (
    <a
      href="/"
      aria-label="Suvida Medix home"
      className={`group inline-flex items-center gap-[10px] transition-transform duration-300 hover:scale-[1.02] ${className}`}
    >
      <Image
        src="/images/logo-trimmed.png"
        alt=""
        width={56}
        height={56}
        unoptimized
        className={`${imageClassName} shrink-0 object-contain`}
        priority={priority}
      />
      <span className={`whitespace-nowrap font-[var(--font-jakarta)] text-[18px] font-extrabold leading-none tracking-[-0.06em] sm:text-[22px] ${wordmarkClassName}`}>
        <span className="text-[#0B1B33]">SUVIDA</span>
        <span className="text-[#0F9D8A]">MEDIX</span>
      </span>
    </a>
  );
}
