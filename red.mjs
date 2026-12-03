// ============================================================================
// Servidor multijugador del juego (en memoria, sin dependencias).
// Sala de jugadores, chat y estructuras compartidas.
// Transporte HTTP con sondeo largo: funciona detrás de proxies y sin WebSockets.
//   POST /net/join   { room, id, name, char, structs }  → { id, seq, players, structs }
//   POST /net/msg?room=&id=   { t: 'state' | 'chat' | 'name' | 'build' | 'unbuild', ... }
//   POST /net/leave?room=&id=
//   GET  /net/poll?room=&id=&since=  → { seq, msgs }  (espera hasta 9 s si no hay novedades)
// ============================================================================
import { STRUCTURES } from './estructuras.mjs';

const MAX_PLAYERS = 12, MAX_STRUCTS = 400, LOG_SIZE = 500, POLL_MS = 9000, TIMEOUT_MS = 25000, MAX_BODY = 65536;
const rooms = new Map();
const waiters = new Set();

const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
const num = (v, lim = 1e5) => (typeof v === 'number' && isFinite(v) ? Math.max(-lim, Math.min(lim, v)) : null);
const validId = (s) => typeof s === 'string' && /^[A-Za-z0-9_-]{6,40}$/.test(s);
const roomName = (s) => clean(s, 24).toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'mundo';
const structKey = (id, lid) => id + ':' + (lid | 0);

function getRoom(name, create) {
  let r = rooms.get(name);
  if (!r && create) { r = { name, players: new Map(), structs: new Map(), log: [], seq: 0 }; rooms.set(name, r); }
  return r || null;
}

function push(room, msg) {
  room.seq++;
  msg.seq = room.seq;
  room.log.push(msg);
  if (room.log.length > LOG_SIZE) room.log.splice(0, room.log.length - LOG_SIZE);
  for (const w of [...waiters]) if (w.room === room && w.since < room.seq) w.send();
}

