# Wine enrichment and aging duration

Status: first iteration uses a small documented reference list. Automated web enrichment is deferred. Research last checked on 2026-12-02.

The first iteration proposes only the number of years from a vintage to the start of the documented drinking window. The optional value is editable in the Cave step and saved with the bottle. An undocumented wine falls back to manual entry. The initial reference list in the backend covers Monti Garbi 2022. This is a different vintage from the 2018 bottle in the import.

## Existing implementation

The Angular web app already has a [VintageChartService](https://github.com/stephanieremy/bottle-webapp/blob/master/src/app/core/services/vintage-maturity.service.ts). It loads a [static vintage chart](https://github.com/stephanieremy/bottle-webapp/blob/master/public/assets/vintage-chart.json) at startup and looks up a vintage by region and year. The [wine detail screen](https://github.com/stephanieremy/bottle-webapp/blob/master/src/app/features/wine-detail/wine-detail.component.ts) uses the result to show a maturity badge. The chart has 20 region or style categories. The service works without a paid API or an LLM.

An offline comparison against the 28-reference cellar import found 18 matching region-and-year rows with the current keys. The count rose to 19 after mapping the import's `LOIRE_ROUGE` key to the chart's `LOIRE_RED` key. Two of those 19 rows use the irregular-maturity code, which the service maps to unknown. That leaves 17 usable regional signals with the alias applied. The comparison used the import file and the chart, without querying the database.

Use the chart as an interim **regional maturity indication**. Its codes report broad stages, such as early maturity or readiness, without expressing a duration for an individual wine. The asset does not identify its source or reuse terms. Confirm both before copying it into another client or backend. If the chart is shared later, keep one versioned dataset and map missing or irregular entries to unknown. Preserve the distinction between early accessibility and peak drinking when presenting a result.

## Business requirements

- The optional aging estimate proposes **one number of years** from the vintage to the start of the documented drinking window.
- Search using producer, cuvée and vintage. Cross-check appellation and wine type when the source provides them. A different vintage, a similar name or a generic product page is insufficient for a bottle-specific duration.
- Prefer a matching producer technical sheet, then an editorial guide or a retailer with a clearly sourced recommendation. Display the source and let the user accept or edit the suggestion before saving.
- Leave the duration empty if the source only offers a qualitative status, no start date, or conflicting advice. Preserve manually entered values while a lookup is running or when it fails.
- Optionally propose confirmed attributes for fields that are blank. Leave any overwrite to the user. Personal tasting comments remain separate from imported information.

## Sources and pricing

Public prices and product terms can change. Recheck them before subscribing or shipping an integration.

| Source | Published price or access | What it provides |
| --- | --- | --- |
| [Robert Parker Wine Advocate via Liv-ex](https://www.liv-ex.com/liv-ex-launches-new-robert-parker-wine-advocate-api-just-in-time-for-en-primeur/) | Liv-ex membership required. No public API price located. | Drinking windows by wine and vintage. Request a quote, exact-match coverage on the cellar sample and confirmation of usage rights before considering a subscription. |
| [Guide Hachette des Vins](https://www.hachette-vins.com/offer/premium/abonnement/) | €17.99 for one year of digital access to the latest edition. No documented public API located. | Selected public [wine pages](https://www.hachette-vins.com/guide-vins/les-vins/dom-de-la-garde-2024-2026-1/202692894/) include dated recommendations. Its [terms](https://www.hachette-vins.com/mentions-legales/) limit site use and reproduction. Confirm reuse rights before a systematic or distributed integration. |
| [vin.co Pro](https://cdn.vin.co/about/tarifs.php) | €199 per month, equivalent to €2,388 on the published annual contract. The plan is for publishing a producer's own catalogue. | [Product API](https://vindotco.zendesk.com/hc/fr/articles/4410296735250-GetWineByVincod) supports a free-text cellaring field. Cross-catalogue access for a cellar app is unconfirmed. |
| [OpenAI web search](https://developers.openai.com/api/docs/pricing) | $10 per 1,000 web-search calls, plus applicable model tokens. | At one search call per wine, the 28-wine pilot would cost $0.28 for search calls. Measure the actual number of calls and tokens. API billing is [separate from ChatGPT](https://help.openai.com/en/articles/9039756-billing-settings-in-chatgpt-vs-platform). |

## Technical proposal

1. Add an on-demand lookup to the existing Spring Boot API. The mobile app and web app can share it. Keep provider credentials on the server and send only the wine identity and the attributes needed for matching.
2. Use a small model with a search tool to find a source and extract structured facts. Return the matched identity, source URL, recommendation type, and its original date or duration basis. Validate the response shape and the exact match in the backend.
3. Keep the conversion deterministic. An explicit start year of 2027 for a 2024 vintage gives three years. A source that says “drink now” or uses an unknown reference year yields no numeric suggestion. Treat a reversed date range, conflicting sources and a year earlier than the vintage as invalid or ambiguous.
4. Return a proposal only. The client can prefill the duration for review, then save it with the normal bottle form after confirmation. Attribute any shown suggestion to its source. Use a stable result for no match, ambiguity, timeout and provider errors.
5. Cache matched facts by normalized wine identity and source, subject to the source terms. Limit calls and set a request timeout. Repeated taps should reuse an in-flight or cached result rather than starting duplicate paid searches.

## Validation before implementation

Run a pilot outside the app on the 28 inventory references. Count exact wine-and-vintage matches, documented numeric durations, qualitative-only results, conflicting or missing results, and cost per usable result. Review a few sample cases manually, including an alternate vintage, “drink now”, a missing cuvée, and two sources that disagree.

The [Bourgogne wine board](https://www.vins-bourgogne.fr/conseils-et-degustation/choisir-et-servir-mon-vin/les-millesimes/quand-puis-je-deboucher-mon-vin%2C3416%2C17531.html) provides useful regional context. The [WSET guidance](https://www.wsetglobal.com/news-insights/insight-opinion/why-do-we-age-wine/) describes additional factors that affect aging, including acidity, tannin and flavour intensity. These sources help explain why a regional status should stay advisory and why colour and vintage alone cannot justify a duration.
