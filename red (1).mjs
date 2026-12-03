// src/data/structures.js
var STRUCTURES = {
  hoguera: { name: "Hoguera", icon: "\u{1F525}", cost: { palo: 4, piedra: 4 }, size: [2.2, 2.2], hp: 80, station: "fuego", light: 2.2, desc: "Cocina, calienta e ilumina. Descansa junto al fuego." },
  refugio: { name: "Refugio", icon: "\u26FA", cost: { madera: 6, fibra: 8, palo: 4 }, size: [3.8, 3.8], hp: 150, shelter: true, respawn: true, desc: "Duerme hasta el amanecer y reaparece aqu\xED." },
  almacen: { name: "Almac\xE9n", icon: "\u{1F4E6}", cost: { madera: 12, piedra: 6, palo: 4 }, size: [3.2, 2.6], hp: 220, storage: true, desc: "Guarda objetos (30 casillas)." },
  taller: { name: "Taller", icon: "\u{1F528}", cost: { madera: 8, piedra: 4, palo: 4 }, size: [2.8, 2], hp: 160, station: "taller", desc: "Fabrica herramientas, armas y armaduras." },
  muro: { name: "Muro", icon: "\u{1F9F1}", cost: { madera: 3, piedra: 2 }, size: [4, 0.8], hp: 260, wall: true, desc: "Bloquea el paso a las criaturas." },
  farol: { name: "Farol", icon: "\u{1F3EE}", cost: { palo: 2, resina: 1, piedra: 1 }, size: [0.8, 0.8], hp: 60, light: 1.6, desc: "Ilumina la zona de noche." },
  trampa: { name: "Trampa de estacas", icon: "\u2699\uFE0F", cost: { palo: 4, piedra: 2 }, size: [2, 2], hp: 100, trap: true, desc: "Da\xF1a a las criaturas hostiles que la pisan." },
  horno: { name: "Horno", icon: "\u2668\uFE0F", cost: { piedra: 14, arcilla: 6 }, size: [2.6, 2.6], hp: 240, station: "horno", desc: "Funde minerales y cuece ladrillos." },
  casa: { name: "Casa", icon: "\u{1F3E0}", cost: { madera: 25, piedra: 15, fibra: 10, cuero: 4 }, size: [6, 5], hp: 400, shelter: true, respawn: true, storage: true, req: { level: 6 }, desc: "Refugio completo con almac\xE9n." },
  torre: { name: "Torre centinela", icon: "\u{1F5FC}", cost: { madera: 14, piedra: 10, lingote_hierro: 2, cuerda: 2 }, size: [2.4, 2.4], hp: 300, tower: true, req: { level: 8 }, desc: "Dispara a las criaturas hostiles cercanas." },
  mesa_arcana: { name: "Mesa arcana", icon: "\u2697\uFE0F", cost: { madera_dura: 8, cristal: 3, lingote_hierro: 2 }, size: [2.6, 1.8], hp: 180, station: "arcana", req: { level: 10 }, desc: "Fabrica objetos arcanos y reliquias." }
};
for (const id in STRUCTURES) STRUCTURES[id].id = id;

