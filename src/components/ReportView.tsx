import React, { useState } from "react";
import {
  Download,
  Printer,
  MessageSquare,
  AlertCircle,
  Loader2,
  Check,
} from "lucide-react";
import { FaceAnalysisReport } from "../types/physiognomy";
import { downloadReportAsPng } from "../utils/exportReportImage";

interface ReportViewProps {
  label: string;
  createdAt: string;
  isSample?: boolean;
  imageUrl: string;
  report: FaceAnalysisReport;
  isScanning: boolean;
  onJumpToChat: () => void;
}

export const ReportView: React.FC<ReportViewProps> = ({
  label,
  createdAt,
  isSample,
  imageUrl,
  report,
  isScanning,
  onJumpToChat,
}) => {
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const handleDownloadPng = async () => {
    setIsExportingPng(true);
    setExportNotice(null);
    try {
      await downloadReportAsPng(label, createdAt, imageUrl, report);
      setExportNotice("Đã tải xuống tệp ảnh báo cáo PNG.");
    } catch {
      setExportNotice("Không thể tạo ảnh PNG trên trình duyệt hiện tại.");
    } finally {
      setIsExportingPng(false);
    }
  };

  if (isScanning) {
    return (
      <div className="bg-surface border border-hairline rounded-xl p-10 flex flex-col items-center justify-center text-center min-h-[420px]">
        <Loader2 className="w-8 h-8 text-jade animate-spin mb-4" aria-hidden="true" />
        <h3 className="font-display text-2xl font-semibold text-ink">
          Đang đo đạc Tam Đình &amp; Ngũ Quan...
        </h3>
        <p className="text-sm text-ink-muted mt-2 max-w-md leading-relaxed">
          Gemini Vision đang phân tích tỷ lệ Thượng – Trung – Hạ đình, 5 bộ vị Tai, Mày,
          Mắt, Mũi, Miệng và tổng hợp báo cáo 4 mục khách quan.
        </p>
      </div>
    );
  }

  if (!report.hasClearFace) {
    return (
      <div className="bg-surface border border-hairline rounded-xl p-8 space-y-4">
        <div className="flex items-start gap-2.5 text-caution">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <h3 className="font-display text-2xl font-semibold text-ink">
            Ảnh chưa đủ rõ để nhận diện Tam Đình &amp; Ngũ Quan
          </h3>
        </div>
        <p className="text-sm text-ink-muted leading-relaxed">
          {report.validationNote ||
            "Vui lòng tải hoặc chụp ảnh chân dung nhìn thẳng chính diện, đủ sáng và không bị che khuất khuôn mặt."}
        </p>
      </div>
    );
  }

  const nguQuanRows = [
    { key: "tai", name: "Tai · Thám Thính Quan", data: report.section1_overview.nguQuan.tai },
    { key: "may", name: "Mày · Thái Mi", data: report.section1_overview.nguQuan.may },
    { key: "mat", name: "Mắt · Giám Sát Quan", data: report.section1_overview.nguQuan.mat },
    { key: "mui", name: "Mũi · Thẩm Biện Quan", data: report.section1_overview.nguQuan.mui },
    { key: "mieng", name: "Miệng · Xuất Nạp Quan", data: report.section1_overview.nguQuan.mieng },
  ];

  return (
    <article className="bg-surface border border-hairline rounded-xl p-6 sm:p-8 space-y-8 print-only-clean">
      {/* Report Header & Export Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-hairline">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="font-medium text-bronze">
              {isSample ? "Báo cáo mẫu sẵn có" : "Báo cáo Gemini Vision"}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{createdAt}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
            {label}
          </h2>
          <p className="text-xs text-ink-muted">{report.validationNote}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            disabled={isExportingPng}
            onClick={() => void handleDownloadPng()}
            className="px-3.5 py-2 text-xs font-medium text-ink bg-canvas hover:bg-surface-muted border border-hairline rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isExportingPng ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-jade" aria-hidden="true" />
            ) : (
              <Download className="w-3.5 h-3.5 text-jade" aria-hidden="true" />
            )}
            <span>Tải ảnh báo cáo</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 text-xs font-medium text-ink bg-canvas hover:bg-surface-muted border border-hairline rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-bronze" aria-hidden="true" />
            <span>Tải PDF</span>
          </button>
          <button
            type="button"
            onClick={onJumpToChat}
            className="px-3.5 py-2 text-xs font-semibold text-surface bg-jade hover:bg-jade-hover rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Hỏi đáp AI</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="p-3 rounded-md bg-jade-soft border border-jade/25 text-xs text-jade flex items-center gap-2 no-print">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* MỤC 1: TỔNG QUAN TAM ĐÌNH & NGŨ QUAN */}
      <section className="space-y-5">
        <div>
          <p className="text-xs font-medium text-bronze mb-1">Mục 01</p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
            Tổng Quan Tam Đình &amp; Ngũ Quan
          </h3>
        </div>

        <div className="p-4 rounded-lg bg-canvas border border-hairline space-y-1.5 text-sm">
          <p className="font-medium text-ink">
            {report.section1_overview.faceShape}{" "}
            <span className="text-ink-muted font-normal">
              · {report.section1_overview.wuxingElement}
            </span>
          </p>
          <p className="text-xs text-ink-muted leading-relaxed">
            {report.section1_overview.tamDinhBalance}
          </p>
          <p className="text-xs text-ink leading-relaxed pt-1">
            {report.section1_overview.synthesis}
          </p>
        </div>

        {/* Tam Đình 3-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {[
            { name: "Thượng Đình", data: report.section1_overview.thuongDinh },
            { name: "Trung Đình", data: report.section1_overview.trungDinh },
            { name: "Hạ Đình", data: report.section1_overview.haDinh },
          ].map((region) => (
            <div
              key={region.name}
              className="p-4 rounded-lg bg-surface-muted/70 border border-hairline space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-jade">{region.name}</span>
                <span className="font-mono text-xs tabular-nums text-bronze font-medium">
                  {region.data.ratio}
                </span>
              </div>
              <p className="text-xs text-ink leading-relaxed">
                {region.data.observation}
              </p>
              <p className="text-xs text-ink-muted leading-relaxed">
                {region.data.interpretation}
              </p>
            </div>
          ))}
        </div>

        {/* Ngũ Quan 5 Features */}
        <div className="space-y-2.5 pt-1">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Chi tiết Ngũ Quan (Tai · Mày · Mắt · Mũi · Miệng)
          </h4>
          <div className="divide-y divide-hairline border border-hairline rounded-lg bg-surface">
            {nguQuanRows.map((row) => (
              <div key={row.key} className="p-3.5 sm:p-4 space-y-1 text-xs">
                <p className="font-semibold text-jade">{row.name}</p>
                <p className="text-ink leading-relaxed">
                  <strong>Quan sát:</strong> {row.data.observed}
                </p>
                <p className="text-ink-muted leading-relaxed">
                  <strong>Luận giải:</strong> {row.data.meaning}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MỤC 2: TÍNH CÁCH (TÍCH CỰC & NHƯỢC ĐIỂM CẦN LƯU Ý) */}
      <section className="pt-7 border-t border-hairline space-y-4">
        <div>
          <p className="text-xs font-medium text-bronze mb-1">Mục 02</p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
            Tính Cách (Tích Cực &amp; Nhược Điểm Cần Lưu Ý)
          </h3>
        </div>

        <p className="text-sm text-ink leading-relaxed">
          {report.section2_personality.summary}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-lg bg-jade-soft/50 border border-jade/20 space-y-2">
            <p className="font-semibold text-jade text-sm">
              Mặt tích cực &amp; thế mạnh nội tâm
            </p>
            <ul className="space-y-1.5 text-ink leading-relaxed">
              {report.section2_personality.positiveTraits.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-jade tabular-nums">
                    +
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-lg bg-bronze-soft/60 border border-bronze/25 space-y-2">
            <p className="font-semibold text-caution text-sm">
              Nhược điểm &amp; điểm tiêu cực cần lưu ý
            </p>
            <ul className="space-y-1.5 text-ink leading-relaxed">
              {report.section2_personality.negativeTraits.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-caution tabular-nums">
                    !
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="text-xs text-ink-muted leading-relaxed">
          <strong className="text-ink">Phong cách giao tiếp &amp; cảm xúc:</strong>{" "}
          {report.section2_personality.communicationAndTemperament}
        </p>
      </section>

      {/* MỤC 3: HƯỚNG PHÁT TRIỂN & NGHỀ NGHIỆP */}
      <section className="pt-7 border-t border-hairline space-y-4">
        <div>
          <p className="text-xs font-medium text-bronze mb-1">Mục 03</p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
            Hướng Phát Triển &amp; Nghề Nghiệp
          </h3>
        </div>

        <p className="text-sm text-ink leading-relaxed">{report.section3_career.summary}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-lg bg-canvas border border-hairline space-y-1">
            <p className="font-semibold text-jade">Lợi thế trong công việc</p>
            <p className="text-ink-muted leading-relaxed">
              {report.section3_career.workStrengths}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-canvas border border-hairline space-y-1">
            <p className="font-semibold text-caution">Điểm dễ cản trở cần tránh</p>
            <p className="text-ink-muted leading-relaxed">
              {report.section3_career.workPitfalls}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-surface-muted/70 border border-hairline text-xs space-y-2">
          <p className="font-semibold text-ink">
            Môi trường &amp; định hướng lĩnh vực phù hợp theo khí chất:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-ink-muted">
            {report.section3_career.suitableDirections.map((dir, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono text-bronze tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{dir}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-ink-muted leading-relaxed">
          <strong className="text-ink">Chiến lược phát triển dài hạn:</strong>{" "}
          {report.section3_career.growthStrategy}
        </p>
      </section>

      {/* MỤC 4: VẬN HẠN & LỜI KHUYÊN CẢI THIỆN */}
      <section className="pt-7 border-t border-hairline space-y-4">
        <div>
          <p className="text-xs font-medium text-bronze mb-1">Mục 04</p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
            Vận Hạn &amp; Lời Khuyên Cải Thiện
          </h3>
        </div>

        <p className="text-sm text-ink leading-relaxed">
          {report.section4_fortuneAndAdvice.objectivePerspective}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
          <div className="p-3.5 rounded-lg bg-canvas border border-hairline space-y-1">
            <p className="font-semibold text-jade">Tiền vận (Thượng đình)</p>
            <p className="text-ink-muted leading-relaxed">
              {report.section4_fortuneAndAdvice.tienVanNote}
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-canvas border border-hairline space-y-1">
            <p className="font-semibold text-jade">Trung vận (Trung đình)</p>
            <p className="text-ink-muted leading-relaxed">
              {report.section4_fortuneAndAdvice.trungVanNote}
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-canvas border border-hairline space-y-1">
            <p className="font-semibold text-jade">Hậu vận (Hạ đình)</p>
            <p className="text-ink-muted leading-relaxed">
              {report.section4_fortuneAndAdvice.hauVanNote}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-bronze-soft/50 border border-bronze/25 text-xs space-y-1">
          <p className="font-semibold text-caution">Phương diện cần giữ cân bằng:</p>
          <p className="text-ink leading-relaxed">
            {report.section4_fortuneAndAdvice.cautionaryAreas}
          </p>
        </div>

        <div className="p-4 rounded-lg bg-jade-soft/45 border border-jade/20 text-xs space-y-2">
          <p className="font-semibold text-jade text-sm">
            Lời khuyên thực tế để rèn luyện tâm thế &amp; thần thái:
          </p>
          <ul className="space-y-1.5 text-ink leading-relaxed">
            {report.section4_fortuneAndAdvice.improvementAdvice.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono text-bronze font-semibold tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
};
