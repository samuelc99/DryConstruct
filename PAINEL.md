# Painel ADD — adicionar e remover fotos pelo site

O botão **ADD** aparece no fim das galerias:

| Onde | Quando aparece |
|---|---|
| Serviços → Drywall | depois de clicar em "Mostrar mais fotos" |
| Serviços → Steel Frame e Forros removíveis | direto no fim da galeria (enquanto tiverem só 2 fotos); depois, ao clicar em "Mostrar mais fotos" |
| Projetos → Inspirações | depois de clicar em "Ver todas as inspirações" (ou ao escolher uma categoria) |

1. Clique em **ADD**, informe o e-mail e a senha do administrador.
2. Escolha as fotos (até 12 por vez), escreva uma descrição para cada uma e envie.
   Nas inspirações, informe também o título e a categoria.
3. Com o login feito, cada foto mostra uma **lixeira** para removê-la. A barra
   "Modo administrador" (canto inferior esquerdo) tem o botão **Sair**.

### Trocar a imagem principal de um serviço

Com o login feito, a imagem grande de cada serviço (Drywall, Steel Frame e Forros removíveis)
mostra o botão **Trocar imagem**. Ele abre todas as fotos das galerias, mais as imagens
originais do site: escolha uma e clique em **Usar como capa**. A mesma imagem passa a aparecer
no card do serviço na página Início. A foto usada como capa não se repete na galeria logo abaixo.
Para voltar à imagem de antes, escolha-a em "Imagens originais do site".

As fotos são reduzidas e otimizadas no próprio navegador antes do envio: uma foto de 4 MB
do celular vira cerca de 250 KB, em três tamanhos (480, 960 e 1600 px).

## Como funciona

- As listas de fotos ficam em `src/content/galerias.json` e `src/content/inspiracoes.json`;
  as imagens principais dos serviços, em `src/content/capas.json`.
- As fotos enviadas ficam em `public/uploads/`.
- O painel grava essas mudanças **no repositório do GitHub** (um commit por envio). A Vercel
  percebe o commit e publica o site de novo: **as fotos aparecem para todos em 1 a 2 minutos**.
  Até lá, quem enviou já vê as fotos novas na própria tela.
- Remover uma foto enviada pelo painel apaga os arquivos dela. Remover uma das fotos originais
  só a tira da lista; o arquivo continua guardado no projeto. Uma foto que esteja sendo usada
  como imagem principal de um serviço nunca tem os arquivos apagados.
- Todo o histórico fica no GitHub, então qualquer foto removida pode ser recuperada.

## Publicar na Vercel (uma vez)

1. **GitHub:** crie um repositório (pode ser privado) e envie este projeto para ele.
2. **Vercel:** *Add New → Project*, escolha o repositório. A Vercel detecta o Vite sozinha
   (build `npm run build`, pasta `dist`).
3. **Senha do painel:** no computador, rode

   ```
   npm run admin:senha -- "uma senha forte"
   ```

   Ele imprime `ADMIN_PASSWORD_HASH=...` e `ADMIN_SESSION_SECRET=...`. A senha em si não é
   guardada em lugar nenhum: só o hash.
4. **Token do GitHub:** em GitHub → *Settings → Developer settings → Personal access tokens →
   Fine-grained tokens → Generate new token*:
   - *Repository access*: **Only select repositories** → o repositório do site;
   - *Permissions → Repository permissions → Contents*: **Read and write**;
   - anote a data de expiração (o painel para de salvar quando o token vence; basta gerar outro).
5. **Variáveis na Vercel** (*Settings → Environment Variables*, ambiente *Production*):

   | Variável | Valor |
   |---|---|
   | `ADMIN_EMAIL` | o e-mail de acesso ao painel |
   | `ADMIN_PASSWORD_HASH` | o valor gerado no passo 3 |
   | `ADMIN_SESSION_SECRET` | o valor gerado no passo 3 |
   | `GITHUB_TOKEN` | o token do passo 4 |
   | `GITHUB_REPO` | `usuario/repositorio` |
   | `GITHUB_BRANCH` | `main` (ou o branch publicado) |

6. Em *Deployments*, clique em **Redeploy** para as variáveis valerem. Pronto.

**Trocar a senha:** rode o passo 3 de novo, atualize `ADMIN_PASSWORD_HASH` na Vercel e faça
Redeploy.

## Testar no computador

`npm run dev` já atende o painel. Sem `GITHUB_TOKEN`, as alterações vão direto para os arquivos
do projeto (e a página recarrega sozinha). O arquivo `.env.local` (fora do Git) tem uma
**conta de teste** — troque antes de usar a sério:

```
ADMIN_EMAIL=admin@teste.local      senha: teste-painel-123
```

## Segurança

- E-mail e senha conferidos no servidor; a senha é guardada só como hash (scrypt).
- A sessão expira em 8 horas e é assinada (não dá para forjar).
- 5 senhas erradas seguidas bloqueiam novas tentativas daquele endereço por 15 minutos.
- O servidor só aceita imagens de verdade (WebP/JPG), em galerias conhecidas, com tamanho
  limitado, e só grava dentro de `src/content/` e `public/uploads/`.
- O token do GitHub fica só na Vercel e só tem acesso a este repositório.

## Limites

- No plano gratuito da Vercel cabem 100 publicações por dia; cada envio ou remoção é uma.
- O painel funciona na Vercel (e no `npm run dev`). Em outra hospedagem, o site funciona
  normalmente, mas o ADD mostra "O painel não está disponível nesta hospedagem".
