// Grava frames do jogo REAL (executa o mesmo JS do public/index.html)
// registrando as operacoes de desenho do canvas, para rasterizar depois.
// Uso: node tools/record-frames.js > frames.json
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
let code = html.match(/<script>([\s\S]*)<\/script>/)[1];
code += '\nglobalThis.__game = { step, render, resetRace, cheer, startVs, get state(){return state;}, set state(v){state=v;}, get screen(){return screen;}, set screen(v){screen=v;}, set roomCodeShown(v){roomCodeShown=v;}, set rivalJoined(v){rivalJoined=v;}, get vsT(){return vsT;}, set vsT(v){vsT=v;} };';

let ops = [];
function makeCtx(){
  const ctx = {
    fillStyle:'#000', strokeStyle:'#000', lineWidth:1, font:'10px sans-serif',
    textAlign:'left', shadowColor:'transparent', shadowBlur:0, globalAlpha:1,
    _tx:0, _ty:0, _stack:[], _path:[],
    save(){ this._stack.push([this._tx,this._ty,this.globalAlpha]); },
    restore(){ const s=this._stack.pop(); if(s){ [this._tx,this._ty,this.globalAlpha]=s; } },
    translate(x,y){ this._tx+=x; this._ty+=y; },
    createLinearGradient(x0,y0,x1,y1){
      const g = { __grad:true, x0:x0+this._tx, y0:y0+this._ty, x1:x1+this._tx, y1:y1+this._ty, stops:[] };
      g.addColorStop = (o,c)=>g.stops.push([o,c]);
      return g;
    },
    beginPath(){ this._path=[]; },
    moveTo(x,y){ this._path.push(['M',x+this._tx,y+this._ty]); },
    lineTo(x,y){ this._path.push(['L',x+this._tx,y+this._ty]); },
    closePath(){ this._path.push(['Z']); },
    arc(x,y,r){ this._path.push(['E',x+this._tx,y+this._ty,r,r]); },
    ellipse(x,y,rx,ry){ this._path.push(['E',x+this._tx,y+this._ty,rx,ry]); },
    roundRect(x,y,w,h,r){ this._path.push(['R',x+this._tx,y+this._ty,w,h,r]); },
    fill(){ ops.push({t:'fill', path:this._path, style:this.fillStyle, alpha:this.globalAlpha, shadow:this.shadowBlur>0?this.shadowColor:null}); },
    stroke(){ ops.push({t:'stroke', path:this._path, style:this.strokeStyle, w:this.lineWidth, alpha:this.globalAlpha, shadow:this.shadowBlur>0?this.shadowColor:null}); },
    fillRect(x,y,w,h){ ops.push({t:'rect', x:x+this._tx,y:y+this._ty,w,h, style:this.fillStyle, alpha:this.globalAlpha}); },
    strokeRect(x,y,w,h){ ops.push({t:'srect', x:x+this._tx,y:y+this._ty,w,h, style:this.strokeStyle, lw:this.lineWidth, alpha:this.globalAlpha}); },
    fillText(text,x,y){ ops.push({t:'text', text:String(text), x:x+this._tx, y:y+this._ty, font:this.font, align:this.textAlign, style:this.fillStyle, alpha:this.globalAlpha}); },
    measureText(text){
      const size = parseFloat((this.font.match(/([\d.]+)px/)||[0,10])[1]);
      return { width: String(text).length * size * 0.58 };
    }
  };
  return ctx;
}
const ctx = makeCtx();
function stubEl(id){
  return { id, width:450, height:800, disabled:false, textContent:'', value:'templo',
    getContext:()=>ctx, onclick:null, onchange:null, addEventListener:()=>{}, getBoundingClientRect:()=>({left:0,top:0,width:450,height:800}) };
}
const sandbox = {
  console, URLSearchParams, Math, JSON,
  document:{ getElementById:(id)=>stubEl(id) },
  location:{ search:'?frame=0' },
  performance:{ now:()=>0 },
  setInterval:()=>0, addEventListener:()=>{}, requestAnimationFrame:()=>0
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const game = sandbox.__game;
const FPS = 15, DURATION = 32, STEP = 1/60;
game.resetRace(); game.screen = 'lobby';
const frames = [];
let cheerDone = false;
for(let f=0; f<FPS*DURATION; f++){
  const t = f/FPS;
  if(t >= 2.5 && t < 2.6){ game.roomCodeShown = 'RGN-7K2P'; game.rivalJoined = false; game.screen = 'room'; }
  if(t >= 5 && t < 5.1) game.rivalJoined = true;
  if(t >= 7 && t < 7.1){ game.resetRace(); game.startVs(); }
  if(t >= 17 && t < 17.1) game.cheer(0);
  if(t >= 24 && t < 24.1) game.cheer(0);
  ops = [];
  game.render();
  frames.push(ops);
  for(let s=0;s<60/FPS;s++){
    if(game.screen === 'vs'){ game.vsT += STEP; if(game.vsT > 2.2){ game.screen = 'race'; game.state = 'count'; } }
    else if(game.screen === 'race') game.step(STEP);
  }
}
process.stdout.write(JSON.stringify({ fps:FPS, width:450, height:800, frames }));
