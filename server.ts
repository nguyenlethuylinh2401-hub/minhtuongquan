import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY chưa được cấu hình trong tệp .env hoặc biến môi trường máy chủ."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const NGU_QUAN_ITEM_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    observed: {
      type: Type.STRING,
      description: "Mô tả hình thái thực tế nhìn thấy trên ảnh",
    },
    meaning: {
      type: Type.STRING,
      description: "Luận giải cân bằng cả mặt thuận lợi và hạn chế theo nhân tướng học",
    },
  },
  required: ["observed", "meaning"],
};

const FACE_REPORT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    hasClearFace: {
      type: Type.BOOLEAN,
      description:
        "True nếu ảnh có khuôn mặt người đủ rõ để quan sát Tam Đình & Ngũ Quan; false nếu không phải mặt người hoặc quá mờ/che khuất.",
    },
    validationNote: {
      type: Type.STRING,
      description:
        "Nhận xét ngắn về ánh sáng, góc chụp, mức độ rõ của trán/tai/mắt/mũi/miệng.",
    },
    // Mục 1: Tổng quan Tam Đình & Ngũ Quan
    section1_overview: {
      type: Type.OBJECT,
      properties: {
        faceShape: {
          type: Type.STRING,
          description: "Dạng khuôn mặt tổng thể (VD: Trái xoan, Chữ điền, Vuông, Tròn, Dài, Kim/Mộc/Thủy/Hỏa/Thổ kiêm...)",
        },
        wuxingElement: {
          type: Type.STRING,
          description: "Xu hướng Ngũ hành hình tướng (ghi rõ nếu tướng kiêm hoặc mức tương đối)",
        },
        tamDinhBalance: {
          type: Type.STRING,
          description: "Đánh giá tỷ lệ cân xứng tổng thể giữa Thượng - Trung - Hạ đình",
        },
        thuongDinh: {
          type: Type.OBJECT,
          properties: {
            ratio: { type: Type.STRING, description: "Ước lượng tỷ lệ, VD: ~33%" },
            observation: { type: Type.STRING },
            interpretation: { type: Type.STRING },
          },
          required: ["ratio", "observation", "interpretation"],
        },
        trungDinh: {
          type: Type.OBJECT,
          properties: {
            ratio: { type: Type.STRING, description: "Ước lượng tỷ lệ, VD: ~34%" },
            observation: { type: Type.STRING },
            interpretation: { type: Type.STRING },
          },
          required: ["ratio", "observation", "interpretation"],
        },
        haDinh: {
          type: Type.OBJECT,
          properties: {
            ratio: { type: Type.STRING, description: "Ước lượng tỷ lệ, VD: ~33%" },
            observation: { type: Type.STRING },
            interpretation: { type: Type.STRING },
          },
          required: ["ratio", "observation", "interpretation"],
        },
        nguQuan: {
          type: Type.OBJECT,
          properties: {
            tai: NGU_QUAN_ITEM_SCHEMA,
            may: NGU_QUAN_ITEM_SCHEMA,
            mat: NGU_QUAN_ITEM_SCHEMA,
            mui: NGU_QUAN_ITEM_SCHEMA,
            mieng: NGU_QUAN_ITEM_SCHEMA,
          },
          required: ["tai", "may", "mat", "mui", "mieng"],
        },
        synthesis: {
          type: Type.STRING,
          description: "Tổng hợp hài hòa giữa hình tướng, khí sắc và thần thái nhìn thấy trên ảnh",
        },
      },
      required: [
        "faceShape",
        "wuxingElement",
        "tamDinhBalance",
        "thuongDinh",
        "trungDinh",
        "haDinh",
        "nguQuan",
        "synthesis",
      ],
    },
    // Mục 2: Tính cách (Tích cực & Nhược điểm/tiêu cực cần lưu ý)
    section2_personality: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        positiveTraits: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "3-4 điểm tích cực, thế mạnh nội tâm nổi bật",
        },
        negativeTraits: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "3-4 nhược điểm, điểm hạn chế hoặc mặt tiêu cực dễ phát sinh cần lưu ý",
        },
        communicationAndTemperament: {
          type: Type.STRING,
          description: "Phong cách giao tiếp, xử lý cảm xúc và ứng xử xã hội",
        },
      },
      required: [
        "summary",
        "positiveTraits",
        "negativeTraits",
        "communicationAndTemperament",
      ],
    },
    // Mục 3: Hướng phát triển & nghề nghiệp
    section3_career: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        workStrengths: { type: Type.STRING },
        workPitfalls: {
          type: Type.STRING,
          description: "Những trở ngại hoặc thói quen dễ cản trở công việc cần tránh",
        },
        suitableDirections: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "3-5 nhóm vai trò, lĩnh vực hoặc môi trường làm việc phù hợp với khí chất",
        },
        growthStrategy: { type: Type.STRING },
      },
      required: [
        "summary",
        "workStrengths",
        "workPitfalls",
        "suitableDirections",
        "growthStrategy",
      ],
    },
    // Mục 4: Vận hạn & lời khuyên cải thiện
    section4_fortuneAndAdvice: {
      type: Type.OBJECT,
      properties: {
        objectivePerspective: {
          type: Type.STRING,
          description: "Giải thích khách quan về vận trình theo nhân tướng, không khẳng định định mệnh hay mê tín",
        },
        tienVanNote: { type: Type.STRING, description: "Giai đoạn tiền vận (ứng Thượng đình)" },
        trungVanNote: { type: Type.STRING, description: "Giai đoạn trung vận (ứng Trung đình)" },
        hauVanNote: { type: Type.STRING, description: "Giai đoạn hậu vận (ứng Hạ đình)" },
        cautionaryAreas: {
          type: Type.STRING,
          description: "Những điểm dễ mất cân bằng trong nhịp sống hoặc các mối quan hệ cần đề phòng",
        },
        improvementAdvice: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "4 lời khuyên thực tế, sâu sắc để tu tâm, rèn thói quen và cải thiện thần thái",
        },
      },
      required: [
        "objectivePerspective",
        "tienVanNote",
        "trungVanNote",
        "hauVanNote",
        "cautionaryAreas",
        "improvementAdvice",
      ],
    },
    suggestedQuestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "4 câu hỏi gợi ý bấm nhanh gắn trực tiếp với ảnh và báo cáo vừa phân tích",
    },
  },
  required: [
    "hasClearFace",
    "validationNote",
    "section1_overview",
    "section2_personality",
    "section3_career",
    "section4_fortuneAndAdvice",
    "suggestedQuestions",
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "18mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  app.post("/api/analyze-face", async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType, userNote } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        userNote?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== "string") {
        res.status(400).json({ error: "Vui lòng cung cấp dữ liệu hình ảnh hợp lệ." });
        return;
      }

      const cleanBase64 = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;
      const safeMimeType =
        typeof mimeType === "string" && mimeType.startsWith("image/")
          ? mimeType
          : "image/jpeg";

      const ai = getGeminiClient();

      const prompt = `Hãy quan sát thật kỹ bức ảnh chân dung này bằng Gemini Vision và lập bản báo cáo Nhân Tướng Học Khuôn Mặt gồm đúng 4 mục sâu sắc, khách quan bằng tiếng Việt:
1. Tổng quan Tam Đình (Thượng/Trung/Hạ đình) & Ngũ Quan (Tai, Mày, Mắt, Mũi, Miệng).
2. Tính cách (phân tích cân bằng CẢ mặt tích cực LẪN nhược điểm / điểm tiêu cực dễ phát sinh cần lưu ý).
3. Hướng phát triển & nghề nghiệp (điểm mạnh, điểm cần tránh trong công việc và môi trường phù hợp).
4. Vận hạn & lời khuyên cải thiện (góc nhìn xu hướng theo Tam đình và giải pháp rèn luyện thực tế).

${userNote && userNote.trim() ? `Lưu ý thêm từ người dùng: "${userNote.trim()}"` : ""}

NGUYÊN TẮC BẮT BUỘC:
- Chỉ mô tả những đặc điểm thực sự nhìn thấy trên ảnh. Nếu vùng tai hoặc trán bị tóc/góc chụp che khuất, hãy ghi rõ trong mô tả và không suy đoán bịa đặt.
- Giọng văn sâu sắc, điềm đạm, khách quan như học giả nghiên cứu văn hóa Á Đông. Không tâng bốc một chiều, luôn phân tích rõ cả ưu điểm và hạn chế.
- Tuyệt đối không mê tín cực đoan: không khẳng định tai họa, bệnh tật y khoa, số phận cố định hay phán xét đạo đức/trí tuệ con người qua nét mặt. Không tự bịa tên sách hay trích dẫn giả.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMimeType,
                data: cleanBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          systemInstruction:
            "Bạn là chuyên gia nghiên cứu Nhân tướng học phương Đông ứng dụng thị giác AI. Luận giải sâu sắc, khách quan hai chiều (tích cực và nhược điểm cần lưu ý), tôn trọng khoa học và không mê tín cực đoan.",
          responseMimeType: "application/json",
          responseSchema: FACE_REPORT_SCHEMA,
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Không thể phân tích hình ảnh lúc này.";
      console.error("Analyze face error:", err);
      res.status(500).json({ error: errorMessage });
    }
  });

  app.post("/api/ask-physiognomy", async (req: Request, res: Response) => {
    try {
      const { messages, activeImageBase64, activeImageMimeType, activeReportSummary } =
        req.body as {
          messages?: Array<{
            role: "user" | "model";
            text: string;
          }>;
          activeImageBase64?: string;
          activeImageMimeType?: string;
          activeReportSummary?: string;
        };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: "Danh sách tin nhắn không hợp lệ." });
        return;
      }

      const ai = getGeminiClient();

      const reportContext = activeReportSummary
        ? `\n\nBÁO CÁO VỪA PHÂN TÍCH MÀ BẠN CẦN GHI NHỚ ĐỂ ĐỐI CHIẾU:\n${activeReportSummary}`
        : "";

      const systemInstruction = `Bạn là trợ lý chuyên gia Nhân Tướng Học Phương Đông trong khung chat đi kèm báo cáo.
