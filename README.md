# ☕ Café Hermom — Estoque, validade, vendas e fiado

Sistema do café da Igreja Hermom. Um único `index.html` (sem build), com Firebase (Firestore + Login) e deploy na Vercel, no mesmo fluxo do Gênesis 3D.

## O que o sistema faz

**Painel** — vendido e recebido no dia, fiado em aberto, linha do tempo de validade dos próximos 2 meses, estoque baixo e últimas vendas.

**Estoque** — cadastro de produto (nome, categoria, preço de venda, mínimo para aviso). Cada compra entra como um **lote** com data da compra, validade, quantidade e custo. O mesmo produto pode ter vários lotes com validades diferentes. Lotes vencidos podem ser descartados (entram como perda nas métricas).

**Vendas** — tela de balcão: toque no produto para adicionar, escolha Pix/Dinheiro/Cartão (com cálculo de troco) e finalize. Com "Deixar para pagar depois", o pedido vai direto para A receber.

**A receber** (antigo fiado) — nome de quem pegou, dia, lista suspensa com os itens (mostra estoque), quantidade, valor unitário e total automáticos. Botões: Salvar, Editar, Excluir, Limpar e Pago (com data e forma de pagamento). Resumo "quem está devendo" com "Quitar tudo" por pessoa.

**Métricas** — faturamento (vendido x recebido), produtos que mais vendem, vendas por categoria, dias da semana, formas de pagamento, ranking com lucro, produtos parados e perdas por validade. Filtros de 7, 30, 90 dias, ano e tudo.

### Regras que deixam tudo amarrado
- Toda venda e todo fiado **dão baixa no estoque** na hora, sempre do lote que vence primeiro. Lote vencido não é vendido.
- Editar um fiado devolve os itens antigos e tira os novos; excluir um fiado ou cancelar uma venda devolve tudo ao estoque.
- O preço fica gravado na venda: mudar o preço do produto depois não altera fiados antigos.
- **Pop-up de validade** ao abrir o sistema: avisa a partir de 60 dias antes ("Vence em 2 meses", "3 semanas", "5 dias", "Vence amanhã", "Vence hoje", "Venceu há X dias"), enquanto houver unidades daquele lote no estoque. O sino no topo reabre os avisos.
- **Pop-up de produto acabando** logo depois de uma venda que deixa o produto no mínimo ou esgotado.

## Estrutura

```
index.html           → o app inteiro
firebase-config.js   → suas chaves do Firebase (vazio = modo local)
firestore.rules      → regras de segurança do Firestore
vercel.json          → configuração da Vercel
```

Coleções no Firestore: `cafe_produtos`, `cafe_lotes`, `cafe_vendas` (prefixo `cafe_` para poder usar o mesmo projeto Firebase de outros apps da igreja).

## Testar antes (modo local)

Com o `firebase-config.js` vazio, o app funciona salvando no navegador. Abra com um servidor local (o `import` não funciona abrindo o arquivo com duplo clique):

```bash
npx serve .
# ou: python3 -m http.server 8080
```

No painel, clique em **Carregar exemplo** para ver tudo funcionando com dados fictícios. Depois apague os produtos de exemplo (ou limpe os dados do site no navegador).

## Publicar

### 1. Firebase
1. Em [console.firebase.google.com](https://console.firebase.google.com), crie um projeto (ou use o da igreja).
2. **Firestore Database** → Criar banco → modo produção → região `southamerica-east1` (São Paulo).
3. **Firestore → Regras**: cole o conteúdo de `firestore.rules` e publique. Se o projeto já tiver regras de outros apps, junte os blocos `match` em vez de substituir.
4. **Authentication → Método de login** → ative **E-mail/senha**.
5. **Authentication → Usuários → Adicionar usuário**: e-mail `cafe@igrejahermom.app` (não precisa existir) e, como senha, o **PIN de 6 números** da equipe (ex.: `482915`).
6. **Configurações do projeto → Seus apps → Web (</>)**: registre o app e copie o `firebaseConfig` para o `firebase-config.js`. Se usar outro e-mail no passo 5, altere também o `loginEmail` no mesmo arquivo.

### Login por PIN
A equipe só digita o PIN no teclado numérico da tela. Por trás, o app entra no Firebase com o e-mail fixo do `firebase-config.js` e o PIN como senha, então as regras de segurança continuam valendo. Depois de várias tentativas erradas, o Firebase bloqueia por alguns minutos.

**Trocar o PIN:** no Firebase, Authentication → Usuários → menu ⋮ do usuário do café → Excluir conta; depois adicione de novo com o mesmo e-mail e o PIN novo. Os dados do café não são afetados.

### 2. GitHub
```bash
git init
git add .
git commit -m "Café Hermom: estoque, vendas e fiado"
git branch -M main
git remote add origin https://github.com/WiltonScharan/cafe-hermom.git
git push -u origin main
```

### 3. Vercel
1. **Add New → Project** → importe o repositório `cafe-hermom`.
2. Framework Preset: **Other**. Sem comando de build, diretório raiz `./`.
3. Deploy.

### 4. Liberar o domínio no login
No Firebase: **Authentication → Configurações → Domínios autorizados** → adicione o domínio da Vercel (ex.: `cafe-hermom.vercel.app`). Sem isso o login não funciona no site publicado.

## Backup e planilhas
Na barra lateral (ou no botão ⋯ no celular): exportar estoque e vendas em CSV (abre no Excel), baixar backup completo em JSON e importar backup. O importar também serve para levar os dados do modo local para o Firebase.

## Dicas
- O app funciona com internet instável: o Firestore guarda as alterações no aparelho e sincroniza quando a conexão volta.
- Os gráficos usam Chart.js pela internet; sem conexão, o restante do sistema continua funcionando.
- Para mudar a janela de aviso de validade, altere `JANELA_VALIDADE` (em dias) no `index.html`.
