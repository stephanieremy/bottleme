import { API_BASE_URL } from "../constants/api";
import type { Bottle } from "./schema";

export type AgingIdentity = Pick<Bottle, "name" | "cuvee" | "appellation" | "vintage" | "type">;

export type AgingEstimate = {
  agingYears: number;
  sourceName: string;
  sourceUrl: string;
};

export async function estimateAging(identity: AgingIdentity, signal: AbortSignal): Promise<AgingEstimate | null> {
  const { name, cuvee, appellation, vintage, type } = identity;
  const response = await fetch(`${API_BASE_URL}/bottle/aging-estimate`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, cuvee, appellation, vintage, type }),
    signal,
  });
  if (response.status === 204) return null;
  if (!response.ok) throw new Error("Unable to retrieve an aging estimate.");
  return response.json();
}
