/* Deixa o ECHO abrir sem internet. Só guarda os arquivos do próprio app; nada do que a pessoa registra passa por aqui. */
const VERSAO = 'echo-1';
const ARQUIVOS = [
  './',
  'index.html',
  'busca.html',
  'estilo.css',
  'manifest.webmanifest',
  'fontes/RobotoFlex-echo.woff2',
  'icones/icone-180.png',
  'icones/icone-192.png',
  'icones/icone-512.png',
  'dados/palavras.json',
  ...[
    'app',
    'nucleo',
    'base',
    'fios',
    'esculturas',
    'atmosferas',
    'recorte',
    'tinta',
    'letras',
    'ano',
    'gesto',
    'som',
    'cofre',
    'guardar',
    'memorias',
    'ajustes',
    'musica',
    'ligacoes',
    'exemplo'
  ].map(n => 'js/' + n + '.js')
];
/* um arquivo que falhe não pode impedir os outros de ficarem guardados */
self.addEventListener('install', e =>
  e.waitUntil(
    caches
      .open(VERSAO)
      .then(c => Promise.all(ARQUIVOS.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => null))))
      .then(() => self.skipWaiting())
  )
);
self.addEventListener('activate', e =>
  e.waitUntil(
    caches
      .keys()
      .then(k => Promise.all(k.filter(n => n.startsWith('echo-') && n !== VERSAO).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  )
);
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname))
    return;
  /* mostra o que já tem e busca a versão nova por trás; ela vale na próxima abertura */
  e.respondWith(
    caches.open(VERSAO).then(async c => {
      const chave = e.request.mode === 'navigate' && !u.pathname.endsWith('busca.html') ? './' : e.request,
        tem = await c.match(chave, { ignoreSearch: true });
      const rede = fetch(e.request)
        .then(r => {
          if (r.ok && r.type === 'basic') c.put(chave, r.clone());
          return r;
        })
        .catch(() => tem || Response.error());
      return tem || rede;
    })
  );
});
