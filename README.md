# Wingo Game API Project

## Setup
1. Extract the zip file.
2. Run `npm install`
3. Copy `.env.example` to `.env` and update your MySQL credentials.
4. Run `npm start`

## API Endpoints
- `POST /api/wingo/total-join` — body: `{ "typeid": "1" }` (`1`=1m, `2`=3m, `3`=5m, `4`=10m)
- `GET  /api/wingo/stats` — Wingo win/loss totals (Admin cookie required)
- `POST /api/wingo/admin/preview-result` — Preview next winning number in the last 10 seconds (Admin cookie required)
- `POST /api/wingo/admin/set-result` — Manually set next winning number `0-9` (Admin cookie required)
