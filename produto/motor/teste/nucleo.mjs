import assert from 'assert'; import fs from 'fs'; import * as N from '../dist/nucleo.js';
const b=JSON.parse(fs.readFileSync(new URL('./roteiro.json',import.meta.url)));
for(const e of N.ESTILOS){const r=N.montarReceita({...b,pedido:{...b.pedido,estilo:e.id,fontes:e.fontes}});console.log(e.id,r.cenas.map(c=>c.duracao).join(' '),'=',N.linhaDoTempo(r).total,N.validarReceita(r));}
const r=N.montarReceita(b);
let a=N.aplicarAjustes(r,{valores:{'cenas.rolo.camera.tipo':'tremor','cenas.nada.x':1,'cenas.pao.duracao':999,'paleta.destaque':'azul','cenas.forno.imagem':null}});
assert.equal(a.cenas[1].camera.tipo,'tremor');assert.equal(a.cenas[4].duracao,r.cenas[4].duracao);assert.equal(a.paleta.destaque,r.paleta.destaque);assert.equal(a.cenas[3].imagem,null);
a=N.aplicarAjustes(r,{valores:{'cenas.pao-2.texto.linha':'Oi'},cenas:[{id:'pao'},{id:'relogio'},{id:'pao-2',copiaDe:'pao'}],conhecidas:['relogio','rolo','trigo','forno','pao']});
assert.deepEqual(a.cenas.map(c=>c.id),['pao','croissant','relogio','pao-2']);assert.equal(a.cenas[3].texto.linha,'Oi');assert.equal(a.cenas[0].texto.linha,'E o pão sai');
const v={arquivo:'audio/relogio.mp3',duracao:2.6,palavras:'São quatro da manhã. A cidade dorme.'.split(' ').map((t,i)=>({texto:t,de:i*.35,ate:i*.35+.3}))};
const rv=N.montarReceita({...b,vozes:{relogio:v}}),ag=N.agenda(rv.cenas[0]);console.log('voz',ag.tPalavras,ag.tDestaques,rv.cenas[0].duracao);assert(Math.abs(ag.tDestaques[0]-(.1+6*.35-.05))<1e-6);
assert(!N.Receita.safeParse({...r,cenas:[{...r.cenas[0],imagem:{...r.cenas[0].imagem,arquivo:'../../x.png'}}]}).success);
console.log(N.preverRoteiro(b.roteiro));console.log('nucleo ok');
// o tempo que a pessoa aprova é o tempo que a montagem entrega
for(const modo of ['sem','elevenlabs'])for(const e of N.ESTILOS){const pedido={...b.pedido,estilo:e.id,voz:{modo,quem:[]}},s=N.linhaDoTempo(N.montarReceita({pedido,roteiro:b.roteiro})).total,q=N.preverRoteiro(b.roteiro,pedido).segundos;console.log(modo,e.id,q);assert(Math.abs(s-q)<.011);}
