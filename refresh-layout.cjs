// Atualiza o layout usando a wiki exportada pelo jogo ou o conteúdo já preservado nesta página.
// node refresh-layout.cjs [caminho/da/wiki/exportada/index.html]
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(process.argv[2] || path.join(__dirname, 'index.html'), 'utf8');
let content = source.match(/<!-- GAME_CONTENT_START -->([\s\S]*?)<!-- GAME_CONTENT_END -->/)?.[1]
  || source.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1];
if (!content) throw new Error('Conteúdo da wiki não encontrado.');
content = content.replace(/Ilh(?:é|&#233;|&eacute;)ria/g, 'Ilheria')
  .replace(/Ilheria, a Ilha Errante/gi, 'Ilheria')
  .replace(/Ilha Errante/gi, 'Ilheria');
const sprite = id => content.match(new RegExp('id="i-' + id + '"[^>]*>[\\s\\S]*?<img[^>]*src="([^"]+)"'))?.[1] || '';
const mockup = path.join(__dirname, '..', 'shots', 'mockups', 'wiki', 'wiki-proposta.html');
const existing = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const version = content.match(/id="versao">([^<]+)</)?.[1] || '';
const shot = caption => content.match(new RegExp('src="([^"]+)" alt="' + caption))?.[1];
const landscape = shot('Uma base com casa de madeira') || source.match(/data-hero src="([^"]+)"/)?.[1]
  || existing.match(/data-hero src="([^"]+)"/)?.[1]
  || (fs.existsSync(mockup) ? fs.readFileSync(mockup, 'utf8').match(/const landscape='([^']+)'/)?.[1] : '') || '';
