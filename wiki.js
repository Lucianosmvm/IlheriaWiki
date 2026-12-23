(() => {
  'use strict';
  const source = document.getElementById('wiki-source');
  const page = document.getElementById('current-page');
  const landing = document.getElementById('landing');
  const search = document.getElementById('busca');
  const mobile = document.getElementById('mobile-nav');
  const sections = [...source.querySelectorAll('section')];
  const sectionById = new Map(sections.map(s => [s.id, s]));
  const categories = [['materiais','Materiais'],['ferramentas','Ferramentas'],['armas','Armas'],['equipamentos','Equipamentos'],['comidas','Comidas'],['pocoes','Poções'],['fazenda','Sementes'],['construcao','Construção']];
  const categoryIds = new Set(categories.map(c => c[0]));
  const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const escape = s => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const items = [...source.querySelectorAll('.card[id^="i-"]')].map(el => ({
    id:el.id, name:el.querySelector('.name')?.textContent.trim() || el.id,
    type:el.querySelector('.type')?.textContent.trim() || 'Item', category:el.closest('section').id,
    image:el.querySelector('.top img')?.src || '', desc:el.querySelector('.desc')?.textContent.trim() || '',
    stats:el.querySelector('.stats')?.textContent.trim() || '', el,
    search:norm(el.querySelector('.name')?.textContent + ' ' + el.querySelector('.desc')?.textContent + ' ' + el.querySelector('details')?.textContent)
  }));
  const itemById = new Map(items.map(i => [i.id, i]));
  const recipes = [...(sectionById.get('receitas')?.querySelectorAll('.recipe') || [])];
  const mobs = [...(sectionById.get('criaturas')?.querySelectorAll('tr[data-s]') || [])];
  const achievements = [...(sectionById.get('conquistas')?.querySelectorAll('.ach') || [])];
  const guides = sections.filter(s => !categoryIds.has(s.id) && !['receitas','criaturas','conquistas','screenshots'].includes(s.id));
  document.getElementById('wiki-counts').textContent = `${items.length} itens · ${recipes.length} receitas · ${mobs.length} criaturas · ${achievements.length} conquistas`;
  const state = {route:'inicio', category:'todos', sort:'name', limit:36, quantity:1, searchLimit:24};
  const icon = item => `<img class="item-icon" src="${escape(item.image)}" alt="" loading="lazy">`;
  const crumb = text => `<div class="breadcrumb"><a href="#inicio">Início</a><span>›</span>${text}</div>`;
  const card = item => `<a class="item-card" href="#${item.id}"><span class="item-art">${icon(item)}</span><small>${escape(item.type)}</small><strong>${escape(item.name)}</strong><span>Ver item e obtenção →</span></a>`;
  const overviewLinks = `<div class="subnav"><a href="#primeiros-passos">Primeiros passos</a><a href="#sobrevivencia">Sobrevivência</a><a href="#mundo">Biomas</a><a href="#camadas">Cavernas</a><a href="#vilarejos">Vilarejos</a><a href="#chefes">Chefes</a><a href="#construcao-guia">Construção</a><a href="#exploracao">Museu e exploração</a><a href="#biomas45">Biomas e cores</a><a href="#pantano">Pântano</a><a href="#castelos">Castelos e masmorras</a><a href="#pesca">Pesca</a><a href="#animais">Animais e montarias</a><a href="#combate">Combate</a><a href="#mapa-diario">Mapa e diário</a><a href="#mundo-vivo">Mundo vivo</a><a href="#interface">Mundos e opções</a><a href="#celular">Celular (Android)</a><a href="#menu">Menu do jogo</a><a href="#novidades">Novidades</a><a href="#receitas">Criação</a></div>`;
  function showCurrent() { landing.hidden = true; page.hidden = false; }
  function copyElement(el) {
    const clone = el.cloneNode(true);
    if (clone.id) { clone.dataset.anchor = clone.id; clone.removeAttribute('id'); }
    clone.querySelectorAll('[id]').forEach(node => { node.dataset.anchor = node.id; node.removeAttribute('id'); });
    clone.querySelectorAll('[target="_blank"]').forEach(a => a.rel = 'noopener');
    return clone;
  }
  function heading(title, desc, eyebrow = 'ENCICLOPÉDIA DA ILHA') {
    return `<div class="page-heading"><div><p class="eyebrow">${eyebrow}</p><h1>${escape(title)}</h1>${desc ? `<p>${escape(desc)}</p>` : ''}</div></div>`;
  }
  function setActive(id) {
    let active = categoryIds.has(id) || itemById.has(id) ? 'itens' : id;
    if (id.startsWith('st-')) active = 'receitas';
    document.querySelectorAll('.site-sidebar a').forEach(a => {
      const selected = a.hash === '#' + active;
      a.classList.toggle('active', selected);
      if (selected) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    mobile.value = [...mobile.options].some(o => o.value === active) ? active : 'inicio';
  }
  function catalog(category = 'todos') {
    state.category = category; showCurrent();
    const list = items.filter(i => category === 'todos' || i.category === category)
      .sort((a,b) => a.name.localeCompare(b.name, 'pt-BR') * (state.sort === 'reverse' ? -1 : 1));
    page.innerHTML = crumb('Itens e equipamentos') + heading('Itens e equipamentos','Encontre o item. Descubra como criar e para que usar.') +
      `<div class="filters" aria-label="Categorias de itens"><a href="#itens" class="${category === 'todos'?'active':''}">Todos</a>${categories.map(([id,label])=>`<a href="#${id}" class="${category===id?'active':''}">${label}</a>`).join('')}<label class="sr-only" for="sort-items">Ordenar itens</label><select id="sort-items"><option value="name">Nome: A–Z</option><option value="reverse">Nome: Z–A</option></select></div><p class="search-summary">${list.length} itens${list.length>state.limit ? ` · mostrando ${Math.min(state.limit,list.length)}`:''}</p><div class="item-grid">${list.slice(0,state.limit).map(card).join('')}</div>${list.length>state.limit?'<button class="load-more" data-more="items">Mostrar mais itens</button>':''}`;
    page.querySelector('#sort-items').value = state.sort;
  }
  function detail(item) {
    showCurrent(); state.quantity = 1;
    page.innerHTML = crumb(`<a href="#itens">Itens e equipamentos</a><span>›</span><span>${escape(item.name)}</span>`) +
      `<div class="item-summary"><div class="item-portrait">${icon(item)}</div><div><p class="eyebrow">${escape(item.type)}</p><h1>${escape(item.name)}</h1>${item.desc?`<p>${escape(item.desc)}</p>`:''}</div></div><div class="detail-layout"><div><div class="detail-content"></div><p class="item-help">Para criar no jogo, use <strong>E</strong>, selecione a receita e confirme em <strong>Criar</strong>. A estação e os materiais precisam estar disponíveis.</p></div><aside><h2>Informações do item</h2><div class="attribute">Categoria: <strong>${escape(item.type)}</strong></div>${item.stats.split(' · ').filter(Boolean).map(s=>`<div class="attribute">${escape(s)}</div>`).join('')}<p class="muted tiny" style="margin-top:18px">Dados do jogo, organizados para consulta.</p></aside></div>`;
    const body = page.querySelector('.detail-content');
    const details = [...item.el.querySelectorAll(':scope > details')];
    if (details.length) details.forEach(d => body.appendChild(copyElement(d)));
    else body.innerHTML = '<h2>Onde conseguir</h2><p class="muted">Explore a ilha para encontrar este recurso. Consulte as receitas e os guias para conhecer suas utilizações.</p>';
    const craftDetails = [...body.querySelectorAll('details')].find(d => /obter|criar/i.test(d.querySelector('summary')?.textContent || ''));
    const craftRecipes = [...(craftDetails?.querySelectorAll('.recipe') || [])];
    if (craftRecipes.length) {
      const controls = document.createElement('div'); controls.className = 'quantity';
      controls.innerHTML = '<label for="recipe-quantity">Quantidade de criações</label><span><button data-quantity="-1" aria-label="Diminuir quantidade" disabled>−</button><input id="recipe-quantity" type="number" min="1" max="99" value="1" inputmode="numeric"><button data-quantity="1" aria-label="Aumentar quantidade">+</button></span>';
      craftDetails.after(controls);
      craftRecipes.forEach(r => r.querySelectorAll('.chip span').forEach(span => {
        const text = span.textContent.trim(), match = text.match(/\s*×\s*(\d+)$/);
        span.dataset.baseName = text.replace(/\s*×\s*\d+$/, ''); span.dataset.baseCount = match ? match[1] : '1';
      }));
      craftDetails.open = true;
    }
  }
  function quantity(value) {
    state.quantity = Math.max(1, Math.min(99, Number.parseInt(value,10)||1));
    const input = page.querySelector('#recipe-quantity'); if (!input) return;
    input.value = state.quantity;
    page.querySelector('[data-quantity="-1"]').disabled = state.quantity === 1;
    page.querySelector('[data-quantity="1"]').disabled = state.quantity === 99;
    page.querySelectorAll('[data-base-count]').forEach(el => el.textContent = `${el.dataset.baseName} ×${Number(el.dataset.baseCount)*state.quantity}`);
  }
  function section(id, anchor) {
    const original = sectionById.get(id); if (!original) return;
    showCurrent();
    page.innerHTML = crumb(escape(original.querySelector('h2')?.textContent || 'Guia da ilha')) + (guides.includes(original) ? overviewLinks : '');
    const clone = copyElement(original); clone.classList.add('guide-body');
    const title = clone.querySelector('h2'); if (title) { const h1 = document.createElement('h1'); h1.innerHTML = title.innerHTML; title.replaceWith(h1); }
    page.appendChild(clone);
    if (id === 'receitas') {
      const stations = [...clone.querySelectorAll('[data-anchor^="st-"]')];
      const links = document.createElement('div'); links.className = 'subnav';
      stations.forEach(s => { const a = document.createElement('a'); a.href = '#'+s.dataset.anchor; a.textContent = s.textContent; links.append(a); });
      clone.querySelector('h1')?.after(links);
    }
    clone.querySelectorAll('table').forEach(table => {
      const wide = (table.rows[0]?.cells.length || 0) > 4;
      const wrap=document.createElement('div');wrap.className='table-wrap';
      if(wide){table.classList.add('wide-table');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Tabela: role horizontalmente para consultar todas as colunas');const hint=document.createElement('p');hint.className='table-hint muted tiny';hint.textContent='Deslize a tabela para ver todas as colunas →';table.before(hint);}
      table.before(wrap);wrap.appendChild(table);
    });
    clone.querySelectorAll('.shot img').forEach(img => { const button=document.createElement('button');button.type='button';button.setAttribute('aria-label',img.closest('figure')?.querySelector('figcaption')?.textContent || 'Ampliar captura');img.before(button);button.appendChild(img); });
    if (anchor) requestAnimationFrame(()=>{ const target=[...page.querySelectorAll('[data-anchor]')].find(el=>el.dataset.anchor===anchor); if(target)target.scrollIntoView({block:'start'}); });
  }
  function searchResults() {
    const query = norm(search.value); showCurrent();
    const foundItems = items.filter(i=>i.search.includes(query));
    const foundRecipes = recipes.filter(r=>norm(r.textContent).includes(query));
    const foundGuides = guides.filter(s=>norm(s.textContent).includes(query));
    const foundMobs = mobs.filter(m=>norm(m.textContent).includes(query));
    const foundAchievements = achievements.filter(a=>norm(a.textContent).includes(query));
    const total = foundItems.length + foundRecipes.length + foundGuides.length + foundMobs.length + foundAchievements.length;
    page.innerHTML = crumb('Busca') + heading('Resultados da busca',`${total} resultados para “${search.value.trim()}”`,'CONSULTA DA WIKI');
    if (!total) { page.insertAdjacentHTML('beforeend','<p class="empty">Nada encontrado. Tente outro nome, ingrediente ou estação.</p>'); return; }
    if (foundItems.length) page.insertAdjacentHTML('beforeend',`<h2 class="results-heading">Itens (${foundItems.length})</h2><div class="item-grid">${foundItems.slice(0,state.searchLimit).map(card).join('')}</div>`);
    if (foundRecipes.length) {
      const group = document.createElement('div');group.innerHTML=`<h2 class="results-heading">Receitas (${foundRecipes.length})</h2>`;
      foundRecipes.slice(0,state.searchLimit).forEach(r=>group.appendChild(copyElement(r)));page.appendChild(group);
    }
    const resultLinks = (title, entries, id) => {
      if (!entries.length) return;
      page.insertAdjacentHTML('beforeend',`<h2 class="results-heading">${title} (${entries.length})</h2>`);
      entries.slice(0,state.searchLimit).forEach(el => {
        const label = el.querySelector('h2')?.textContent || el.querySelector('b,strong')?.textContent || el.textContent.trim().slice(0,80);
        page.insertAdjacentHTML('beforeend',`<a class="search-result" href="#${id || el.id}"><strong>${escape(label)}</strong><p>${escape(el.textContent.trim().replace(/\s+/g,' ').slice(0,170))}…</p></a>`);
      });
    };
    resultLinks('Guias',foundGuides);resultLinks('Criaturas',foundMobs,'criaturas');resultLinks('Conquistas',foundAchievements,'conquistas');
    if ([foundItems,foundRecipes,foundGuides,foundMobs,foundAchievements].some(list=>list.length>state.searchLimit))page.insertAdjacentHTML('beforeend','<button class="load-more" data-more="search">Mostrar mais resultados</button>');
  }
  function craftingGuide() {
    showCurrent();page.innerHTML=crumb('Criação')+heading('Como criar no jogo','Escolha a receita, confira os requisitos e confirme a criação.','GUIA DO JOGADOR')+`<div class="guide-body"><ol><li>Para o que se faz com as mãos, abra a mochila com <span class="kbd">E</span> e vá em <strong>Criação</strong>. Para o resto, interaja com a estação: cada uma mostra as receitas dela.</li><li>Escolha uma categoria ou busque pelo nome da receita ou de um ingrediente.</li><li>Selecione uma receita na lista. O painel de detalhes mostra os materiais e a estação necessária.</li><li>Se faltarem materiais, use <strong>Acompanhar materiais na tela</strong> para ver a lista enquanto joga.</li><li>Ajuste a quantidade nos botões <span class="kbd">−</span> e <span class="kbd">+</span> e confirme em <strong>Criar</strong>. Fornalha, fogueira e defumador levam um tempo: volte depois para <strong>Recolher</strong>.</li></ol><p>O filtro <strong>Só disponíveis</strong> mostra as receitas que podem ser feitas agora. As demais receitas descobertas continuam visíveis quando o filtro está desligado.</p><p><a class="primary" href="#receitas">Consultar todas as receitas →</a></p></div>`;
  }
  function route(rawId, scroll = true) {
    const id = rawId || 'inicio'; state.route = id; setActive(id);
    if (!id.startsWith('buscar?')) search.value = '';
    if (id === 'inicio') { landing.hidden=false;page.hidden=true;document.title='Ilheria Wiki — Guia do jogador'; }
    else if (id === 'itens' || categoryIds.has(id)) { catalog(id==='itens'?'todos':id);document.title='Itens e equipamentos — Ilheria Wiki'; }
    else if (itemById.has(id)) { detail(itemById.get(id));document.title=itemById.get(id).name+' — Ilheria Wiki'; }
    else if (id.startsWith('buscar?')) { search.value = new URLSearchParams(id.slice(7)).get('q') || '';searchResults();document.title='Busca — Ilheria Wiki'; }
    else if (id === 'criacao') { craftingGuide();document.title='Criação — Ilheria Wiki'; }
    else {
      const target=source.querySelector('#'+CSS.escape(id==='primeiros-passos'?'inicio':id));
      const parent=target?.closest('section');
      if (!parent) {showCurrent();page.innerHTML=heading('Página não encontrada','Use a navegação ou a busca para continuar.');}
      else {section(parent.id, parent.id===target.id?null:target.id);setActive(parent.id==='inicio'?'primeiros-passos':parent.id);document.title=(parent.querySelector('h2')?.textContent || 'Guia')+' — Ilheria Wiki';}
    }
    if(scroll)window.scrollTo({top:0});
  }
  function go(id) { state.limit=36;state.searchLimit=24;history.pushState(null,'','#'+id);route(id); }
  document.addEventListener('click', e => {
    const link=e.target.closest('a[href^="#"]');
    if(link && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button===0) {e.preventDefault();let id;try{id=decodeURIComponent(link.hash.slice(1));}catch{id='inicio';}go(id);return;}
    const button=e.target.closest('button');if(!button)return;
    if(button.dataset.more==='items'){state.limit+=36;catalog(state.category);}
    if(button.dataset.more==='search'){state.searchLimit+=24;searchResults();}
    if(button.dataset.quantity)quantity(state.quantity+Number(button.dataset.quantity));
    if(button.closest('.shot')){const img=button.querySelector('img');if(img){const dialog=document.getElementById('lightbox');dialog.querySelector('img').src=img.src;dialog.querySelector('img').alt=button.getAttribute('aria-label');dialog.showModal();}}
  });
  page.addEventListener('change',e=>{
    if(e.target.id==='sort-items'){state.sort=e.target.value;catalog(state.category);}
    if(e.target.id==='recipe-quantity')quantity(e.target.value);
  });
  search.addEventListener('input',()=>{
    state.searchLimit=24;const id=search.value.trim()?'buscar?q='+encodeURIComponent(search.value.trim()):'itens';
    const wasSearch=state.route.startsWith('buscar?');history[wasSearch?'replaceState':'pushState'](null,'','#'+id);route(id,!wasSearch);search.focus();
  });
  document.querySelector('.search').addEventListener('submit',e=>{e.preventDefault();if(search.value.trim())go('buscar?q='+encodeURIComponent(search.value.trim()));});
  mobile.addEventListener('change',()=>go(mobile.value));
  window.addEventListener('popstate',()=>route(decodeHash()));
  window.addEventListener('hashchange',()=>route(decodeHash()));
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();search.focus();}});
  const lightbox=document.getElementById('lightbox');lightbox.querySelector('button').addEventListener('click',()=>lightbox.close());lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close();});
  function decodeHash(){const raw=location.hash.slice(1);if(raw.startsWith('buscar?'))return raw;try{return decodeURIComponent(raw);}catch{return 'inicio';}}
  route(decodeHash(),false);
})();
