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
