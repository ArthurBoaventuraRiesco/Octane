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

## Run in Codespaces

```bash
npm install
npm run dev
```

Open port **5173** in the Codespaces Ports panel. Run `npm test` for tests or `npm run build` to build.

## Tech stack

React 18, TypeScript, Vite, Recharts, Lucide. Calculations currently run on the client. A Java/Spring Boot backend, data persistence and improved physics-based models are planned milestones, not yet implemented.

## Roadmap

- [x] V0.1 interactive dyno dashboard
- [x] Preset preparation profiles
- [x] Virtual ECU controls and risk indicator
- [x] Unit tests
- [ ] Spring Boot simulation API
- [ ] PostgreSQL garage / saved builds
- [ ] Torque model calibrated against documented manufacturer curves
- [ ] Advanced thermal / AFR model and telemetry timeline
- [ ] 3D engine visualization

## License

Prototype for educational purposes.
