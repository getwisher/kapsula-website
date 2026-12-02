import type { Quote } from "@/content/site";

export function ReviewCard({ text, author, date }: Quote) {
  return (
    <figure className="border-t border-line pt-5">
      <blockquote className="text-lead leading-[1.5]">«{text}»</blockquote>
      <figcaption className="mt-4 text-small">
        <span className="font-medium">{author}</span>
        <span className="text-ink-3">, {date}</span>
      </figcaption>
    </figure>
  );
}
