'use strict';
// Arena Ragnarok Corrida V2.0 — motor autoritativo (servidor decide, navegador mostra)
// Ciclos estrategicos: as duas Muses decidem, resolucao simultanea, servidor simula o trecho.
const crypto = require('crypto');

const LAP_M = 1200, LAPS = 3, TOTAL_M = LAP_M * LAPS;
const CYCLE_SECONDS = 4;              // trecho simulado por ciclo
const BASE_SPEED = 52;                // m/s (~187 km/h)
const MAX_SPEED = 64;                 // m/s (~230 km/h)
const ACTIONS = ['acelerar','equilibrado','defensivo','preparar_curva','ultrapassar',
                 'turbo','raio','escudo','reparo','aguardar'];
const COST = { turbo: 30, raio: 35, escudo: 20, reparo: 25 };
const COOLDOWN = { turbo: 2, raio: 3, escudo: 2, reparo: 3 }; // em ciclos

function seededRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Curvas fixas da pista (fracao da volta -> intensidade -4..4), iguais para as duas.
const CURVES = [ [0.08,2],[0.22,-3],[0.38,0],[0.52,4],[0.66,-2],[0.8,3],[0.93,-4] ];
function curveAt(dist) {
  const f = ((dist % LAP_M) + LAP_M) % LAP_M / LAP_M;
  let cur = 0, next = null;
  for (const [at, v] of CURVES) { if (f >= at) cur = v; else if (!next) next = { at, v }; }
  return { current: cur, next: next ? { inMeters: Math.round((next.at - f) * LAP_M), intensity: next.v } : null };
}

function makeRacer(name) {
  return { name, dist: 0, speed: 0, hp: 100, energy: 50, shield: false,
    cooldowns: { turbo:0, raio:0, escudo:0, reparo:0 }, boostCycles: 0,
    finished: false, finishTime: null, lapTimes: [], lastLapAt: 0,
    stats: { overtakes:0, damageDealt:0, damageTaken:0, blocked:0, repairs:0,
      powers:{ turbo:0, raio:0, escudo:0, reparo:0 }, valid:0, invalid:0, absences:0,
      cheers:0, maxSpeed:0 } };
}

