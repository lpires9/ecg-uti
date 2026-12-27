import{synth}from'./engine.js';import{real}from'./real.js';
const LAY=[['I','aVR','V1','V4'],['II','aVL','V2','V5'],['III','aVF','V3','V6']],LB={I:'DI',II:'DII',III:'DIII'},MX=8,MW=266,MH=140,RY=[20,54,88,122];
// aviso(true) quando o traçado do caso pedido está na tela; aviso(false) enquanto carrega ou se falhar.
export function trace(root,aviso=()=>{}){
 root.innerHTML=`<div class="paper"><canvas role="img" aria-label="ECG de 12 derivações com DII longo"></canvas></div><div class="w tools"><div class="row"><button data-z="0">Inteiro</button><button data-z="-" aria-label="Diminuir zoom">−</button><button data-z="+" aria-label="Aumentar zoom">+</button><button data-m="-.25" aria-label="Mover marca 10 ms para trás">◂ 10 ms</button><button data-m=".25" aria-label="Mover marca 10 ms para a frente">10 ms ▸</button><button data-x>Limpar compasso</button></div><p class="ms" aria-live="polite"></p></div>`;
 const box=root.firstChild,cv=box.firstChild,ms=root.querySelector('.ms');let c=null,sig,mk=false,Z=0,G=3,cal=[];
 function draw(){if(!c||!sig||!box.clientWidth)return;const fit=box.clientWidth/MW,z=Z||Math.max(fit,innerWidth<700?3:fit),d=Math.min(devicePixelRatio||1,2),W=MW*z,H=MH*z;G=z;cv.width=W*d;cv.height=H*d;cv.style.width=W+'px';cv.style.height=H+'px';
  const x=cv.getContext('2d');x.scale(d,d);x.fillStyle='#fff3f1';x.fillRect(0,0,W,H);
  for(const[st,col,lw]of[[1,'#f7d5d3',.5],[5,'#e9a5a5',.8]]){if(st*z<2.5)continue;x.strokeStyle=col;x.lineWidth=lw;x.beginPath();for(let i=0;i<=MW;i+=st){x.moveTo(i*z,0);x.lineTo(i*z,H)}for(let i=0;i<=MH;i+=st){x.moveTo(0,i*z);x.lineTo(W,i*z)}x.stroke()}
  if(mk)marks(x,z);
  x.strokeStyle=x.fillStyle='#22151a';x.lineWidth=Math.max(1,z*.28);x.lineJoin='round';x.font='600 '+Math.max(11,z*3.6)+'px system-ui,sans-serif';
  const line=(L,a,b,y)=>{x.beginPath();for(let i=a;i<b;i++){const X=(MX+i/20)*z,Y=(y-sig.S[L][i]*10)*z;i===a?x.moveTo(X,Y):x.lineTo(X,Y)}x.stroke()};
  LAY.forEach((r,j)=>r.forEach((L,k)=>{line(L,k*1250,(k+1)*1250,RY[j]);if(k){x.beginPath();x.moveTo((MX+k*62.5)*z,(RY[j]-6)*z);x.lineTo((MX+k*62.5)*z,(RY[j]-3)*z);x.stroke()}x.fillText(LB[L]||L,(MX+k*62.5+1.5)*z,(RY[j]-11)*z)}));
  line('II',0,5000,RY[3]);x.fillText('DII',(MX+1.5)*z,(RY[3]-11)*z);
  for(const y of RY){x.beginPath();for(const[i,[a,b]]of[[1,0],[2,0],[2,-10],[6,-10],[6,0],[7,0]].entries())i?x.lineTo(a*z,(y+b)*z):x.moveTo(a*z,(y+b)*z);x.stroke()}
  x.strokeStyle='#1238c4';x.lineWidth=1.5;for(const p of cal){x.beginPath();x.moveTo(p[0]*z,0);x.lineTo(p[0]*z,H);x.moveTo(p[0]*z-6,p[1]*z);x.lineTo(p[0]*z+6,p[1]*z);x.stroke()}
  if(cal[1]){const t=Math.round(Math.abs(cal[1][0]-cal[0][0])*40),f=v=>v.toFixed(1).replace('.',',');ms.textContent=`${t} ms (${f(t/40)} mm)${t>=250?`, ${Math.round(60000/t)}/min`:''} · altura ${f(Math.abs(cal[0][1]-cal[1][1]))} mm`}else ms.textContent=cal.length?'Toque no segundo ponto.':'Compasso: toque em dois pontos do traçado.'}
 function marks(x,z){const X=t=>(MX+t/40)*z,y=RY[3],q=sig.Q.find(t=>t>1000&&t+c.qt<9500),p=c.atr==='s'&&c.pr&&!c.avd;x.font='600 '+Math.max(11,z*3)+'px system-ui,sans-serif';
  const band=(a,b,col,l,dy)=>{x.fillStyle=col+'44';x.fillRect(X(a),(y-14)*z,X(b)-X(a),20*z);x.fillStyle=col;x.fillRect(X(a),(y+dy)*z,X(b)-X(a),z*.8);x.fillText(l,X(a),(y+dy+4)*z)};
  if(p)band(q-c.pr,q,'#1238c4','PR',7);band(q,q+c.qrs,'#b3123f','QRS',p?11.5:7);band(q+c.qrs,q+c.qt,'#0b6b57','',7);x.fillText('QT até aqui',X(q+c.qt)+3,(y+9)*z);
  if(c.atr==='s'){x.fillStyle='#1238c4';for(const t of sig.P)if(t>0&&t<9900)x.fillText('P',X(t+30),(y-13)*z)}}
 cv.onclick=e=>{if(!c)return;const r=cv.getBoundingClientRect();if(cal.length>1)cal=[];cal.push([(e.clientX-r.left)/G,(e.clientY-r.top)/G]);draw()};
 root.querySelector('.tools').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{z,m}=b.dataset;if(m){if(cal.length)cal.at(-1)[0]+=+m}else if(z){const o=(box.scrollLeft+box.clientWidth/2)/G,fit=box.clientWidth/MW;Z=z==='0'?fit:Math.min(8,Math.max(fit,z==='+'?G*1.35:G/1.35));draw();box.scrollLeft=o*G-box.clientWidth/2;return}else cal=[];draw()};
 new ResizeObserver(draw).observe(box);
 const limpa=()=>{c=sig=null;mk=false;cal=[];cv.width=cv.width;box.scrollLeft=0;aviso(false)},diz=t=>{ms.textContent=box.dataset.m=t};
 let n=0;return{ok:k=>!!c&&k===c,async set(k,m=false){const id=++n;if(k!==c){limpa();let r;try{if(k.real)diz('Carregando traçado…');if(k.real&&!k.sinal)k.sinal=await k.load();r=k.real?await real(k):synth(k)}catch{if(id===n)diz('Não foi possível abrir este traçado. O caso fica bloqueado até ele abrir. Recarregue a página.');return}if(id!==n)return;sig=r;cal=[];delete box.dataset.m}c=k;mk=m&&!k.real;draw();aviso(true)}}}
