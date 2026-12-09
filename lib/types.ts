export type BodyArea = "head" | "chest" | "abdomen" | "pelvis" | "lower_back" | "breasts" | "legs" | "joints" | "skin" | "mind";
export type Bleeding = "none" | "spotting" | "light" | "medium" | "heavy";

export type Symptom = {
  name: string;
  bodyArea?: BodyArea;
  side?: "left" | "right" | "both";
  severity?: number;
  triggers?: string[];
  confidence: number;
};

export type Impact = { missedSchool?: boolean; missedWork?: boolean; cancelledPlans?: boolean };

export type Log = {
  id: string;
  date: string; // ISO date YYYY-MM-DD
  feeling: 1 | 2 | 3 | 4 | 5;
  pain: number;
  energy: 1 | 2 | 3 | 4 | 5;
  bleeding: Bleeding;
  note?: string;
  symptoms: Symptom[];
  impact?: Impact;
  redFlags: string[];
  createdAt: number;
  pendingAI?: boolean;
};

export type Cycle = { id: string; startDate: string; endDate?: string };
