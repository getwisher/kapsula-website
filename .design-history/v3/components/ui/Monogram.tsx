/** Типографская монограмма BC: тонкие засечки, как на логотипе студии. */
export function Monogram({ className = "", withName = true }: { className?: string; withName?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span aria-hidden className="font-display text-[2.25rem] leading-none font-light tracking-[-0.14em]">
        B<span className="italic">C</span>
      </span>
      {withName ? (
        <span className="flex flex-col leading-none">
          <span className="text-small font-medium tracking-[0.02em]">Капсула красоты</span>
          <span className="mt-1 text-[0.6875rem] tracking-[0.08em] opacity-75">Beauty Capsula</span>
        </span>
      ) : null}
    </span>
  );
}
