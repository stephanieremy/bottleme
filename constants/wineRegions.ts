export const WINE_REGIONS = [
  { label: "Bordeaux Rive Gauche", value: "BORDEAUX_LEFT_BANK" },
  { label: "Bordeaux Rive Droite", value: "BORDEAUX_RIGHT_BANK" },
  { label: "Bordeaux Sauternes", value: "BORDEAUX_SAUTERNES" },
  { label: "Bourgogne Côte de Nuits", value: "BURGUNDY_COTE_DE_NUITS" },
  { label: "Bourgogne Côte de Beaune", value: "BURGUNDY_COTE_DE_BEAUNE" },
  { label: "Bourgogne Blanc", value: "BURGUNDY_WHITE" },
  { label: "Beaujolais", value: "BURGUNDY_BEAUJOLAIS" },
  { label: "Champagne", value: "CHAMPAGNE" },
  { label: "Alsace", value: "ALSACE" },
  { label: "Rhône Nord", value: "RHONE_NORTH" },
  { label: "Rhône Sud", value: "RHONE_SOUTH" },
  { label: "Loire Blanc", value: "LOIRE_WHITE" },
  { label: "Loire Rouge", value: "LOIRE_RED" },
  { label: "Languedoc-Roussillon", value: "LANGUEDOC_ROUSSILLON" },
  { label: "Jura", value: "JURA" },
  { label: "Rioja", value: "RIOJA" },
  { label: "Ribera del Duero", value: "RIBERA_DEL_DUERO" },
  { label: "Barolo", value: "BAROLO" },
  { label: "Barbaresco", value: "BARBARESCO" },
  { label: "Toscane", value: "TUSCANY" },
  { label: "Autre", value: "OTHER" },
] as const;

export const WINE_REGION_LABELS: Record<string, string> = WINE_REGIONS.reduce(
  (acc, region) => {
    acc[region.value] = region.label;
    return acc;
  },
  {} as Record<string, string>,
);
