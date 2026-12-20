import { useEffect, useRef, useState } from "react";
import { TopBar } from "./components/TopBar";
import { FaceScannerCard } from "./components/FaceScannerCard";
import { ReportView } from "./components/ReportView";
import { CompanionChatPanel } from "./components/CompanionChatPanel";
import { ScanHistoryView } from "./components/ScanHistoryView";
import { GuideReferenceView } from "./components/GuideReferenceView";
import { SAMPLE_SCANS } from "./data/sampleReadings";
import {
  ChatMessage,
  FaceAnalysisReport,
  NavSectionId,
  ScanHistoryItem,
} from "./types/physiognomy";

const HISTORY_STORAGE_KEY = "mtq_recent_scans_v1";

async function imageSrcToBase64(src: string): Promise<{
  dataUrl: string;
  mimeType: string;
}> {
  if (src.startsWith("data:")) {
    const match = src.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
    return { dataUrl: src, mimeType: match?.[1] || "image/jpeg" };
  }
  const res = await fetch(src);
  if (!res.ok) throw new Error("Không thể tải dữ liệu ảnh để phân tích.");
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Lỗi đọc dữ liệu ảnh."));
    reader.onload = () =>
      resolve({
        dataUrl: reader.result as string,
        mimeType: blob.type || "image/jpeg",
      });
    reader.readAsDataURL(blob);
  });
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>("studio");

  const [historyItems, setHistoryItems] = useState<ScanHistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return SAMPLE_SCANS;
      const saved = JSON.parse(raw) as ScanHistoryItem[];
      if (!Array.isArray(saved) || saved.length === 0) return SAMPLE_SCANS;
      const userOnes = saved.filter((s) => !s.isSample);
      return [...userOnes, ...SAMPLE_SCANS];
    } catch {
      return SAMPLE_SCANS;
    }
  });

  const [activeScan, setActiveScan] = useState<ScanHistoryItem>(SAMPLE_SCANS[0]);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string>(
    SAMPLE_SCANS[0].imageUrl
  );
  const [selectedLabel, setSelectedLabel] = useState<string>(
    SAMPLE_SCANS[0].label
  );
  const [userNote, setUserNote] = useState<string>("");
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const chatSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const userScansOnly = historyItems.filter((item) => !item.isSample).slice(0, 8);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(userScansOnly));
    } catch {
      // If quota exceeded, keep metadata + trimmed thumbnail or latest 3 scans
      try {
        localStorage.setItem(
          HISTORY_STORAGE_KEY,
          JSON.stringify(userScansOnly.slice(0, 3))
        );
      } catch {
        // Ignore storage error
      }
    }
  }, [historyItems]);

  const handleSelectSampleItem = (sample: ScanHistoryItem) => {
    setScanError(null);
    setActiveScan(sample);
    setSelectedImageUrl(sample.imageUrl);
    setSelectedLabel(sample.label);
    setChatMessages([]);
  };

  const handleSelectImage = (imageUrl: string, label: string) => {
    setScanError(null);
    setSelectedImageUrl(imageUrl);
    setSelectedLabel(label);
  };

  const handleRunScan = async () => {
    if (!selectedImageUrl || isScanning) return;
    setIsScanning(true);
    setScanError(null);

    try {
      const { dataUrl, mimeType } = await imageSrcToBase64(selectedImageUrl);
      const response = await fetch("/api/analyze-face", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType,
          userNote: userNote.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Không thể hoàn tất phân tích khuôn mặt.");
      }

      const report = data as FaceAnalysisReport;
      const newScan: ScanHistoryItem = {
        id: `scan-${Date.now()}`,
        createdAt: new Date().toLocaleString("vi-VN"),
        label: selectedLabel,
        isSample: false,
        imageUrl: dataUrl,
        report,
      };

      setActiveScan(newScan);
      setChatMessages([]);

      if (report.hasClearFace) {
        setHistoryItems((prev) => [newScan, ...prev].slice(0, 12));
      }
    } catch (err) {
      setScanError(
        err instanceof Error
          ? err.message
          : "Không thể kết nối máy chủ Gemini Vision API."
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleJumpToChat = () => {
    chatSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleQuickScanNav = () => {
    setActiveSection("studio");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <TopBar
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onQuickScan={handleQuickScanNav}
      />

      <main className="flex-1">
        {activeSection === "studio" && (
          <div className="space-y-10 pb-14">
            {/* Editorial Header Band */}
            <section className="jade-lattice-bg border-b border-hairline no-print">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-3xl space-y-2">
                  <p className="text-xs font-medium text-bronze">
                    Nhân tướng học phương Đông · Gemini Vision AI
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-ink leading-[1.14]">
                    Quét Hình Thái Tam Đình &amp; Ngũ Quan Khách Quan
                  </h1>
                  <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                    Tải ảnh chân dung hoặc chụp trực tiếp để AI phân tích cân đối Thượng –
                    Trung – Hạ đình, 5 bộ vị Ngũ Quan, xuất báo cáo 4 mục rõ ràng và giải
                    đáp trực tiếp mọi câu hỏi tiếp nối.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted shrink-0">
                  <span>Báo cáo 4 mục hai chiều</span>
                  <span aria-hidden="true">·</span>
                  <span>Tải ảnh PNG &amp; PDF</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setActiveSection("history")}
                    className="font-medium text-jade underline decoration-bronze cursor-pointer"
                  >
                    <span className="font-mono tabular-nums">{historyItems.length}</span>{" "}
                    hồ sơ đã lưu
                  </button>
                </div>
              </div>
            </section>

            {/* Primary 2-Column Workspace */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5">
                  <FaceScannerCard
                    selectedImageUrl={selectedImageUrl}
                    selectedLabel={selectedLabel}
                    userNote={userNote}
                    onUserNoteChange={setUserNote}
                    onSelectImage={handleSelectImage}
                    onSelectSampleItem={handleSelectSampleItem}
                    onRunScan={() => void handleRunScan()}
                    isScanning={isScanning}
                    errorMsg={scanError}
                    onClearError={() => setScanError(null)}
                  />
                </div>

                <div className="lg:col-span-7 space-y-8">
                  <ReportView
                    label={activeScan.label}
                    createdAt={activeScan.createdAt}
                    isSample={activeScan.isSample}
                    imageUrl={activeScan.imageUrl}
                    report={activeScan.report}
                    isScanning={isScanning}
                    onJumpToChat={handleJumpToChat}
                  />

                  {activeScan.report.hasClearFace && (
                    <CompanionChatPanel
                      activeLabel={activeScan.label}
                      activeImageUrl={activeScan.imageUrl}
                      activeReport={activeScan.report}
                      messages={chatMessages}
                      setMessages={setChatMessages}
                      chatSectionRef={chatSectionRef}
                    />
                  )}
                </div>
              </div>
            </section>
          </div>
        )}

        {activeSection === "history" && (
          <ScanHistoryView
            historyItems={historyItems}
            activeId={activeScan.id}
            onSelectHistoryItem={(item) => {
              setActiveScan(item);
              setSelectedImageUrl(item.imageUrl);
              setSelectedLabel(item.label);
              setChatMessages([]);
              setActiveSection("studio");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onDeleteHistoryItem={(id) => {
              setHistoryItems((prev) => prev.filter((item) => item.id !== id));
              if (activeScan.id === id) {
                setActiveScan(SAMPLE_SCANS[0]);
                setSelectedImageUrl(SAMPLE_SCANS[0].imageUrl);
                setSelectedLabel(SAMPLE_SCANS[0].label);
              }
            }}
          />
        )}

        {activeSection === "guide" && <GuideReferenceView />}
      </main>

      {/* Footer Reference Note */}
      <footer className="border-t border-hairline bg-surface py-8 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="font-display text-lg font-semibold text-jade">
              Minh Tướng Quán · Nhân Tướng Học Khuôn Mặt AI
            </span>
            <span className="text-xs text-ink-muted">
              Phong cách Á Đông hiện đại · Phân tích khách quan &amp; tự hoàn thiện
            </span>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed max-w-4xl">
            <strong className="text-ink">Ghi chú tham khảo:</strong> Nội dung phân tích dựa
            trên hệ thống tri thức nhân tướng học phương Đông truyền thống (Tam Đình, Ngũ
            Quan) kết hợp góc nhìn tâm lý – hành vi hiện đại nhằm mục đích chiêm nghiệm và
            phát triển bản thân. Kết quả không mang tính mê tín cực đoan, không khẳng định
            định mệnh cố định và không thay thế đánh giá y khoa hay chuyên môn nghề nghiệp.
          </p>
        </div>
      </footer>
    </div>
  );
}
