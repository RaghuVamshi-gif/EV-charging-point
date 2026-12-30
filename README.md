# Voltline | EV charging and trip planning

[![Voltline CI](https://github.com/RaghuVamshi-gif/EV-charging-point/actions/workflows/ci.yml/badge.svg)](https://github.com/RaghuVamshi-gif/EV-charging-point/actions/workflows/ci.yml)

**[Open live demo](https://voltline-ev.netlify.app/)** — guest mode, no live payments or charger availability guarantees.

React, TypeScript, Vite and optional Supabase authentication. Includes a 22-variant vehicle catalog, real mapped charging locations, a vehicle garage and route estimates. Station navigation opens Google Maps; mapped station data is sourced from OpenStreetMap.

**Validation:** 32 automated model tests and seven browser smoke scripts. GitHub Actions checks the locked install, unit tests, production guest build and seven browser smoke scripts without connecting to a live Supabase project. Browser smoke-test instructions are below.

This is a code bundle for EV Charging Mobile App. The original project is available at https://www.figma.com/design/YYq12DrRXAb5dyjVtLsEXi/EV-Charging-Mobile-App.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

## Trip planner

The distance-only EV model estimates energy, ideal charging-stop distances, duration and cost using editable assumptions. It is a simulation, not a route or charger availability service. Use `npm test` to run the model tests.

## Route-aware charging map

Choose a sample Bengaluru–Mysuru or Bengaluru–Hyderabad road route. The map uses a dated OpenStreetMap snapshot and OSRM road geometry; recommended candidates are estimates, not confirmations of charger availability. See src/app/map-data/README.md for attribution and data licensing.

For the browser smoke test, start the dev server first. Run `npx playwright install chromium` once (or set `PLAYWRIGHT_BROWSER_EXECUTABLE` to a locally installed compatible browser), then `npm run test:browser`.

## Driver dashboard

Garage, active vehicle, saved trips, favourite public map locations, and simulated charging history are stored locally in the browser. Guest data stays on the device, and real accounts use a separate cloud library. No real payment information is stored. Vehicle energy assumptions flow into both planners.

### Dashboard previews

![Desktop dashboard](docs/dashboard-preview.png)

[Mobile dashboard preview](docs/dashboard-mobile-preview.png)

## Real charger finder and welcome

Find Chargers now queries the included OSM location snapshot with city, radius, search, access and connector-data filters. It displays real mapped points but never asserts live availability or price. The fictional charging/payment flow is accessible separately through Open charging simulator. When configured, real Create Account and Sign In are primary actions, separate from the optional fictional onboarding preview. Try Demo requires no password or real account.

[Welcome page preview](docs/welcome-desktop.png) · [Charger finder preview](docs/charger-finder-desktop.png) · [Mobile charger finder](docs/charger-finder-mobile.png)

## Vehicle catalog

Includes 22 India-market car and scooter battery variants with direct manufacturer links. Select during onboarding or add/edit in the garage; both planners prefill the selected EV's nominal battery and editable energy-use/average-power assumptions. Scooter trips use distance-only estimates rather than car road routes. Confirm real usable capacity, charger compatibility and network status before travel.

## Custom road routes

Choose public city centres or custom coordinates within the India region. A user-triggered request queries the OSRM public demo router and can optionally retrieve mapped charging points from Overpass. The app combines them with the included snapshot; network failures clearly show the included sample and never let a stale custom route be saved. This is a low-volume portfolio demonstration, not a production routing service or live charger status feed.

## Optional cloud user accounts

The application supports real Supabase email/password authentication and per-user cloud libraries. Use a dedicated Voltline project, apply supabase/schema.sql, and set the two public environment variables from .env.example. Do not use a service-role key. Configure exact localhost and published URL Auth redirects, keep email confirmation enabled, and configure SMTP for public signup. Guest demo remains available without cloud credentials. Cloud libraries are isolated by RLS and revision-checked updates. Guest data is not automatically uploaded or merged. After email confirmation, select Sign in with the same email and password. The new-account lifecycle test uses intercepted test responses only; no real registration messages are sent. With environment variables configured and the development server running, run `npm run test:account` for signup/login, sync, reload, logout and guest separation.

## Portfolio release features

Route ranking compares fewest stops, estimated time and estimated cost on the selected route while maintaining reserve. Detour costs and times use user-entered average power and tariff, not live operator pricing. Monthly dashboard charts use recorded simulated sessions, not invented activity. In Find chargers, Refresh mapped stations requests public OpenStreetMap points within 25 km from the chosen city centre via Overpass, with a per-city cooldown; actual occupied/free ports are not provided. Account recovery uses Supabase resetPasswordForEmail and PASSWORD_RECOVERY handling; actual messages depend on SMTP and exact redirect URL settings. The mobile touch test covers dashboard edit scrolling, chart controls, city refresh and route priorities.

