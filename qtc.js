// QTc: fórmula única do site. Para trocar, mude só FORMULA ('Fridericia' ou 'Bazett').
export const FORMULA='Fridericia';
const RAIZ={Fridericia:Math.cbrt,Bazett:Math.sqrt};
export const qtcMs=(qt,fc)=>qt>0&&fc>0?Math.round(qt/RAIZ[FORMULA](60/fc)):null;
// Corte: > 450 ms em homem, ≥ 460 ms em mulher. Sem o sexo no contexto, de 451 a 459 ms fica indefinido (null).
export const qtcClasse=(ms,ctx='')=>{if(ms==null)return null;const h=/\b(homem|masculino)\b/i.test(ctx),m=/\b(mulher|feminin[oa])\b/i.test(ctx);
 if(h!==m)return ms>=(h?451:460)?'p':'n';return ms<=450?'n':ms>=460?'p':null};
