import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider, QueryObserver } from "@tanstack/react-query";
import { NavigationContext } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StyleSheet } from "react-native";
import Button from "../UI/Button";
import HomeScreen from "../components/HomeScreen";
import type { ComponentProps, ContextType } from "react";
import type { Bottle } from "../api/schema";
import { WineCard } from "../components/WineCard";
import BottleDetail from "../screens/BottleDetail";
import BottleEdit from "../screens/BottleEdit";
import BottleTabBar from "../UI/BottleTabBar";
import BottleForm from "../components/BottleForm";
import AgingDurationField from "../components/AgingDurationField";
import { estimateAging } from "../api/agingEstimateApi";
import { useBottlesService } from "../api/apiState";
import { WineTypeOption } from "../UI/WineTypeBadge";
import AppHeader from "../UI/AppHeader";
import WineMaturityScreen from "../screens/WineMaturityScreen";
import { WineMaturityContext } from "../components/WineMaturityProvider";
import { getMatureWines } from "../components/wineMaturity";

const essentialBottle: Bottle = {
  id: "essential",
  name: "Domaine du Coteau",
  appellation: "",
  vintage: 2022,
  type: "WHITE",
  creationDate: new Date("2026-01-01"),
};

const completeBottle: Bottle = {
  ...essentialBottle,
  id: "complete",
  cuvee: "Les Hautes Terrasses",
  name: "Domaine des Amandiers",
  appellation: "Terrasses du Larzac",
  vintage: 2018,
  type: "RED",
  region: "OTHER",
  customRegion: "Vaud",
  quantity: 3,
  price: 28.5,
  notes: "Finale longue et précise.",
};

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
};

test("ready wines roll over on January 1 and sort by readiness year then name", () => {
  const asOfDecember = new Date(2025, 11, 31, 23, 59);
  const asOfJanuary = new Date(2026, 0, 1);
  const bottles = [
    { ...completeBottle, id: "z", cuvee: "Zéphyr", vintage: 2022, agingYears: 4 },
    { ...completeBottle, id: "a", cuvee: "Érable", vintage: 2026, agingYears: 0 },
    { ...completeBottle, id: "old", vintage: 2018, agingYears: 5 },
    { ...completeBottle, id: "future", vintage: 2023, agingYears: 4 },
    { ...completeBottle, id: "missing", agingYears: null },
    { ...completeBottle, id: "non-vintage", vintage: 0, agingYears: 2 },
    { ...completeBottle, id: "archived", archived: true, agingYears: 2 },
    { ...completeBottle, id: "empty", quantity: 0, agingYears: 2 },
  ];
  assert.deepEqual(getMatureWines(bottles, asOfDecember).map(({ bottle }) => bottle.id), ["old"]);
  assert.deepEqual(getMatureWines(bottles, asOfJanuary).map(({ bottle, drinkFromYear }) => [bottle.id, drinkFromYear]), [
    ["old", 2023], ["a", 2026], ["z", 2026],
  ]);
});

test("the ready-to-drink screen renders the count and an accessible compact list", () => {
  const wines = getMatureWines([{ ...completeBottle, vintage: 2018, agingYears: 5 }], new Date(2026, 0, 1));
  const html = renderWineMaturityScreen(wines);
  assertFields(html, ["Prêts à boire", "1 vin prêt à boire", completeBottle.cuvee!]);
  assert.match(html, /aria-label="Les Hautes Terrasses, millésime 2018, 3 bouteilles, prêt depuis 2023"/i);
  assert.match(html, /2018 · 3 bouteilles · Prêt depuis 2023/);
  assert.match(html, /aria-label="Prêts à boire, 1 vin"/);
  assertMissingFields(html, ["28,50", completeBottle.notes!]);
});

