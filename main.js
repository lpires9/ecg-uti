import*as C from'./config.js';
const{firebaseConfig,googleClientId}=C;
const V='12.19.0',$=i=>document.getElementById(i),msg=t=>$('msg').textContent=t;
if(!firebaseConfig)msg('Configuração pendente.');
else try{
 const base=`https://www.gstatic.com/firebasejs/${V}/`;
 const[{initializeApp},A,F]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
 const app=initializeApp(firebaseConfig),auth=A.getAuth(app),db=F.getFirestore(app);
 $('in').onclick=async()=>{msg('');try{const p=new A.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await A.signInWithPopup(auth,p)}catch(e){msg(e.code==='auth/popup-blocked'?'O navegador bloqueou a janela de login. Libere pop-ups e tente de novo.':e.code==='auth/unauthorized-domain'?'Este domínio não está autorizado no Firebase.':'O login não foi concluído. Tente de novo.')}};
 // O Safari do iPhone isola o armazenamento de outro domínio e quebra a janela do Firebase; lá o login vai direto ao Google.
 const ios=location.search==='?iphone'||/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
 let direto=false;
 if(ios&&googleClientId)try{
  await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=ok;s.onerror=no;setTimeout(no,8000);document.head.append(s)});
  google.accounts.id.initialize({client_id:googleClientId,ux_mode:'popup',auto_select:false,callback:async r=>{msg('Entrando…');try{await A.signInWithCredential(auth,A.GoogleAuthProvider.credential(r.credential))}catch{msg('O login não foi concluído. Tente de novo.')}}});
  google.accounts.id.renderButton($('gsi'),{theme:'outline',size:'large',text:'signin_with',locale:'pt-BR',width:260});direto=true;
 }catch{}
 const sair=()=>A.signOut(auth);$('out').onclick=sair;let was=false;
 // Recarregar refaz a leitura do zero; a sessão continua aberta neste navegador.
 const re=document.createElement('button');re.id='re';re.className='go';re.hidden=true;re.textContent='Tentar de novo';re.onclick=()=>location.reload();$('out').before(re);
 const falha=t=>{msg(t);re.hidden=false;$('out').textContent='Sair';$('out').hidden=false};
 A.onAuthStateChanged(auth,async u=>{
  if(!u){if(was){location.reload();return}$('in').disabled=false;$('in').hidden=direto;$('gsi').hidden=!direto;$('out').hidden=true;return}
  was=true;$('in').hidden=true;$('gsi').hidden=true;msg('Verificando acesso…');const email=(u.email||'').toLowerCase();
  let me=null;try{const s=await F.getDoc(F.doc(db,'users',email));me=s.exists()?s.data():null}catch(e){if(e.code!=='permission-denied'){falha('Sem conexão com o servidor. Verifique a internet e tente de novo.');return}}
  if(!me){msg(`A conta ${email} não tem acesso.`);$('out').hidden=false;return}
  const lento=setTimeout(()=>falha('O carregamento está demorando mais que o normal. Aguarde ou tente de novo.'),20000);
  try{const{start}=await import('./app.js');await start({F,db,sair,me:{...me,email}})}
  catch(e){console.error(e);$('app').replaceChildren();document.title='Acesso restrito';falha('Não foi possível carregar os casos. Verifique a internet e tente de novo. Se continuar, avise o administrador.');return}
  finally{clearTimeout(lento)}
  msg('');$('login').hidden=true;$('app').hidden=false;dispatchEvent(new Event('resize'));
 });
}catch{msg('Não foi possível carregar o login. Recarregue a página.')}
