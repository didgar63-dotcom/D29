\
// Appliance AI Client (React Native / TS) – v2
export type TopCause = {
  cause: string;
  prob: number;
  fa_title?: string;
  fa_explain?: string;
  check_steps_fa?: string[];
  parts_implicated?: string[];
};

export type Offer = { source: string; price_irr: number; url?: string; brand?: string; model?: string; stale?: boolean };

export type PriceResp = {
  currency?: string;
  region?: string;
  parts_summary?: {
    name: string;
    offers: Offer[];
    min_irr: number; max_irr: number; mean_irr: number;
    note?: string;
  }[];
  parts_total_mean_irr?: number;
  labor_estimate_irr?: number;
  labor_details?: {
    formula?: string;
    formula_fa?: string;
    components?: {
      base_rate_irr?: number;
      region_multiplier?: number;
      complexity_multiplier?: number;
      visit_fee_irr?: number;
      discounts_irr?: number;
    };
    explain_fa?: string;
  };
  total_estimate_irr?: number;
} & Record<string, any>;

export type DiagnoseResp = {
  ts: string;
  appliance: string;
  symptoms?: string;
  error_code?: string;
  top_causes: TopCause[];
  confidence: number;
  question_suggestions?: { q: string; score?: number }[];
  sources?: string[];
  notes?: string | null;
};

const BASE_URL = "https://d25-pi.vercel.app"; // pre-filled for your deployment

async function post<T>(path: string, body: any): Promise<T> {
  const r = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${await r.text().catch(()=> "")}`);
  return r.json();
}

export const ai = {
  diagnose: (args: { appliance: string; symptoms?: string; symptom_key: string; error_code?: string; answers?: any[]; }) =>
    post<DiagnoseResp>("/api/diagnose", args),
  diagnoseImageFromDataURL: (appliance: string, dataURL: string, symptom_key = "general") =>
    post<DiagnoseResp>("/api/diagnose-image", { appliance, image_url: dataURL, symptom_key }),
  diagnoseAudioFromDataURL: (appliance: string, dataURL: string, symptom_key = "general") =>
    post<DiagnoseResp>("/api/diagnose-audio", { appliance, audio_url: dataURL, symptom_key }),
  nextQuestions: (appliance: string, symptom_key: string) => post("/api/questions-next", { appliance, symptom_key }),
  estimatePrice: (appliance: string, parts: { name: string }[], region = "tehran") =>
    post<PriceResp>("/api/price-estimate", { appliance, parts, region }),
  reportOutcome: (args: { appliance: string; symptom_key: string; decided_cause?: string; final_cause?: string; parts_used?: { name: string }[]; final_cost_irr?: number; notes?: string; }) =>
    post("/api/report-outcome", args),
};
