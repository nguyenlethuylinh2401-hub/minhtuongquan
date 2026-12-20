import React from "react";
import { NavSectionId } from "../types/physiognomy";

interface TopBarProps {
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
  onQuickScan: () => void;
}

const JadeSealMark: React.FC = () => (
  <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="w-7 h-7 shrink-0">
    <rect
      x="2"
      y="2"
      width="32"
      height="32"
      rx="6"
      fill="#0D3B36"
      stroke="#B68934"
      strokeWidth="1.5"
    />
    <circle cx="18" cy="18" r="8.5" stroke="#E5EFEA" strokeWidth="1.2" />
    <path
      d="M18 9.5 V26.5 M9.5 18 H26.5"
      stroke="#B68934"
      strokeWidth="1"
      strokeDasharray="2 1.5"
    />
    <circle cx="18" cy="15.5" r="1.75" fill="#E5EFEA" />
    <path
      d="M14 21.5 Q18 24 22 21.5"
      stroke="#E5EFEA"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

const NAV_ITEMS: Array<{ id: NavSectionId; label: string }> = [
  { id: "studio", label: "Phân tích" },
  { id: "history", label: "Lịch sử quét" },
  { id: "guide", label: "Cẩm nang" },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onSelectSection,
  onQuickScan,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-hairline no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Title */}
        <a
          href="#studio"
          onClick={(e) => {
            e.preventDefault();
            onSelectSection("studio");
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
        >
          <JadeSealMark />
          <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-ink">
            Minh Tướng Quán
          </span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Điều hướng chính"
          className="flex items-center gap-4 sm:gap-7 text-xs sm:text-sm font-medium text-ink-muted"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectSection(item.id);
                }}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  active
                    ? "text-jade border-jade font-semibold"
                    : "border-transparent hover:text-ink hover:border-bronze/60"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="hidden sm:flex items-center shrink-0">
          <button
            type="button"
            onClick={onQuickScan}
            className="px-4 py-2 text-xs font-semibold text-surface bg-jade hover:bg-jade-hover rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Quét khuôn mặt
          </button>
        </div>
      </div>
    </header>
  );
};