// src/data/story-bosses.js
var STORY_BOSS_TARGETS = { despertar: [12, 266], esqueleto: [-70, 330], bosque: [-380, 190], lago: [522, 122], cumbres: [-290, -420], ruinas: [88, -445], caldera: [430, -340], altar: [-10, 254], corazon: [-38, 260] };
var STORY_BOSSES = {
  despertar: { name: "Centinela del Despertar", hp: 95, damage: 8, speed: 2.6, radius: 1.25, color: 7314313, glow: 10089436, style: "stone", pattern: "marca" },
  esqueleto: { name: "Vig\xEDa de los Huesos", hp: 180, damage: 11, speed: 3, radius: 1.4, color: 10261891, glow: 15127974, style: "bone", pattern: "onda" },
  bosque: { name: "Ra\xEDz que Recuerda", hp: 270, damage: 14, speed: 3.1, radius: 1.5, color: 4614987, glow: 11593081, style: "wood", pattern: "doble" },
  lago: { name: "Custodia del Cristal", hp: 370, damage: 16, speed: 3.3, radius: 1.5, color: 4619660, glow: 8645375, style: "crystal", pattern: "marca" },
  cumbres: { name: "Guardi\xE1n de la Escarcha", hp: 500, damage: 20, speed: 3.2, radius: 1.65, color: 8495019, glow: 13825279, style: "ice", pattern: "onda" },
  ruinas: { name: "Archivista de Piedra", hp: 650, damage: 23, speed: 3.5, radius: 1.7, color: 7432569, glow: 13674997, style: "stone", pattern: "doble" },
  caldera: { name: "Heraldo de Ceniza", hp: 820, damage: 27, speed: 3.6, radius: 1.8, color: 4800316, glow: 16753503, style: "fire", pattern: "onda" },
  altar: { name: "Eco del Altar", hp: 700, damage: 22, speed: 3.4, radius: 1.7, color: 7428999, glow: 16112811, style: "stone", pattern: "onda" },
  corazon: { name: "El Olvido, Coraz\xF3n del Vac\xEDo", hp: 1300, damage: 32, speed: 4.1, radius: 2.15, color: 3483973, glow: 14984447, style: "void", pattern: "doble" }
};
function createStoryBoss(chapter, x, z, run) {
  const def = Object.hasOwn(STORY_BOSSES, chapter) ? STORY_BOSSES[chapter] : null;
  if (!def) return null;
  return { chapter, run, x, z, hx: x, hz: z, hp: def.hp, maxHp: def.hp, cd: 2.4, windup: 0, circles: [], seq: 0, idle: 0, participants: {} };
}
function stepStoryBoss(b, players, dt) {
  const def = STORY_BOSSES[b.chapter];
  if (!def || b.hp <= 0) return [];
  dt = Math.max(0, Math.min(dt, 0.3));
  const near = players.filter((p2) => p2 && Number.isFinite(p2.x) && Number.isFinite(p2.z) && !(p2.f & 1) && Math.hypot(p2.x - b.hx, p2.z - b.hz) < 36);
  for (const p2 of near) b.participants[p2.id] = true;
  if (!near.length) {
    b.idle += dt;
    return b.idle > 30 ? [{ t: "cancel" }] : [];
  }
  b.idle = 0;
  near.sort((a, c) => Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(c.x - b.x, c.z - b.z));
  const p = near[0], events = [];
  if (b.windup > 0) {
    b.windup -= dt;
    if (b.windup <= 0) {
      const victims = near.filter((q) => !(q.f & 16) && b.circles.some((c) => Math.hypot(q.x - c.x, q.z - c.z) <= c.r + 0.45)).map((q) => q.id);
      events.push({ t: "impact", run: b.run, chapter: b.chapter, circles: b.circles, damage: def.damage, victims });
      b.circles = [];
      b.cd = b.hp < b.maxHp * 0.4 ? 2.1 : 3;
    }
    return events;
  }
  const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz) || 1;
  if (d > def.radius + 2) {
    const move = Math.min(d - def.radius - 2, def.speed * dt);
    b.x += dx / d * move;
    b.z += dz / d * move;
  }
  b.cd -= dt;
  if (b.cd <= 0 && d < 24) {
    b.seq++;
    const ring = { x: Math.round(b.x * 10) / 10, z: Math.round(b.z * 10) / 10, r: 4.2 + def.radius * 0.4 };
    const mark = { x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10, r: 3 + (b.chapter === "corazon" ? 0.6 : 0) };
    b.circles = def.pattern === "doble" ? [ring, mark] : def.pattern === "onda" && b.seq % 2 ? [ring] : [mark];
    b.windup = 1.3;
    events.push({ t: "windup", run: b.run, chapter: b.chapter, circles: b.circles, duration: 1.3 });
  }
  return events;
}
function storyBossSnapshot(b) {
  return { chapter: b.chapter, run: b.run, x: b.x, z: b.z, hx: b.hx, hz: b.hz, hp: b.hp, maxHp: b.maxHp, windup: b.windup, circles: b.circles };
}

