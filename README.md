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

## Compasso

O residente escolhe o que medir (RR, PR, QRS, QT ou Livre) e toca nos dois pontos do traçado. As marcas podem ser arrastadas, com lupa, ou movidas 10 ms por vez. No RR, a marca encosta no pico do R mais próximo (R1 e R2).

O compasso mostra a medida em ms e mm. Não calcula a FC, não preenche o laudo e não aponta P, QRS e T antes da correção: isso faz parte do exercício.

## Trilha

A aba Trilha tem módulos de estudo; por enquanto, só o módulo 1 (frequência e ritmo). Residentes de outras residências ainda não a veem.

1. Publique o `firestore.rules` novo antes de atualizar o site. Sem ele, os laudos novos não são salvos no servidor e ficam na fila do aparelho.
2. Na aba Trilha, o administrador ou a preceptora escolhe um caso de demonstração e quatro de prova, no quadro "Casos do módulo", e salva.
3. A preceptora encontra os cinco em Revisar casos, no filtro "Usados na trilha". A demonstração e a prova abrem quando os cinco estiverem aprovados. A aula e a prática já funcionam antes.

Cada laudo passa a guardar também:

- `respostas`: o que foi marcado em cada campo, para recalcular o resultado se o caso for aprovado ou corrigido depois.
- `trilha`: `modulo`, `parte` (`pratica` ou `prova`) e `tentativa`. Só existe nos laudos feitos na trilha.

O quadro "Seus temas" usa só casos aprovados hoje e só o primeiro laudo de cada caso. Um tema fica a reforçar com dois erros ou mais nos últimos cinco casos, e sai depois de três acertos seguidos.
