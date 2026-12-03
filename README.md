# Full-Stack Web Development & Testing Lab Experiments (`v1.0.0`)

![Version](https://img.shields.io/badge/version-v1.0.0-blue)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.1-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/Mongoose-ODM-47A248?logo=mongodb&logoColor=white)
![Docker Hardened](https://img.shields.io/badge/Docker-NonRoot%20ReadOnly-2496ED?logo=docker&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

Production-hardened Woxsen University Full-Stack Web & Testing Lab portfolio featuring interactive sub-modules for Express/EJS Routing (`Experiment-01`), Mongoose Schema Validation (`Experiment-02`), MERN React/Node SPA Integration (`Experiment-07-08`), and a unified Node 22 + Express 5 + Zod + SQLite WAL Lab Hub workbench.

## Live Demo & Screenshot

![Full-Stack Web Lab Hub](docs/screenshot.png)

![Full-Stack Web Lab Hub Interactive Demo](docs/demo.gif)

## Architecture Flow

```mermaid
flowchart LR
    A[Unified FullStack Lab CSP Workbench] -->|Exp 01 Render| B[Express 5 & EJS Router API]
    A -->|Exp 02 Even-Age Guard| C[Zod Schema & Mongoose Validation]
    A -->|Exp 07-08 Contact Sync| D[MERN Dispatch Endpoint]
    B --> E[(SQLite WAL fullstack_lab.db)]
    C --> E
    D --> E
```

## Laboratory Modules & Quick Start

| Experiment | Directory | Verification |
|---|---|---|
| **Root Unified Hub** | `src/`, `public/`, `server.js` | Interactive multi-experiment API & SQLite WAL console |
| **Experiment 01** | [Experiment-01_Express_Routing_and_EJS_Views](./Experiment-01_Express_Routing_and_EJS_Views) | Modular Express router & EJS templates |
| **Experiment 02** | [Experiment-02_MongoDB_Mongoose_CRUD](./Experiment-02_MongoDB_Mongoose_CRUD) | Env-configured `MONGO_URI` CRUD + `node --test` schema check |
| **Experiment 07-08** | [Experiment-07-08_MERN_React_Node_Integration](./Experiment-07-08_MERN_React_Node_Integration) | React 19 + Vite SPA + Express route tests |

### Local Server & Tests

```bash
npm ci
cp .env.example .env
# Populate LAB_API_KEY and SESSION_SECRET in .env
set -a && source .env && set +a

npm test
npm start
```

### Hardened Docker & Compose

```bash
cp .env.example .env
docker compose up --build -d
```

Or standalone `docker run`:

```bash
docker build -t fullstack-web-lab-hub:v1.0.0 .
docker run -d \
  --read-only \
  --user 1000:1000 \
  --cap-drop=ALL \
  --tmpfs /tmp:rw,noexec,nosuid,size=64m \
  -v lab_data:/app/data \
  --env-file .env \
  -p 8097:8097 \
  fullstack-web-lab-hub:v1.0.0
```

### Kubernetes, Render & VM

- Kubernetes manifests: `kubectl apply -f k8s/deployment.yaml`
- Render Blueprint: `render.yaml`
- Ubuntu systemd bootstrap: `deploy/vm/bootstrap.sh`

## License

Released under the [MIT License](LICENSE).
