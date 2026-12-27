import{synth}from'./engine.js';import{real}from'./real.js';
const LAY=[['I','aVR','V1','V4'],['II','aVL','V2','V5'],['III','aVF','V3','V6']],LB={I:'DI',II:'DII',III:'DIII'},MX=8,MW=266,MH=140,RY=[20,54,88,122];
// Compasso: cada medida tem duas marcas, na ordem do tempo. O residente é quem as posiciona; o site não aponta as ondas antes da correção.
const MED={
 fc:{n:'FC',r:['R1','R2'],p:['Toque no pico de um R. Se o RR variar, conte os QRS em 10 s × 6.','Toque no R seguinte.'],v:t=>Math.round(60000/t),u:'/min'},
 pr:{n:'PR',r:['P','QRS'],p:['Toque no início da P.','Toque no início do QRS.'],v:t=>t,u:' ms'},
 qrs:{n:'QRS',r:['Início','Fim'],p:['Toque no início do QRS.','Toque no fim do QRS.'],v:t=>t,u:' ms'},
 qt:{n:'QT',r:['QRS','T'],p:['Toque no início do QRS.','Toque no fim da T.'],v:t=>t,u:' ms'},
 livre:{n:'Livre',r:['1','2'],p:['Toque no primeiro ponto.','Toque no segundo ponto.']}};
