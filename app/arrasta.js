/* Mudar a ordem arrastando, numa lista em pé. Serve para as linhas de uma página e para as páginas. */
export function arrasta(lista, pega, aoFim) {
  lista.addEventListener('pointerdown', e => {
    const p = e.target.closest(pega);
    if (!p || !lista.contains(p) || e.button) return;
    e.preventDefault();
    const it = [...lista.children].find(x => x.contains(p)),
      rola = lista.closest('.rola'),
      r0 = it.getBoundingClientRect(),
      s0 = rola?.scrollTop || 0;
    let y = e.clientY,
      vivo = true;
    const y0 = y;
    it.classList.add('levado');
    try {
      p.setPointerCapture(e.pointerId);
    } catch {}
    const poe = () => {
      const d = y - y0 + (rola ? rola.scrollTop - s0 : 0);
      it.style.transform = '';
      const base = it.getBoundingClientRect().top,
        alvo = r0.top - (rola ? rola.scrollTop - s0 : 0) + d,
        meio = alvo + r0.height / 2;
      for (const o of lista.children) {
        if (o === it) continue;
        const r = o.getBoundingClientRect(),
          c = r.top + r.height / 2,
          antes = it.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_PRECEDING;
        if (antes && meio < c) {
          lista.insertBefore(it, o);
          break;
        }
        if (
          !antes &&
          meio > c &&
          (!o.nextSibling || meio < o.nextSibling.getBoundingClientRect?.().top + o.nextSibling.offsetHeight / 2)
        ) {
          lista.insertBefore(it, o.nextSibling);
          break;
        }
      }
      it.style.transform = `translateY(${alvo - it.getBoundingClientRect().top}px)`;
      return base;
    };
    const roda = () => {
      if (!vivo) return;
      if (rola) {
        const v = y < 110 ? (y - 110) / 9 : y > innerHeight - 130 ? (y - innerHeight + 130) / 9 : 0;
        if (v) {
          rola.scrollTop += v;
          poe();
        }
      }
      requestAnimationFrame(roda);
    };
    const anda = m => {
        y = m.clientY;
        poe();
      },
      fim = () => {
        vivo = false;
        removeEventListener('pointermove', anda);
        removeEventListener('pointerup', fim);
        removeEventListener('pointercancel', fim);
        it.style.transform = '';
        it.classList.remove('levado');
        aoFim();
      };
    addEventListener('pointermove', anda);
    addEventListener('pointerup', fim);
    addEventListener('pointercancel', fim);
    requestAnimationFrame(roda);
  });
  /* pelo teclado: setas em cima da alça */
  lista.addEventListener('keydown', e => {
    const p = e.target.closest?.(pega);
    if (!p || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const it = [...lista.children].find(x => x.contains(p)),
      o = e.key === 'ArrowUp' ? it.previousElementSibling : it.nextElementSibling;
    if (!o) return;
    e.key === 'ArrowUp' ? lista.insertBefore(it, o) : lista.insertBefore(o, it);
    p.focus();
    aoFim();
  });
}
