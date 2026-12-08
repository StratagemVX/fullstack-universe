import http from 'node:http';
import { WebSocketServer } from 'ws';
import { createApp } from './app.js';
import { createDatabase } from './db.js';

const PORT = Number(process.env.PORT || 4000);
const DB_PATH = process.env.DB_PATH || './api-universe.sqlite';

const db = createDatabase(DB_PATH);
const app = createApp(db);
const server = http.createServer(app);

const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'welcome', message: 'Connected to API Universe WS /ws (RFC 6455)' }));
  ws.on('message', (raw) => {
    ws.send(JSON.stringify({ type: 'echo', data: raw.toString(), ts: Date.now() }));
  });
});

server.listen(PORT, () => {
  console.log(`API Universe backend listening on http://localhost:${PORT}`);
});
