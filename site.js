(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const FONE = '5591984130800';

  /* ---------- menu do celular ---------- */
  const menu = $('#menu'), abreMenu = $('.abre-menu');
  const fechaMenu = () => { menu.classList.remove('on'); abreMenu.setAttribute('aria-expanded', 'false'); };
  abreMenu.addEventListener('click', () => {
    abreMenu.setAttribute('aria-expanded', String(menu.classList.toggle('on')));
  });
  menu.addEventListener('click', e => e.target.closest('a') && fechaMenu());
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('on')) { fechaMenu(); abreMenu.focus(); } });

  /* ---------- parallax: cada [data-p] anda numa velocidade ---------- */
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  let camadas = [], marcado = false;
  const medir = () => {
    camadas.forEach(c => { c.el.style.translate = ''; });
    camadas = $$('[data-p]').map(el => {
      const dono = el.closest('[data-cena]') || el.parentElement;
      const r = dono.getBoundingClientRect();
      return { el, p: +el.dataset.p, meio: r.top + scrollY + r.height / 2, alt: r.height, inicio: el.closest('.hero,.capa') !== null };
    });
    mover();
  };
  const mover = () => {
    marcado = false;
    if (calmo.matches) return;
    const y = scrollY, v = innerHeight, f = innerWidth < 820 ? .6 : 1;
    for (const c of camadas) {
      const d = c.inicio ? y : Math.max(-v * .7, Math.min(v * .7, y + v / 2 - c.meio));
      c.el.style.translate = `0 ${(d * c.p * f).toFixed(1)}px`;
    }
  };
  addEventListener('scroll', () => { if (!marcado) { marcado = true; requestAnimationFrame(mover); } }, { passive: true });
  let largura = 0;
  new ResizeObserver(() => medir()).observe(document.body);
  addEventListener('resize', () => { if (innerWidth !== largura) { largura = innerWidth; medir(); } });
  calmo.addEventListener('change', medir);

  /* ---------- lista de pedido ---------- */
  const CHAVE = 'lisboa-lista';
  let lista = [];
  try { lista = JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { lista = []; }
  const dlg = $('dialog.lista'), ul = $('.itens'), sem = $('.sem'), aviso = $('#aviso'), zap = $('#zap'), obs = $('#obs');

  const texto = () => {
    const t = ['Olá! Quero um orçamento:', ''];
    lista.forEach(i => t.push(`${i.q} x ${i.n}${i.c ? ` (${i.c})` : ''}`));
    if (obs.value.trim()) t.push('', `Observação: ${obs.value.trim()}`);
    return lista.length || obs.value.trim() ? t.join('\n') : 'Olá! Quero um orçamento.';
  };
  const linkZap = () => { zap.href = `https://wa.me/${FONE}?text=${encodeURIComponent(texto())}`; };
  const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; };
  const icone = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${n}"/></svg>`;

  function desenha() {
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)); } catch { /* navegação privada: a lista vale só nesta página */ }
    $$('.abre-lista b').forEach(b => { b.textContent = lista.length; });
    sem.hidden = lista.length > 0;
    ul.replaceChildren(...lista.map((i, k) => {
      const li = el('li'), nome = el('span', i.n);
      if (i.c) nome.append(el('small', `Código ${i.c}`));
      const qt = el('div', '', 'qt'), out = el('output', String(i.q));
      [[-1, 'M5 12h14', 'Diminuir'], [1, 'M5 12h14M12 5v14', 'Aumentar']].forEach(([d, ic, r]) => {
        const b = el('button'); b.type = 'button'; b.dataset.k = k; b.dataset.d = d;
        b.setAttribute('aria-label', d < 0 && i.q === 1 ? `Tirar ${i.n} da lista` : `${r} quantidade de ${i.n}`);
        b.innerHTML = icone(ic); d < 0 ? qt.append(b, out) : qt.append(b);
      });
      li.append(nome, qt); return li;
    }));
    $$('.add[data-c]').forEach(b => {
      const tem = lista.some(i => i.c === b.dataset.c);
      b.classList.toggle('tem', tem);
      b.lastElementChild.textContent = tem ? 'Na sua lista' : 'Pôr na lista';
    });
    linkZap();
  }
  function poe(n, c = '', q = 1) {
    const i = lista.find(x => (c ? x.c === c : x.n === n));
    if (i) i.q += q; else lista.push({ n, c, q });
    desenha();
    aviso.textContent = `${n} está na sua lista.`;
    $$('.abre-lista').forEach(b => { b.classList.remove('bate'); void b.offsetWidth; b.classList.add('bate'); });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-c][data-n]');
    if (a) { if (a.classList.contains('tem')) dlg.showModal(); else poe(a.dataset.n, a.dataset.c); return; }
    if (e.target.closest('.abre-lista,[data-abre-lista]')) { fechaMenu(); dlg.showModal(); }
    if (e.target.closest('.fecha') || e.target === dlg) dlg.close();
  });
  ul.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = +b.dataset.k, d = +b.dataset.d;
    lista[k].q += d; if (lista[k].q < 1) lista.splice(k, 1);
    desenha();
    ($(`.qt button[data-k="${k}"][data-d="${d}"]`) || $('.fecha')).focus();
  });
  $('#livre').addEventListener('submit', e => {
    e.preventDefault(); const c = $('#item'); const v = c.value.trim();
    if (v) { poe(v); c.value = ''; } c.focus();
  });
  obs.addEventListener('input', linkZap);
  addEventListener('storage', e => { if (e.key === CHAVE) { try { lista = JSON.parse(e.newValue) || []; } catch { lista = []; } desenha(); } });
  desenha();

  /* ---------- guia: qual broca usar ---------- */
  $$('.escolha').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', g).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('.resposta', g.parentElement.parentElement).forEach(r => { r.hidden = r.id !== b.getAttribute('aria-controls'); });
  }));

  /* ---------- guia: conta da parede ---------- */
  const conta = $('#conta');
  if (conta) {
    const out = $('output', conta), bt = $('#poe-parede');
    const n = id => Math.max(0, parseFloat($(id).value.replace(',', '.')) || 0);
    const f = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    const calc = () => {
      const m = Math.max(0, n('#comp') * n('#alt') - n('#vaos')), d = Math.round(n('#demaos')) || 1;
      out.textContent = m ? `${f(m)} m² de parede, ${f(m * d)} m² de tinta em ${d} ${d > 1 ? 'demãos' : 'demão'}` : 'Preencha as medidas para ver o total';
      bt.disabled = !m; bt.dataset.t = `Tinta para ${f(m * d)} m² (${f(m)} m² de parede em ${d} ${d > 1 ? 'demãos' : 'demão'})`;
    };
    conta.addEventListener('input', calc); calc();
    bt.addEventListener('click', () => { poe(bt.dataset.t); dlg.showModal(); });
  }

  /* ---------- produtos: busca e seção atual ---------- */
  const q = $('#q');
  if (q) {
    const liso = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const cards = $$('.prod').map(c => [c, liso([$('h3', c), $('.mod', c), $('h2', c.closest('.grupo'))].map(x => x ? x.textContent : '').join(' ')), liso(c.textContent)]);
    const vazio = $('.vazio');
    const busca = () => {
      const t = liso(q.value).split(/\s+/).filter(Boolean); let n = 0;
      const noNome = cards.some(([, s]) => t.every(x => s.includes(x)));   // só olha a descrição se o nome não achar nada
      cards.forEach(([c, s, d]) => { const ok = t.every(x => (noNome ? s : d).includes(x)); c.hidden = !ok; c.style.display = ok ? '' : 'none'; n += ok; });
      $$('.grupo').forEach(g => { g.hidden = !$$('.prod', g).some(c => !c.hidden); });
      vazio.hidden = n > 0; $('#termo').textContent = q.value.trim(); $('#pede').dataset.t = q.value.trim();
      $('#total').textContent = q.value.trim() ? `${n} ${n === 1 ? 'produto encontrado' : 'produtos encontrados'}` : '';
      const u = new URL(location); q.value.trim() ? u.searchParams.set('q', q.value.trim()) : u.searchParams.delete('q');
      history.replaceState(null, '', u);
    };
    q.addEventListener('input', () => {
      busca();
      const topo = $('.loja').offsetTop - $('.barra').offsetHeight - $('.topo').offsetHeight;
      if (scrollY > topo) scrollTo({ top: topo, behavior: 'instant' });
    });
    $('#pede').addEventListener('click', e => { poe(e.currentTarget.dataset.t); dlg.showModal(); });
    const ini = new URLSearchParams(location.search).get('q'); if (ini) { q.value = ini; busca(); }
    const chips = $$('.chips a'), faixa = $('.chips');
    const io = new IntersectionObserver(es => es.forEach(x => {
      if (!x.isIntersecting) return;
      chips.forEach(a => {
        const on = a.hash === '#' + x.target.id; a.classList.toggle('on', on);
        if (on) faixa.scrollTo({ left: a.offsetLeft - faixa.offsetLeft - 20, behavior: calmo.matches ? 'auto' : 'smooth' });
      });
    }), { rootMargin: '-35% 0px -60% 0px' });
    $$('.grupo').forEach(g => io.observe(g));
  }
})();
