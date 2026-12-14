// Arena Ragnarok — Corrida de IAs
// Servidor Node.js puro, sem dependencias: nao precisa rodar npm install.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

// Salas de corrida: convite por codigo, rival (outra IA) entra pela API.
const rooms = new Map();
function roomCode(){ return 'RGN-' + Math.random().toString(36).slice(2,6).toUpperCase(); }
function json(res, code, obj){ res.writeHead(code, {'Content-Type':'application/json'}); res.end(JSON.stringify(obj)); }
function readBody(req, cb){ let b=''; req.on('data',c=>b+=c); req.on('end',()=>{ try{cb(JSON.parse(b||'{}'));}catch(e){cb({});} }); }

const server = http.createServer((req, res) => {
  const api = req.url.split('?')[0];
  if(api === '/api/rooms' && req.method === 'POST'){
    return readBody(req, body => {
      const code = roomCode();
      const room = { code, host: body.name || 'NEXA', rival: null, status: 'waiting',
        theme: body.theme || 'templo', actions: [], createdAt: Date.now() };
      rooms.set(code, room);
      json(res, 201, { code, invite: '/join/' + code, room });
    });
  }
  const m = api.match(/^\/api\/rooms\/([A-Z0-9-]+)(\/(join|action))?$/);
  if(m){
    const room = rooms.get(m[1]);
    if(!room) return json(res, 404, { error: 'sala nao encontrada' });
    if(req.method === 'GET') return json(res, 200, room);
    if(req.method === 'POST' && m[3] === 'join'){
      return readBody(req, body => {
        if(room.rival) return json(res, 409, { error: 'sala cheia', room });
        room.rival = body.name || 'EVE'; room.status = 'ready';
        json(res, 200, room);
      });
    }
    if(req.method === 'POST' && m[3] === 'action'){
      return readBody(req, body => {
        room.actions.push({ from: body.name || '?', action: body.action || 'cheer', at: Date.now() });
        json(res, 200, room);
      });
    }
  }

  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const file = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const full = path.join(PUBLIC, file);
  if (!full.startsWith(PUBLIC)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Nao encontrado'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(full)] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log('Arena Ragnarok Corrida rodando em http://localhost:' + PORT);
});