test("the header attaches a single-line badge to the bottle icon", () => {
  for (const [count, badge] of [[0, null], [1, "1"], [27, "27"], [100, "99+"]] as const) {
    const wines = getMatureWines(Array.from({ length: count }, (_, index) => ({
      ...completeBottle, id: String(index), agingYears: 5,
    })), new Date(2026, 0, 1));
    const html = renderToStaticMarkup(
      <SafeAreaProvider initialMetrics={metrics}>
        <WineMaturityContext.Provider value={{ wines, error: null, isLoading: false, open: () => {}, refetch: async () => ({}) }}>
          <AppHeader title="Accueil" />
        </WineMaturityContext.Provider>
      </SafeAreaProvider>,
    );
    const accessibleName = count === 0 ? "Prêts à boire" : `Prêts à boire, ${count} ${count === 1 ? "vin" : "vins"}`;
    const labelIndex = html.indexOf(`aria-label="${accessibleName}"`);
    assert.ok(labelIndex >= 0);
    const button = html.slice(labelIndex, html.indexOf(">SR<", labelIndex));
    assert.match(button, /<img\b/);
    if (badge == null) {
      assert.doesNotMatch(button, /top:2px;right:0/);
    } else {
      assert.match(button, /position:absolute;top:2px;right:0/);
      assert.match(button, /r-whiteSpace-/);
      assertFields(button, [badge]);
    }
  }
});

test("the ready-to-drink screen distinguishes loading, empty and failed queries", () => {
  const empty = renderWineMaturityScreen([]);
  assertFields(empty, ["Aucun vin prêt à boire", "Seuls les vins dont la durée de garde est renseignée et atteinte apparaissent ici."]);
  assert.match(empty, /aria-label="Prêts à boire"/);
  assertMissingFields(renderWineMaturityScreen([], null, true), ["Aucun vin prêt à boire", "Réessayer"]);
  const failure = renderWineMaturityScreen([], new Error("Impossible de charger les bouteilles."));
  assertFields(failure, ["Réessayer", "Impossible de charger les bouteilles."]);
  assertMissingFields(failure, ["Aucun vin prêt à boire"]);
});

function renderWineMaturityScreen(
  wines: ReturnType<typeof getMatureWines>,
  error: Error | null = null,
  isLoading = false,
) {
  type Props = ComponentProps<typeof WineMaturityScreen>;
  const navigation = { isFocused: () => false } as unknown as Props["navigation"];
  return renderToStaticMarkup(
    <SafeAreaProvider initialMetrics={metrics}>
      <NavigationContext.Provider value={navigation}>
        <WineMaturityContext.Provider value={{ wines, error, isLoading, open: () => {}, refetch: async () => ({}) }}>
          <AppHeader title="Accueil" />
          <WineMaturityScreen navigation={navigation} route={{ key: "ready", name: "WineMaturity" }} />
        </WineMaturityContext.Provider>
      </NavigationContext.Provider>
    </SafeAreaProvider>,
  );
}

