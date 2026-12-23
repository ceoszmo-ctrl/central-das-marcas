# Painel das marcas (app próprio)

- `index.html`: painel com login (e-mail e senha), só para a equipe.
- `cadastro.html#merakis`, `#zinara`, `#overmove`: formulário público do cliente. Ao enviar, o cliente cai direto em Clientes no painel.
- `acompanhar.html#CODIGO`: página do cliente para acompanhar o pedido (o link sai do botão "Copiar link de acompanhamento" no pedido).
- `logo-merakis.svg`: logo usado no PDF da Merakis.
- `sw.js`, `manifest.webmanifest`, `icone-*.png`: deixam o painel instalável na tela de início e abrindo sem internet.
- `config.js`: endereço e chave "anon public" do Supabase.
- `schema.sql`: cria as tabelas e as regras de acesso no Supabase.

## Como ligar
1. Supabase: crie o projeto, cole `schema.sql` em SQL Editor (trocando SEU-EMAIL-AQUI) e rode.
2. Supabase > Authentication > Users > Add user: crie o login de cada pessoa da equipe (o mesmo e-mail da tabela equipe).
3. Supabase > Authentication > Sign In / Providers: desligue "Allow new users to sign up".
4. Preencha `config.js` e publique a pasta (GitHub Pages).
5. Supabase > Authentication > URL Configuration: coloque o endereço do site em Site URL (para o "Esqueci a senha").

Se você já tinha rodado uma versão anterior do `schema.sql`, rode o arquivo inteiro de novo: ele só acrescenta o que falta.

Para liberar outra pessoa: crie o usuário (passo 2) e rode `insert into public.equipe (email) values ('email@dela');`.

## Instalar no celular e usar sem internet
- iPhone: abra o painel no Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início".
- Android: abra no Chrome, toque nos três pontinhos e depois em "Instalar app" (ou "Adicionar à tela inicial").
- Sem internet, o painel abre com os últimos dados que o aparelho viu. O que for mudado fica guardado no aparelho e é enviado sozinho quando a internet voltar. Uma faixa na barra lateral mostra quantas alterações faltam enviar.
- Precisa ter aberto o painel com internet pelo menos uma vez naquele aparelho.
- Sem internet não chegam cadastros novos de clientes nem mudanças feitas por outras pessoas; isso aparece quando reconectar. Se duas pessoas mudarem o mesmo item offline, fica a última que for enviada.
- Ao tocar em Sair, a cópia dos dados é apagada do aparelho.
