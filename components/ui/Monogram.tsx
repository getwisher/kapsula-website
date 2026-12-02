/** Типографская монограмма BC: контрастные засечки, буквы заходят друг на друга, как на логотипе студии. */
export function Monogram({ className = "", withName = true }: { className?: string; withName?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span aria-hidden className="font-display text-[2.125rem] leading-none font-normal tracking-[-0.2em]">
        B<span className="relative -left-[0.02em]">C</span>
      </span>
      {withName ? (
        <span className="flex flex-col leading-none">
          <span className="text-small font-medium tracking-[0.01em]">Капсула красоты</span>
          <span className="mt-1 text-[0.6875rem] tracking-[0.08em] opacity-75">Beauty Capsula</span>
        </span>
      ) : null}
    </span>
  );
}