// aviso(true) quando o traçado do caso pedido está na tela; aviso(false) enquanto carrega ou se falhar.
export function trace(root,aviso=()=>{}){
 root.innerHTML=`<div class="paper"><canvas role="img" aria-label="ECG de 12 derivações com DII longo"></canvas><button type="button" class="marca-c" hidden></button><button type="button" class="marca-c" hidden></button></div><canvas class="lupa" width="320" height="200" hidden aria-hidden="true"></canvas><div class="w tools"><div class="row meds" role="group" aria-label="Compasso: o que medir">${Object.entries(MED).map(([k,m])=>`<button type="button" data-med="${k}" aria-pressed="${k==='fc'}">${m.n}</button>`).join('')}</div><p class="ms" aria-live="polite"></p><div class="row"><button type="button" data-z="0" class="so-pc">Inteiro</button><button type="button" data-z="-" aria-label="Diminuir zoom">−</button><button type="button" data-z="+" aria-label="Aumentar zoom">+</button><button type="button" data-m="-.25" class="cp" aria-label="Mover marca 10 ms para trás">◂</button><button type="button" data-m=".25" class="cp" aria-label="Mover marca 10 ms para a frente">▸</button><button type="button" data-x class="cp" aria-label="Limpar compasso">✕</button><button type="button" data-usar class="go" hidden>Usar no laudo</button></div></div>`;
 const box=root.firstChild,cv=box.firstChild,pegas=[...box.querySelectorAll('.marca-c')],lupa=root.querySelector('.lupa'),ms=root.querySelector('.ms'),usar=root.querySelector('[data-usar]');
 let c=null,sig,mk=false,Z=0,G=3,larg=0,base=3,med='fc',feitas={},ativa=0,arrasta=null; // feitas[medida]=[[x,y],[x,y]], em mm
 const cal=()=>feitas[med]??=[],entre=p=>Math.round(Math.abs(p[1][0]-p[0][0])*40);
 const vir=(v,n=1)=>v.toFixed(n).replace('.',',');
 // Campo do laudo que recebe a medida. Só existe quando a etapa está aberta.
 const campo=()=>med==='livre'?null:root.parentElement.querySelector(`form input[data-k="${med}"]:not(:disabled)`);
 function draw(){if(!c||!sig||!box.clientWidth)return;
  // A escala inicial só muda com a largura: o teclado do celular altera a altura e não deve mexer no traçado.
  if(larg!==box.clientWidth){larg=box.clientWidth;base=innerWidth<700&&innerHeight>500?Math.max(2,Math.min(3,innerHeight*.43/MH)):0}
  const fit=box.clientWidth/MW,z=Z||Math.max(fit,base),d=Math.min(devicePixelRatio||1,2),W=MW*z,H=MH*z;G=z;cv.width=W*d;cv.height=H*d;cv.style.width=W+'px';cv.style.height=H+'px';
  const x=cv.getContext('2d');x.scale(d,d);x.fillStyle='#fff3f1';x.fillRect(0,0,W,H);
  for(const[st,col,lw]of[[1,'#f7d5d3',.5],[5,'#e9a5a5',.8]]){if(st*z<2)continue;x.strokeStyle=col;x.lineWidth=lw;x.beginPath();for(let i=0;i<=MW;i+=st){x.moveTo(i*z,0);x.lineTo(i*z,H)}for(let i=0;i<=MH;i+=st){x.moveTo(0,i*z);x.lineTo(W,i*z)}x.stroke()}
  if(mk)marks(x,z);
  x.strokeStyle=x.fillStyle='#22151a';x.lineWidth=Math.max(1,z*.28);x.lineJoin='round';x.font='600 '+Math.max(11,z*3.6)+'px system-ui,sans-serif';
  const line=(L,a,b,y)=>{x.beginPath();for(let i=a;i<b;i++){const X=(MX+i/20)*z,Y=(y-sig.S[L][i]*10)*z;i===a?x.moveTo(X,Y):x.lineTo(X,Y)}x.stroke()};
  LAY.forEach((r,j)=>r.forEach((L,k)=>{line(L,k*1250,(k+1)*1250,RY[j]);if(k){x.beginPath();x.moveTo((MX+k*62.5)*z,(RY[j]-6)*z);x.lineTo((MX+k*62.5)*z,(RY[j]-3)*z);x.stroke()}x.fillText(LB[L]||L,(MX+k*62.5+1.5)*z,(RY[j]-11)*z)}));
  line('II',0,5000,RY[3]);x.fillText('DII',(MX+1.5)*z,(RY[3]-11)*z);
  for(const y of RY){x.beginPath();for(const[i,[a,b]]of[[1,0],[2,0],[2,-10],[6,-10],[6,0],[7,0]].entries())i?x.lineTo(a*z,(y+b)*z):x.moveTo(a*z,(y+b)*z);x.stroke()}
  const p=cal();x.strokeStyle='#1238c4';x.lineWidth=1.5;for(const[X,Y]of p){x.beginPath();x.moveTo(X*z,0);x.lineTo(X*z,H);if(med==='livre'){x.moveTo(X*z-6,Y*z);x.lineTo(X*z+6,Y*z)}x.stroke()}
  if(p[1]){x.fillStyle='#1238c41a';x.fillRect(p[0][0]*z,0,(p[1][0]-p[0][0])*z,H)}
  painel();poe()}
 // Rótulos: a primeira marca abre para a esquerda e a segunda para a direita, para não se cobrirem em medidas curtas.
 function poe(){const p=cal(),W=MW*G;pegas.forEach((b,i)=>{b.hidden=!p[i];if(!p[i])return;b.textContent=MED[med].r[i];b.setAttribute('aria-label',`Marca ${MED[med].r[i]}. Arraste ou use as setas.`);b.classList.toggle('at',i===ativa);
   const X=p[i][0]*G,w=b.offsetWidth;b.style.left=Math.max(0,Math.min(W-w,i?X:X-w))+'px';b.style.top=box.scrollTop+box.clientHeight-b.offsetHeight-2+'px'})}
 function painel(){const p=cal(),m=MED[med];root.classList.toggle('med',!!p.length);
  for(const b of root.querySelectorAll('[data-med]')){const k=b.dataset.med,q=feitas[k],t=q?.[1]?entre(q):0;b.setAttribute('aria-pressed',k===med);b.textContent=MED[k].n+(t&&MED[k].v?' '+MED[k].v(t):'')}
  if(!p[1])ms.textContent=m.p[p.length];
  else{const t=entre(p);ms.textContent=med==='livre'?`${t} ms (${vir(t/40)} mm)${t>=250?`, ${Math.round(60000/t)}/min`:''} · altura ${vir(Math.abs(p[0][1]-p[1][1]))} mm`:med==='fc'?`R1–R2: ${t} ms (${vir(t/40)} mm)${t?` · FC ${m.v(t)}/min`:''}`:`${m.n}: ${t} ms (${vir(t/40)} mm)`}
  usar.hidden=!p[1]||!entre(p)||!campo()}
 // Pico do QRS mais próximo na derivação tocada. Só na FC: nas outras medidas o ponto certo é o início ou o fim da onda.
 const linha=y=>RY.reduce((a,b,i)=>Math.abs(b-y)<Math.abs(RY[a]-y)?i:a,0);
 function ima(q,raio=50){if(med!=='fc')return;const i0=Math.round((q[0]-MX)*20),l=linha(q[1]),L=l===3?'II':LAY[l][Math.max(0,Math.min(3,Math.floor(i0/1250)))],S=sig.S[L],a=Math.max(0,i0-150),v=[...S.slice(a,i0+150)].sort((x,y)=>x-y),meio=v[v.length>>1];
  let m=-1,j=i0;for(let i=Math.max(0,i0-raio);i<Math.min(5000,i0+raio);i++){const h=Math.abs(S[i]-meio);if(h>m){m=h;j=i}}
  // Máximo na borda da janela não é pico: a marca fica onde o residente tocou.
  if(m>.2&&j>i0-raio&&j<i0+raio-1)q[0]=MX+j/20}
 const limita=q=>q[0]=Math.max(MX,Math.min(MX+250,q[0]));
 // Se uma marca passar da outra, os nomes trocam: a da esquerda é sempre a primeira.
 const ordena=()=>{const p=cal(),q=p[ativa];p.sort((a,b)=>a[0]-b[0]);ativa=Math.max(0,p.indexOf(q))};
 function amplia(q){const x=lupa.getContext('2d'),d=cv.width/(MW*G),w=lupa.width/lupa.height*22*G/3*2,h=w*lupa.height/lupa.width,Y=(med==='livre'?q[1]:RY[linha(q[1])]-3)*G;x.fillStyle='#fff3f1';x.fillRect(0,0,lupa.width,lupa.height);
  x.drawImage(cv,(q[0]*G-w/2)*d,(Y-h/2)*d,w*d,h*d,0,0,lupa.width,lupa.height);lupa.hidden=false;const X=q[0]*G-box.scrollLeft;lupa.style.left=(X<box.clientWidth/2?box.clientWidth-lupa.offsetWidth-8:8)+box.offsetLeft+'px';lupa.style.top=box.offsetTop+8+'px'}
 function marks(x,z){const X=t=>(MX+t/40)*z,y=RY[3],q=sig.Q.find(t=>t>1000&&t+c.qt<9500),p=c.atr==='s'&&c.pr&&!c.avd;x.font='600 '+Math.max(11,z*3)+'px system-ui,sans-serif';
  const band=(a,b,col,l,dy)=>{x.fillStyle=col+'44';x.fillRect(X(a),(y-14)*z,X(b)-X(a),20*z);x.fillStyle=col;x.fillRect(X(a),(y+dy)*z,X(b)-X(a),z*.8);x.fillText(l,X(a),(y+dy+4)*z)};
  if(p)band(q-c.pr,q,'#1238c4','PR',7);band(q,q+c.qrs,'#b3123f','QRS',p?11.5:7);band(q+c.qrs,q+c.qt,'#0b6b57','',7);x.fillText('QT até aqui',X(q+c.qt)+3,(y+9)*z);
  if(c.atr==='s'){x.fillStyle='#1238c4';for(const t of sig.P)if(t>0&&t<9900)x.fillText('P',X(t+30),(y-13)*z)}}
 cv.onclick=e=>{if(!c)return;const r=cv.getBoundingClientRect(),q=[(e.clientX-r.left)/G,(e.clientY-r.top)/G],p=cal();limita(q);ima(q);
  if(p.length<2){p.push(q);ativa=p.length-1}else{ativa=Math.abs(p[0][0]-q[0])<=Math.abs(p[1][0]-q[0])?0:1;p[ativa]=q}ordena();draw()};
 pegas.forEach((b,i)=>{
  b.onpointerdown=e=>{if(!c)return;e.preventDefault();b.focus({preventScroll:true});b.setPointerCapture(e.pointerId);ativa=i;arrasta={x:e.clientX+box.scrollLeft,q:cal()[i],de:cal()[i][0],mexeu:false};draw();amplia(arrasta.q)};
  b.onpointermove=e=>{if(!arrasta)return;const dx=e.clientX+box.scrollLeft-arrasta.x;if(Math.abs(dx)>2)arrasta.mexeu=true;arrasta.q[0]=arrasta.de+dx/G;limita(arrasta.q);draw();amplia(arrasta.q)};
  b.onpointerup=b.onpointercancel=()=>{if(!arrasta)return;const{q,mexeu}=arrasta;arrasta=null;lupa.hidden=true;if(mexeu)ima(q,15);ordena();draw()};
  b.onkeydown=e=>{const s={ArrowLeft:-.25,ArrowRight:.25}[e.key];if(!s||!c)return;e.preventDefault();ativa=i;passo(s);pegas[ativa].focus({preventScroll:true})}});
 const passo=s=>{const q=cal()[ativa];if(!q)return;q[0]+=s;limita(q);ordena();draw()};
 box.addEventListener('scroll',poe,{passive:true});
 root.querySelector('.tools').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{z,m,med:k}=b.dataset;
  if(k){med=k;ativa=Math.max(0,cal().length-1)}
  else if(b===usar){const i=campo();if(!i||!c)return;i.value=MED[med].v(entre(cal()));i.dispatchEvent(new Event('input',{bubbles:true}));draw();ms.textContent=`${MED[med].n} no laudo: ${i.value}${MED[med].u}.`;return}
  else if(m)return passo(+m);
  else if(z){const o=(box.scrollLeft+box.clientWidth/2)/G,oy=(box.scrollTop+box.clientHeight/2)/G,fit=box.clientWidth/MW;Z=z==='0'?fit:Math.min(8,Math.max(fit,z==='+'?G*1.35:G/1.35));draw();box.scrollLeft=o*G-box.clientWidth/2;box.scrollTop=oy*G-box.clientHeight/2;poe();return}
  else feitas[med]=[];
  draw()};
 new ResizeObserver(draw).observe(box);
 const limpa=()=>{c=sig=null;mk=false;feitas={};med='fc';ativa=0;usar.hidden=lupa.hidden=true;for(const b of pegas)b.hidden=true;cv.width=cv.width;box.scrollLeft=0;aviso(false)},diz=t=>{ms.textContent=box.dataset.m=t};
 let n=0;return{atualiza:()=>c&&painel(),ok:k=>!!c&&k===c,async set(k,m=false){const id=++n;if(k!==c){limpa();let r;try{if(k.real)diz('Carregando traçado…');if(k.real&&!k.sinal)k.sinal=await k.load();r=k.real?await real(k):synth(k)}catch{if(id===n)diz('Não foi possível abrir este traçado. O caso fica bloqueado até ele abrir. Recarregue a página.');return}if(id!==n)return;sig=r;delete box.dataset.m}c=k;mk=m&&!k.real;draw();aviso(true)}}}