// src/systems/story-boss-manager.js
var StoryBossManager = class {
  constructor(broadcast, now = () => Date.now()) {
    this.broadcast = broadcast;
    this.now = now;
    this.bosses = /* @__PURE__ */ new Map();
    this.receipts = /* @__PURE__ */ new Map();
    this.nextRun = 0;
  }
  start(chapter, x, z, player, allowedX, allowedZ) {
    if (!Object.hasOwn(STORY_BOSSES, chapter) || !player || !Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(allowedX) || !Number.isFinite(allowedZ) || Math.hypot(x - allowedX, z - allowedZ) > 50 || !player.state || player.state.f & 1 || Math.hypot(player.state.x - x, player.state.z - z) > 8) return null;
    let b = this.bosses.get(chapter);
    if (!b) {
      b = createStoryBoss(chapter, x, z, `${this.now().toString(36)}-${++this.nextRun}`);
      b.hits = /* @__PURE__ */ new Map();
      b.seen = /* @__PURE__ */ new Map();
      this.bosses.set(chapter, b);
      this.broadcast({ t: "storyBoss", boss: storyBossSnapshot(b) });
    }
    return storyBossSnapshot(b);
  }
  hit(chapter, run, player, amount, source = "player") {
    const b = this.bosses.get(chapter), p = player && player.state;
    if (!b || b.run !== run || !p || p.f & 1 || !Number.isFinite(amount) || amount <= 0 || !["player", "ranged", "aoe"].includes(source)) return false;
    const maxDistance = source === "player" ? 7 : 50;
    if (Math.hypot(p.x - b.x, p.z - b.z) > maxDistance || Math.hypot(p.x - b.hx, p.z - b.hz) > 36) return false;
    const now = this.now(), last = b.hits.get(player.id) || 0;
    if (last && now - last < 160) return false;
    b.hits.set(player.id, now);
    b.seen.set(player.id, now);
    b.hp = Math.max(0, b.hp - Math.min(amount, 250));
    this.broadcast({ t: "storyBoss", boss: storyBossSnapshot(b) });
    return true;
  }
  tick(players, dt) {
    const now = this.now();
    for (const [chapter, b] of this.bosses) {
      const active = players.filter((p) => p.state && Number.isFinite(p.state.x) && Number.isFinite(p.state.z)).map((p) => ({ id: p.id, ...p.state }));
      for (const p of active) if (!(p.f & 1) && Math.hypot(p.x - b.hx, p.z - b.hz) < 36) b.seen.set(p.id, now);
      if (b.hp <= 0) {
        const participants = active.filter((p) => !(p.f & 1) && Math.hypot(p.x - b.hx, p.z - b.hz) < 36 && b.seen.has(p.id)).map((p) => p.id);
        for (const id of participants) {
          const r = this.receipts.get(id) || /* @__PURE__ */ new Map();
          r.set(chapter, { run: b.run, expires: now + 10 * 60 * 1e3 });
          this.receipts.set(id, r);
        }
        this.broadcast({ t: "storyBossDown", chapter, run: b.run, participants });
        this.bosses.delete(chapter);
        continue;
      }
      const events = stepStoryBoss(b, active, dt);
      for (const event of events) {
        if (event.t === "cancel") {
          this.broadcast({ t: "storyBossCancel", chapter, run: b.run });
          this.bosses.delete(chapter);
        } else this.broadcast({ t: "storyBossEvent", event });
      }
      if (this.bosses.has(chapter)) this.broadcast({ t: "storyBoss", boss: storyBossSnapshot(b) });
    }
    for (const [id, receipts] of this.receipts) {
      for (const [chapter, r] of receipts) if (r.expires < now) receipts.delete(chapter);
      if (!receipts.size) this.receipts.delete(id);
    }
  }
  snapshot(id) {
    return { bosses: [...this.bosses.values()].map(storyBossSnapshot), victories: [...this.receipts.get(id) || /* @__PURE__ */ new Map()].filter(([, r]) => r.expires >= this.now()).map(([chapter, r]) => ({ chapter, run: r.run })) };
  }
  acknowledge(id, chapter, run) {
    const receipts = this.receipts.get(id), receipt = receipts && receipts.get(chapter);
    if (receipt && receipt.run === run) {
      receipts.delete(chapter);
      return true;
    }
    return false;
  }
};

