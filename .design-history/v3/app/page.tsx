import { assistant, sections } from "@/content/site";
import { SectionRenderer } from "@/components/sections";
import { MobileDock } from "@/components/ui/MobileDock";
import { StickyBar } from "@/components/ui/StickyBar";
import { ChatWidget } from "@/components/ui/chat/ChatWidget";
import { SiteFooter } from "@/components/ui/SiteFooter";

export default function Page() {
  const visible = sections.filter((s) => !s.hidden);
  const heroId = visible.find((s) => s.type === "hero")?.id ?? "top";
  const visitId = visible.find((s) => s.type === "visit")?.id ?? "kontakty";

  return (
    <>
      <StickyBar heroId={heroId} />
      <main>
        {visible.map((section) => (
          <SectionRenderer key={section.id} section={section} />
        ))}
      </main>
      <SiteFooter />
      <MobileDock heroId={heroId} finalId={visitId} chat={assistant.enabled} />
      {assistant.enabled ? <ChatWidget /> : null}
    </>
  );
}
