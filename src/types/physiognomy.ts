export type NavSectionId = "studio" | "history" | "guide";

export interface NguQuanObservation {
  observed: string;
  meaning: string;
}

export interface TamDinhRegion {
  ratio: string;
  observation: string;
  interpretation: string;
}

export interface FaceAnalysisReport {
  hasClearFace: boolean;
  validationNote: string;
  section1_overview: {
    faceShape: string;
    wuxingElement: string;
    tamDinhBalance: string;
    thuongDinh: TamDinhRegion;
    trungDinh: TamDinhRegion;
    haDinh: TamDinhRegion;
    nguQuan: {
      tai: NguQuanObservation;
      may: NguQuanObservation;
      mat: NguQuanObservation;
      mui: NguQuanObservation;
      mieng: NguQuanObservation;
    };
    synthesis: string;
  };
  section2_personality: {
    summary: string;
    positiveTraits: string[];
    negativeTraits: string[];
    communicationAndTemperament: string;
  };
  section3_career: {
    summary: string;
    workStrengths: string;
    workPitfalls: string;
    suitableDirections: string[];
    growthStrategy: string;
  };
  section4_fortuneAndAdvice: {
    objectivePerspective: string;
    tienVanNote: string;
    trungVanNote: string;
    hauVanNote: string;
    cautionaryAreas: string;
    improvementAdvice: string[];
  };
  suggestedQuestions: string[];
}

export interface ScanHistoryItem {
  id: string;
  createdAt: string;
  label: string;
  isSample?: boolean;
  imageUrl: string;
  report: FaceAnalysisReport;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}
