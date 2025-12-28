
export interface Compound {
  name: string;
  class: string;
  concentration: number;
  unit: string;
  source: 'FooDB' | 'Literature Derived';
}

export interface BioactiveInsight {
  name: string;
  significance: string;
}

export interface GrainAnalysis {
  foodName: string;
  scientificName?: string;
  compounds: Compound[];
  summary: {
    polyphenols: number;
    aminoAcids: number;
    fattyAcids: number;
    polysaccharides: number;
  };
  insights: BioactiveInsight[];
}

export interface MealItem {
  id: string;
  name: string;
  amount: number; // in grams
  analysis?: GrainAnalysis;
}

export interface MealAnalysis {
  items: MealItem[];
  totals: {
    polyphenols: number;
    aminoAcids: number;
    fattyAcids: number;
    polysaccharides: number;
  };
  combinedInsights: BioactiveInsight[];
}

export type DashboardTab = 'ANALYZE' | 'COMPARE' | 'MEAL';

export enum AnalysisState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
