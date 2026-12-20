import React, { useEffect, useRef, useState } from "react";
import {
  Send,
  RotateCcw,
  Loader2,
  MessageSquare,
  AlertCircle,
} from "lucide-react";
import { ChatMessage, FaceAnalysisReport } from "../types/physiognomy";
import { MarkdownProse } from "./MarkdownProse";

interface CompanionChatPanelProps {
  activeLabel: string;
  activeImageUrl: string;
  activeReport: FaceAnalysisReport;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  chatSectionRef: React.RefObject<HTMLDivElement | null>;
}

function summarizeReportForAI(report: FaceAnalysisReport, label: string): string {
  const s1 = report.section1_overview;
  const s2 = report.section2_personality;
  const s3 = report.section3_career;
  const s4 = report.section4_fortuneAndAdvice;
  return [
    `Hồ sơ: ${label}`,
    `Mục 1 - Tổng quan: ${s1.faceShape} (${s1.wuxingElement}). ${s1.tamDinhBalance}`,
    `Tam Đình: Thượng (${s1.thuongDinh.ratio}: ${s1.thuongDinh.observation}); Trung (${s1.trungDinh.ratio}: ${s1.trungDinh.observation}); Hạ (${s1.haDinh.ratio}: ${s1.haDinh.observation}).`,
    `Ngũ Quan: Tai (${s1.nguQuan.tai.observed}) | Mày (${s1.nguQuan.may.observed}) | Mắt (${s1.nguQuan.mat.observed}) | Mũi (${s1.nguQuan.mui.observed}) | Miệng (${s1.nguQuan.mieng.observed}).`,
    `Mục 2 - Tính cách: ${s2.summary}. Tích cực: ${s2.positiveTraits.join("; ")}. Nhược điểm cần lưu ý: ${s2.negativeTraits.join("; ")}.`,
    `Mục 3 - Nghề nghiệp: ${s3.summary}. Hướng gợi ý: ${s3.suitableDirections.join(", ")}.`,
    `Mục 4 - Vận hạn & Cải thiện: ${s4.objectivePerspective}. Lời khuyên: ${s4.improvementAdvice.join("; ")}.`,
  ].join("\n");
}

async function resolveImageToBase64(imageUrl: string): Promise<{
  base64: string;
  mimeType: string;
}> {
  if (imageUrl.startsWith("data:")) {
    const mimeMatch = imageUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
    return {
      base64: imageUrl,
      mimeType: mimeMatch?.[1] || "image/jpeg",
    };
  }
  const res = await fetch(imageUrl);
  if (!res.ok) throw new Error("Không thể tải ảnh ngữ cảnh.");
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Lỗi chuyển đổi ảnh."));
    reader.onload = () =>
      resolve({
        base64: reader.result as string,
        mimeType: blob.type || "image/jpeg",
      });
    reader.readAsDataURL(blob);
  });
}

