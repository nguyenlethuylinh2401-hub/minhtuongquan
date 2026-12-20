import { FaceAnalysisReport } from "../types/physiognomy";

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadReportAsPng(
  label: string,
  createdAt: string,
  imageUrl: string,
  report: FaceAnalysisReport
): Promise<void> {
  const width = 1080;
  const padding = 56;
  const contentWidth = width - padding * 2;

  // Measure pass using temporary canvas
  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d");
  if (!mCtx) throw new Error("Không thể khởi tạo trình tạo ảnh báo cáo.");

  const blocks: Array<{
    heading: string;
    paragraphs: string[];
  }> = [
    {
      heading: "01. TỔNG QUAN TAM ĐÌNH & NGŨ QUAN",
      paragraphs: [
        `Dạng mặt & Ngũ hành: ${report.section1_overview.faceShape} · ${report.section1_overview.wuxingElement}`,
        `Cân đối Tam Đình: ${report.section1_overview.tamDinhBalance}`,
        `• Thượng đình (${report.section1_overview.thuongDinh.ratio}): ${report.section1_overview.thuongDinh.observation}`,
        `• Trung đình (${report.section1_overview.trungDinh.ratio}): ${report.section1_overview.trungDinh.observation}`,
        `• Hạ đình (${report.section1_overview.haDinh.ratio}): ${report.section1_overview.haDinh.observation}`,
        `• Ngũ quan nổi bật: Tai (${report.section1_overview.nguQuan.tai.observed}) | Mày (${report.section1_overview.nguQuan.may.observed}) | Mắt (${report.section1_overview.nguQuan.mat.observed}) | Mũi (${report.section1_overview.nguQuan.mui.observed}) | Miệng (${report.section1_overview.nguQuan.mieng.observed})`,
      ],
    },
    {
      heading: "02. TÍNH CÁCH (TÍCH CỰC & NHƯỢC ĐIỂM CẦN LƯU Ý)",
      paragraphs: [
        report.section2_personality.summary,
        `+ Điểm tích cực: ${report.section2_personality.positiveTraits.join("; ")}.`,
        `- Nhược điểm cần lưu ý: ${report.section2_personality.negativeTraits.join("; ")}.`,
      ],
    },
    {
      heading: "03. HƯỚNG PHÁT TRIỂN & NGHỀ NGHIỆP",
      paragraphs: [
        report.section3_career.summary,
        `• Thế mạnh công việc: ${report.section3_career.workStrengths}`,
        `• Trở ngại cần tránh: ${report.section3_career.workPitfalls}`,
        `• Định hướng gợi ý: ${report.section3_career.suitableDirections.join(" · ")}`,
      ],
    },
    {
      heading: "04. VẬN HẠN & LỜI KHUYÊN CẢI THIỆN",
      paragraphs: [
        report.section4_fortuneAndAdvice.objectivePerspective,
        `• Tiền vận / Trung vận / Hậu vận: ${report.section4_fortuneAndAdvice.tienVanNote} ${report.section4_fortuneAndAdvice.trungVanNote} ${report.section4_fortuneAndAdvice.hauVanNote}`,
        `• Lời khuyên rèn luyện: ${report.section4_fortuneAndAdvice.improvementAdvice.join(" | ")}`,
      ],
    },
  ];

  // Calculate total required height
  let totalHeight = 320; // header + portrait block
  mCtx.font = "400 20px 'Plus Jakarta Sans', sans-serif";
  for (const blk of blocks) {
    totalHeight += 54; // section heading + spacing
    for (const p of blk.paragraphs) {
      const lines = wrapTextLines(mCtx, p, contentWidth - 40);
      totalHeight += lines.length * 30 + 14;
    }
    totalHeight += 32;
  }
  totalHeight += 110; // footer disclaimer

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = totalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Không thể kết xuất ảnh PNG.");

  // Background
  ctx.fillStyle = "#F6F8F6";
  ctx.fillRect(0, 0, width, totalHeight);

  // Outer Jade + Bronze frame
  ctx.strokeStyle = "#B68934";
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, width - 40, totalHeight - 40);

  // Header Banner
  ctx.fillStyle = "#0D3B36";
  ctx.fillRect(20, 20, width - 40, 148);

  ctx.fillStyle = "#E6C77E";
  ctx.font = "600 18px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("MINH TƯỚNG QUÁN · BÁO CÁO NHÂN TƯỚNG HỌC AI", padding, 72);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 36px 'Cormorant Garamond', Georgia, serif";
  ctx.fillText(label, padding, 118);

  ctx.fillStyle = "#CBE0DA";
  ctx.font = "400 16px 'IBM Plex Mono', monospace";
  ctx.fillText(`Thời gian lập hồ sơ: ${createdAt}`, padding, 146);

  // Portrait thumbnail + quick summary box
  const loadedImg = await loadImageSafe(imageUrl);
  let y = 196;
  if (loadedImg) {
    const thumbW = 110;
    const thumbH = 132;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(padding, y, thumbW, thumbH, 8);
    ctx.clip();
    const scale = Math.max(thumbW / loadedImg.width, thumbH / loadedImg.height);
    const drawW = loadedImg.width * scale;
    const drawH = loadedImg.height * scale;
    ctx.drawImage(
      loadedImg,
      padding + (thumbW - drawW) / 2,
      y,
      drawW,
      drawH
    );
    ctx.restore();
    ctx.strokeStyle = "#B68934";
    ctx.lineWidth = 2;
    ctx.strokeRect(padding, y, thumbW, thumbH);
  }

  ctx.fillStyle = "#0F2320";
  ctx.font = "600 22px 'Cormorant Garamond', Georgia, serif";
  ctx.fillText(report.section1_overview.faceShape, padding + 134, y + 32);

  ctx.fillStyle = "#4B605B";
  ctx.font = "400 18px 'Plus Jakarta Sans', sans-serif";
  const synthLines = wrapTextLines(
    ctx,
    report.section1_overview.synthesis,
    contentWidth - 140
  );
  synthLines.slice(0, 3).forEach((ln, idx) => {
    ctx.fillText(ln, padding + 134, y + 66 + idx * 26);
  });

  y += 156;

  // Render 4 sections
  for (const blk of blocks) {
    ctx.fillStyle = "#0D3B36";
    ctx.font = "700 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(blk.heading, padding, y);

    y += 12;
    ctx.strokeStyle = "#D4DFD9";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();

    y += 30;
    ctx.fillStyle = "#192C29";
    ctx.font = "400 20px 'Plus Jakarta Sans', sans-serif";

    for (const p of blk.paragraphs) {
      const lines = wrapTextLines(ctx, p, contentWidth - 40);
      for (const ln of lines) {
        ctx.fillText(ln, padding + 16, y);
        y += 30;
      }
      y += 12;
    }
    y += 24;
  }

  // Disclaimer Footer
  ctx.strokeStyle = "#B68934";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding, totalHeight - 88);
  ctx.lineTo(width - padding, totalHeight - 88);
  ctx.stroke();

  ctx.fillStyle = "#4B605B";
  ctx.font = "italic 16px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(
    "Ghi chú tham khảo: Kết quả mang tính chiêm nghiệm văn hóa Á Đông & tự hoàn thiện bản thân, không thay thế tư vấn y khoa hay khẳng định số phận cố định.",
    padding,
    totalHeight - 52,
    contentWidth
  );

  const link = document.createElement("a");
  link.download = `bao-cao-nhan-tuong-${Date.now()}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
