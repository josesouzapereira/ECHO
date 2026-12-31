# ECHO

An interface that feels.

![Uma cortina de fios crus com a palavra ECHO tingida em anil, sendo aberta por uma mão](capa.jpg)

Um lugar para guardar o que você sente sem precisar explicar. Você mexe na tela, os fios respondem ao jeito do toque, e quando aquilo parece com você, você guarda.

**https://josesouzapereira.github.io/ECHO/**

## A ideia

Tudo na tela é feito com os mesmos 366 fios, um para cada dia do ano. Um fio a mais costura as coleções.

- **O gesto escolhe a atmosfera.** Alisar devagar, arranhar, segurar parado, tremer, rodar: cada jeito de tocar leva a uma das 14 atmosferas. Em cada uma mudam a escultura, a cor, a luz, a letra, o corte dos botões, o ritmo e o som. O lugar das coisas nunca muda.
- **Os fios repetem o que a mão fez**, cada vez mais fraco. É o eco.
- **Ao guardar, a cor sai de todos os fios e fica só no de hoje.** Com o tempo a cortina vira o ano da pessoa: cada fio é um dia, e a altura da cor é a hora.
- **As fotos aparecem tingidas nos fios.** Dá para passar a mão por dentro delas.

O ECHO não diz o que ninguém sente, não dá nota e não cobra registro. Quem dá nome é a pessoa.

## Privacidade

- Tudo fica no aparelho. Não existe conta nem servidor.
- Guardar não pede senha. Ler pede: cada registro é cifrado (ECDH P-256 e AES-GCM de 256 bits), e a chave que abre fica trancada pela senha (PBKDF2). Quem esquece a senha perde o acesso.
- A cópia de segurança é um arquivo `.echo`, também cifrado.
- A IA que liga memórias é um mapa de 42 mil palavras que roda dentro do aparelho. Só funciona se a pessoa deixar, e nenhum texto é enviado.
- Sai do aparelho apenas o nome da música procurada (para a Apple, o Deezer ou o Spotify da pessoa) e o pedido da capa e do trecho.

## No celular

No iPhone, abra pelo Safari, toque em Compartilhar e em Adicionar à Tela de Início, e use pelo ícone. Pelo navegador, o iPhone apaga os dados de um site depois de sete dias sem abrir; pelo ícone, não. No Android, o Chrome oferece Instalar.

Depois da primeira vez, abre sem internet.

## Rodar no computador

Não tem instalação nem etapa de montagem. Qualquer servidor de arquivos serve:

```
python3 -m http.server 8000
```

## Arquivos

| Arquivo | O que faz |
| --- | --- |
| `js/esculturas.js` | As 15 formas, escritas fio a fio |
| `js/atmosferas.js` | Cor, luz, letra, corte, ritmo e física de cada atmosfera |
| `js/fios.js` | Física, luz e sombra (WebGL 2, sem biblioteca) |
| `js/gesto.js` | Lê o jeito do toque, decide a atmosfera e faz o eco |
| `js/som.js` | Som ambiente gerado na hora |
| `js/ano.js` | O ano e o mês na cortina |
| `js/cofre.js` | Banco, senha, cifra e cópia de segurança |
| `js/guardar.js`, `js/memorias.js`, `js/ajustes.js` | As telas |
| `js/musica.js`, `busca.html` | Busca de música e Spotify |
| `js/ligacoes.js`, `dados/palavras.json` | A IA de dentro do aparelho |
| `sw.js` | Abrir sem internet |

Para mudar uma atmosfera, comece por `js/atmosferas.js`. Ao publicar uma versão nova, troque o número em `VERSAO`, no `sw.js`.

## Se for um dia difícil

O botão **Alguém** fica sempre no alto da tela, com uma pessoa de confiança e o CVV (188, gratuito, 24 horas). O ECHO não substitui acompanhamento profissional.

## Créditos

Ideia e direção: Pietro. Desenvolvido com o Claude.

Letra: Roboto Flex, licença OFL. Mapa de palavras: fastText da Explosion (CC0) e wordfreq (CC BY-SA 4.0). Os textos completos estão em `licencas/`.
