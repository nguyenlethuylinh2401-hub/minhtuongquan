import React from "react";
import { TAM_DINH_GUIDE, NGU_QUAN_GUIDE } from "../data/sampleReadings";

export const GuideReferenceView: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-bronze mb-1">
          Kiến thức nền tảng Á Đông
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Cẩm Nang Tam Đình &amp; Ngũ Quan
        </h1>
        <p className="mt-2 text-sm sm:text-base text-ink-muted leading-relaxed">
          Sơ đồ quy ước giúp bạn hiểu rõ từng vùng khuôn mặt mà Gemini Vision quét và đối
          chiếu: Tam Đình phân chia theo trục dọc 3 chặng, Ngũ Quan tập trung vào năm
          giác quan trung tâm.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Schematic Face Map */}
        <div className="lg:col-span-5 bg-surface border border-hairline rounded-xl p-6 flex flex-col items-center">
          <svg
            viewBox="0 0 280 340"
            className="w-full max-w-[280px] h-auto"
            role="img"
            aria-label="Sơ đồ minh họa Tam Đình và Ngũ Quan"
          >
            <rect
              x="16"
              y="16"
              width="248"
              height="308"
              rx="10"
              fill="#F6F8F6"
              stroke="#D4DFD9"
              strokeWidth="1"
            />
            {/* Three Horizontal Bands */}
            <line x1="28" y1="126" x2="252" y2="126" stroke="#B68934" strokeWidth="1" strokeDasharray="4 3" />
            <line x1="28" y1="218" x2="252" y2="218" stroke="#B68934" strokeWidth="1" strokeDasharray="4 3" />

            {/* Face Contour */}
            <path
              d="M140,42 C182,42 204,76 204,132 C204,192 178,266 140,282 C102,266 76,192 76,132 C76,76 98,42 140,42 Z"
              fill="#FFFFFF"
              stroke="#0D3B36"
              strokeWidth="2"
            />
            {/* Ears (Tai) */}
            <path d="M76,134 C66,134 64,174 76,184" fill="none" stroke="#0D3B36" strokeWidth="1.8" />
            <path d="M204,134 C214,134 216,174 204,184" fill="none" stroke="#0D3B36" strokeWidth="1.8" />
            {/* Eyebrows (Mày) */}
            <path d="M96,124 Q112,115 128,122" fill="none" stroke="#0D3B36" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M184,124 Q168,115 152,122" fill="none" stroke="#0D3B36" strokeWidth="2.2" strokeLinecap="round" />
            {/* Eyes (Mắt) */}
            <ellipse cx="112" cy="144" rx="11" ry="4.5" fill="none" stroke="#0D3B36" strokeWidth="1.5" />
            <circle cx="112" cy="144" r="2.8" fill="#0D3B36" />
            <ellipse cx="168" cy="144" rx="11" ry="4.5" fill="none" stroke="#0D3B36" strokeWidth="1.5" />
            <circle cx="168" cy="144" r="2.8" fill="#0D3B36" />
            {/* Nose (Mũi) */}
            <path d="M140,136 L140,202 Q132,212 128,208 M140,202 Q148,212 152,208" fill="none" stroke="#0D3B36" strokeWidth="1.6" strokeLinecap="round" />
            {/* Mouth (Miệng) */}
            <path d="M118,240 Q140,250 162,240" fill="none" stroke="#B68934" strokeWidth="2.2" strokeLinecap="round" />

            {/* Labels */}
            <text x="26" y="76" fill="#0D3B36" fontSize="10" fontWeight="600">
              Thượng Đình
            </text>
            <text x="26" y="176" fill="#0D3B36" fontSize="10" fontWeight="600">
              Trung Đình
            </text>
            <text x="26" y="266" fill="#0D3B36" fontSize="10" fontWeight="600">
              Hạ Đình
            </text>
            <text x="218" y="162" fill="#B68934" fontSize="10" fontWeight="600">
              Tai
            </text>
          </svg>
          <p className="text-xs text-ink-muted text-center mt-3 leading-relaxed">
            Nguyên tắc cốt lõi của tướng pháp: luôn xem sự cân xứng tổng thể giữa các
            vùng, không tách rời một nét đơn lẻ để phán xét con người.
          </p>
        </div>

        {/* Right: Detailed Breakdown */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-surface border border-hairline rounded-xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Hệ Thống Tam Đình
            </h2>
            <div className="space-y-3">
              {TAM_DINH_GUIDE.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-lg bg-canvas border border-hairline space-y-1 text-xs"
                >
                  <p className="font-semibold text-jade text-sm">{item.title}</p>
                  <p className="text-ink font-medium">Vị trí: {item.range}</p>
                  <p className="text-ink-muted leading-relaxed">{item.focus}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-hairline rounded-xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Hệ Thống Ngũ Quan (Tai · Mày · Mắt · Mũi · Miệng)
            </h2>
            <div className="divide-y divide-hairline border border-hairline rounded-lg">
              {NGU_QUAN_GUIDE.map((q) => (
                <div key={q.name} className="p-4 space-y-1 text-xs">
                  <p className="font-semibold text-jade text-sm">{q.name}</p>
                  <p className="text-ink-muted leading-relaxed">{q.role}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
