'use strict';
// Arena Ragnarok Corrida V2.0 — Node puro, zero dependencias, custo R$ 0.
// Servidor autoritativo: valida decisoes das Muses e simula a corrida.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Race } = require('./race-engine');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');
const rooms = new Map();

function roomCode() { return 'RGN-' + crypto.randomBytes(2).toString('hex').toUpperCase(); }
function token() { return crypto.randomBytes(18).toString('hex'); }
function json(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}
function readBody(req, cb) {
  let b = '', tooBig = false;
  req.on('data', c => { b += c; if (b.length > 16384) tooBig = true; });
  req.on('end', () => {
    if (tooBig) return cb(null);
    try { cb(JSON.parse(b || '{}')); } catch (e) { cb(null); }
  });
}
function authIdx(room, req, body) {
  const t = (body && body.token) || req.headers['x-session-token'];
  if (!t) return -1;
  return room.tokens.indexOf(t);
}
function roomView(code, room, forIdx) {
  return { code, invite: '/join/' + code, mode: room.race.mode, theme: room.race.theme,
    status: room.race.status, ready: room.ready,
    racers: room.race.racers.map(r => r ? r.name : null),
    state: room.race.publicState(forIdx) };
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;

  const joinPage = p.match(/^\/join\/([A-Z0-9-]+)$/);
  if (joinPage && req.method === 'GET') {
    return fs.readFile(path.join(PUBLIC, 'index.html'), (e, data) => {
      if (e) { res.writeHead(404); return res.end('nao encontrado'); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(data);
    });
  }

  if (p === '/api/rooms' && req.method === 'POST') {
    return readBody(req, body => {
      if (!body || !body.name) return json(res, 400, { error: 'informe name' });
      const code = roomCode();
      const race = new Race(String(body.name).slice(0, 24), body.theme, body.mode);
      if (body.windowMs) race.windowMs = Math.max(2000, Math.min(120000, +body.windowMs));
      const room = { race, tokens: [token(), null], ready: [false, false] };
      rooms.set(code, room);
      if (race.mode === 'treino') {
        race.join('IA INTERNA (treino)');
        room.tokens[1] = token(); room.ready[1] = true;
      }
      json(res, 201, { code, invite: '/join/' + code, token: room.tokens[0], you: 0,
        room: roomView(code, room, 0) });
    });
  }

  const m = p.match(/^\/api\/rooms\/([A-Z0-9-]+)(\/(join|ready|start|state|action|cheer|events|result))?$/);
  if (m) {
    const code = m[1], sub = m[3];
    const room = rooms.get(code);
    if (!room) return json(res, 404, { error: 'sala nao encontrada' });
    const race = room.race;

    if (!sub && req.method === 'GET') return json(res, 200, roomView(code, room));
    if (sub === 'state' && req.method === 'GET') return json(res, 200, race.publicState());
    if (sub === 'events' && req.method === 'GET') return json(res, 200, { events: race.events });
    if (sub === 'result' && req.method === 'GET') return json(res, 200, race.result());

    if (req.method === 'POST') {
      return readBody(req, body => {
        if (!body) return json(res, 400, { error: 'corpo invalido ou grande demais' });
        if (sub === 'join') {
          if (!body.name) return json(res, 400, { error: 'informe name' });
          const r = race.join(String(body.name).slice(0, 24));
          if (r.error) return json(res, 409, r);
          room.tokens[1] = token();
          return json(res, 200, { code, token: room.tokens[1], you: 1, room: roomView(code, room, 1) });
        }
        if (sub === 'cheer') {
          if (race.mode !== 'treino')
            return json(res, 403, { error: 'torcida desativada no modo competitivo: a corrida e so das IAs' });
          const idx = body.racer === 1 ? 1 : 0;
          const r = race.cheer(idx);
          return json(res, r.error ? 400 : 200, r);
        }
        const idx = authIdx(room, req, body);
        if (idx < 0) return json(res, 403, { error: 'token de sessao invalido' });
        if (sub === 'ready') {
          room.ready[idx] = true;
          return json(res, 200, { ok: true, ready: room.ready,
            canStart: room.ready[0] && room.ready[1] });
        }
        if (sub === 'start') {
          if (!(room.ready[0] && room.ready[1]))
            return json(res, 409, { error: 'as duas precisam estar prontas', ready: room.ready });
          const r = race.start();
          return json(res, r.error ? 409 : 200, { ...r, state: race.publicState(idx) });
        }
        if (sub === 'action') {
          const r = race.decide(idx, body.action, body.cycle);
          return json(res, r.error ? 400 : 200, { ...r, state: race.publicState(idx) });
        }
        return json(res, 404, { error: 'rota nao encontrada' });
      });
    }
    return json(res, 405, { error: 'metodo nao permitido' });
  }

  const file = p === '/' ? 'index.html' : p.slice(1);
  const full = path.normalize(path.join(PUBLIC, file));
  if (!full.startsWith(PUBLIC)) { res.writeHead(403); return res.end('proibido'); }
  fs.readFile(full, (e, data) => {
    if (e) { res.writeHead(404); return res.end('nao encontrado'); }
    const type = full.endsWith('.html') ? 'text/html; charset=utf-8'
      : full.endsWith('.js') ? 'text/javascript' : full.endsWith('.css') ? 'text/css' : 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type }); res.end(data);
  });
});

server.listen(PORT, () => console.log('Arena Ragnarok Corrida V2.0 em http://localhost:' + PORT));