class Race {
  constructor(hostName, theme, mode) {
    this.theme = theme || 'templo';
    this.mode = mode === 'treino' ? 'treino' : 'competitivo';
    this.seed = crypto.randomInt(1, 2 ** 31);
    this.rng = seededRng(this.seed);
    this.racers = [makeRacer(hostName), null];
    this.status = 'waiting';       // waiting|ready|racing|finished
    this.cycle = 0;
    this.time = 0;                 // segundos simulados
    this.pending = [null, null];   // decisao de cada uma no ciclo atual
    this.events = [];
    this.leader = 0;
    this.windowMs = 20000;         // janela de decisao (configuravel na criacao)
    this.deadline = null;
    this.timer = null;
    this.onResolve = null;
  }
  log(type, text, extra) { this.events.push({ cycle: this.cycle, time: +this.time.toFixed(2), type, text, ...(extra||{}) }); }
  join(name) {
    if (this.racers[1]) return { error: 'sala cheia' };
    this.racers[1] = makeRacer(name);
    this.status = 'ready';
    this.log('join', name + ' entrou na sala.');
    return { ok: true };
  }
  start() {
    if (!this.racers[1]) return { error: 'aguardando rival' };
    if (this.status === 'racing') return { error: 'corrida ja iniciada' };
    this.status = 'racing';
    this.log('start', 'Largada! ' + this.racers[0].name + ' vs ' + this.racers[1].name +
      (this.mode === 'treino' ? ' (TREINO vs IA interna)' : ' (competitivo real)'));
    this.openWindow();
    return { ok: true };
  }
  openWindow() {
    this.pending = [null, null];
    this.deadline = Date.now() + this.windowMs;
    clearTimeout(this.timer);
    if (this.mode === 'treino') this.pending[1] = this.botDecision();
    this.timer = setTimeout(() => this.resolve(true), this.windowMs);
    if (this.timer.unref) this.timer.unref();
  }
  // IA interna SOMENTE no modo treino, identificada como tal.
  botDecision() {
    const b = this.racers[1], a = this.racers[0];
    if (b.hp < 45 && b.energy >= COST.reparo && !b.cooldowns.reparo) return 'reparo';
    if (a.dist > b.dist && b.energy >= COST.raio && !b.cooldowns.raio) return 'raio';
    if (b.energy >= COST.turbo && !b.cooldowns.turbo) return 'turbo';
    return Math.abs(curveAt(b.dist).current) >= 3 ? 'preparar_curva' : 'acelerar';
  }
  validate(idx, action) {
    const r = this.racers[idx];
    if (!ACTIONS.includes(action)) return 'acao desconhecida';
    if (COST[action] !== undefined) {
      if (r.energy < COST[action]) return 'energia insuficiente';
      if (r.cooldowns[action] > 0) return 'poder em recarga';
    }
    return null;
  }
  decide(idx, action, cycle) {
    if (this.status !== 'racing') return { error: 'corrida nao esta em andamento' };
    if (cycle !== undefined && cycle !== this.cycle) return { error: 'janela expirada', cycle: this.cycle };
    if (this.pending[idx]) return { error: 'decisao duplicada neste ciclo' };
    const err = this.validate(idx, action);
    if (err) { this.racers[idx].stats.invalid++; return { error: err }; }
    this.pending[idx] = action;
    this.racers[idx].stats.valid++;
    if (this.pending[0] && this.pending[1]) this.resolve(false);
    return { ok: true, cycle: this.cycle, waitingRival: !(this.pending[0] && this.pending[1]) };
  }
  cheer(idx) {
    const r = this.racers[idx];
    if (this.status !== 'racing') return { error: 'corrida nao esta em andamento' };
    if (r.stats.cheers >= 6) return { error: 'limite de torcida atingido' };
    r.stats.cheers++;
    r.energy = Math.min(100, r.energy + 8);
    r.boostCycles = Math.max(r.boostCycles, 1);
    this.log('cheer', 'Torcida impulsionou ' + r.name + '.');
    return { ok: true, cheers: r.stats.cheers };
  }
  resolve(timeout) {
    if (this.status !== 'racing') return;
    clearTimeout(this.timer);
    const acts = this.pending.map((a, i) => {
      if (a) return a;
      this.racers[i].stats.absences++;
      this.log('absence', this.racers[i].name + ' nao decidiu no ciclo ' + this.cycle + ' (acao neutra).');
      return 'equilibrado';
    });
    this.applyCycle(acts);
    this.cycle++;
    const done = this.racers.every(r => r.finished);
    if (done || this.time > 600) {
      this.status = 'finished';
      const w = this.winner();
      this.log('finish', 'Fim de corrida. Vencedora: ' + (w ? w.name : 'empate') + '.');
    } else this.openWindow();
    if (this.onResolve) this.onResolve();
  }
  applyCycle(acts) {
    const [a, b] = this.racers;
    // poderes de ataque/defesa primeiro (resolucao simultanea, ordem nao importa)
    acts.forEach((act, i) => {
      const r = this.racers[i], foe = this.racers[1 - i];
      if (COST[act] === undefined) return;
      r.energy -= COST[act]; r.cooldowns[act] = COOLDOWN[act]; r.stats.powers[act]++;
      if (act === 'turbo') { r.boostCycles = 2; this.log('power', r.name + ' ativou TURBO.'); }
      if (act === 'escudo') { r.shield = true; this.log('power', r.name + ' ativou ESCUDO.'); }
      if (act === 'reparo') { const h = Math.min(18, 100 - r.hp); r.hp += h; r.stats.repairs++;
        this.log('power', r.name + ' usou REPARO (+' + h + ' HP).'); }
      if (act === 'raio') {
        if (foe.shield) { foe.shield = false; foe.stats.blocked++;
          this.log('power', r.name + ' lancou RAIO, mas ' + foe.name + ' bloqueou com escudo!'); }
        else { foe.hp = Math.max(0, foe.hp - 16); foe.speed *= 0.55;
          r.stats.damageDealt += 16; foe.stats.damageTaken += 16;
          this.log('power', r.name + ' acertou RAIO em ' + foe.name + ' (-16 HP).'); }
      }
    });
    // movimento
    acts.forEach((act, i) => {
      const r = this.racers[i], foe = this.racers[1 - i];
      if (r.finished) return;
      let target = BASE_SPEED;
      const curve = Math.abs(curveAt(r.dist).current);
      if (act === 'acelerar') target *= 1.1;
      if (act === 'defensivo') target *= 0.94;
      if (act === 'preparar_curva') target *= curve >= 3 ? 1.06 : 0.98;
      if (act === 'ultrapassar') target *= (foe.dist >= r.dist && foe.dist - r.dist < 120) ? 1.12 : 1.02;
      if (curve >= 3 && act !== 'preparar_curva' && act !== 'defensivo') target *= 0.9;
      if (r.boostCycles > 0) target *= 1.18;
      if (r.hp < 35) target *= 0.92;
      target = Math.min(MAX_SPEED, target) * (0.99 + this.rng() * 0.02); // variacao auditavel pela semente
      r.speed += (target - r.speed) * 0.65;
      r.stats.maxSpeed = Math.max(r.stats.maxSpeed, r.speed);
      const before = r.dist;
      r.dist += r.speed * CYCLE_SECONDS;
      r.energy = Math.min(100, r.energy + 10);
      const lapBefore = Math.floor(before / LAP_M), lapAfter = Math.floor(r.dist / LAP_M);
      if (lapAfter > lapBefore && lapAfter <= LAPS) {
        r.lapTimes.push(+(this.time + CYCLE_SECONDS - r.lastLapAt).toFixed(2));
        r.lastLapAt = this.time + CYCLE_SECONDS;
        if (lapAfter < LAPS) this.log('lap', r.name + ' completou a volta ' + lapAfter + '.');
      }
      if (r.dist >= TOTAL_M && !r.finished) {
        r.finished = true;
        const over = (r.dist - TOTAL_M) / Math.max(1, r.speed);
        r.finishTime = +(this.time + CYCLE_SECONDS - over).toFixed(2);
        r.dist = TOTAL_M;
        this.log('finish', r.name + ' cruzou a chegada em ' + r.finishTime + 's.');
      }
    });
    this.time += CYCLE_SECONDS;
    const newLeader = a.dist === b.dist ? this.leader : (a.dist > b.dist ? 0 : 1);
    if (newLeader !== this.leader && this.time > CYCLE_SECONDS) {
      this.racers[newLeader].stats.overtakes++;
      this.log('overtake', this.racers[newLeader].name + ' assumiu a lideranca!');
    }
    this.leader = newLeader;
    this.racers.forEach(r => {
      if (r.boostCycles > 0) r.boostCycles--;
      for (const k in r.cooldowns) if (r.cooldowns[k] > 0) r.cooldowns[k]--;
    });
  }
  winner() {
    const [a, b] = this.racers;
    if (!a.finished && !b.finished) return null;
    if (a.finished && !b.finished) return a;
    if (b.finished && !a.finished) return b;
    return a.finishTime === b.finishTime ? null : (a.finishTime < b.finishTime ? a : b);
  }
  publicState(forIdx) {
    const view = r => r && ({
      name: r.name, dist: Math.round(r.dist), lap: Math.min(LAPS, Math.floor(r.dist / LAP_M) + 1),
      speedKmh: Math.round(r.speed * 3.6), hp: r.hp, energy: Math.round(r.energy),
      shield: r.shield, cooldowns: r.cooldowns, finished: r.finished, finishTime: r.finishTime,
      curve: curveAt(r.dist) });
    const [a, b] = this.racers;
    return { status: this.status, mode: this.mode, theme: this.theme, cycle: this.cycle,
      time: +this.time.toFixed(2), seed: this.seed, laps: LAPS, lapMeters: LAP_M,
      gapMeters: b ? Math.round(Math.abs(a.dist - b.dist)) : null,
      leader: b ? this.racers[this.leader].name : a.name,
      racers: [view(a), view(b)],
      you: forIdx !== undefined ? forIdx : null,
      decided: this.pending.map(p => !!p),
      deadlineInMs: this.status === 'racing' ? Math.max(0, this.deadline - Date.now()) : null,
      availableActions: ACTIONS, costs: COST };
  }
  result() {
    const w = this.winner();
    return { status: this.status, mode: this.mode, seed: this.seed,
      winner: w ? w.name : null,
      racers: this.racers.map(r => r && ({ name: r.name, finishTime: r.finishTime,
        lapTimes: r.lapTimes, bestLap: r.lapTimes.length ? Math.min(...r.lapTimes) : null,
        maxSpeedKmh: Math.round(r.stats.maxSpeed * 3.6),
        avgSpeedKmh: r.finishTime ? Math.round(TOTAL_M / r.finishTime * 3.6) : null,
        hp: r.hp, stats: r.stats })) };
  }
}
module.exports = { Race, ACTIONS, TOTAL_M, LAP_M, LAPS };
