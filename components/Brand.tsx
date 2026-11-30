import Image from "next/image";

type BrandProps = {
  className?: string;
  imageClassName?: string;
  priority?: boolean;
};

export function Brand({
  className = "",
  imageClassName = "h-11 w-11",
  priority = false,
}: BrandProps) {
  return (
    <a
      href="/"
      aria-label="Suvida Medix home"
      className={`group inline-flex items-center gap-[10px] transition-transform duration-300 hover:scale-[1.02] ${className}`}
    >
      <Image
        src="/images/logo.png"
        alt=""
        width={48}
        height={48}
        className={`${imageClassName} shrink-0 object-contain`}
        priority={priority}
      />
      <span className="whitespace-nowrap font-[var(--font-jakarta)] text-[18px] font-extrabold leading-none tracking-[-0.06em] sm:text-[22px]">
        <span className="text-[#0B1B33]">SUVIDA</span>
        <span className="text-[#0F9D8A]">MEDIX</span>
      </span>
    </a>
  );
}