test("archiving a bottle refreshes both the cellar and the archive", async (t) => {
  const client = new QueryClient();
  const cellarKey = ["bottles", { archived: false }];
  const archivesKey = ["bottles", { archived: true }];
  const readyBottle = { ...completeBottle, agingYears: 5 };
  client.setQueryData(cellarKey, [readyBottle]);
  client.setQueryData(archivesKey, []);
  const archivedBottle = { ...readyBottle, quantity: 0, archived: true };
  const updates: Array<{ quantity: number }> = [];
  t.mock.method(globalThis, "fetch", async (url: string, init?: RequestInit) => {
    if (init?.method === "PATCH") {
      assert.match(url, /\/bottle\/complete\/tasting$/);
      updates.push(JSON.parse(String(init.body)));
      return Response.json(archivedBottle);
    }
    return Response.json(url.endsWith("?archived=true") ? [archivedBottle] : []);
  });

  let archiveBottle: ReturnType<typeof useBottlesService>["updateTasting"]["mutateAsync"] | undefined;
  function BottleQueries() {
    archiveBottle = useBottlesService(undefined, false).updateTasting.mutateAsync;
    useBottlesService(undefined, true);
    return null;
  }
  renderToStaticMarkup(
    <QueryClientProvider client={client}><BottleQueries /></QueryClientProvider>,
  );
  const unsubscribe = [cellarKey, archivesKey].map((queryKey) => {
    const query = client.getQueryCache().find({ queryKey, exact: true });
    assert.ok(query?.options.queryFn);
    const observer = new QueryObserver(client, { ...query.options, queryKey, staleTime: Infinity });
    return observer.subscribe(() => {});
  });
  try {
    assert.ok(archiveBottle);
    assert.equal(getMatureWines(client.getQueryData<Bottle[]>(cellarKey) ?? []).length, 1);
    await archiveBottle({ id: completeBottle.id, quantity: 0, notes: null });
    assert.equal(updates[0]?.quantity, 0);
    assert.deepEqual(client.getQueryData(cellarKey), []);
    assert.deepEqual(client.getQueryData(archivesKey), [JSON.parse(JSON.stringify(archivedBottle))]);
    assert.deepEqual(getMatureWines(client.getQueryData<Bottle[]>(cellarKey) ?? []), []);
  } finally {
    unsubscribe.forEach((remove) => remove());
    client.clear();
  }
});

function renderDetail(bottle: Bottle) {
  const client = new QueryClient();
  client.setQueryData(["bottles", bottle.id], bottle);
  type DetailProps = ComponentProps<typeof BottleDetail>;
  const route: DetailProps["route"] = {
    key: "detail",
    name: "BottleDetail",
    params: { id: bottle.id },
  };
  const navigation = {} as DetailProps["navigation"];

  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <SafeAreaProvider initialMetrics={metrics}>
        <NavigationContext.Provider value={navigation}>
          <BottleDetail route={route} navigation={navigation} />
        </NavigationContext.Provider>
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
}

function renderCard(bottle: Bottle) {
  return renderToStaticMarkup(<WineCard bottle={bottle} onPress={() => {}} />);
}

function assertFields(html: string, fields: string[]) {
  for (const field of fields) {
    assert.ok(html.includes(`>${field}<`), `Expected visible text: ${field}`);
  }
}

function assertMissingFields(html: string, fields: string[]) {
  for (const field of fields) {
    assert.ok(!html.includes(field), `Expected text to be omitted: ${field}`);
  }
}

test("a cellar card displays the wine identity and available stock", () => {
  const card = renderCard(completeBottle);
  assertFields(card, [
    "Les Hautes Terrasses", "Domaine des Amandiers · Terrasses du Larzac",
    "2018", "Rouge", "3 bouteilles",
  ]);
  assertMissingFields(card, ["Vaud", "28,50", "Finale longue et précise."]);
});

test("a legacy card displays the producer and one bottle without an empty origin", () => {
  const card = renderCard(essentialBottle);
  assertFields(card, ["Domaine du Coteau", "2022", "Blanc", "1 bouteille"]);
  assertMissingFields(card, [" · ", "undefined", "null"]);
});

test("a full detail displays the custom region, stock, price and tasting notes", () => {
  const html = renderDetail(completeBottle);
  assertFields(html, [
    "Les Hautes Terrasses", "Domaine des Amandiers · Terrasses du Larzac",
    "2018", "Rouge", "Vaud", "En cave", "Stock", "3 bouteilles",
    "Prix par bouteille", "28,50", "Dégustation", "Finale longue et précise.",
  ]);
});

test("a sparse detail omits empty optional fields and sections", () => {
  const detail = renderDetail({
    ...essentialBottle,
    cuvee: " ",
    appellation: " ",
    region: "OTHER",
    customRegion: " ",
    notes: " ",
  });
  assertFields(detail, ["Domaine du Coteau", "2022", "Blanc", "Stock", "1 bouteille"]);
  assertMissingFields(detail, [" · ", ">OTHER<", "Prix par bouteille", "Dégustation", "undefined", "null"]);
});

