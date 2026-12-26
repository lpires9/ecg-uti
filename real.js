// Sinal real: 8 derivações (I, II, V1-V6), 500 Hz, 5000 amostras em µV, int16 em diferenças, comprimido (deflate) e em base64.
const ORD=['I','II','V1','V2','V3','V4','V5','V6'],memo=new Map();
export async function real(c){
 if(memo.has(c.id))return memo.get(c.id);
 const b=Uint8Array.from(atob(c.sinal),x=>x.charCodeAt(0)),d=new DataView(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),n=5000,S={};
 if(d.byteLength!==ORD.length*n*2)throw Error('sinal');
 ORD.forEach((k,j)=>{const v=S[k]=new Float64Array(n);let a=0;for(let i=0;i<n;i++){a=(a+d.getInt16((j*n+i)*2,true))<<16>>16;v[i]=a/1000}});
 for(const k of['III','aVR','aVL','aVF'])S[k]=new Float64Array(n);
 for(let i=0;i<n;i++){const a=S.I[i],b=S.II[i];S.III[i]=b-a;S.aVR[i]=-(a+b)/2;S.aVL[i]=a-b/2;S.aVF[i]=b-a/2}
 const r={S,P:[],Q:[]};memo.set(c.id,r);return r}
