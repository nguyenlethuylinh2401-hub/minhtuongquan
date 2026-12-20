import { ScanHistoryItem } from "../types/physiognomy";

export const SAMPLE_SCANS: ScanHistoryItem[] = [
  {
    id: "sample-scholar",
    createdAt: "Dữ liệu mẫu · Sẵn sàng trải nghiệm",
    label: "Hồ sơ mẫu 01 · Nam giới (Trán cân đối, hàm gọn)",
    isSample: true,
    imageUrl: "/src/assets/images/sample_portrait_scholar_1797300830709.jpg",
    report: {
      hasClearFace: true,
      validationNote:
        "Ảnh chính diện sáng rõ; vùng trán, lông mày, mắt, mũi và miệng quan sát tốt; hai vành tai lộ khoảng 70%.",
      section1_overview: {
        faceShape: "Mặt Trái Xoan pha Chữ Điền (cân đối xương và mô mềm)",
        wuxingElement: "Kim kiêm Mộc (khung xương gọn gàng, trục dọc thanh thoát)",
        tamDinhBalance:
          "Tỷ lệ Tam Đình phân bố tương đối đồng đều (~33% – 34% – 33%), tạo cảm giác điềm đạm và hài hòa giữa tư duy, hành động và sự bền bỉ.",
        thuongDinh: {
          ratio: "~33%",
          observation:
            "Vùng trán cao vừa, bề mặt phẳng thoáng, hai bên thái dương gọn, đường chân tóc cân xứng.",
          interpretation:
            "Theo quan niệm cổ truyền, Thượng Đình sáng thoáng biểu thị khả năng tiếp thu hệ thống, tư duy có trật tự và định hướng sớm.",
        },
        trungDinh: {
          ratio: "~34%",
          observation:
            "Lông mày mọc gọn hướng ngang nhẹ; ánh mắt điềm tĩnh; sống mũi thẳng vừa phải; gò má ôm gọn không bành ngang.",
          interpretation:
            "Thể hiện sự tiết chế trong cảm xúc và tính thực tế khi triển khai công việc; không quá phô trương nhưng có lập trường.",
        },
        haDinh: {
          ratio: "~33%",
          observation:
            "Nhân trung rõ nét vừa phải, môi cân xứng, khung hàm thu gọn tự nhiên về phía cằm.",
          interpretation:
            "Cằm gọn có độ chắc vừa phải cho thấy sự chừng mực trong lời nói và khả năng giữ nhịp sống ổn định.",
        },
        nguQuan: {
          tai: {
            observed: "Vành tai áp sát đầu vừa phải, dái tai gọn cân đối.",
            meaning:
              "Chủ về lắng nghe cẩn trọng và tự chủ; nhược điểm cần lưu ý là đôi khi giữ quá nhiều suy nghĩ cho riêng mình.",
          },
          may: {
            observed: "Thái Mi (lông mày) đen rõ, khoảng cách hai đầu mày (Ấn Đường) thoáng.",
            meaning:
              "Gợi tâm tính mạch lạc, ít rối trí khi giải quyết việc phức tạp; tuy nhiên nếu thiếu thả lỏng dễ tạo cảm giác nghiêm nghị.",
          },
          mat: {
            observed: "Giám Sát Quan (mắt) hai mí tự nhiên, ánh nhìn định tĩnh và ấm.",
            meaning:
              "Ánh mắt có thần cho thấy sự tập trung và chân thành; mặt hạn chế là dễ tự đặt tiêu chuẩn cao gây áp lực nội tâm.",
          },
          mui: {
            observed: "Thẩm Biện Quan (mũi) sống thẳng, đầu mũi tròn gọn, cánh mũi kín.",
            meaning:
              "Tướng mũi gọn và kín thường gắn với thói quen chi tiêu có kế hoạch; cần tránh quá dè dặt trước cơ hội cần quyết đoán nhanh.",
          },
          mieng: {
            observed: "Xuất Nạp Quan (miệng) khóe môi hơi nâng tự nhiên, độ dày môi cân bằng.",
            meaning:
              "Dễ tạo thiện cảm trong giao tiếp chuyên môn; nên duy trì trao đổi thẳng thắn để tránh hiểu nhầm do nói quá ít.",
          },
        },
        synthesis:
          "Tổng thể khuôn mặt đạt sự cân bằng khá tốt giữa tính kỷ luật của khung xương (Kim) và nét ôn hòa của ánh mắt, khóe miệng. Thần thái tỉnh táo, không căng cứng.",
      },
      section2_personality: {
        summary:
          "Người mang nét tướng này thường có khuynh hướng sống nguyên tắc, coi trọng chiều sâu chuyên môn hơn sự ồn ào bên ngoài, nhưng cũng cần lưu tâm đến áp lực tự thân.",
        positiveTraits: [
          "Tư duy rành mạch, biết quan sát bối cảnh trước khi đưa ra nhận xét.",
          "Giữ chữ tín, có tinh thần trách nhiệm cao với cam kết dài hạn.",
          "Khả năng giữ bình tĩnh tốt khi môi trường xung quanh biến động.",
          "Biết lắng nghe và tôn trọng ranh giới cá nhân của người khác.",
        ],
        negativeTraits: [
          "Dễ tự tạo áp lực hoàn hảo cho bản thân, khó buông bỏ khi việc chưa như ý.",
          "Đôi khi quá thận trọng hoặc khép kín cảm xúc, khiến người mới tiếp xúc thấy hơi xa cách.",
          "Có xu hướng cân nhắc quá lâu trước những quyết định mạo hiểm đòi hỏi tốc độ.",
        ],
        communicationAndTemperament:
          "Phong cách giao tiếp điềm đạm, nói trọng tâm và ít khoa trương. Khi căng thẳng thường chọn im lặng để tự tiêu hóa thay vì bộc lộ trực tiếp.",
      },
      section3_career: {
        summary:
          "Cân đối giữa Thượng Đình và Trung Đình phù hợp với lộ trình xây dựng uy tín chuyên môn bền vững thay vì chạy theo lợi ích ngắn hạn.",
        workStrengths:
          "Kiên trì theo đuổi mục tiêu dài hạn, phân tích vấn đề có cấu trúc và tạo được sự tin cậy từ đồng nghiệp hoặc đối tác.",
        workPitfalls:
          "Dễ ôm đồm phần việc khó vì ngại giao phó, hoặc chậm mở rộng mạng lưới quan hệ xã giao nếu chỉ tập trung vào chuyên môn thuần túy.",
        suitableDirections: [
          "Nghiên cứu, phân tích dữ liệu, tài chính – kiểm soát rủi ro",
          "Kỹ thuật, kiến trúc, thiết kế hệ thống và công nghệ",
          "Quản trị vận hành, tư vấn chiến lược hoặc giảng dạy chuyên sâu",
          "Các vai trò đòi hỏi tính chuẩn xác và đạo đức nghề nghiệp cao",
        ],
        growthStrategy:
          "Kết hợp năng lực phân tích sẵn có với kỹ năng kết nối cộng đồng; chủ động chia sẻ quan điểm sớm hơn trong các dự án tập thể.",
      },
      section4_fortuneAndAdvice: {
        objectivePerspective:
          "Trong nhân tướng học, vận trình không phải đường thẳng định sẵn mà là sự tương tác giữa khí chất bẩm sinh và cách ứng xử qua từng giai đoạn cuộc đời.",
        tienVanNote:
          "Tiền vận (ứng Thượng Đình): Nền tảng học tập và định hướng sớm tương đối thuận lợi nếu giữ được sự tập trung, tránh phân tâm bởi so sánh với xung quanh.",
        trungVanNote:
          "Trung vận (ứng Trung Đình): Giai đoạn tích lũy uy tín nghề nghiệp rõ rệt nhất; bản lĩnh ổn định giúp vượt qua biến động nhưng cần đề phòng làm việc quá sức.",
        hauVanNote:
          "Hậu vận (ứng Hạ Đình): Hàm và cằm gọn gàng gợi nhịp sống giản dị, an ổn về tinh thần nếu biết cân bằng tài chính và nuôi dưỡng đời sống gia đình từ sớm.",
        cautionaryAreas:
          "Cần chú ý cân bằng giữa công việc và nghỉ ngơi, tránh tích tụ căng thẳng thầm lặng ảnh hưởng đến giấc ngủ và sắc khí.",
        improvementAdvice: [
          "Thực hành cởi mở chia sẻ suy nghĩ với người thân cận thay vì giữ mọi áp lực một mình.",
          "Tập quyết đoán đúng lúc ở những cơ hội vừa tầm, tránh trì hoãn vì cầu toàn quá mức.",
          "Duy trì vận động thể chất đều đặn và ngủ đủ giấc để giữ ánh mắt có thần và khí sắc tươi nhuận.",
          "Ghi nhận quan điểm đa chiều trong tập thể để tăng độ linh hoạt khi phối hợp với các cá tính khác biệt.",
        ],
      },
      suggestedQuestions: [
        "Vì sao Trung Đình của khuôn mặt này được đánh giá cao về tính kỷ luật?",
        "Nhược điểm dễ tự tạo áp lực thể hiện qua những nét nào trên khuôn mặt?",
        "Nếu muốn cải thiện sự cởi mở trong giao tiếp, cần chú ý điểm gì?",
        "Mũi và miệng trong ảnh phối hợp với nhau thế nào theo nhân tướng học?",
      ],
    },
  },
  {
    id: "sample-woman",
    createdAt: "Dữ liệu mẫu · Sẵn sàng trải nghiệm",
    label: "Hồ sơ mẫu 02 · Nữ giới (Ngũ quan hài hòa, ánh mắt sáng)",
    isSample: true,
    imageUrl: "/src/assets/images/sample_portrait_woman_1797300829988.jpg",
    report: {
      hasClearFace: true,
      validationNote:
        "Ảnh chính diện rõ nét, ánh sáng tự nhiên dịu nhẹ, quan sát rõ trán, mày, mắt, mũi, miệng và phần lớn viền hàm.",
      section1_overview: {
        faceShape: "Mặt Trái Xoan thanh thoát (cằm thu gọn mềm mại)",
        wuxingElement: "Thủy kiêm Mộc (đường nét mềm mại nhưng trục mặt thanh)",
        tamDinhBalance:
          "Tam Đình phân bổ cân xứng với Thượng Đình thoáng nhẹ, Trung Đình thanh tú và Hạ Đình thu gọn dịu dàng.",
        thuongDinh: {
          ratio: "~34%",
          observation:
            "Trán vồng nhẹ tự nhiên, chân tóc gọn, vùng Ấn Đường rộng rãi sáng sủa.",
          interpretation:
            "Biểu thị sự cởi mở trong tư duy, nhạy bén thẩm mỹ và khả năng tiếp thu cái mới nhanh.",
        },
        trungDinh: {
          ratio: "~34%",
          observation:
            "Lông mày cong thanh tự nhiên, mắt sáng cân đối, sống mũi cao vừa phải với cánh mũi gọn.",
          interpretation:
            "Gợi tính cách tinh tế, biết quan sát cảm xúc đối phương và xử lý tình huống mềm dẻo.",
        },
        haDinh: {
          ratio: "~32%",
          observation:
            "Môi cân xứng với sắc thái thư giãn, cằm thon gọn hướng về phía trước nhẹ.",
          interpretation:
            "Tạo cảm giác duyên dáng trong giao tiếp, song truyền thống cũng nhắc nhở cần xây dựng sự vững vàng nội tại cho hậu vận.",
        },
        nguQuan: {
          tai: {
            observed: "Tai gọn áp sát hai bên, phần vành trên cân với đuôi mắt.",
            meaning:
              "Thể hiện khả năng tiếp nhận thông tin tinh tế; cần tránh quá bận tâm trước lời đánh giá của người ngoài.",
          },
          may: {
            observed: "Lông mày cong nhẹ như lá liễu tự nhiên, sợi lông đều.",
            meaning:
              "Gắn với tâm lý giàu cảm xúc và gu thẩm mỹ; mặt hạn chế là dễ nhạy cảm quá mức khi gặp áp lực tình cảm.",
          },
          mat: {
            observed: "Ánh mắt trong, đuôi mắt hơi vươn nhẹ, thần thái thân thiện.",
            meaning:
              "Dễ kết nối và tạo thiện cảm; cần giữ ranh giới tỉnh táo để không cả nể trong các quyết định quan trọng.",
          },
          mui: {
            observed: "Sống mũi thanh, đầu mũi tròn nhỏ gọn.",
            meaning:
              "Thích hợp với quản trị tinh gọn và sáng tạo; nên rèn thêm thói quen lập quỹ dự phòng kỷ luật.",
          },
          mieng: {
            observed: "Khóe miệng hơi cong nhẹ tự nhiên, viền môi rõ ràng.",
            meaning:
              "Biểu hiện khả năng diễn đạt thuyết phục và hòa nhã; lưu ý giữ lập trường rõ ràng khi cần từ chối.",
          },
        },
        synthesis:
          "Khuôn mặt mang khí chất thanh nhã, giao hòa tốt giữa sự linh hoạt cảm xúc (Thủy) và tính nhạy bén tinh thần (Mộc).",
      },
      section2_personality: {
        summary:
          "Nội tâm tinh tế, giàu khả năng thấu cảm và thẩm mỹ, nhưng đôi lúc dễ dao động bởi cảm xúc hoặc sự cả nể.",
        positiveTraits: [
          "Nhạy bén với cảm xúc người đối diện, khéo léo trong điều phối giao tiếp.",
          "Tư duy sáng tạo, có khiếu thẩm mỹ và khả năng thích nghi môi trường mới.",
          "Sống chân thành, tạo không khí hòa ái trong tập thể và gia đình.",
        ],
        negativeTraits: [
          "Dễ suy nghĩ nhiều về tiểu tiết hoặc lời nhận xét từ xung quanh.",
          "Có lúc cả nể, ngại làm mất lòng người khác nên chậm nói lời từ chối dứt khoát.",
          "Cằm thon gọn cho thấy năng lượng đôi khi dễ phân tán nếu làm quá nhiều việc cùng lúc.",
        ],
        communicationAndTemperament:
          "Giao tiếp mềm mỏng, linh hoạt và có sức thuyết phục tự nhiên; cần học cách nói thẳng giới hạn cá nhân một cách nhẹ nhàng nhưng rõ ràng.",
      },
      section3_career: {
        summary:
          "Phát huy tốt nhất ở các môi trường đề cao sự sáng tạo, giao tiếp con người và chiều sâu văn hóa – thẩm mỹ.",
        workStrengths:
          "Dễ xây dựng thiện cảm với khách hàng hoặc đội nhóm, nắm bắt nhanh xu hướng mới và kết nối các thành viên.",
        workPitfalls:
          "Dễ bị quá tải cảm xúc nếu môi trường cạnh tranh quá gay gắt hoặc thiếu quy trình kỷ luật rõ ràng.",
        suitableDirections: [
          "Truyền thông, quan hệ công chúng, phát triển thương hiệu",
          "Thiết kế, nghệ thuật, giáo dục và đào tạo kỹ năng",
          "Tâm lý – nhân sự, chăm sóc trải nghiệm khách hàng cao cấp",
          "Quản trị dự án sáng tạo hoặc kinh doanh dịch vụ tinh tế",
        ],
        growthStrategy:
          "Kết hợp sự nhạy bén mềm dẻo với các công cụ quản trị mục tiêu định lượng để biến ý tưởng thành kết quả bền vững.",
      },
      section4_fortuneAndAdvice: {
        objectivePerspective:
          "Nhân tướng học xem sự thay đổi khí sắc và tâm thế chủ động là yếu tố then chốt quyết định chất lượng từng chặng đường sống.",
        tienVanNote:
          "Tiền vận: Thượng Đình thoáng giúp tiếp thu nhanh và dễ gặp môi trường học hỏi đa dạng.",
        trungVanNote:
          "Trung vận: Thời kỳ mở rộng quan hệ xã hội mạnh mẽ; thành quả phụ thuộc lớn vào khả năng chọn đúng ưu tiên.",
        hauVanNote:
          "Hậu vận: Do Hạ Đình thon gọn, truyền thống khuyên nên tích lũy nền tảng tài chính và sức khỏe từ trung niên để về sau an nhàn.",
        cautionaryAreas:
          "Tránh ôm đồm việc hộ người khác vì cả nể, và hạn chế quyết định tài chính theo cảm hứng nhất thời.",
        improvementAdvice: [
          "Rèn thói quen nói 'không' lịch sự nhưng dứt khoát với các yêu cầu vượt quá giới hạn bản thân.",
          "Xây dựng kế hoạch tài chính định kỳ rõ ràng ngay từ giai đoạn sung sức.",
          "Duy trì thói quen viết nhật ký hoặc thiền định nhẹ để lắng dịu những suy tư vụn vặt.",
          "Tăng cường rèn luyện sức bền thể chất để giữ khí sắc ổn định dài lâu.",
        ],
      },
      suggestedQuestions: [
        "Thủy kiêm Mộc trong hồ sơ này mang ý nghĩa gì về phong cách làm việc?",
        "Làm sao khắc phục xu hướng cả nể và suy nghĩ nhiều đã nêu trong báo cáo?",
        "Đôi mắt và lông mày trên khuôn mặt này cho thấy điểm gì về giao tiếp?",
        "Giai đoạn trung vận và hậu vận cần chuẩn bị những gì cho vững vàng?",
      ],
    },
  },
];

