# Acesso restrito

A página inicial mostra só o login. Casos, gabaritos, laudos e a lista de acesso ficam no Firestore, protegidos por `firestore.rules`. **Não envie `casos-ecg.json` para este repositório**: ele é público.

## Configuração (uma vez)

1. Em console.firebase.google.com, crie um projeto no plano Spark, sem Analytics.
2. Authentication: ative o provedor Google. Em Configurações > Domínios autorizados, adicione `lpires9.github.io`.
3. Firestore Database: crie o banco em modo de produção, região `southamerica-east1` (a região não muda depois).
4. Em Regras, substitua tudo pelo conteúdo de `firestore.rules` e publique.
5. Em Dados, crie a coleção `users`. O ID do documento é o seu e-mail Google em minúsculas, com os campos de texto `nome` e `papel` = `admin`.
6. Configurações do projeto > Seus apps > Web: registre o app e copie o `firebaseConfig` para `config.js`.
7. Entre no site, aba Administração: importe os arquivos de casos e libere os e-mails.

## Quem vê o quê

- **Residente de intensiva:** todos os casos, com aviso nos não revisados, e o botão de avisar a preceptora.
- **Residente de outra residência:** só os casos aprovados.
- **Preceptora:** revisa casos, lê avisos e comenta laudos.
- **Administrador:** acessos e importação. Lê os avisos, mas não os laudos dos colegas.

Depois de mudar `firestore.rules`, publique o texto novo no console do Firebase: o GitHub não faz isso sozinho.

## O que conta na nota

Cada laudo guarda `revisado`: `true` se o caso estava aprovado pela preceptora quando o laudo foi corrigido, `false` se não estava. Só os laudos com `true` entram em "Onde você erra" e "Erros por etapa". Os outros aparecem separados, fora da nota. Laudos anteriores a esse campo não o têm e também ficam separados. O valor não muda se o caso for revisado ou corrigido depois.
