import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  Upload,
  ScanFace,
  Layers,
  Loader2,
  Check,
  X,
  AlertCircle,
} from "lucide-react";
import { SAMPLE_SCANS } from "../data/sampleReadings";
import { ScanHistoryItem } from "../types/physiognomy";

interface FaceScannerCardProps {
  selectedImageUrl: string;
  selectedLabel: string;
  userNote: string;
  onUserNoteChange: (note: string) => void;
  onSelectImage: (imageUrl: string, label: string) => void;
  onSelectSampleItem: (sample: ScanHistoryItem) => void;
  onRunScan: () => void;
  isScanning: boolean;
  errorMsg: string | null;
  onClearError: () => void;
}

async function resizeFileToDataUrl(
  blobOrFile: Blob,
  maxDimension = 1200
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không thể đọc tệp hình ảnh."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Tệp không phải định dạng ảnh hợp lệ."));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Không thể khởi tạo trình xử lý ảnh."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.9));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(blobOrFile);
  });
}

export const FaceScannerCard: React.FC<FaceScannerCardProps> = ({
  selectedImageUrl,
  selectedLabel,
  userNote,
  onUserNoteChange,
  onSelectImage,
  onSelectSampleItem,
  onRunScan,
  isScanning,
  errorMsg,
  onClearError,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [showOverlay, setShowOverlay] = useState<boolean>(true);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [imgLoadFailed, setImgLoadFailed] = useState<boolean>(false);

  useEffect(() => {
    setImgLoadFailed(false);
  }, [selectedImageUrl]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const openCamera = async () => {
    onClearError();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Trình duyệt hiện tại không hỗ trợ truy cập camera trực tiếp.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      alert(
        "Không thể mở camera. Vui lòng kiểm tra quyền camera hoặc dùng nút Tải ảnh lên."
      );
    }
  };

  const captureCameraFrame = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    const w = video.videoWidth || 720;
    const h = video.videoHeight || 960;
    const scale = Math.min(1, 1200 / Math.max(w, h));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    const timeLabel = new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    onSelectImage(dataUrl, `Ảnh chụp camera · ${timeLabel}`);
    stopCamera();
  };

  const handleFilePick = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    onClearError();
    try {
      const dataUrl = await resizeFileToDataUrl(file);
      onSelectImage(dataUrl, file.name.replace(/\.[^.]+$/, ""));
    } catch {
      // Ignore error
    }
  };

  return (
    <div className="bg-surface border border-hairline rounded-xl p-5 sm:p-6 space-y-5 no-print">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-bronze">Khu vực quét khuôn mặt</p>
          <h2 className="font-display text-2xl font-semibold text-ink">
            Ảnh Chân Dung &amp; Sơ Đồ Quét
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShowOverlay((v) => !v)}
          className="px-3 py-1.5 text-xs font-medium text-jade bg-jade-soft hover:bg-hairline/60 rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{showOverlay ? "Ẩn lưới quét" : "Hiện lưới quét"}</span>
        </button>
      </div>

      {/* Camera or Portrait Scanner Frame */}
      {isCameraOpen ? (
        <div className="space-y-3">
          <div className="relative aspect-[3/4] max-h-[380px] mx-auto rounded-lg overflow-hidden bg-jade border-2 border-bronze">
            <video
              ref={videoRef}
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-52 h-68 rounded-full border-2 border-dashed border-bronze/85" />
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={captureCameraFrame}
              className="flex-1 py-2.5 px-4 bg-jade hover:bg-jade-hover text-surface text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Chụp ảnh này</span>
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="py-2.5 px-4 bg-surface border border-hairline text-ink text-xs font-medium rounded-md hover:bg-surface-muted transition-colors flex items-center gap-1 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Đóng camera</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void handleFilePick(e.dataTransfer.files?.[0]);
          }}
          className={`rounded-lg border border-dashed p-3 transition-colors ${
            isDragging
              ? "border-jade bg-jade-soft/50"
              : "border-hairline bg-canvas"
          }`}
        >
          <div className="relative aspect-[3/4] max-h-[380px] mx-auto overflow-hidden rounded-lg bg-surface-muted border border-hairline">
            {!imgLoadFailed ? (
              <img
                src={selectedImageUrl}
                alt={selectedLabel}
                referrerPolicy="no-referrer"
                onError={() => setImgLoadFailed(true)}
                className="w-full h-full object-cover object-[50%_18%]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-ink-muted">
                <ScanFace className="w-10 h-10 text-jade mb-2" aria-hidden="true" />
                <p className="text-xs font-medium text-ink">Chưa tải được ảnh</p>
              </div>
            )}

            {/* Animated Scanning Beam while Gemini Vision runs */}
            {isScanning && (
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 pointer-events-none z-20"
              >
                <div className="scan-beam-anim h-12 w-full bg-gradient-to-b from-transparent via-bronze/45 to-jade/70 border-b-2 border-bronze" />
              </div>
            )}

            {/* Tam Đình & Ngũ Quan Landmark Overlay */}
            {showOverlay && !imgLoadFailed && (
              <svg
                viewBox="0 0 300 400"
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
                aria-hidden="true"
              >
                {/* Bottom subtle scrim for label contrast */}
                <defs>
                  <linearGradient id="jadeScanScrim" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0D3B36" stopOpacity="0.16" />
                    <stop offset="50%" stopColor="#0D3B36" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#0D3B36" stopOpacity="0.32" />
                  </linearGradient>
                </defs>
                <rect x="0" y="0" width="300" height="400" fill="url(#jadeScanScrim)" />

                {/* Corner frame brackets */}
                <path d="M18 38 V18 H38" stroke="#E5C57B" strokeWidth="1.8" fill="none" />
                <path d="M262 18 H282 V38" stroke="#E5C57B" strokeWidth="1.8" fill="none" />
                <path d="M18 362 V382 H38" stroke="#E5C57B" strokeWidth="1.8" fill="none" />
                <path d="M262 382 H282 V362" stroke="#E5C57B" strokeWidth="1.8" fill="none" />

                {/* Vertical axis */}
                <line
                  x1="150"
                  y1="30"
                  x2="150"
                  y2="370"
                  stroke="#E5C57B"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />

                {/* Tam Đình Horizontal Dividers */}
                <line
                  x1="34"
                  y1="140"
                  x2="266"
                  y2="140"
                  stroke="#FFFFFF"
                  strokeOpacity="0.72"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />
                <line
                  x1="34"
                  y1="234"
                  x2="266"
                  y2="234"
                  stroke="#FFFFFF"
                  strokeOpacity="0.72"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />

                {/* Tam Đình Labels */}
                <text x="24" y="88" fill="#FFFFFF" fontSize="9.5" fontWeight="600">
                  Thượng Đình
                </text>
                <text x="24" y="190" fill="#FFFFFF" fontSize="9.5" fontWeight="600">
                  Trung Đình
                </text>
                <text x="24" y="294" fill="#FFFFFF" fontSize="9.5" fontWeight="600">
                  Hạ Đình
                </text>

                {/* Ngũ Quan Markers */}
                {/* Tai */}
                <circle cx="88" cy="176" r="4" fill="#0D3B36" stroke="#E5C57B" strokeWidth="1.4" />
                <circle cx="212" cy="176" r="4" fill="#0D3B36" stroke="#E5C57B" strokeWidth="1.4" />
                <text x="220" y="179" fill="#F8E7B9" fontSize="9" fontWeight="600">
                  Tai
                </text>

                {/* Mày */}
                <circle cx="150" cy="140" r="4.5" fill="#B68934" stroke="#FFFFFF" strokeWidth="1.2" />
                <text x="158" y="135" fill="#F8E7B9" fontSize="9" fontWeight="600">
                  Mày · Ấn Đường
                </text>

                {/* Mắt */}
                <circle cx="122" cy="162" r="4" fill="#0D3B36" stroke="#FFFFFF" strokeWidth="1.2" />
                <circle cx="178" cy="162" r="4" fill="#0D3B36" stroke="#FFFFFF" strokeWidth="1.2" />
                <text x="186" y="158" fill="#FFFFFF" fontSize="9" fontWeight="600">
                  Mắt
                </text>

                {/* Mũi */}
                <circle cx="150" cy="212" r="4.5" fill="#B68934" stroke="#FFFFFF" strokeWidth="1.2" />
                <text x="158" y="216" fill="#F8E7B9" fontSize="9" fontWeight="600">
                  Mũi
                </text>

                {/* Miệng */}
                <circle cx="150" cy="272" r="4.5" fill="#0D3B36" stroke="#E5C57B" strokeWidth="1.4" />
                <text x="158" y="275" fill="#F8E7B9" fontSize="9" fontWeight="600">
                  Miệng
                </text>
              </svg>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-ink-muted truncate max-w-[180px]">
              {selectedLabel}
            </span>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  void handleFilePick(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 text-xs font-medium text-ink bg-surface border border-hairline hover:bg-surface-muted rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-jade" aria-hidden="true" />
                <span>Tải ảnh lên</span>
              </button>
              <button
                type="button"
                onClick={() => void openCamera()}
                className="px-3 py-1.5 text-xs font-medium text-ink bg-surface border border-hairline hover:bg-surface-muted rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-bronze" aria-hidden="true" />
                <span>Chụp ảnh</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preloaded Samples for Immediate Testing */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-ink-muted">
          Dữ liệu mẫu có sẵn để xem báo cáo hoặc chạy thử Gemini Vision:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SAMPLE_SCANS.map((sample) => {
            const active = selectedImageUrl === sample.imageUrl;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSampleItem(sample)}
                className={`text-left p-2.5 rounded-lg border transition-colors flex items-center gap-2.5 cursor-pointer ${
                  active
                    ? "border-jade bg-jade-soft/60"
                    : "border-hairline bg-canvas hover:bg-surface-muted"
                }`}
              >
                <img
                  src={sample.imageUrl}
                  alt={sample.label}
                  referrerPolicy="no-referrer"
                  className="w-10 h-12 rounded object-cover object-top border border-hairline shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink truncate">
                    {sample.label.split("·")[0].trim()}
                  </p>
                  <p className="text-[11px] text-ink-muted truncate">
                    {sample.report.section1_overview.faceShape}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Note */}
      <div>
        <label
          htmlFor="scan-user-note"
          className="block text-xs font-medium text-ink mb-1.5"
        >
          Điều bạn muốn AI chú ý thêm khi quét (tùy chọn)
        </label>
        <input
          id="scan-user-note"
          type="text"
          value={userNote}
          onChange={(e) => onUserNoteChange(e.target.value)}
          placeholder="Ví dụ: Phân tích kỹ hơn về vùng mắt, mũi và định hướng nghề nghiệp..."
          className="w-full px-3 py-2 text-sm bg-canvas border border-hairline rounded-md text-ink placeholder:text-ink-muted/70"
        />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-caution/10 border border-caution/30 text-xs text-caution flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <button
        type="button"
        disabled={isScanning || isCameraOpen}
        onClick={onRunScan}
        className="w-full py-3 px-4 bg-jade hover:bg-jade-hover disabled:opacity-60 text-surface text-sm font-semibold rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
      >
        {isScanning ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Đang quét Tam Đình &amp; Ngũ Quan bằng Gemini Vision...</span>
          </>
        ) : (
          <>
            <ScanFace className="w-4 h-4 text-bronze-soft" aria-hidden="true" />
            <span>Quét &amp; Phân Tích Khuôn Mặt AI</span>
          </>
        )}
      </button>
    </div>
  );
};
