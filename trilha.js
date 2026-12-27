// Trilha de estudo por módulos. Os casos de demonstração e de prova ficam no Firestore (coleção `trilha`), nunca aqui.
import{trace}from'./trace.js';
// app.js também importa este arquivo: use estas peças só dentro de funções, nunca no topo.
import{HOW,LS,NM,O,campo,certo,esc,itens,origem,retorno,scored,show,truth}from'./app.js';

const PRATICA=6,PROVA=4,PASSA=3;
const M={
 n:1,id:'m1',titulo:'Frequência e ritmo',ks:['fc','reg','atr'],
 // Entra na trilha o caso com as três respostas no gabarito e sem bloqueio AV avançado, que é assunto do módulo 2.
 serve:c=>M.ks.every(k=>scored(c,k)&&truth(c,k)!=null)&&!c.avd&&[undefined,null,'n','af','b1'].includes(c.a.av),
 aula:[
  ['Como calcular a frequência',['Meça de um R ao R seguinte com o compasso, que mostra o intervalo em ms e em mm. Exemplo: 740 ms, ou 18,5 mm. A 25 mm/s, um minuto tem 60.000 ms, 1500 mm ou 300 quadrados grandes. Por isso as três regras são a mesma conta, em unidades diferentes. A diferença vem do arredondamento.','<b>Regra dos 300:</b> 300 ÷ quadrados grandes entre dois R. Cada quadrado grande tem 5 mm. No exemplo são 3,7 quadrados; arredondando para 4, dá 75/min. Serve para estimar de relance: 1 quadrado é 300, 2 é 150, 3 é 100, 4 é 75, 5 é 60 e 6 é 50.','<b>Regra dos 1500:</b> 1500 ÷ milímetros entre dois R. No exemplo, 1500 ÷ 18,5 = 81/min; arredondando para 18 mm, dá 83. Erra menos que a dos 300, mas cada milímetro pesa mais quando a frequência é alta.','<b>Regra exata:</b> 60.000 ÷ RR em ms. No exemplo, 60.000 ÷ 740 = 81/min. É a conta sem aproximação, porque não arredonda quadrados nem milímetros. Use com o compasso. O resultado é tão bom quanto a medida: marque o mesmo ponto nos dois R.','<b>RR irregular:</b> um só RR dá a frequência daquele intervalo, não a do traçado. Conte os QRS nos 10 segundos do DII longo e multiplique por 6. Exemplo: 14 QRS × 6 = 84/min.']],
  ['Critério',['Regularidade: leve o mesmo intervalo do compasso por vários RR. O ritmo é regular, irregular em grupos que se repetem ou irregular sem padrão.','Sinusal: uma P antes de cada QRS, positiva em DI e DII e negativa em aVR.','Fibrilação atrial: sem P definida, linha de base ondulante e RR sem padrão.','Flutter atrial: ondas F regulares, em geral perto de 300 por minuto, em dente de serra nas derivações inferiores.']],
  ['Onde olhar',['Comece pelo DII longo, para a frequência e a regularidade. Depois procure a atividade atrial em DII e V1.']],
  ['Armadilhas',['Ritmo regular perto de 150 por minuto: procure flutter 2:1. Uma onda F pode ficar escondida no QRS ou na T.','FA rápida parece regular a olho nu. Meça vários RR.','FA com RR regular e lento: pense em bloqueio AV total com escape.','Tremor e mau contato imitam fibrilação atrial. Procure a P em outra derivação.']]]
};
// Ordem da prática: alterna os ritmos para o residente não acertar pelo hábito.
const VEZ=['fa','s','fl','s','ou','fa'];
// Temas do perfil de erros. O QTc entra quando a preceptora definir a fórmula.
const TEMAS=[['Frequência e ritmo',['fc','reg','atr']],['Condução AV',['pr','av']],['Eixo e QRS',['eixo','qrs','morf']],['ST-T',['st']],['QT',['qt']]];

// Perfil: só caso aprovado hoje, só o primeiro laudo de cada caso, com o resultado recalculado pelo gabarito atual.
// Laudo antigo, sem `respostas`, não pode ser recalculado: não conta, mas marca o caso como já visto.
export function perfil(A,casos){
 const C=new Map(casos.map(c=>[c.id,c])),visto=new Set(),L=[];
 for(const a of[...A].sort((x,y)=>x.data<y.data?-1:x.data>y.data?1:0)){if(visto.has(a.caso))continue;visto.add(a.caso);const c=C.get(a.caso);if(a.respostas&&c?.status==='aprovado')L.push([a,c])}
 return TEMAS.map(([tema,ks])=>{
  const R=L.map(([a,c])=>{const q=ks.filter(k=>k in a.respostas&&scored(c,k));return{n:q.length,certeza:a.certeza===O.cz.c,erros:q.filter(k=>!certo(c,k,a.respostas)).map(k=>`${NM[k]}: marcou ${show(k,a.respostas[k])}, era ${show(k,truth(c,k),c)}`)}}).filter(r=>r.n).slice(-5);
  const E=R.filter(r=>r.erros.length),sairam=R.length>=3&&R.slice(-3).every(r=>!r.erros.length);
  return{tema,feitos:R.length,errados:E.length,reforcar:E.length>=2&&!sairam,certeza:E.some(r=>r.certeza),trocas:E.flatMap(r=>r.erros)}
 }).filter(t=>t.feitos).sort((a,b)=>b.reforcar-a.reforcar||b.certeza-a.certeza||b.errados-a.errados)}

