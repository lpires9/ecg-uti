import{firebaseConfig}from'./config.js';
const V='12.19.0',$=i=>document.getElementById(i),msg=t=>$('msg').textContent=t;
if(!firebaseConfig)msg('Configuração pendente.');
else try{
 const base=`https://www.gstatic.com/firebasejs/${V}/`;
 const[{initializeApp},A,F]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
 const app=initializeApp(firebaseConfig),auth=A.getAuth(app),db=F.getFirestore(app);
 $('in').onclick=async()=>{msg('');try{const p=new A.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await A.signInWithPopup(auth,p)}catch(e){msg(e.code==='auth/popup-blocked'?'O navegador bloqueou a janela de login. Libere pop-ups e tente de novo.':e.code==='auth/unauthorized-domain'?'Este domínio não está autorizado no Firebase.':'O login não foi concluído. Tente de novo.')}};
 const sair=()=>A.signOut(auth);$('out').onclick=sair;let was=false;
 A.onAuthStateChanged(auth,async u=>{
  if(!u){if(was){location.reload();return}$('in').disabled=false;$('in').hidden=false;$('out').hidden=true;return}
  was=true;$('in').hidden=true;msg('Verificando acesso…');const email=(u.email||'').toLowerCase();
  let me=null;try{const s=await F.getDoc(F.doc(db,'users',email));me=s.exists()?s.data():null}catch(e){if(e.code!=='permission-denied'){msg('Sem conexão com o servidor. Recarregue a página.');$('out').hidden=false;return}}
  if(!me){msg(`A conta ${email} não tem acesso.`);$('out').hidden=false;return}
  const{start}=await import('./app.js');await start({F,db,sair,me:{...me,email}});msg('');$('login').hidden=true;$('app').hidden=false;dispatchEvent(new Event('resize'));
 });
}catch{msg('Não foi possível carregar o login. Recarregue a página.')}