test("an appellation remains visible when there is no cuvée", () => {
  const bottle = { ...essentialBottle, appellation: "Commugny" };
  for (const render of [renderCard, renderDetail]) {
    const html = render(bottle);
    assertFields(html, ["Domaine du Coteau", "Commugny"]);
    assertMissingFields(html, [" · "]);
  }
});

test("an archived detail and card retain the explicit zero values", () => {
  const bottle = { ...essentialBottle, archived: true, quantity: 0, price: 0 };
  assertFields(renderCard(bottle), ["0 bouteilles"]);
  const detail = renderDetail(bottle);
  assertFields(detail, ["Archives", "0 bouteilles", "0,00"]);
  assertMissingFields(detail, ["Dégustation"]);
});

test("a tasting section shows comments alongside the standard region label", () => {
  const html = renderDetail({ ...essentialBottle, notes: "Finale florale.", region: "RHONE_NORTH" });
  assertFields(html, ["Rhône Nord", "Dégustation", "Finale florale."]);
});

test("the detail displays a saved aging duration, including zero", () => {
  const detail = renderDetail({ ...completeBottle, agingYears: 3 });
  assertFields(detail, ["Durée de garde", "3 ans", "Prêt à boire"]);
  assertMissingFields(detail, ["après le millésime"]);
  assertFields(renderDetail({ ...essentialBottle, agingYears: 1 }), ["Durée de garde", "1 an"]);
  assertFields(renderDetail({ ...essentialBottle, agingYears: 0 }), ["Durée de garde", "0 ans"]);
  assertMissingFields(renderDetail(essentialBottle), ["Durée de garde"]);
  for (const bottle of [
    essentialBottle,
    { ...completeBottle, vintage: 2099, agingYears: 3 },
    { ...completeBottle, archived: true, agingYears: 0 },
    { ...completeBottle, quantity: 0, agingYears: 0 },
  ]) {
    assertMissingFields(renderDetail(bottle), ["Prêt à boire"]);
  }
});

test("the aging duration field has a numeric input, fixed unit and estimate action", () => {
  const html = renderToStaticMarkup(
    <AgingDurationField bottle={essentialBottle} value="3" onChange={() => {}} />,
  );
  assertFields(html, ["Période de garde (facultatif)", "Estimer", "ans"]);
  assert.match(html, /aria-label="Durée de garde en années"/);
  assert.match(html, /value="3"/);
});

test("the estimate API sends the wine identity and returns no duration for an undocumented wine", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 204 }));
  const signal = new AbortController().signal;
  assert.equal(await estimateAging(completeBottle, signal), null);
  const [url, options] = fetchMock.mock.calls[0].arguments as unknown as [string, RequestInit];
  assert.match(url, /\/bottle\/aging-estimate$/);
  assert.equal(options.signal, signal);
  assert.deepEqual(JSON.parse(String(options.body)), {
    name: completeBottle.name,
    cuvee: completeBottle.cuvee,
    appellation: completeBottle.appellation,
    vintage: completeBottle.vintage,
    type: completeBottle.type,
  });
});

test("bottle details expose modify and delete as labeled buttons", () => {
  const html = renderDetail(completeBottle);
  assert.match(html, /role="button"[^>]*>[^]*?<[^>]*>Supprimer</);
  assert.match(html, /role="button"[^>]*>[^]*?<[^>]*>Modifier</);
  assertMissingFields(html, ["Supprimer définitivement"]);
});

