![ECHO](capa.jpg)

# ECHO

Um lugar para colocar o que você sente, vê, ouve e pensa. Painel, diário, mural e páginas, só no seu celular.

**Abrir:** https://josesouzapereira.github.io/ECHO/

## A ideia

O ECHO é uma folha de papel só.

- **Dobrada**, é o painel: blocos que você monta, arrasta e muda de tamanho. Os tamanhos seguem a proporção do papel, em que a metade tem sempre o mesmo formato do inteiro.
- **Aberta**, é a página do dia: texto, foto, música, áudio e sentimento, na hora em que entraram.
- **Toda aberta**, é o mural: tudo na mesma parede.

Cada sentimento é um jeito de marcar o papel. Raiva é a folha amassada e aberta de novo, medo é a que foi dobrada até ficar pequena, saudade é o carbono de uma carta. A folha inteira vira o papel do que você sente hoje. No dia seguinte ela volta em branco, mas a tinta de ontem ainda aparece pelo avesso.

## O que dá para fazer

- Montar o painel com treze tipos de bloco
- Escrever direto na página do dia, com rascunho que não se perde
- Colocar foto, música (com capa e trecho), áudio e sentimento
- Rever dias antigos, que ficam como foram: só dá para responder ou acrescentar
- Ver o mês e o ano na cor dos dias
- Criar páginas com texto, listas, fotos, músicas e outras páginas dentro
- Trocar nome, cor e papel de cada sentimento, ou criar os seus
- Ligar o Spotify para ver o que está tocando
- Pôr senha no que já passou e salvar uma cópia fechada

## Privacidade

O que você coloca fica só no aparelho, cifrado (ECDH P-256 e AES-GCM de 256 bits). Com senha, os dias que passaram só abrem com ela, e ninguém recupera uma senha esquecida. Saem do aparelho apenas o nome da música procurada e o pedido da capa e do trecho. As ligações entre memórias são feitas no próprio aparelho, e só com licença.

O ECHO não é diagnóstico nem substitui acompanhamento profissional. Se precisar conversar, o CVV atende no 188, de graça, 24 horas.

## Rodar no computador

Não tem etapa de montagem nem dependência. Qualquer servidor de arquivos serve:

```
python3 -m http.server 8000
```

Depois é abrir http://localhost:8000.

## Arquivos

| Pasta | O que tem |
| --- | --- |
| `app/` | O código, em módulos de JavaScript |
| `folha.css` | Todo o visual |
| `papeis/` | O relevo de cada papel, em cinza; a cor entra na hora |
| `exemplo/` | Fotos e sons do ano de exemplo |
| `dados/` | Mapa de palavras em português, para as ligações |
| `sw.js` | Faz abrir sem internet |

## Créditos

Conceito: Pietro. Código, papéis e fotos do exemplo: feitos com Claude.

- Letra: [Piazzolla](https://github.com/huertatipografica/piazzolla), de Juan Pablo del Peral, Huerta Tipográfica (OFL)
- Fotos `cafe` (Rachel Michetti) e `gata` (Stéfan van der Walt): CC0, do scikit-image
- Mapa de palavras: vetores fastText da Explosion (CC0) e frequências do wordfreq, de Robyn Speer (CC BY-SA 4.0). Detalhes em `licencas/palavras.txt`
- A primeira versão, com os fios, está no ramo `fios`
