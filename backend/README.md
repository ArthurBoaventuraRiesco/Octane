# Octane API

Java 21 / Spring Boot 3.5.8. The API is stateless and uses an in-memory educational vehicle catalog. It does not interact with a real vehicle or ECU.

## Run

From the repository root:

    mvn -f backend/pom.xml spring-boot:run

In another terminal, run npm ci and npm run dev. The Vite development proxy routes /api to localhost:8080; the dashboard continues locally if the API is unavailable.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | /api/v1/health | Application status |
| GET | /api/v1/vehicles | Virtual catalog |
| GET | /api/v1/vehicles/{id} | Vehicle details (404 for unknown ID) |
| POST | /api/v1/simulations | Educational dyno result |

Example request body (stock configuration):

    {"vehicleId":"golf","tune":{"boost":0,"fuel":0,"ignition":0,"cooling":50,"intake":false,"exhaust":false,"intercooler":false}}

All fields are required. Input bounds are simulator UI bounds only, not automotive recommendations. Invalid input returns HTTP 400. The response includes peak hp, torque (Nm), gain, estimated acceleration, reliability score, warnings and 13 RPM samples. Curves use the mechanical horsepower conversion from torque and RPM; the torque shape and acceleration are illustrative rather than measured vehicle data.

## Tests

    mvn -f backend/pom.xml test

The tests cover stock peak values across all vehicles, curve consistency, boost behavior, risk warnings, HTTP error responses and successful simulations.

## Persistent garage (v0.3)

The API saves named builds, complete tuning parameters and timestamps. By default it uses a file-backed H2 database in `octane-data/`, relative to the working directory. This keeps builds across restarts without requiring Docker. The test suite uses an isolated in-memory database.

For PostgreSQL 16, run from the repository root:

```bash
docker compose up -d --wait
OCTANE_DB_URL=jdbc:postgresql://localhost:5433/octane OCTANE_DB_USER=octane OCTANE_DB_PASSWORD=octane_dev mvn -f backend/pom.xml spring-boot:run
```

The Compose password is a local development default. Set OCTANE_DB_PASSWORD in your environment to change it before creating the database. The PostgreSQL named volume persists across normal container restarts. Do not remove the volume if you want to keep builds.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/v1/garage | List builds, newest first |
| POST | /api/v1/garage | Save a build (name, vehicleId, tune); returns 201 |
| GET | /api/v1/garage/{id} | Read one build |
| DELETE | /api/v1/garage/{id} | Delete a build; returns 204 |

The garage is a single-user educational prototype with no authentication; do not expose the API publicly. Simulation can run locally without the API, but garage operations require it. These calculations are not validated for real ECU tuning.