export const TAM_DINH_GUIDE = [
  {
    title: "Thượng Đình",
    range: "Từ chân tóc trán đến đường nối hai đầu lông mày",
    focus: "Ứng với Tiền vận (~15–30 tuổi), phản ánh nền tảng tư duy, học vấn và định hướng sớm.",
  },
  {
    title: "Trung Đình",
    range: "Từ đường ngang lông mày đến đầu chóp mũi",
    focus: "Ứng với Trung vận (~31–50 tuổi), biểu trưng cho ý chí hành động, sự nghiệp và bản lĩnh tự lập.",
  },
  {
    title: "Hạ Đình",
    range: "Từ chân mũi (Nhân trung) xuống hết vùng cằm",
    focus: "Ứng với Hậu vận (từ 51 tuổi), gắn với sự tích lũy, ổn định gia đạo và khẩu đức.",
  },
];

export const NGU_QUAN_GUIDE = [
  {
    name: "Tai · Thám Thính Quan",
    role: "Khả năng tiếp nhận thông tin, sự điềm tĩnh lắng nghe và nền tảng sinh lực ban đầu.",
  },
  {
    name: "Mày · Thái Mi (Bảo Thọ Quan)",
    role: "Phản ánh nhịp điệu cảm xúc, sự mạch lạc trong suy nghĩ và cách đối nhân xử thế.",
  },
  {
    name: "Mắt · Giám Sát Quan",
    role: "Cửa sổ của thần khí, mức độ tập trung, sự tỉnh táo và chiều sâu nội tâm.",
  },
  {
    name: "Mũi · Thẩm Biện Quan",
    role: "Biểu trưng cho bản lĩnh thực thi, tiêu chuẩn cá nhân và thái độ quản lý tài nguyên.",
  },
  {
    name: "Miệng · Xuất Nạp Quan",
    role: "Thể hiện phong thái ngôn từ, khả năng thuyết phục và sự chừng mực trong giao tiếp.",
  },
];
