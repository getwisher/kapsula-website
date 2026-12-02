import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Editor } from "@/components/editor/Editor";

export const metadata: Metadata = {
  title: "Редактор сайта",
  robots: { index: false, follow: false },
};

/** Конструктор сайта. Существует только в dev — на опубликованном сайте отдаёт 404. */
export default function EditPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Editor />;
}
