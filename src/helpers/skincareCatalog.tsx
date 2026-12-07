export type Area = "facial" | "corporal1" | "corporal2";
export type Moment = "manha" | "noite";
export type Step =
  | "cabelo" | "limpeza" | "esfoliante" | "tonico" | "acido" | "tratamento"
  | "pontual" | "serum" | "hidratante" | "desodorante" | "protetor";

export type Product = {
  id: string;
  name: string;
  brand: string;
  area: Area;
  step: Step;
  moments: Moment[];
  daysPerWeek: number;
  tags: string[];
  acid?: boolean;
  note?: string;
};

export type Profile = {
  level: "minimo" | "moderado" | "completo";
  sensitivity: "baixa" | "media" | "alta";
  areas: Area[];
  concerns: Record<Area, string[]>;
  owned: string[];
};

export type RoutineStep = { product: Product; days: number[] };
export type Routine = Record<Area, Record<Moment, RoutineStep[]>>;

const both: Moment[] = ["manha", "noite"];
const night: Moment[] = ["noite"];
const morning: Moment[] = ["manha"];

const products: Product[] = [
  { id: "p01", name: "Sabonete de Glicerina", brand: "Granado", area: "corporal1", step: "limpeza", moments: night, daysPerWeek: 7, tags: ["ressecamento"] },
  { id: "p02", name: "Limpador Facial Antiacne ou de Niacinamida", brand: "Sallve", area: "facial", step: "limpeza", moments: both, daysPerWeek: 7, tags: ["acne", "oleosidade", "manchas"] },
  { id: "p03", name: "Spray Corporal Antiacne", brand: "Sallve", area: "corporal1", step: "tratamento", moments: night, daysPerWeek: 7, tags: ["acne"] },
  { id: "p04", name: "Desodorante com Niacinamida", brand: "Natura", area: "corporal2", step: "desodorante", moments: morning, daysPerWeek: 7, tags: ["escurecimento", "suor"] },
  { id: "p05", name: "Tônico Facial Antiacne", brand: "Labotrat", area: "facial", step: "tonico", moments: night, daysPerWeek: 7, tags: ["acne", "oleosidade", "poros"] },
  { id: "p06", name: "Sérum Corporal Dia a Dia PDRN", brand: "Labotrat", area: "corporal1", step: "serum", moments: night, daysPerWeek: 7, tags: ["manchas", "ressecamento"] },
  { id: "p07", name: "Tônico Facial Ácido Glicólico", brand: "Labotrat", area: "facial", step: "acido", moments: night, daysPerWeek: 2, tags: ["manchas", "poros", "acne"], acid: true, note: "2 vezes por semana, com protetor solar de manhã" },
  { id: "p08", name: "Loção Hidratante Corporal 10% Ureia", brand: "Labotrat", area: "corporal1", step: "hidratante", moments: night, daysPerWeek: 7, tags: ["ressecamento"] },
  { id: "p09", name: "Kit 2 Cremes Ureia 10% Ultrahidratante", brand: "Higie+", area: "corporal1", step: "hidratante", moments: night, daysPerWeek: 7, tags: ["ressecamento"] },
  { id: "p10", name: "Kit 3 Esfoliantes Rosto e Corpo 300g", brand: "Rhenuks", area: "corporal1", step: "esfoliante", moments: night, daysPerWeek: 2, tags: ["ressecamento", "manchas", "acne"], note: "No rosto, use com mais cuidado" },
  { id: "p11", name: "Sérum Clareador Íntimo", brand: "Cicatribem", area: "corporal2", step: "tratamento", moments: night, daysPerWeek: 7, tags: ["escurecimento"] },
  { id: "p12", name: "Melaleuca Solução Aquosa Tea Tree", brand: "Belaphytus", area: "facial", step: "pontual", moments: night, daysPerWeek: 7, tags: ["acne"], note: "Só nas espinhas" },
  { id: "p13", name: "Gel Facial Melaleuca", brand: "Belaphytus", area: "facial", step: "tratamento", moments: night, daysPerWeek: 4, tags: ["acne", "oleosidade", "poros"] },
  { id: "p14", name: "Kit Clareador Facial", brand: "Hidrabene", area: "facial", step: "serum", moments: night, daysPerWeek: 7, tags: ["manchas"] },
  { id: "p15", name: "Protetor Solar Profissional Toque Seco 1L (FPS 30 ou 60)", brand: "Nutriex", area: "facial", step: "protetor", moments: morning, daysPerWeek: 7, tags: ["manchas", "oleosidade"] },
  { id: "p16", name: "Creme Corporal Pantenol", brand: "Dove", area: "corporal1", step: "hidratante", moments: night, daysPerWeek: 7, tags: ["ressecamento"] },
  { id: "p17", name: "Sabonete Corporal Ácido Glicólico Antiacne", brand: "Dove", area: "corporal1", step: "limpeza", moments: night, daysPerWeek: 3, tags: ["acne", "manchas"], acid: true },
  { id: "p18", name: "Sabonete Líquido Íntimo Delicate Care", brand: "Protex", area: "corporal2", step: "limpeza", moments: night, daysPerWeek: 7, tags: ["irritacao"] },
  { id: "p19", name: "Shampoo Anticaspa", brand: "Head & Shoulders", area: "corporal1", step: "cabelo", moments: night, daysPerWeek: 3, tags: ["caspa"] },
];

