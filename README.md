# Crabboil.ai Backend API

## Overview
A provisioning API for deploying AI instances with Clawdbot, Ollama, and custom skills.

## Endpoints
- `POST /api/deploy`: Deploy a new AI instance
- `GET /api/deploy/:instanceId`: Check deployment status
- `GET /api/models`: List available Ollama models

## Setup
1. Clone the repository
2. Run `npm install`
3. For development: `npm run dev`
4. To build: `npm run build`
5. To start: `npm start`

## Environment
- Node.js
- Express
- TypeScript

## Mock Features
- Simulated server setup (5-10s delay)
- JSON file-based deployment tracking
- Basic input validation