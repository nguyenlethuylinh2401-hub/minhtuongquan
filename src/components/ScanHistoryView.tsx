import React from "react";
import { Eye, Download, Trash2 } from "lucide-react";
import { ScanHistoryItem } from "../types/physiognomy";
import { downloadReportAsPng } from "../utils/exportReportImage";

interface ScanHistoryViewProps {
  historyItems: ScanHistoryItem[];
  activeId: string;
  onSelectHistoryItem: (item: ScanHistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
}

export const ScanHistoryView: React.FC<ScanHistoryViewProps> = ({
  historyItems,
  activeId,
  onSelectHistoryItem,
  onDeleteHistoryItem,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-bronze mb-1">
          Lưu trữ cục bộ trên trình duyệt
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Lịch Sử Các Lần Quét Gần Đây
        </h1>
        <p className="mt-2 text-sm text-ink-muted leading-relaxed">
          Xem lại các hồ sơ khuôn mặt đã quét gần đây hoặc mở lại hồ sơ mẫu để đối chiếu
          báo cáo 4 mục và tiếp tục hỏi đáp cùng AI.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {historyItems.map((item) => {
          const isCurrent = item.id === activeId;
          return (
            <div
              key={item.id}
              className={`bg-surface rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                isCurrent ? "border-jade" : "border-hairline"
              }`}
            >
              <div className="flex items-start gap-4">
                <img
                  src={item.imageUrl}
                  alt={item.label}
                  referrerPolicy="no-referrer"
                  className="w-20 h-24 rounded-lg object-cover object-top border border-hairline shrink-0"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <span className="font-medium text-bronze">
                      {item.isSample ? "Hồ sơ mẫu" : "Quét Gemini Vision"}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.createdAt}</span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-ink">
                    {item.label}
                  </h2>
                  <p className="text-xs text-jade font-medium">
                    {item.report.section1_overview.faceShape}
                  </p>
                  <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
                    {item.report.section1_overview.tamDinhBalance}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-hairline flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectHistoryItem(item)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-surface bg-jade hover:bg-jade-hover rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Mở báo cáo &amp; Chat</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void downloadReportAsPng(
                        item.label,
                        item.createdAt,
                        item.imageUrl,
                        item.report
                      )
                    }
                    className="px-3 py-1.5 text-xs font-medium text-ink bg-canvas hover:bg-surface-muted border border-hairline rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-bronze" aria-hidden="true" />
                    <span>Tải ảnh</span>
                  </button>
                </div>

                {!item.isSample && (
                  <button
                    type="button"
                    onClick={() => onDeleteHistoryItem(item.id)}
                    aria-label="Xóa lần quét này"
                    className="p-1.5 text-ink-muted hover:text-caution cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
