# AI-Powered Infrastructure Resilience System (Sierra Leone)

## Overview
A full-stack platform for monitoring bridges, roads, and dams in real-time, using AI for risk prediction and Blockchain for immutable audit trails.

## Project Structure
- `/frontend`: Next.js dashboard with Recharts and Leaflet.
- `/backend`: Node.js/Express API with Socket.io and Ethers.js.
- `/smart-contracts`: Solidity contracts for logging and funding.
- `/iot-simulator`: Script to simulate real-time sensor data.
- `/ai-models`: FastAPI stub for risk prediction logic.

## Getting Started

### 1. Smart Contracts
```bash
cd smart-contracts
npm install
npx hardhat compile
# Deploy to Polygon Mumbai/Amoy or local Hardhat node
npx hardhat run scripts/deploy.js --network <network>
```

### 2. Backend
- Create a `.env` file in `/backend` with:
  - `PORT=5000`
  - `RPC_URL=<Your_RPC_URL>`
  - `PRIVATE_KEY=<Your_Private_Key>`
  - `CONTRACT_ADDRESS=<Deployed_Contract_Address>`
```bash
cd backend
npm install
npm start
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. IoT Simulator
```bash
cd iot-simulator
npm install
node index.js
```

## Core Features
- **Smart Dashboard**: Real-time status, risk levels, and charts.
- **Predictive AI**: Automatically identifies critical risks and triggers blockchain logs.
- **Blockchain Audit**: Immutable logs for maintenance and critical alerts.
- **Microgrid Monitoring**: Tracks solar and battery status for resilience.
- **Digital Twin**: Simulations for climate impact.

## Low-Bandwidth Strategies
- **WebSocket/MQTT**: Minimal data payloads for real-time updates.
- **Caching**: LocalStorage and Service Workers for offline/intermittent support.
- **Aggregated Updates**: Batching sensor data to reduce request frequency.
