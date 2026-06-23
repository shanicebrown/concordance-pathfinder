import { markdownToHtml } from "@/lib/pdf";

export function Markdown({ children }: { children: string }) {
  return (
    <div
      className="prose-chat text-sm leading-relaxed"
      dangerouslySetInnerHTML={{ __html: markdownToHtml(children) }}
    />
  );
}
