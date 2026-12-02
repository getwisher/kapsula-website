import Image from "next/image";
import type { Photo } from "@/content/site";

/** Фото, заполняющее родителя (родитель задаёт размер, пропорцию и форму). */
export function Shot({
  photo,
  sizes,
  eager = false,
  className = "",
}: {
  photo: Photo;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={photo.src}
      alt={photo.alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className={`object-cover ${className}`}
      style={{ objectPosition: photo.focus ?? "50% 50%" }}
    />
  );
}
