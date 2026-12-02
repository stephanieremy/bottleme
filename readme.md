# 🍷 BottleMe

BottleMe is a React Native app for managing a personal wine cellar. It connects to a self-hosted Spring Boot REST API backed by MongoDB Atlas.

## What you can do

- Browse the cellar, filter by wine type, and view archived bottles.
- Add a bottle in three steps: identity, cellar details, and tasting comments.
- Enter an optional aging duration in the cellar step. The estimate button suggests a duration when the backend has a documented match for the wine and vintage.
- View tasting comments, update the remaining stock, and archive a bottle by setting its quantity to zero.

## Design

- [Interactive mobile demo](https://www.figma.com/proto/Ey2tcwDSi6xACE0dutCjIT/Untitled?page-id=362%3A581&node-id=362-582&starting-point-node-id=362%3A582&scaling=scale-down&content-scaling=fixed)
- [Scrollable design system](https://www.figma.com/proto/Ey2tcwDSi6xACE0dutCjIT/Untitled?page-id=0%3A1&node-id=52-528&starting-point-node-id=52%3A528&scaling=scale-down-width&content-scaling=fixed)

## Related repositories

| Project | Repository |
| --- | --- |
| Backend (Java and Spring Boot) | [bottle-backend](https://github.com/stephanieremy/bottle-backend) |
| Web app (Angular) | [bottle-webapp](https://github.com/stephanieremy/bottle-webapp) |

See [Wine enrichment and aging duration](docs/wine-enrichment.md) for the estimation rules, coverage, and research notes.

## Development

Use Node.js 22, matching CI. For a local Android or iOS build, set up the Android SDK or Xcode respectively. Point the app at the intended backend in [`constants/api.ts`](constants/api.ts).

```sh
npm ci
npm start
```

Use `npm run android` or `npm run ios` to build and run locally, and `npm run web` for the web development target. The app uses Expo and TypeScript, with React Query for server state.

Run the display and API client tests with `npm test`. Run the TypeScript checks with `npx tsc --noEmit`.

## Android preview

GitHub Actions starts the internal Android APK build on pushes to `main`, using the `preview` profile in [`eas.json`](eas.json). Download the APK for the desired commit from the [Expo builds page](https://expo.dev/accounts/fratouflou/projects/Bottle/builds).