const link = (id, label, icon) => `<a href="#${id}">${icon ? `<img src="${sprite(icon)}" alt="">` : ''}<span>${label}</span></a>`;
const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ilheria Wiki — Guia do jogador</title><meta name="description" content="Guia de Ilheria: itens, receitas, criaturas, biomas, cavernas, conquistas e primeiros passos. Explore e prepare sua próxima aventura.">
<meta name="color-scheme" content="light dark"><link rel="stylesheet" href="wiki.css"><script src="wiki.js" defer></script></head>
<body><header class="site-header"><a class="brand" href="#inicio"><img src="${sprite('coracao_ilheria')}" alt=""><span><strong>Ilheria</strong><small>WIKI DO JOGO</small></span></a>
<form class="search" role="search"><label class="sr-only" for="busca">Buscar na wiki</label><span aria-hidden="true">⌕</span><input id="busca" type="search" placeholder="Buscar item, criatura ou receita…" autocomplete="off"><kbd aria-hidden="true">/</kbd></form>
<span class="version">v${version}</span><a class="download" href="#celular">Como jogar →</a></header>
<div class="site-layout"><aside class="site-sidebar"><nav aria-label="Navegação principal"><p class="nav-caption">SEU GUIA DA ILHA</p>${link('inicio','Início','coracao_ilheria')}${link('primeiros-passos','Primeiros passos','tocha')}${link('mundo','Mundo e biomas','madeira')}${link('camadas','As 10 camadas','min_cobre')}${link('exploracao','Museu e exploração','geodo')}
<p class="nav-caption">ENCICLOPÉDIA</p>${link('itens','Itens e equipamentos','picareta_2')}${link('receitas','Receitas e estações','bancada')}${link('criaturas','Criaturas e chefes','osso')}${link('conquistas','Conquistas','capacete_cobre')}
<p class="nav-caption">EXPLORE MAIS</p>${link('multiplayer','Multiplayer','bau')}${link('controles','Controles')}${link('celular','Celular (Android)')}${link('novidades','Novidades')}${link('screenshots','Galeria')}${link('ilheria','Sobre Ilheria')}
<p class="nav-note">Conhecimento da ilha,<br>sempre à mão.<br><br><span id="wiki-counts"></span></p></nav></aside>
<div class="mobile-navigation"><label class="sr-only" for="mobile-nav">Navegar pela wiki</label><select id="mobile-nav"><option value="inicio">Início</option><option value="primeiros-passos">Primeiros passos</option><option value="itens">Itens e equipamentos</option><option value="receitas">Receitas e estações</option><option value="mundo">Mundo e biomas</option><option value="camadas">As 10 camadas</option><option value="exploracao">Museu e exploração</option><option value="criaturas">Criaturas e chefes</option><option value="chefes">Chefes</option><option value="conquistas">Conquistas</option><option value="multiplayer">Multiplayer</option><option value="controles">Controles</option><option value="celular">Celular (Android)</option><option value="novidades">Novidades</option><option value="screenshots">Galeria</option><option value="ilheria">Sobre Ilheria</option></select></div>
<main id="page"><section id="landing"><div class="hero"><div class="hero-copy"><p class="eyebrow">BEM-VINDO A ILHERIA</p><h1>Cada aventura<br>começa com<br>uma descoberta.</h1><p>Das primeiras ferramentas às profundezas de Ilheria. Encontre o que precisa para o seu próximo passo.</p><a class="primary" href="#primeiros-passos">Começar minha jornada →</a></div><div class="hero-photo"><img data-hero src="${landscape}" alt="Base em Ilheria com casa de madeira, oficina, horta e curral"><span>UM MUNDO PARA DESCOBRIR</span></div></div>
<div class="section-heading"><h2>Seu primeiro dia na ilha</h2><a href="#primeiros-passos">Ver o guia completo →</a></div><div class="first-steps"><a href="#primeiros-passos"><b>01</b><span><strong>Junte seus recursos</strong><small>Madeira, pedra e fibra são o começo de tudo.</small></span></a><a href="#receitas"><b>02</b><span><strong>Crie suas ferramentas</strong><small>Monte uma bancada e dê seu próximo passo.</small></span></a><a href="#sobrevivencia"><b>03</b><span><strong>Prepare-se para a noite</strong><small>Tochas, comida e abrigo antes do pôr do sol.</small></span></a></div>
<div class="explore">${link('itens','Itens e equipamentos →','picareta_2')}${link('receitas','Receitas e estações →','bancada')}${link('camadas','Cavernas e minérios →','min_cobre')}${link('criaturas','Criaturas e chefes →','osso')}</div>
<div class="home-bottom"><div><h3>Consultas rápidas</h3><div class="quick-links">${link('i-picareta_2','Picareta de Cobre','picareta_2')}${link('i-bancada','Bancada','bancada')}${link('i-tocha','Tocha','tocha')}</div></div><div class="update"><strong>O que mudou até a v${version}</strong><p>Fazenda com dez plantações e frutíferas, cozinha com doze pratos, museu, geodos e tesouros, o Mascate viajante e salas que aparecem sozinhas no Wi-Fi.</p><a href="#novidades">Ver as novidades →</a></div></div></section>
<section id="current-page" hidden aria-live="polite"></section><footer class="site-footer"><span>Ilheria · LVM Pixel</span><a href="https://github.com/Lucianosmvm/IlheriaWiki" target="_blank" rel="noopener">Wiki no GitHub ↗</a><span>Guia do jogador · Português</span></footer></main></div>
<div id="wiki-source"><!-- GAME_CONTENT_START -->${content}<!-- GAME_CONTENT_END --></div>
<dialog id="lightbox"><button type="button" aria-label="Fechar imagem">Fechar ×</button><img alt="Captura ampliada do jogo"></dialog>
<noscript><style>#wiki-source{display:block;padding:24px}#landing,.site-sidebar,.mobile-navigation,.search{display:none}</style><p>Ative JavaScript para usar a busca e a navegação. O conteúdo completo está abaixo.</p></noscript></body></html>`;
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('Layout atualizado; conteúdo do jogo preservado.');
