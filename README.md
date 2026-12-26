# Acesso restrito

A página inicial mostra só o login. Casos, gabaritos, laudos e a lista de acesso ficam no Firestore, protegidos por `firestore.rules`. **Não envie `casos-ecg.json` para este repositório**: ele é público.

## Configuração (uma vez)

1. Em console.firebase.google.com, crie um projeto no plano Spark, sem Analytics.
2. Authentication: ative o provedor Google. Em Configurações > Domínios autorizados, adicione `lpires9.github.io`.
3. Firestore Database: crie o banco em modo de produção, região `southamerica-east1` (a região não muda depois).
4. Em Regras, substitua tudo pelo conteúdo de `firestore.rules` e publique.
5. Em Dados, crie a coleção `users`. O ID do documento é o seu e-mail Google em minúsculas, com os campos de texto `nome` e `papel` = `admin`.
6. Configurações do projeto > Seus apps > Web: registre o app e copie o `firebaseConfig` para `config.js`.
7. Entre no site, aba Administração: importe `casos-ecg.json` e libere os e-mails.
