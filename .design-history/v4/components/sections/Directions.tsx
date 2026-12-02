import { ArrowDownRight } from "lucide-react";
import { sections, type DirectionItem, type DirectionsSection } from "@/content/site";
import { PriceTabLink } from "@/components/ui/PriceTabLink";
import { Reveal } from "@/components/ui/Reveal";
import { Shot } from "@/components/ui/Shot";

/**
 * Четыре направления кроме образа. Асимметричная сетка:
 * свадьба высокой плиткой с текстом на фото, остальные — фото сверху, текст снизу.
 * Плитка ведёт на свою вкладку прайса.
 */
export function Directions({ section }: { section: DirectionsSection }) {
  const priceId = sections.find((s) => s.type === "price" && !s.hidden)?.id;
  const [wedding, brows, hair, braids] = section.items;

  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="py-20 md:py-32">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <Reveal>
          <h2 id={`${section.id}-title`} className="max-w-[16ch] font-display text-title font-medium tracking-[-0.01em]">
            {section.title}
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-12 md:grid-rows-[auto_auto]">
          {/* Свадьба: текст на фото */}
          <Reveal className="md:col-span-5 md:row-span-2 lg:col-span-4">
            <Tile item={wedding} priceId={priceId} className="relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-[var(--radius-soft)] p-6 text-on-photo md:aspect-auto md:h-full md:min-h-[36rem]">
              <Shot photo={wedding.photo} sizes="(min-width: 1024px) 440px, (min-width: 768px) 40vw, 100vw" className="-z-10 transition-transform duration-700 ease-soft group-hover:scale-[1.03]" />
              <div aria-hidden className="scrim-bottom absolute inset-0 -z-10" />
              <TileText item={wedding} linkable={Boolean(priceId)} />
            </Tile>
          </Reveal>

          {/* Брови: широкое фото до/после */}
          <Reveal delay={0.05} className="md:col-span-7 lg:col-span-8">
            <Tile item={brows} priceId={priceId} className="card-surface grid h-full overflow-hidden lg:grid-cols-[1.3fr_1fr]">
              <div className="relative aspect-[16/10] lg:aspect-auto lg:min-h-72">
                <Shot photo={brows.photo} sizes="(min-width: 1024px) 520px, (min-width: 768px) 58vw, 100vw" />
              </div>
              <div className="flex flex-col justify-end p-6">
                <TileText item={brows} linkable={Boolean(priceId)} />
              </div>
            </Tile>
          </Reveal>

          {/* Волосы */}
          <Reveal delay={0.1} className="md:col-span-4 lg:col-span-5">
            <Tile item={hair} priceId={priceId} className="card-surface flex h-full flex-col overflow-hidden">
              <div className="relative aspect-[4/3] md:aspect-square">
                <Shot photo={hair.photo} sizes="(min-width: 1024px) 460px, (min-width: 768px) 33vw, 100vw" />
              </div>
              <div className="p-6">
                <TileText item={hair} linkable={Boolean(priceId)} />
              </div>
            </Tile>
          </Reveal>

          {/* Косы: пудровая плитка */}
          <Reveal delay={0.15} className="md:col-span-3">
            <Tile item={braids} priceId={priceId} className="flex h-full flex-col overflow-hidden rounded-[var(--radius-soft)] bg-tint">
              <div className="relative aspect-[4/3] md:aspect-auto md:flex-1 md:min-h-64">
                <Shot photo={braids.photo} sizes="(min-width: 768px) 25vw, 100vw" />
              </div>
              <div className="p-6">
                <TileText item={braids} linkable={Boolean(priceId)} />
              </div>
            </Tile>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Tile({ item, priceId, className, children }: { item: DirectionItem; priceId?: string; className: string; children: React.ReactNode }) {
  const cls = `group isolate ${className}`;
  if (!priceId) return <article className={cls}>{children}</article>;
  return (
    <PriceTabLink href={`#${priceId}`} tab={item.priceTab} className={`${cls} block`}>
      {children}
    </PriceTabLink>
  );
}

function TileText({ item, linkable }: { item: DirectionItem; linkable: boolean }) {
  return (
    <>
      {item.photo.caption ? <p className="mb-3 text-small text-ink-3">{item.photo.caption}</p> : null}
      <h3 className="font-display text-[2rem] leading-[1.05] font-medium">{item.title}</h3>
      <p className="mt-3 max-w-[36ch] opacity-85">{item.text}</p>
      {linkable ? (
        <span className="mt-5 inline-flex items-center gap-1.5 text-small font-medium underline decoration-current/30 underline-offset-4 transition-colors group-hover:decoration-current">
          Цены
          <ArrowDownRight aria-hidden className="size-4" strokeWidth={1.75} />
        </span>
      ) : null}
    </>
  );
}
