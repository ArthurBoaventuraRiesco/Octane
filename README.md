# OCTANE — Automotive Engineering Simulator

Interactive educational car preparation and ECU remapping simulator. Modify a virtual engine's boost, fuel trim, ignition, cooling and hardware to explore estimated power delivery and reliability.

> **Safety:** This is a fictional educational model. Horsepower, torque, 0–100 km/h and reliability estimates are approximate and **not validated**. Octane does not read, write or flash real ECUs. Do not use any displayed values to calibrate a real vehicle.

## Features

- Four virtual platforms: VW Golf GTI, Honda Civic Si, Toyota Supra GR and Toyota Corolla 2.0.
- Original, Stage 1, Stage 2 and Stage 3 preparation profiles.
- Interactive dyno power curve comparing stock and tuned configurations.
- Virtual ECU controls for boost, fuel trim, ignition advance and cooling.
- Intake, exhaust and intercooler upgrades.
- Reliability indicator, risk warnings and JSON setup export.
- Responsive dashboard and unit tests.
- Persistent vehicle garage: save, load and delete named builds with the API.

## Run in Codespaces

```bash
npm ci
npm run dev
```

Open port **5173** in the Codespaces Ports panel. Run `npm test` for tests or `npm run build` to build.

## Tech stack

React 18, TypeScript, Vite, Recharts, Lucide. Java 21 / Spring Boot 3 provides a versioned REST API; React uses it when available and falls back to local calculations. See [backend/README.md](backend/README.md) for startup, API and test instructions. Saved builds persist in an H2 file by default, with optional PostgreSQL via Docker Compose. Calibrated vehicle models remain planned.

## Engineering lab (v0.4)

- **ECU maps:** five load levels and eight RPM points showing simulated fuel, ignition and additional boost corrections. Select a cell to inspect all three values; the dashboard controls update the maps.
- **Telemetry:** replay a synthetic 12-second full-load dyno sweep with temperature, AFR, boost and a bounded stress index. Cooling and intercooler options affect the virtual thermal response.
- **Comparison:** compare power, torque, 0–100 time and reliability against a preset or capture a temporary reference build before tuning. Garage provides persistent storage.

The additional engineering models run locally in TypeScript, not on the Java API. All corrections and telemetry are illustrative, not absolute ECU tables, actual sensor measurements, or validated component wear predictions. Never use the outputs to program a real vehicle.

## Roadmap

- [x] V0.1 interactive dyno dashboard
- [x] Preset preparation profiles
- [x] Virtual ECU controls and risk indicator
- [x] Unit and API integration tests
- [x] Spring Boot simulation API
- [x] PostgreSQL garage / saved builds
- [ ] Torque model calibrated against documented manufacturer curves
- [x] Initial thermal / AFR model and telemetry timeline (synthetic)
- [x] Virtual ECU correction maps and build comparison
- [ ] Validate physical models against measured telemetry
- [ ] 3D engine visualization

## License

Prototype for educational purposes.