const stepOrder: Step[] = ["cabelo", "limpeza", "esfoliante", "tonico", "acido", "tratamento", "pontual", "serum", "hidratante", "desodorante", "protetor"];
const basicSteps: Step[] = ["limpeza", "hidratante", "protetor", "desodorante"];
const maxSteps = { minimo: 3, moderado: 5, completo: 8 };

const stepLabel: Record<Step, string> = {
  cabelo: "Cabelo", limpeza: "Limpeza", esfoliante: "Esfoliação", tonico: "Tônico", acido: "Ácido",
  tratamento: "Tratamento", pontual: "Pontual", serum: "Sérum", hidratante: "Hidratação",
  desodorante: "Desodorante", protetor: "Protetor solar",
};

const areaLabel: Record<Area, string> = {
  facial: "Facial",
  corporal1: "Corporal 1 · costas, braços e corpo",
  corporal2: "Corporal 2 · virilha e axilas",
};

const concernOptions: Record<Area, { tag: string; label: string }[]> = {
  facial: [
    { tag: "acne", label: "Acne" },
    { tag: "oleosidade", label: "Oleosidade" },
    { tag: "manchas", label: "Manchas" },
    { tag: "poros", label: "Poros dilatados" },
    { tag: "ressecamento", label: "Ressecamento" },
  ],
  corporal1: [
    { tag: "acne", label: "Acne nas costas" },
    { tag: "ressecamento", label: "Pele áspera ou seca" },
    { tag: "manchas", label: "Manchas" },
    { tag: "caspa", label: "Caspa" },
  ],
  corporal2: [
    { tag: "escurecimento", label: "Escurecimento" },
    { tag: "irritacao", label: "Irritação" },
    { tag: "suor", label: "Suor ou odor" },
  ],
};

function daysFor(n: number): number[] {
  const map: Record<number, number[]> = {
    7: [0, 1, 2, 3, 4, 5, 6], 6: [1, 2, 3, 4, 5, 6], 5: [1, 2, 3, 4, 5], 4: [1, 2, 4, 5], 3: [1, 3, 5], 2: [2, 5], 1: [3],
  };
  return map[n] ?? map[7];
}

function emptyRoutine(): Routine {
  return {
    facial: { manha: [], noite: [] },
    corporal1: { manha: [], noite: [] },
    corporal2: { manha: [], noite: [] },
  };
}

// Escolhe um produto por etapa, priorizando os que a pessoa já tem e os que combinam com as queixas.
function buildRoutine(profile: Profile): Routine {
  const out = emptyRoutine();
  for (const area of profile.areas) {
    const concerns = profile.concerns[area] ?? [];
    for (const moment of ["manha", "noite"] as Moment[]) {
      const best = new Map<Step, { p: Product; score: number }>();
      for (const p of products) {
        if (p.area !== area || !p.moments.includes(moment)) continue;
        if (p.acid && profile.sensitivity === "alta") continue;
        const matches = p.tags.filter((t) => concerns.includes(t)).length;
        const isBasic = basicSteps.includes(p.step);
        if (!isBasic && matches === 0) continue;
        const score = matches * 2 + (profile.owned.includes(p.id) ? 3 : 0) + (isBasic ? 1 : 0);
        const cur = best.get(p.step);
        if (!cur || score > cur.score) best.set(p.step, { p, score });
      }
      const picked = Array.from(best.values())
        .sort((a, b) => b.score - a.score)
        .slice(0, maxSteps[profile.level])
        .sort((a, b) => stepOrder.indexOf(a.p.step) - stepOrder.indexOf(b.p.step));
      out[area][moment] = picked.map((x) => ({ product: x.p, days: daysFor(x.p.daysPerWeek) }));
    }
  }
  return out;
}

export const skincareCatalog = { products, stepLabel, areaLabel, concernOptions, buildRoutine };