function json(res, code, obj) {
  if (res.writableEnded) return;
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function body(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(new Error('body')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function publicPlayer(pl) { return { id: pl.id, name: pl.name, char: pl.char, ...(pl.state || {}) }; }

function structFrom(id, s) {
  if (!s || !STRUCTURES[s.type] || num(s.x) === null || num(s.z) === null) return null;
  const o = { uid: structKey(id, s.lid), owner: id, type: s.type, x: num(s.x), z: num(s.z), rot: num(s.rot, 7) || 0 };
  return o;
}

function removePlayer(room, id) {
  const pl = room.players.get(id);
  if (!pl) return;
  room.players.delete(id);
  push(room, { t: 'leave', id, name: pl.name });
}

export async function handleNet(req, res, url) {
  const p = url.pathname;
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
  const q = url.searchParams;

  if (p === '/net/poll' && req.method === 'GET') {
    const room = getRoom(roomName(q.get('room')), false);
    const pl = room && room.players.get(q.get('id'));
    if (!pl) { json(res, 200, { error: 'unknown' }); return; }
    pl.last = Date.now();
    const since = Math.max(0, q.get('since') | 0);
    const w = { room, since, res, done: false, timer: null };
    w.send = () => {
      if (w.done) return;
      w.done = true; clearTimeout(w.timer); waiters.delete(w);
      json(res, 200, { seq: room.seq, msgs: room.log.filter((m) => m.seq > since) });
    };
    if (room.seq > since) { w.send(); return; }
    w.timer = setTimeout(w.send, POLL_MS);
    waiters.add(w);
    res.on('close', () => { w.done = true; clearTimeout(w.timer); waiters.delete(w); });
    return;
  }

  if (req.method !== 'POST') { json(res, 405, { error: 'method' }); return; }
  let data;
  try { data = JSON.parse((await body(req)) || '{}'); } catch (e) { json(res, 400, { error: 'json' }); return; }
  if (!data || typeof data !== 'object') { json(res, 400, { error: 'json' }); return; }

  if (p === '/net/join') {
    const id = data.id;
    if (!validId(id)) { json(res, 400, { error: 'id' }); return; }
    const room = getRoom(roomName(data.room), true);
    if (!room.players.has(id) && room.players.size >= MAX_PLAYERS) { json(res, 200, { error: 'full' }); return; }
    const pl = room.players.get(id) || { id, state: null };
    pl.name = clean(data.name, 16) || 'Viajero';
    pl.char = clean(data.char, 16);
    pl.last = Date.now();
    room.players.set(id, pl);
    for (const s of Array.isArray(data.structs) ? data.structs.slice(0, MAX_STRUCTS) : []) {
      const o = structFrom(id, s);
      if (!o) continue;
      if (room.structs.has(o.uid)) { room.structs.set(o.uid, o); continue; }
      if (room.structs.size >= MAX_STRUCTS) continue;
      room.structs.set(o.uid, o);
      push(room, { t: 'build', id, uid: o.uid, owner: id, s: o });
    }
    push(room, { t: 'join', id, name: pl.name, char: pl.char });
    json(res, 200, { id, seq: room.seq, players: [...room.players.values()].map(publicPlayer), structs: [...room.structs.values()] });
    return;
  }

  if (p === '/net/leave') {
    const room = getRoom(roomName(q.get('room')), false);
    if (room) removePlayer(room, q.get('id'));
    json(res, 200, { ok: true });
    return;
  }

  if (p === '/net/msg') {
    const room = getRoom(roomName(q.get('room')), false);
    const pl = room && room.players.get(q.get('id'));
    if (!pl) { json(res, 200, { error: 'unknown' }); return; }
    pl.last = Date.now();
    switch (data.t) {
      case 'state': {
        const st = {};
        for (const k of ['x', 'y', 'z', 'yaw', 'sp']) { const v = num(data[k]); if (v === null) { json(res, 400, { error: 'state' }); return; } st[k] = v; }
        st.f = (data.f | 0) & 31;
        st.tool = typeof data.tool === 'string' && data.tool.length < 40 ? data.tool : null;
        st.lvl = Math.max(1, Math.min(99, data.lvl | 0));
        if (typeof data.char === 'string') pl.char = clean(data.char, 16);
        const name = clean(data.name, 16);
        if (name) pl.name = name;
        pl.state = st;
        push(room, { t: 'state', id: pl.id, ...st, char: pl.char, name: pl.name });
        break;
      }
      case 'chat': {
        const text = clean(data.text, 200);
        if (text) push(room, { t: 'chat', id: pl.id, name: pl.name, text });
        break;
      }
      case 'name': {
        const name = clean(data.name, 16);
        if (name) { pl.name = name; push(room, { t: 'name', id: pl.id, name }); }
        break;
      }
      case 'build': {
        const o = structFrom(pl.id, data);
        if (!o) { json(res, 400, { error: 'build' }); return; }
        const known = room.structs.has(o.uid);
        if (!known && room.structs.size >= MAX_STRUCTS) { json(res, 200, { error: 'full' }); return; }
        room.structs.set(o.uid, o);
        push(room, { t: 'build', id: pl.id, uid: o.uid, owner: pl.id, s: o });
        break;
      }
      case 'unbuild': {
        const uid = structKey(pl.id, data.lid);
        const o = room.structs.get(uid);
        if (o && o.owner === pl.id) { room.structs.delete(uid); push(room, { t: 'unbuild', id: pl.id, uid }); }
        break;
      }
      default: json(res, 400, { error: 'type' }); return;
    }
    json(res, 200, { ok: true });
    return;
  }

  json(res, 404, { error: 'notfound' });
}

// Jugadores que dejan de sondear durante 25 s se consideran desconectados
setInterval(() => {
  const now = Date.now();
  for (const room of rooms.values()) for (const pl of [...room.players.values()]) if (now - pl.last > TIMEOUT_MS) removePlayer(room, pl.id);
}, 5000).unref();