export function trilha({v,F,db,me,rows,col,laudo,registrar,A,casos,monta}){
 const K='ecg-trilha-'+me.email,$=q=>v.querySelector(q);
 let DOC={},T=null,s=null,t0=0,falhou=false;
 const ler=async()=>{try{DOC=Object.fromEntries((await rows(col('trilha'))).map(d=>[d.id,d]));falhou=false}catch{falhou=true}};
 const caso=id=>casos().find(c=>c.id===id),aprovado=id=>caso(id)?.status==='aprovado';
 const aptos=()=>casos().filter(c=>c.status!=='corrigir'&&M.serve(c));
 // Sugestão: demonstração com traçado sintético; prova com caso real de explicação escrita e ritmos variados.
 const sugere=()=>{const L=aptos(),nota=c=>(c.status==='aprovado')*4+(!!c.real&&!c.auto)*2+!!c.real,demo=[...L].sort((a,b)=>!!a.real-!!b.real||(b.atr==='s')-(a.atr==='s')||a.ordem-b.ordem)[0]?.id,prova=[];
  for(const x of['fa','s','fl','ou','s','fa','fl']){if(prova.length===PROVA)break;const c=L.filter(c=>c.atr===x&&c.id!==demo&&!prova.includes(c.id)).sort((a,b)=>nota(b)-nota(a)||a.ordem-b.ordem)[0];if(c)prova.push(c.id)}
  return{demo,prova}};
 const conj=()=>DOC[M.id]||sugere();
 const usados=()=>{const{demo,prova}=conj();return[demo,...prova].filter(Boolean)};
 const meus=parte=>A.filter(a=>a.trilha?.modulo===M.n&&a.trilha.parte===parte);
 const provas=()=>{const G=[];for(const a of meus('prova'))(G[a.trilha.tentativa-1]??=[]).push(a);return[...G].map(g=>g||[])};
 const cheia=g=>g.length>=PROVA,passou=g=>cheia(g)&&g.filter(a=>a.total>0&&a.acertos===a.total).length>=PASSA;
 const proximo=()=>{const feitos=new Set(A.map(a=>a.caso)),fora=usados(),L=aptos().filter(c=>!feitos.has(c.id)&&!fora.includes(c.id)),n=meus('pratica').length;
  for(let i=0;i<VEZ.length;i++){const c=L.filter(c=>c.atr===VEZ[(n+i)%VEZ.length]).sort((a,b)=>(b.status==='aprovado')-(a.status==='aprovado')||a.ordem-b.ordem)[0];if(c)return c}return L[0]};

 const abre=async()=>{if(!Object.keys(DOC).length)await ler();s=LS.get(K);s&&caso(s.id)?joga():inicio()};

 // página do módulo
 function inicio(aviso=''){s=null;LS.set(K,null);T=null;v.className='w';
  const set=DOC[M.id],np=meus('pratica').length,G=provas(),g=G.at(-1)||[],ok=G.some(passou),abertos=set?usados().filter(aprovado).length:0,livre=set&&abertos===PROVA+1,resta=proximo(),P=perfil(A,casos());
  const falta=!set?'Os casos deste módulo ainda não foram escolhidos.':`Abre quando a preceptora aprovar os casos do módulo: ${abertos} de ${PROVA+1} aprovados.`;
  v.innerHTML=`<h2>Módulo ${M.n}: ${M.titulo}</h2>${aviso?`<p role="status"><b>${esc(aviso)}</b></p>`:''}<p>${ok?'Módulo concluído.':`Leia a aula, veja o caso demonstrado, pratique e faça a prova. O módulo é concluído com ${PASSA} dos ${PROVA} casos da prova certos.`}</p>
   <div class="it"><h3>1. Aula curta</h3><details><summary>Abrir a aula</summary><p class="mut">Texto ainda não revisado pela preceptora.</p>${M.aula.map(([t,L])=>`<h3>${t}</h3><ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul>`).join('')}</details></div>
   <div class="it"><h3>2. Caso demonstrado</h3>${set&&aprovado(set.demo)?'<button data-a="demo">Ver o caso</button>':`<p class="mut">${falta}</p>`}</div>
   <div class="it"><h3>3. Prática guiada</h3><p>${Math.min(np,PRATICA)} de ${PRATICA} casos feitos.${np>PRATICA?` Mais ${np-PRATICA} de reforço.`:''}</p>${resta?`<button data-a="pratica">${np?'Próximo caso':'Começar'}</button>`:'<p class="mut">Não há mais casos novos deste tema.</p>'}</div>
   <div class="it"><h3>4. Prova</h3>${cheia(g)?resultado(g):g.length?`<p>${g.length} de ${PROVA} casos respondidos.</p>`:''}${livre?`<button data-a="prova">${cheia(g)?'Refazer a prova':g.length?'Continuar':'Fazer a prova'}</button>${cheia(g)?'<p class="mut">Refazer vale para concluir o módulo, mas não muda o perfil de erros: os casos já foram vistos.</p>':''}`:`<p class="mut">${falta}</p>`}</div>
   <h2>Seus temas</h2><p class="mut">Conta só casos aprovados pela preceptora e só a primeira vez que você fez cada um. Usa os cinco últimos de cada tema. O QTc ainda não entra.</p>
   ${P.map(t=>`<div class="it"><h3>${t.tema}${t.reforcar?': <span class="nr">a reforçar</span>':''}</h3><p>${t.errados} de ${t.feitos} com erro.${t.errados&&t.certeza?' Houve erro marcado com certeza.':''}</p>${t.trocas.length?`<ul>${t.trocas.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>`).join('')||'<p>Nenhum caso aprovado feito ainda.</p>'}
   ${monta?montagem():''}`}
 const resultado=g=>`<p><b>${passou(g)?'Concluída':'Ainda não'}:</b> ${g.filter(a=>a.acertos===a.total).length} de ${PROVA} casos certos.</p>${g.map(a=>`<p>Caso ${esc(a.numero)}, ${esc(a.diagnostico)}: ${a.erros.length?a.erros.map(e=>`${esc(e.campo)}: marcou ${esc(e.marcado)}; correto, ${esc(e.correto)}`).join('. ')+'.':'tudo certo.'}</p>`).join('')}`;

 // escolha dos casos (administrador e preceptora)
 const SIT={aprovado:'aprovado',pendente:'aguarda revisão',corrigir:'pede correção'};
 function montagem(){const x=conj(),L=aptos(),op=id=>'<option value="">Escolha</option>'+L.map(c=>`<option value="${esc(c.id)}" ${c.id===id?'selected':''}>Caso ${esc(c.ordem)} · ${esc(c.dx)} · ${SIT[c.status]||esc(c.status)}</option>`).join('');
  return`<section class="res"><h2 style="margin-top:0">Casos do módulo</h2><p>${DOC[M.id]?'Seleção salva.':'Sugestão do site, ainda não salva.'} Só o administrador e a preceptora veem este quadro. A demonstração e a prova só abrem com os cinco casos aprovados.</p>
   ${falhou?'<p class="nr">Não foi possível ler a seleção. Confira se as regras novas foram publicadas no Firebase.</p>':''}
   ${[['Demonstração',x.demo],...Array.from({length:PROVA},(_,i)=>[`Prova ${i+1}`,x.prova[i]])].map(([t,id],i)=>`<label class="f" style="display:block"><b>${t}</b><select data-c="${i}" style="width:100%">${op(id)}</select></label>`).join('')}
   <button class="go" data-a="salva">Salvar seleção</button> <span class="mut" id="tm" aria-live="polite"></span></section>`}
 async function salva(){const m=$('#tm'),[demo,...prova]=[...v.querySelectorAll('[data-c]')].map(x=>x.value);
  if(!demo||prova.some(x=>!x)){m.textContent='Escolha os cinco casos.';return}if(new Set([demo,...prova]).size!==PROVA+1){m.textContent='Há um caso repetido.';return}
  m.textContent='Salvando…';try{await F.setDoc(F.doc(db,'trilha',M.id),{demo,prova});await ler();inicio('Seleção salva.')}catch{m.textContent='Não foi possível salvar. Confira se as regras novas foram publicadas no Firebase.'}}

 // um caso
 function comeca(parte){let c,tentativa=1;
  if(parte==='demo')c=caso(conj().demo);
  else if(parte==='pratica')c=proximo();
  else{const G=provas(),g=G.at(-1)||[];tentativa=Math.max(1,G.length+(cheia(g)?1:0));const feitos=cheia(g)?[]:g.map(a=>a.caso);c=caso(conj().prova.find(id=>!feitos.includes(id)))}
  if(!c)return inicio();s={id:c.id,parte,tentativa,a:{},fin:parte==='demo'};LS.set(K,s);joga();scrollTo(0,0)}
 function joga(){const c=caso(s.id);t0=Date.now();v.className='';
  const t={demo:'Caso demonstrado',pratica:'Prática guiada',prova:'Prova'}[s.parte];
  v.innerHTML=`<div class="w"><div class="row"><button data-a="volta">‹ Voltar ao módulo</button><b>${t}</b></div><p class="ctx">${esc(c.ctx)}</p><p class="mut">${esc(origem(c))}</p>${c.status==='aprovado'?'':'<p class="nr">Não revisado: gabarito do banco, sem aval da preceptora. Não entra no seu perfil de erros. Se discordar, avise pela aba Casos.</p>'}</div><div class="estudo"><div id="tt" class="tr"></div><div class="lado"><form class="w"></form></div></div>`;
  $('form').onsubmit=e=>e.preventDefault();$('form').oninput=inp;T=trace($('#tt'),ok=>{const f=$('form');if(f&&s&&!s.fin)f.inert=!ok});pinta();T.set(c,s.fin&&s.parte!=='prova')}
 function pinta(){const c=caso(s.id),demo=s.parte==='demo',mostra=s.fin&&s.parte!=='prova',dis=s.fin?'disabled':'';
  const fim=!s.fin?`<button type="button" class="go" data-a="corrige">${s.parte==='prova'?'Responder':'Corrigir'}</button> <span class="mut" id="tw" aria-live="polite"></span>`:
   `<section class="res">${mostra?`<h2 style="margin-top:0">${esc(c.dx)}</h2><p>${esc(c.why)}</p><p>Para levar: ${esc(c.tip)}</p>`:'<p>Resposta registrada. A correção aparece no fim da prova.</p>'}${demo?'':'<p class="mut" id="ts" aria-live="polite"></p>'}<div class="row">${demo?'':`<button type="button" class="go" data-a="segue">${s.parte==='prova'&&cheia(provas().at(-1)||[])?'Ver o resultado':'Próximo caso'}</button>`}<button type="button" data-a="volta">Voltar ao módulo</button></div></section>`;
  $('form').inert=false;
  $('form').innerHTML=`<fieldset><legend>${M.titulo}</legend>${M.ks.map(k=>`<div class="f"><b>${NM[k]}</b>${demo?`<p>${esc(show(k,truth(c,k),c))}</p><p class="mut">${HOW[k]}</p>`:campo(k,s.a,dis)+(mostra?retorno(c,k,s.a):'')}</div>`).join('')}${demo?'':`<div class="f"><b>${NM.cz}</b>${campo('cz',s.a,dis)}</div>`}${fim}</fieldset>`}
 function inp(e){const k=e.target.dataset.k;if(!k)return;const x=e.target.value.replace(',','.').trim();s.a[k]=x===''||isNaN(x)?'':+x;LS.set(K,s)}
 function corrige(){const c=caso(s.id);if(!T.ok(c))return;const f=[...M.ks,'cz'].filter(k=>s.a[k]==null||s.a[k]==='');if(f.length){$('#tw').textContent='Falta: '+f.map(k=>NM[k].replace('?','')).join(', ')+'.';return}
  s.fin=true;LS.set(K,s);const r=laudo(c,itens(c,M.ks,s.a),s.a,{modo:s.parte==='prova'?'plantão':'guiado',revisado:c.status==='aprovado',segundos:Math.round((Date.now()-t0)/1000),trilha:{modulo:M.n,parte:s.parte,tentativa:s.tentativa}});
  const m=document.createElement('p'),p=registrar(r,m);pinta();T.atualiza();$('#ts').replaceWith(m);m.className='mut';m.setAttribute('aria-live','polite');T.set(c,s.parte!=='prova');$('.res').scrollIntoView();return p}
 v.onclick=e=>{const b=e.target.closest('button');if(!b)return;const{a,k,v:x}=b.dataset;
  if(k&&s&&!s.fin){if(!T.ok(caso(s.id)))return;s.a[k]=x;for(const o of v.querySelectorAll(`button[data-k=${k}]`))o.setAttribute('aria-pressed',o===b);LS.set(K,s)}
  else if(a==='volta')inicio();else if(a==='salva')salva();else if(a==='corrige')corrige();
  else if(a==='segue')s.parte==='prova'&&cheia(provas().at(-1)||[])?inicio():s.parte==='pratica'&&meus('pratica').length>=PRATICA&&meus('pratica').length%PRATICA===0?inicio('Prática concluída.'):comeca(s.parte);
  else if(a)comeca(a)};
 return{abre,ler,usa:id=>(DOC[M.id]?usados():[]).includes(id)}}