// tools/net-server.mjs
var MAX_PLAYERS = 12;
var MAX_STRUCTS = 400;
var LOG_SIZE = 500;
var POLL_MS = 9e3;
var TIMEOUT_MS = 25e3;
var MAX_BODY = 65536;
var rooms = /* @__PURE__ */ new Map();
var waiters = /* @__PURE__ */ new Set();
var clean = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
var num = (v, lim = 1e5) => typeof v === "number" && isFinite(v) ? Math.max(-lim, Math.min(lim, v)) : null;
var validId = (s) => typeof s === "string" && /^[A-Za-z0-9_-]{6,40}$/.test(s);
var roomName = (s) => clean(s, 24).toLowerCase().replace(/[^a-z0-9_-]/g, "") || "mundo";
var structKey = (id, lid) => id + ":" + (lid | 0);
function getRoom(name, create) {
  let r = rooms.get(name);
  if (!r && create) {
    r = { name, players: /* @__PURE__ */ new Map(), structs: /* @__PURE__ */ new Map(), log: [], seq: 0 };
    r.storyBosses = new StoryBossManager((m) => push(r, m));
    rooms.set(name, r);
  }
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
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}
function body(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error("body"));
        req.destroy();
      } else chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}
function publicPlayer(pl) {
  return { id: pl.id, name: pl.name, char: pl.char, ...pl.state || {} };
}
function structFrom(id, s) {
  if (!s || !STRUCTURES[s.type] || num(s.x) === null || num(s.z) === null) return null;
  const o = { uid: structKey(id, s.lid), owner: id, type: s.type, x: num(s.x), z: num(s.z), rot: num(s.rot, 7) || 0 };
  return o;
}
function removePlayer(room, id) {
  const pl = room.players.get(id);
  if (!pl) return;
  room.players.delete(id);
  push(room, { t: "leave", id, name: pl.name });
}
async function handleNet(req, res, url) {
  const p = url.pathname;
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }
  const q = url.searchParams;
  if (p === "/net/poll" && req.method === "GET") {
    const room = getRoom(roomName(q.get("room")), false);
    const pl = room && room.players.get(q.get("id"));
    if (!pl) {
      json(res, 200, { error: "unknown" });
      return;
    }
    pl.last = Date.now();
    const since = Math.max(0, q.get("since") | 0);
    const w = { room, since, res, done: false, timer: null };
    w.send = () => {
      if (w.done) return;
      w.done = true;
      clearTimeout(w.timer);
      waiters.delete(w);
      json(res, 200, { seq: room.seq, msgs: room.log.filter((m) => m.seq > since) });
    };
    if (room.seq > since) {
      w.send();
      return;
    }
    w.timer = setTimeout(w.send, POLL_MS);
    waiters.add(w);
    res.on("close", () => {
      w.done = true;
      clearTimeout(w.timer);
      waiters.delete(w);
    });
    return;
  }
  if (req.method !== "POST") {
    json(res, 405, { error: "method" });
    return;
  }
  let data;
  try {
    data = JSON.parse(await body(req) || "{}");
  } catch (e) {
    json(res, 400, { error: "json" });
    return;
  }
  if (!data || typeof data !== "object") {
    json(res, 400, { error: "json" });
    return;
  }
  if (p === "/net/join") {
    const id = data.id;
    if (!validId(id)) {
      json(res, 400, { error: "id" });
      return;
    }
    const room = getRoom(roomName(data.room), true);
    if (!room.players.has(id) && room.players.size >= MAX_PLAYERS) {
      json(res, 200, { error: "full" });
      return;
    }
    const pl = room.players.get(id) || { id, state: null };
    pl.name = clean(data.name, 16) || "Viajero";
    pl.char = clean(data.char, 16);
    pl.last = Date.now();
    room.players.set(id, pl);
    for (const s of Array.isArray(data.structs) ? data.structs.slice(0, MAX_STRUCTS) : []) {
      const o = structFrom(id, s);
      if (!o) continue;
      if (room.structs.has(o.uid)) {
        room.structs.set(o.uid, o);
        continue;
      }
      if (room.structs.size >= MAX_STRUCTS) continue;
      room.structs.set(o.uid, o);
      push(room, { t: "build", id, uid: o.uid, owner: id, s: o });
    }
    push(room, { t: "join", id, name: pl.name, char: pl.char });
    json(res, 200, { id, seq: room.seq, players: [...room.players.values()].map(publicPlayer), structs: [...room.structs.values()], story: room.storyBosses.snapshot(id) });
    return;
  }
  if (p === "/net/leave") {
    const room = getRoom(roomName(q.get("room")), false);
    if (room) removePlayer(room, q.get("id"));
    json(res, 200, { ok: true });
    return;
  }
  if (p === "/net/msg") {
    const room = getRoom(roomName(q.get("room")), false);
    const pl = room && room.players.get(q.get("id"));
    if (!pl) {
      json(res, 200, { error: "unknown" });
      return;
    }
    pl.last = Date.now();
    switch (data.t) {
      case "storyBossStart": {
        const target = Object.hasOwn(STORY_BOSS_TARGETS, data.chapter) ? STORY_BOSS_TARGETS[data.chapter] : null;
        if (!target) {
          json(res, 400, { error: "chapter" });
          return;
        }
        const boss = room.storyBosses.start(data.chapter, data.x, data.z, pl, ...target);
        if (!boss) {
          json(res, 400, { error: "start" });
          return;
        }
        json(res, 200, { ok: true, boss });
        return;
      }
      case "storyBossHit": {
        const ok = room.storyBosses.hit(data.chapter, data.run, pl, data.damage, data.source);
        json(res, 200, { ok });
        return;
      }
      case "storyBossAck": {
        const ok = room.storyBosses.acknowledge(pl.id, data.chapter, data.run);
        json(res, 200, { ok });
        return;
      }
      case "state": {
        const st = {};
        for (const k of ["x", "y", "z", "yaw", "sp"]) {
          const v = num(data[k]);
          if (v === null) {
            json(res, 400, { error: "state" });
            return;
          }
          st[k] = v;
        }
        st.f = (data.f | 0) & 31;
        st.tool = typeof data.tool === "string" && data.tool.length < 40 ? data.tool : null;
        st.lvl = Math.max(1, Math.min(99, data.lvl | 0));
        if (typeof data.char === "string") pl.char = clean(data.char, 16);
        const name = clean(data.name, 16);
        if (name) pl.name = name;
        pl.state = st;
        push(room, { t: "state", id: pl.id, ...st, char: pl.char, name: pl.name });
        break;
      }
      case "chat": {
        const text = clean(data.text, 200);
        if (text) push(room, { t: "chat", id: pl.id, name: pl.name, text });
        break;
      }
      case "name": {
        const name = clean(data.name, 16);
        if (name) {
          pl.name = name;
          push(room, { t: "name", id: pl.id, name });
        }
        break;
      }
      case "build": {
        const o = structFrom(pl.id, data);
        if (!o) {
          json(res, 400, { error: "build" });
          return;
        }
        const known = room.structs.has(o.uid);
        if (!known && room.structs.size >= MAX_STRUCTS) {
          json(res, 200, { error: "full" });
          return;
        }
        room.structs.set(o.uid, o);
        push(room, { t: "build", id: pl.id, uid: o.uid, owner: pl.id, s: o });
        break;
      }
      case "unbuild": {
        const uid = structKey(pl.id, data.lid);
        const o = room.structs.get(uid);
        if (o && o.owner === pl.id) {
          room.structs.delete(uid);
          push(room, { t: "unbuild", id: pl.id, uid });
        }
        break;
      }
      default:
        json(res, 400, { error: "type" });
        return;
    }
    json(res, 200, { ok: true });
    return;
  }
  json(res, 404, { error: "notfound" });
}
setInterval(() => {
  const now = Date.now();
  for (const room of rooms.values()) for (const pl of [...room.players.values()]) if (now - pl.last > TIMEOUT_MS) removePlayer(room, pl.id);
}, 5e3).unref();
var bossTick = Date.now();
setInterval(() => {
  const now = Date.now(), dt = Math.min(0.3, (now - bossTick) / 1e3);
  bossTick = now;
  for (const room of rooms.values()) room.storyBosses.tick([...room.players.values()], dt);
}, 200).unref();
export {
  handleNet
};