test("a tasting editor exposes zero stock, its archive notice and save controls", () => {
  const bottle = { ...essentialBottle, quantity: 0, notes: "Finale florale." };
  const client = new QueryClient();
  client.setQueryData(["bottles", bottle.id], bottle);
  type EditProps = ComponentProps<typeof BottleEdit>;
  const html = renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <SafeAreaProvider initialMetrics={metrics}>
        <BottleEdit
          route={{ key: "edit", name: "BottleEdit", params: { id: bottle.id } }}
          navigation={{} as EditProps["navigation"]}
        />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
  assertFields(html, ["Modifier la dégustation", "0", "Cette bouteille sera archivée à l’enregistrement.", "Annuler", "Enregistrer la dégustation"]);
  assert.match(html, /aria-label="Réduire la quantité"/);
  assert.match(html, /aria-label="Augmenter la quantité"/);
  const comment = html.match(/<textarea[^>]*aria-label="Commentaire de dégustation"[^>]*>/)?.[0];
  assert.ok(comment);
  assert.match(stylesForTag(comment), /min-height:120px/);
  assert.match(stylesForTag(comment), /font-size:17px/);
  assert.match(html, /placeholder="Ex\. Arômes de cerise, tanins souples et finale légèrement épicée\."/);
  assert.ok(html.includes("Finale florale."));
});

