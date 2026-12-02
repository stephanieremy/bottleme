export interface Bottle {
  id: string;
  name: string;
  cuvee?: string | null;
  appellation: string;
  vintage: number;
  type: string;
  creationDate: Date;
  region?: string;
  customRegion?: string;
  quantity?: number;
  price?: number;
  agingYears?: number | null;
  notes?: string;
  archived?: boolean;
}
