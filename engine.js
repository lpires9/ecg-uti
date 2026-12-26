// Motor de traçado sintético. Não contém casos nem gabaritos: eles ficam no Firestore, atrás do login.
const CH=['I','aVF','V1','V2','V3','V4','V5','V6'];
const N={ // batimento normal
 qrs:{I:[[.18,-.05],[.5,.65],[.82,-.08]],aVF:[[.18,-.08],[.5,.9],[.85,-.1]],V1:[[.3,.2],[.65,-1]],V2:[[.3,.4],[.65,-1.4]],V3:[[.35,.8],[.7,-.9]],V4:[[.14,-.05],[.45,1.4],[.8,-.45]],V5:[[.14,-.1],[.47,1.3],[.82,-.2]],V6:[[.14,-.1],[.5,1],[.85,-.06]]},
 st:{},t:{I:.2,aVF:.24,V1:-.05,V2:.32,V3:.38,V4:.38,V5:.32,V6:.24}};
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const cosw=u=>(1-Math.cos(Math.PI*u))/2;
function synth(c){
 const fs=500,n=5000,R=rng(+c.id.slice(1)*977),S=Object.fromEntries(CH.map(k=>[k,new Float64Array(n)]));
 const m=c.m||N,rr=60000/c.hr,P=[],Q=[]; // tempos em ms
 const j=()=> (R()-.5)*rr*.03;
 if(c.wenck){for(let t=-2850;t<10500;t+=c.pp*4)c.wenck.concat(null).forEach((p,i)=>{P.push(t+i*c.pp);if(p)Q.push(t+i*c.pp+p)})}
 else if(c.m2){let i=0;for(let t=-c.pp*c.m2+250;t<10500;t+=c.pp,i++){P.push(t);if(i%c.m2!==c.m2-1)Q.push(t+c.pr)}}
 else if(c.atr==='s'&&c.avd){for(let t=-300;t<10500;t+=c.pp)P.push(t+j()*.3);for(let t=-900;t<10500;t+=rr)Q.push(t)}
 else if(c.atr==='s'){for(let t=-rr+320;t<10500;t+=rr+j()){P.push(t-c.pr);Q.push(t)}}
 else if(c.atr==='fa'&&!c.avd){for(let t=-300;t<10500;){Q.push(t);t+=rr*(.72+.62*R())}}
 else for(let t=-rr+180;t<10500;t+=rr)Q.push(t);
 const add=(k,t,v)=>{const i=Math.round(t*fs/1000);if(i>=0&&i<n)S[k][i]+=v};
 const pa={I:.07,aVF:.12,V2:.07,V3:.06,V4:.06,V5:.06,V6:.05};
 for(const p of P)for(let i=0;i<=100;i+=2){const u=i/100,b=Math.sin(Math.PI*u)**2;for(const k of CH)add(k,p+i,k==='V1'?(u<.5?.07:-.05)*Math.sin(2*Math.PI*(u%.5))**2:pa[k]*b)}
 for(const q0 of Q){const q=Math.round(q0/2)*2,g=.97+.06*R();
  for(const k of CH){const pts=[[0,0],...m.qrs[k]],[J,E]=(m.st||{})[k]||[0,0];pts.push([1,J]);
   for(let i=0;i<c.qrs;i+=2){const f=i/c.qrs;let s=0;while(f>=pts[s+1][0])s++;const[a,va]=pts[s],[b,vb]=pts[s+1],u=(f-a)/(b-a);add(k,q+i,(va+(vb-va)*(.5*u+.5*cosw(u)))*g)}
   const tw=c.tw||Math.min(210,(c.qt-c.qrs)*.75),ts=c.qt-tw,tp=ts+tw*.58,T=m.t[k];
   for(let i=c.qrs+c.qrs%2;i<=c.qt;i+=2){let v;if(i<ts)v=J+(E-J)*(i-c.qrs)/(ts-c.qrs);else if(i<tp)v=E+(T-E+Math.sign(T)*Math.abs(E)*.4)*cosw((i-ts)/(tp-ts));else v=(T+Math.sign(T)*Math.abs(E)*.4)*(1-cosw((i-tp)/(c.qt-tp)));add(k,q+i,v)}}}
 const ph=[...Array(8)].map(()=>R()*7);
 for(let i=0;i<n;i++){const t=i/fs;
  if(c.atr==='fa'){const w=Math.sin(2*Math.PI*6.1*t+1.6*Math.sin(2*Math.PI*.7*t+ph[0]))+.6*Math.sin(2*Math.PI*7.7*t+ph[1]+1.2*Math.sin(2*Math.PI*.43*t)),e=.7+.3*Math.sin(2*Math.PI*.31*t+ph[2]);S.V1[i]+=.05*w*e;S.aVF[i]+=.03*w*e;S.I[i]+=.012*w*e;S.V2[i]+=.025*w*e;for(const k of['V3','V4','V5','V6'])S[k][i]+=.01*w*e}
  if(c.atr==='fl'){const u=((t*1000-180+60)/200%1+1)%1,w=u<.7?1-2*cosw(u/.7):-1+2*cosw((u-.7)/.3);S.aVF[i]+=.14*w;S.I[i]+=.015*w;S.V1[i]+=u>.62?.13*Math.sin(Math.PI*(u-.62)/.38):0;S.V2[i]+=.03*-w;for(const k of['V5','V6'])S[k][i]+=.03*w}
  CH.forEach((k,q)=>S[k][i]+=.02*Math.sin(2*Math.PI*.23*t+ph[q])+(R()-.5)*.014)}
 const o={...S,II:new Float64Array(n),III:new Float64Array(n),aVR:new Float64Array(n),aVL:new Float64Array(n)};
 for(let i=0;i<n;i++){const a=S.I[i],f=S.aVF[i];o.II[i]=f+a/2;o.III[i]=f-a/2;o.aVR[i]=-(a+f+a/2)/2;o.aVL[i]=a-(f+a/2)/2}
 return{S:o,P,Q:Q.map(q=>Math.round(q/2)*2),fs};
}
export{synth};