test("the navigation places an accessible add button between Home and Cellar", () => {
  type TabBarProps = ComponentProps<typeof BottleTabBar>;
  const state = {
    key: "tabs",
    type: "tab",
    index: 1,
    stale: false,
    history: [],
    routeNames: ["Accueil", "Cave"],
    routes: [{ key: "home", name: "Accueil" }, { key: "cellar", name: "Cave" }],
  } as TabBarProps["state"];

  const html = renderToStaticMarkup(
    <SafeAreaProvider initialMetrics={metrics}>
      <BottleTabBar
        state={state}
        navigation={{} as TabBarProps["navigation"]}
        descriptors={{}}
        insets={metrics.insets}
        onAdd={() => {}}
      />
    </SafeAreaProvider>,
  );
  assert.match(html, /<div(?=[^>]*role="tab")(?=[^>]*aria-selected="false")[^>]*>/);
  assert.match(html, /<div(?=[^>]*role="tab")(?=[^>]*aria-selected="true")[^>]*>/);
  const add = html.indexOf('aria-label="Ajouter une bouteille"');
  assert.ok(html.indexOf(">Accueil<") < add && add < html.indexOf(">Cave<") && add >= 0);
  const control = controlStyle(html, "Ajouter une bouteille");
  assert.match(control, /width:48px/);
  assert.match(control, /height:48px/);
  assert.match(control, /background-color:(?:#c4522a|rgba?\(196,82,42)/i);
});

function controlStyle(html: string, label?: string) {
  const openingTag = html.match(/<(?:button|div)(?=[^>]*role="button")[^>]*>/g)
    ?.find((tag) => !label || tag.includes(`aria-label="${label}"`));
  assert.ok(openingTag, "Expected the interactive control to render");
  return stylesForTag(openingTag);
}

function stylesForTag(openingTag: string) {
  // React Native Web is the renderer, but the test runner uses NativeWind's native interop.
  const sheet = (StyleSheet as unknown as { getSheet: () => { textContent: string } }).getSheet().textContent;
  const classes = openingTag.match(/class="([^"]*)"/)?.[1].split(" ") ?? [];
  const rules = classes.flatMap((name) =>
    [...sheet.matchAll(new RegExp(`\\.${name}\\{([^}]*)\\}`, "g"))].map((match) => match[1]),
  );
  return [openingTag.match(/style="([^"]*)"/)?.[1], ...rules].join(";");
}

test("the bottle form offers all six localized wine types as radio choices", () => {
  const noop = () => {};
  const html = renderToStaticMarkup(
    <NavigationContext.Provider value={{} as NonNullable<ContextType<typeof NavigationContext>>}>
      <BottleForm onCancel={noop} onSubmit={noop} onStepChange={noop} isSubmitting={false} saveError={null} />
    </NavigationContext.Provider>,
  );
  const radios = html.match(/<div(?=[^>]*role="radio")[^>]*>/g) ?? [];
  assert.equal(radios.length, 6);
  ["Rouge", "Blanc", "Rosé", "Pétillant", "Champagne", "Liquoreux"].forEach((label, index) => {
    assert.ok(radios[index].includes(`aria-label="${label}"`));
    assert.match(radios[index], /aria-checked="false"/);
  });
});

test("the wine type outline matches the label color when selected", () => {
  for (const type of ["RED", "WHITE", "PINK", "SPARKLING", "CHAMPAGNE", "SWEET"]) {
    const html = renderToStaticMarkup(
      <WineTypeOption type={type} selected onPress={() => {}} />,
    );
    const [, pill, label] = html.match(/^<div[^>]*>(<div[^>]*>)(<div[^>]*>)/) ?? [];
    assert.ok(pill && label, type);
    const outlineColor = stylesForTag(pill).match(/border-(?:top-)?color:([^;]+)/)?.[1];
    const labelColor = stylesForTag(label).match(/(?:^|;)color:([^;]+)/)?.[1];
    assert.ok(labelColor, type);
    assert.equal(outlineColor, labelColor, type);
  }
});

test("the wine type outline hugs the colored pill inside a 48 dp touch target", () => {
  for (const selected of [false, true]) {
    const html = renderToStaticMarkup(
      <WineTypeOption type="RED" selected={selected} onPress={() => {}} />,
    );
    const [, target, pill, label] = html.match(/^(<div[^>]*>)(<div[^>]*>)(<div[^>]*>)Rouge</) ?? [];
    assert.ok(target && pill && label);
    assert.match(target, new RegExp(`aria-checked="${selected}"`));
    const targetStyle = stylesForTag(target);
    assert.match(targetStyle, /min-height:48px/);
    assert.match(targetStyle, /min-width:48px/);
    assert.doesNotMatch(targetStyle, /border-(?:top-)?color:/);
    const pillStyle = stylesForTag(pill);
    assert.match(pillStyle, /min-height:36px/);
    assert.match(pillStyle, /border-(?:top-)?width:2px/);
    assert.match(pillStyle, /background-color:(?:#e8c4ad|rgba?\(232,196,173)/i);
    if (!selected) {
      assert.match(pillStyle, /border-(?:top-)?color:(?:transparent|rgba\(0,0,0,0(?:\.0+)?\))/i);
    }
    assert.match(stylesForTag(label), /font-size:14px/);
  }
});

test("native interop preserves the primary fill and secondary outline", () => {
  const noop = () => {};
  const primary = controlStyle(renderToStaticMarkup(<Button onPress={noop}>Suivant</Button>));
  const secondary = controlStyle(renderToStaticMarkup(<Button type="secondary" onPress={noop}>Annuler</Button>));
  assert.match(primary, /background-color:(?:#c4522a|rgba?\(196,82,42)/i);
  assert.match(primary, /min-height:48px/);
  assert.match(secondary, /border-(?:top-)?color:(?:#887a56|rgba?\(136,122,86)/i);
});

test("native interop preserves the visible cellar card surface", () => {
  const card = controlStyle(renderCard(completeBottle));
  assert.match(card, /background-color:(?:#fdfaf5|rgba?\(253,250,245)/i);
  assert.match(card, /border-(?:top-)?color:(?:#887a56|rgba?\(136,122,86)/i);
  assert.match(card, /padding(?:-top|-block)?:20px/);
});

test("native interop preserves the width and outline of the home wine tiles", () => {
  const client = new QueryClient();
  client.setQueryData(["bottles", { archived: false }], [completeBottle]);
  const navigation = {} as ComponentProps<typeof HomeScreen>["navigation"];
  const html = renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <SafeAreaProvider initialMetrics={metrics}>
        <NavigationContext.Provider value={navigation}>
          <HomeScreen navigation={navigation} route={{ key: "home", name: "Accueil" }} />
        </NavigationContext.Provider>
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
  const tile = controlStyle(html, "Voir les vins : Rouge");
  assert.match(tile, /width:32%/);
  assert.match(tile, /border-(?:top-)?color:(?:#887a56|rgba?\(136,122,86)/i);
});