export const CompanionChatPanel: React.FC<CompanionChatPanelProps> = ({
  activeLabel,
  activeImageUrl,
  activeReport,
  messages,
  setMessages,
  chatSectionRef,
}) => {
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isStreaming) return;

    setErrorMsg(null);
    const nowLabel = new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: nowLabel,
    };

    const assistantId = `model-${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: "model",
      text: "",
      timestamp: nowLabel,
    };

    const historyForApi = [...messages, userMsg].map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
    setInputValue("");
    setIsStreaming(true);

    try {
      let activeImageBase64: string | undefined;
      let activeImageMimeType: string | undefined;

      try {
        const resolved = await resolveImageToBase64(activeImageUrl);
        activeImageBase64 = resolved.base64;
        activeImageMimeType = resolved.mimeType;
      } catch {
        // Proceed with report summary if image fails conversion
      }

      const response = await fetch("/api/ask-physiognomy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: historyForApi,
          activeImageBase64,
          activeImageMimeType,
          activeReportSummary: summarizeReportForAI(activeReport, activeLabel),
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Không thể kết nối trợ lý AI.");
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Trình duyệt không hỗ trợ luồng phản hồi trực tiếp.");
      }

      const decoder = new TextDecoder();
      let buffer = "";
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() ?? "";

        for (const chunk of chunks) {
          const dataLine = chunk
            .split("\n")
            .find((line) => line.startsWith("data: "));
          if (!dataLine) continue;

          try {
            const parsed = JSON.parse(dataLine.slice(6)) as {
              text?: string;
              done?: boolean;
              error?: string;
            };
            if (parsed.error) throw new Error(parsed.error);
            if (parsed.text) {
              accumulated += parsed.text;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, text: accumulated } : m
                )
              );
            }
          } catch (parseErr) {
            if (
              parseErr instanceof Error &&
              parseErr.message !== "Unexpected end of JSON input"
            ) {
              throw parseErr;
            }
          }
        }
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi gửi câu hỏi."
      );
      setMessages((prev) =>
        prev.filter((m) => m.id !== assistantId || m.text.length > 0)
      );
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <section
      ref={chatSectionRef}
      id="ai-chat-panel"
      className="bg-surface border border-hairline rounded-xl overflow-hidden no-print"
    >
      {/* Top Bar of Chat */}
      <div className="px-5 py-4 bg-jade text-surface flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={activeImageUrl}
            alt={activeLabel}
            referrerPolicy="no-referrer"
            className="w-10 h-12 rounded object-cover object-top border border-bronze shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-bronze-soft font-medium">
              <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Hỏi đáp AI đi kèm (Đang ghi nhớ ảnh &amp; báo cáo)</span>
            </div>
            <p className="font-display text-lg font-semibold text-surface truncate">
              {activeLabel}
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            disabled={isStreaming}
            onClick={() => {
              setMessages([]);
              setErrorMsg(null);
            }}
            className="px-3 py-1.5 text-xs font-medium text-surface/90 hover:text-surface border border-surface/25 rounded-md flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Làm mới hội thoại</span>
          </button>
        )}
      </div>

      {/* Quick Suggested Questions */}
      <div className="p-4 sm:p-5 bg-surface-muted/60 border-b border-hairline space-y-2.5">
        <p className="text-xs font-medium text-ink-muted">
          Câu hỏi gợi ý bấm nhanh cho hồ sơ này:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {activeReport.suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isStreaming}
              onClick={() => void sendQuestion(q)}
              className="text-left p-2.5 rounded-lg border border-hairline bg-surface hover:border-jade transition-colors text-xs text-ink leading-relaxed disabled:opacity-60 cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Messages Area */}
      <div
        ref={scrollRef}
        className="max-h-[380px] min-h-[200px] overflow-y-auto p-5 space-y-4 bg-canvas/50"
      >
        {messages.length === 0 ? (
          <div className="py-6 text-center max-w-md mx-auto space-y-1.5">
            <p className="font-display text-xl font-semibold text-ink">
              Bạn muốn hỏi sâu thêm điều gì về khuôn mặt này?
            </p>
            <p className="text-xs text-ink-muted leading-relaxed">
              Chọn một câu hỏi gợi ý ở trên hoặc nhập thắc mắc của bạn bên dưới. AI luôn
              đối chiếu trực tiếp ảnh chân dung và 4 mục báo cáo vừa lập.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
              >
                <div className="flex items-center gap-2 text-[11px] text-ink-muted mb-1 px-1">
                  <span className="font-medium text-ink">
                    {isUser ? "Bạn" : "Chuyên gia AI"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{msg.timestamp}</span>
                </div>
                <div
                  className={`max-w-[90%] sm:max-w-[82%] rounded-xl px-4 py-3 ${
                    isUser
                      ? "bg-jade-soft border border-jade/20 text-ink text-sm leading-relaxed"
                      : "bg-surface border border-hairline text-ink"
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  ) : msg.text ? (
                    <MarkdownProse content={msg.text} />
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-ink-muted py-1">
                      <Loader2
                        className="w-3.5 h-3.5 animate-spin text-jade"
                        aria-hidden="true"
                      />
                      <span>Đang đối chiếu ảnh và báo cáo...</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mx-5 my-2 p-2.5 rounded-md bg-caution/10 border border-caution/30 text-xs text-caution flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Chat Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendQuestion(inputValue);
        }}
        className="p-4 border-t border-hairline bg-surface"
      >
        <div className="flex items-end gap-2.5">
          <textarea
            rows={2}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void sendQuestion(inputValue);
              }
            }}
            placeholder="Đặt câu hỏi tiếp nối về Tam Đình, Ngũ Quan, tính cách hoặc lời khuyên... (Enter để gửi)"
            aria-label="Nhập câu hỏi cho AI"
            className="flex-1 px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded-lg text-ink placeholder:text-ink-muted/70 resize-none"
          />
          <button
            type="submit"
            disabled={isStreaming || !inputValue.trim()}
            className="px-4 py-2.5 bg-jade hover:bg-jade-hover disabled:opacity-50 text-surface text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isStreaming ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Gửi</span>
          </button>
        </div>
      </form>
    </section>
  );
};