- Bạn ĐANG GHI NHỚ bức ảnh khuôn mặt (nếu được đính kèm ở lượt đầu) và toàn bộ báo cáo 4 mục vừa phân tích để giải đáp mọi câu hỏi tiếp nối của người dùng một cách nhất quán.
- Giọng văn sâu sắc, khách quan, mạch lạc, phân tích cả điểm thuận lợi lẫn nhược điểm cần lưu ý.
- Tuyệt đối không mê tín cực đoan, không phán bừa tai họa hay chẩn đoán bệnh lý y khoa từ ảnh. Luôn xem nhân tướng học là hệ thống chiêm nghiệm văn hóa kết hợp tự rèn luyện bản thân ("Tâm sinh tướng").${reportContext}`;

      const cleanActiveBase64 =
        activeImageBase64 && typeof activeImageBase64 === "string"
          ? activeImageBase64.includes(",")
            ? activeImageBase64.split(",")[1]
            : activeImageBase64
          : null;

      const contents = messages.map((m, idx) => {
        const parts: Array<
          | { text: string }
          | { inlineData: { mimeType: string; data: string } }
        > = [];

        // Attach the analyzed portrait image to the first user turn so Gemini Vision remembers the exact photo across the entire conversation
        if (idx === 0 && m.role === "user" && cleanActiveBase64) {
          parts.push({
            inlineData: {
              mimeType:
                activeImageMimeType && activeImageMimeType.startsWith("image/")
                  ? activeImageMimeType
                  : "image/jpeg",
              data: cleanActiveBase64,
            },
          });
        }

        parts.push({ text: m.text });
        return {
          role: m.role === "model" ? "model" : "user",
          parts,
        };
      });

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");

      const stream = await ai.models.generateContentStream({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text ?? "";
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi kết nối với trợ lý AI.";
      console.error("Ask physiognomy error:", err);
      if (!res.headersSent) {
        res.status(500).json({ error: errorMessage });
      } else {
        res.write(`data: ${JSON.stringify({ error: errorMessage })}\n\n`);
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
