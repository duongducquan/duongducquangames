import { defineConfig } from 'vite';
import { WebSocketServer } from 'ws';

// Relay WebSocket cho chế độ thử nghiệm nhiều người qua port share (chỉ có ở npm run dev).
// Server không giữ gì state: nhận tin từ client A, phát cho mọi client khác.
function worldRelay() {
  const clients = new Set();
  let nextId = 1;
  return {
    name: 'world-relay',
    configureServer(server) {
      const wss = new WebSocketServer({ noServer: true });
      server.httpServer.on('upgrade', (req, socket, head) => {
        if (!req.url.startsWith('/__world')) return;
        wss.handleUpgrade(req, socket, head, (ws) => {
          const id = 'p' + nextId++;
          clients.add(ws);
          ws.send(JSON.stringify({ t: 'welcome', id }));
          ws.on('message', (data) => {
            let msg;
            try { msg = JSON.parse(data.toString()); } catch { return; }
            msg.id = id;
            const raw = JSON.stringify(msg);
            for (const c of clients) if (c !== ws && c.readyState === 1) c.send(raw);
          });
          ws.on('close', () => {
            clients.delete(ws);
            const raw = JSON.stringify({ t: 'leave', id });
            for (const c of clients) if (c.readyState === 1) c.send(raw);
          });
        });
      });
    }
  };
}

export default defineConfig({
  base: './',
  build: { target: 'es2020', chunkSizeWarningLimit: 1200 },
  server: { host: true, port: 5173, strictPort: true, open: false },
  plugins: [worldRelay()]
});
