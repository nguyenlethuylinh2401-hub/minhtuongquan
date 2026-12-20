import React from "react";

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MarkdownProse: React.FC<{ content: string }> = ({ content }) => {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listBuffer.length === 0) return;
    elements.push(
      <ul
        key={keyPrefix}
        className="my-2 space-y-1.5 pl-4 list-disc text-ink text-sm leading-relaxed"
      >
        {listBuffer.map((item, i) => (
          <li key={i}>{renderInlineBold(item)}</li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList(`list-${index}`);
      return;
    }

    if (trimmed.startsWith("### ")) {
      flushList(`list-${index}`);
      elements.push(
        <h4
          key={`h4-${index}`}
          className="font-display text-lg font-semibold text-jade mt-3 mb-1"
        >
          {renderInlineBold(trimmed.slice(4))}
        </h4>
      );
      return;
    }

    if (trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
      flushList(`list-${index}`);
      const headerText = trimmed.replace(/^#{1,3}\s+/, "");
      elements.push(
        <h3
          key={`h3-${index}`}
          className="font-display text-xl font-semibold text-ink mt-4 mb-1.5"
        >
          {renderInlineBold(headerText)}
        </h3>
      );
      return;
    }

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      listBuffer.push(trimmed.slice(2));
      return;
    }

    flushList(`list-${index}`);
    elements.push(
      <p key={`p-${index}`} className="text-sm text-ink leading-relaxed my-1.5">
        {renderInlineBold(trimmed)}
      </p>
    );
  });

  flushList("list-end");
  return <div className="space-y-1">{elements}</div>;
};
