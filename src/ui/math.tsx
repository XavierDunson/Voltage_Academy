import katex from "katex";

export function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = katex.renderToString(tex, { throwOnError: false, displayMode: display });
  return <span className={display ? "tex tex-block" : "tex"} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Paragraphs may contain $inline math$. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <p className={className}>
      {parts.map((part, i) =>
        part.startsWith("$") && part.endsWith("$") ? <Tex key={i} tex={part.slice(1, -1)} /> : <span key={i}>{part}</span>,
      )}
    </p>
  );
}
