/* Deixa o ECHO abrir sem internet. Só guarda os arquivos do próprio app; nada do que a pessoa coloca passa por aqui. */
const VERSAO = 'echo-3';
const PAPEIS = [
  'tranquilidade',
  'alegria',
  'melancolia',
  'intensidade',
  'confusao',
  'nostalgia',
  'raiva',
  'medo',
  'ansiedade',
  'vazio',
  'amor',
  'saudade',
  'esperanca',
  'cansaco',
  'miniaturas',
  'vinco',
  'quebra'
];
const MODULOS = [
  'app',
  'base',
  'papel',
  'dados',
  'cofre',
  'pecas',
  'musica',
  'conta',
  'vistas',
  'por',
  'dia',
  'mural',
  'mes',
  'paginas',
  'arrasta',
  'painel',
  'ajustes',
  'combina',
  'ligacoes',
  'exemplo'
];
const ARQUIVOS = [
  './',
  'busca.html',
  'folha.css',
  'manifest.webmanifest',
  'fontes/Piazzolla-echo.woff2',
  'fontes/Piazzolla-Italic-echo.woff2',
  'icones/echo-180.png',
  'icones/echo-192.png',
  'icones/echo-512.png',
  'papeis/grao.png',
  'dados/palavras.json',
  ...PAPEIS.map(n => 'papeis/' + n + '.webp'),
  ...MODULOS.map(n => 'app/' + n + '.js')
];
/* um arquivo que falhe não pode impedir os outros de ficarem guardados */
self.addEventListener('install', e =>
  e.waitUntil(
    caches
      .open(VERSAO)
      .then(c =>
        Promise.all(
          ARQUIVOS.map(u =>
            fetch(u, { cache: 'no-store' })
              .then(r => (r.ok ? c.put(new URL(u, location).href, r) : null))
              .catch(() => null)
          )
        )
      )
      .then(() => self.skipWaiting())
  )
);
self.addEventListener('activate', e =>
  e.waitUntil(
    caches.keys().then(async k => {
      const velhas = k.filter(n => n.startsWith('echo-') && n !== VERSAO);
      await Promise.all(velhas.map(n => caches.delete(n)));
      await self.clients.claim();
      /* quem está com a primeira versão aberta passa para esta na mesma hora */
      if (velhas.includes('echo-1'))
        for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
    })
  )
);
/* cada versão é inteira: o que está guardado vale até a próxima versão do app chegar */
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url),
    raiz = new URL('./', location);
  if (
    e.request.method !== 'GET' ||
    e.request.headers.has('range') ||
    u.origin !== location.origin ||
    !u.pathname.startsWith(raiz.pathname)
  )
    return;
  const pagina = e.request.mode === 'navigate' && !u.pathname.endsWith('busca.html');
  e.respondWith(
    caches.open(VERSAO).then(async c => {
      const tem = await c.match(pagina ? raiz.href : e.request, { ignoreSearch: true, ignoreVary: true });
      if (tem) return tem;
      const r = await fetch(e.request);
      if (r.ok && r.type === 'basic') c.put(pagina ? raiz.href : e.request, r.clone());
      return r;
    })
  );
});
