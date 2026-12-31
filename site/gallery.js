(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const detail = $('detail'), film = $('film'), canvas = $('model');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const catalog = window.Corino?.catalog || [];
  const byID = new Map(catalog.map(item => [item.id,item]));
  const thumb = id => './thumbs/' + id + '.png';
  const code = id => "corino.setState('" + id + "');";
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const time = seconds => Number(seconds).toLocaleString('pt-BR',{maximumFractionDigits:2}) + ' s';
  const meta = item => item.group + (item.seconds ? ' · ' + time(item.seconds) : '');
  const changeIcon = (btn,name,label) => {
    btn.querySelector('use').setAttribute('href','#'+name);
    btn.title = label;
    btn.setAttribute('aria-label',label);
  };

  // Coleção de vídeos reais gerados por IA no Google Flow (Omni 1.2 Flash · 720p · 16:9).
  const aiVideos = [
    {
      id: 'wave',
      title: 'Café e Boas-vindas',
      group: 'Expressões',
      duration: '8 s',
      description: 'Do café ao ganho operacional: o Korino dá boas-vindas na mesa da KeyCore.',
      src: './videos/wave.mp4',
      poster: './videos/wave.jpg'
    },
    {
      id: 'thinking',
      title: 'O que te toma mais tempo?',
      group: 'Agente',
      duration: '8 s',
      description: 'Cronômetro, notas e diagnóstico claro para transformar rotina manual em processo organizado.',
      src: './videos/thinking.mp4',
      poster: './videos/thinking.jpg'
    },
    {
      id: 'coding',
      title: 'Código em fluxo',
      group: 'Tech',
      duration: '8 s',
      description: 'Construir ficou fácil quando o foco está no gargalo real da operação.',
      src: './videos/coding.mp4',
      poster: './videos/coding.jpg'
    },
    {
      id: 'ai',
      title: 'Rede de IA',
      group: 'Tech',
      duration: '8 s',
      description: 'Agentes de IA trabalhando em sintonia com validação humana e transparência.',
      src: './videos/ai.mp4',
      poster: './videos/ai.jpg'
    },
    {
      id: 'turbo',
      title: 'De 0 a 100',
      group: 'Velocidade',
      duration: '8 s',
      description: 'Automação aplicada em alta velocidade para devolver horas reais ao seu time.',
      src: './videos/turbo.mp4',
      poster: './videos/turbo.jpg'
    },
    {
      id: 'launch',
      title: 'Saiu do papel. Tá no ar!',
      group: 'Velocidade',
      duration: '8 s',
      description: 'Entrega validada em produção e celebração do primeiro resultado em operação.',
      src: './videos/launch.mp4',
      poster: './videos/launch.jpg'
    }
  ];
  const aiByID = new Map(aiVideos.map(v => [v.id, v]));
  const showreel = {
    id: null,
    title: 'Showreel Korino IA',
    group: 'Filme completo · 6 cenas',
    duration: '30 s',
    description: 'Montagem cinematográfica das 6 cenas reais do Korino geradas no Google Flow.',
    src: './Corino-Preview.mp4',
    poster: './videos/wave.jpg'
  };
  const playlist = [showreel, ...aiVideos];
  let filmIndex = 0;

  function menu(open) {
    $('nav').classList.toggle('visible', open);
    $('menuBtn').setAttribute('aria-expanded',String(open));
    changeIcon($('menuBtn'),open?'close':'menu',open?'Fechar menu':'Abrir menu');
  }
  $('menuBtn').onclick = () => menu(!$('nav').classList.contains('visible'));
  document.addEventListener('click', e => {
    if (!$('menuBtn').contains(e.target) && $('nav').classList.contains('visible')) menu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key==='Escape' && $('nav').classList.contains('visible')) {
      menu(false);
      $('menuBtn').focus();
    }
  });

  let toastTimer;
  function message(text) {
    const toast = $('toast');
    (detail.open ? detail : document.body).append(toast);
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; },2700);
  }
  async function copy(value, confirmation) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const input = document.createElement('textarea');
      input.style.cssText='position:fixed;inset:0 auto auto 0;opacity:0';
      input.value = value;
      const focused = document.activeElement;
      (detail.open ? detail : document.body).append(input);
      input.focus();
      input.select();
      let done = false;
      try {done = document.execCommand('copy');} catch {}
      input.remove();
      focused?.focus({preventScroll:true});
      if (!done) {
        window.prompt('Selecione e copie o conteúdo',value);
        return;
      }
    }
    message(confirmation);
  }

  let app, heroPaused = reduced, heroId = 'wave', turboTimer;
  let heroMode = 'video';
  let scenePaused = reduced, selected = null, filter = '', visible = catalog;
  let sceneView = '3d';
  const heroVideo = $('heroVideo');
  if (reduced && heroVideo) heroVideo.pause();

  function setHeroMode(mode) {
    heroMode = mode;
    const isVideo = mode === 'video';
    $('heroVisual').dataset.mode = mode;
    $('heroModeVideo').setAttribute('aria-pressed', String(isVideo));
    $('heroMode3d').setAttribute('aria-pressed', String(!isVideo));
    $('heroVideoControls').hidden = !isVideo;
    $('hero3dControls').hidden = isVideo;
    if (isVideo) {
      resetBoost();
      app?.setPaused(true);
      if (!reduced && !film.open && !detail.open) heroVideo.play().catch(()=>{});
    } else {
      heroVideo.pause();
      if (!detail.open && !film.open) show(heroId, heroPaused);
    }
  }
  $('heroModeVideo').onclick = () => setHeroMode('video');
  $('heroMode3d').onclick = () => setHeroMode('3d');
  $('heroMute').onclick = () => {
    heroVideo.muted = !heroVideo.muted;
    if (!heroVideo.muted) heroVideo.play().catch(()=>{});
    changeIcon($('heroMute'), heroVideo.muted ? 'volOff' : 'volOn', heroVideo.muted ? 'Ativar som' : 'Silenciar vídeo');
  };
  $('heroExpand').onclick = () => openFilm(1);

  function pause(value) {
    if (!app) return;
    if (detail.open) scenePaused = value;
    else heroPaused = value;
    app.setPaused(value);
    changeIcon(detail.open ? $('playScene') : $('toggle'),value?'play':'pause',
      value ? 'Reproduzir animação' : 'Pausar animação');
  }
  function show(id,paused) {
    if (!app) return;
    app.setView();
    app.setState(id);
    app.seek(id==='wave' ? 1.15 : paused ? byID.get(id)?.poster || 0 : 0);
    pause(paused);
  }
  function resetBoost() {
    clearTimeout(turboTimer);
    $('boost').setAttribute('aria-pressed','false');
    heroId = 'wave';
  }
  function fallback() {
    app?.dispose();
    app = null;
    canvas.hidden = true;
    $('heroPoster').hidden = false;
    $('hero3dControls').hidden = true;
    $('frameTools').hidden = true;
    $('staticWarning').hidden = false;
    if (selected && sceneView === '3d') {
      $('scenePoster').src = thumb(selected.id);
      $('scenePoster').hidden = false;
    }
  }
  canvas.addEventListener('webglcontextlost',fallback,{once:true});
  canvas.addEventListener('keydown',e=>{
    if (!app) return;
    const view = app.getView();
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') app.setView(view.yaw+(e.key==='ArrowLeft'?-15:15),view.pitch,view.zoom);
    else if (e.key==='Home') app.setView();
    else if (e.key===' ') pause(!(detail.open ? scenePaused : heroPaused));
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
  $('toggle').onclick = () => pause(!heroPaused);
  $('boost').onclick = () => {
    if (heroId==='turbo') {
      resetBoost();
      show('wave',reduced);
    } else {
      heroId='turbo';
      $('boost').setAttribute('aria-pressed','true');
      show('turbo',false);
      turboTimer = setTimeout(() => {
        resetBoost();
        if (!detail.open && !film.open && heroMode==='3d') show('wave',heroPaused || reduced);
      },Math.max(3,byID.get('turbo')?.seconds || 4)*1000);
    }
  };
  $('playScene').onclick = () => pause(!scenePaused);
  $('replay').onclick = () => { app.seek(0);pause(false); };
  $('center').onclick = () => app.setView();
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {
      app?.setPaused(true);
      heroVideo?.pause();
    } else if (!film.open && !detail.open) {
      if (heroMode==='video' && !reduced) heroVideo?.play().catch(()=>{});
      else if (heroMode==='3d') app?.setPaused(heroPaused);
    } else if (detail.open && sceneView==='3d') {
      app?.setPaused(scenePaused);
    }
  });

  // Alternância 3D / Vídeo IA dentro do modal de detalhes
  function setSceneView(view) {
    const vidInfo = selected ? aiByID.get(selected.id) : null;
    if (view === 'video' && !vidInfo) view = '3d';
    sceneView = view;
    const isVideo = view === 'video';
    $('sceneFrame').dataset.view = view;
    $('sceneMode3d').setAttribute('aria-pressed', String(!isVideo));
    $('sceneModeVideo').setAttribute('aria-pressed', String(isVideo));
    $('sceneVideoWrap').hidden = !isVideo;
    $('frameTools').hidden = isVideo || !app;
    const sv = $('sceneVideo');
    if (isVideo && vidInfo) {
      app?.setPaused(true);
      if (sv.dataset.src !== vidInfo.src) {
        sv.dataset.src = vidInfo.src;
        sv.poster = vidInfo.poster;
        sv.src = vidInfo.src;
      }
      if (!reduced) sv.play().catch(()=>{});
    } else {
      sv.pause();
      if (app && selected) show(selected.id, reduced);
    }
  }
  $('sceneMode3d').onclick = () => setSceneView('3d');
  $('sceneModeVideo').onclick = () => setSceneView('video');

  // Um único contexto WebGL acompanha a cena aberta e volta à capa ao fechar.
  function currentList() {
    return visible.some(s=>s.id===selected?.id) ? visible : catalog;
  }
  function display(item, initialView) {
    selected = item;
    const list = currentList();
    const index = list.findIndex(s=>s.id===item.id);
    const vidInfo = aiByID.get(item.id);
    $('position').textContent = (index+1)+' / '+list.length;
    $('sceneMeta').textContent = meta(item) + (vidInfo ? ' · Vídeo IA' : '');
    $('sceneName').textContent = item.name;
    $('sceneText').textContent = item.description;
    $('snippet').textContent = code(item.id);
    $('openStudio').href = './Corino-Studio.html#'+item.id;
    $('prev').disabled = $('next').disabled = list.length===1;
    $('sceneFrame').dataset.type = item.group;
    $('sceneModeSwitch').hidden = !vidInfo;
    const dl = $('downloadSceneMp4');
    $('downloadAlphaWebm').href = './alpha/' + item.id + '.webm';
    $('downloadAlphaWebm').download = 'Korino-' + item.id + '-alfa.webm';
    $('downloadAlphaMov').href = './alpha/' + item.id + '.mov';
    $('downloadAlphaMov').download = 'Korino-' + item.id + '-alfa.mov';
    if (vidInfo) {
      dl.href = vidInfo.src;
      dl.download = 'Korino-' + item.id + '-AI.mp4';
      dl.hidden = false;
    } else {
      dl.hidden = true;
    }
    resetBoost();
    heroVideo.pause();
    if (!detail.open) {
      if (film.open) film.close();
      detail.showModal();
    }
    if (app) {
      if (canvas.parentElement !== $('sceneDock')) $('sceneDock').append(canvas);
    } else {
      $('scenePoster').src = thumb(item.id);
      $('scenePoster').hidden = false;
    }
    setSceneView(initialView === 'video' && vidInfo ? 'video' : '3d');
  }
  function closeScene() {
    if (!detail.open) return;
    $('sceneVideo').pause();
    detail.close();
    selected = null;
    $('toast').hidden = true;
    if (app) {
      $('heroDock').append(canvas);
    }
    if (heroMode === 'video') {
      app?.setPaused(true);
      if (!reduced) heroVideo.play().catch(()=>{});
    } else if (app) {
      show('wave',heroPaused);
    }
  }
  function leave() {
    closeScene();
    if (history.state?.corinoScene) history.back();
    else history.replaceState(null,'',location.pathname+location.search);
  }
  function route() {
    const item = byID.get(location.hash.slice(1));
    if (item) display(item);
    else closeScene();
  }
  function step(amount) {
    if(!selected) return;
    const list = currentList();
    if (list.length<2) return;
    const i = list.findIndex(x=>x.id===selected.id);
    const next = list[(i+amount+list.length)%list.length];
    history.replaceState(history.state,'','#'+next.id);
    display(next, sceneView === 'video' && aiByID.has(next.id) ? 'video' : '3d');
  }
  $('prev').onclick = () => step(-1);
  $('next').onclick = () => step(1);
  $('copy').onclick = () => copy(code(selected.id),'Código copiado');
  $('share').onclick = () => copy(location.href,'Link copiado');
  detail.querySelector('.close').onclick = leave;
  detail.addEventListener('cancel',e=>{ e.preventDefault();leave(); });
  detail.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault(); step(e.key==='ArrowLeft'?-1:1);
    }
  });
  window.addEventListener('hashchange',route);

  // Cinema Player (#film) com Showreel + 6 vídeos individuais
  function loadFilm(idx) {
    filmIndex = (idx + playlist.length) % playlist.length;
    const item = playlist[filmIndex];
    const player = $('player');
    $('filmTag').textContent = item.group + ' · ' + item.duration;
    $('filmTitle').textContent = item.title;
    $('filmDesc').textContent = item.description;
    $('filmPos').textContent = (filmIndex + 1) + ' / ' + playlist.length;
    $('filmDownload').href = item.src;
    $('filmDownload').download = item.id ? 'Korino-' + item.id + '-AI.mp4' : 'Korino-Showreel-AI.mp4';
    const to3d = $('filmTo3d');
    if (item.id && byID.has(item.id)) {
      to3d.hidden = false;
      to3d.onclick = () => {
        const target = byID.get(item.id);
        film.close();
        history.pushState({corinoScene:true},'','#'+target.id);
        display(target, '3d');
      };
    } else {
      to3d.hidden = true;
    }
    player.poster = item.poster;
    player.src = item.src;
    player.play().catch(()=>{ /* Controles nativos disponíveis */ });
  }
  function openFilm(idx = 0) {
    if (!film.showModal) {
      location.href = playlist[idx].src;
      return;
    }
    app?.setPaused(true);
    heroVideo.pause();
    resetBoost();
    if (detail.open) closeScene();
    if (!film.open) film.showModal();
    loadFilm(idx);
  }
  $('movie').onclick = e => { e.preventDefault(); openFilm(0); };
  $('watchReel').onclick = () => openFilm(0);
  $('filmPrev').onclick = () => loadFilm(filmIndex - 1);
  $('filmNext').onclick = () => loadFilm(filmIndex + 1);
  film.querySelector('.close').onclick = () => film.close();
  film.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      loadFilm(filmIndex + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  film.addEventListener('close', () => {
    const player = $('player');
    player.pause();
    player.currentTime = 0;
    if (!detail.open) {
      if (heroMode === 'video' && !reduced) heroVideo.play().catch(()=>{});
      else if (heroMode === '3d') show('wave', heroPaused);
    }
  });
  for (const dialog of [detail,film]) {
    dialog.addEventListener('click',e=>{
      if(e.target===dialog) dialog===detail ? leave() : film.close();
    });
  }

  // Renderiza a vitrine de vídeos reais IA (#videos)
  aiVideos.forEach((vid, i) => {
    const card = $('videoCardTpl').content.firstElementChild.cloneNode(true);
    const launch = card.querySelector('.videoLaunch');
    const img = card.querySelector('img');
    const preview = card.querySelector('video');
    img.src = vid.poster;
    img.alt = vid.title + ' — Korino em vídeo real';
    card.querySelector('.videoPill').textContent = 'IA · ' + vid.duration;
    card.querySelector('.videoCat').textContent = vid.group;
    card.querySelector('h3').textContent = vid.title;
    card.querySelector('.videoDesc').textContent = vid.description;
    const dl = card.querySelector('.videoDownload');
    dl.href = vid.src;
    dl.download = 'Korino-' + vid.id + '-AI.mp4';
    const to3d = card.querySelector('.videoTo3d');
    to3d.onclick = () => {
      const target = byID.get(vid.id);
      if (!target) return;
      history.pushState({corinoScene:true},'','#'+target.id);
      display(target, '3d');
    };
    launch.onclick = () => openFilm(i + 1);
    if (finePointer && !reduced) {
      card.addEventListener('mouseenter', () => {
        if (!preview.getAttribute('src')) preview.src = vid.src;
        preview.play().then(() => card.classList.add('playing')).catch(()=>{});
      });
      card.addEventListener('mouseleave', () => {
        card.classList.remove('playing');
        preview.pause();
      });
    }
    $('videoGrid').append(card);
  });

  // Cada miniatura é um PNG local; cartões com vídeo IA ganham selo e prévia ao passar o mouse.
  const featured = [
    'thinking','joy','robot','launch','speaking','hug','coding','turbo',
    'listening','curious','drone','sprint','idle','wave','ai','brainstorm',
    'success','surprise','inspect','prototype','error','sleep','support','solved'
  ];
  const ordered = featured.map(id=>byID.get(id)).filter(Boolean)
    .concat(catalog.filter(item=>!featured.includes(item.id)));
  const entries = ordered.map((item,i)=>{
    const tile = $('card').content.firstElementChild.cloneNode(true);
    const open = tile.querySelector('.open');
    const thumbEl = tile.querySelector('.thumb');
    const img = tile.querySelector('img');
    const quick = tile.querySelector('.quick');
    const vidInfo = aiByID.get(item.id);
    tile.dataset.type = item.group;
    tile.dataset.id = item.id;
    open.href = '#'+item.id;
    open.setAttribute('aria-haspopup','dialog');
    open.setAttribute('aria-label','Ver animação '+item.name);
    img.src = thumb(item.id);
    if (i<4) img.loading='eager';
    if (vidInfo) {
      const badge = document.createElement('span');
      badge.className = 'aiBadge';
      badge.textContent = 'Vídeo IA';
      thumbEl.append(badge);
      if (finePointer && !reduced) {
        const pv = document.createElement('video');
        pv.className = 'tilePreview';
        pv.muted = true;
        pv.loop = true;
        pv.playsInline = true;
        pv.preload = 'none';
        pv.setAttribute('aria-hidden','true');
        thumbEl.append(pv);
        tile.addEventListener('mouseenter', () => {
          if (!pv.getAttribute('src')) pv.src = vidInfo.src;
          pv.play().then(() => tile.classList.add('previewing')).catch(()=>{});
        });
        tile.addEventListener('mouseleave', () => {
          tile.classList.remove('previewing');
          pv.pause();
        });
      }
    }
    tile.querySelector('h3').textContent = item.name;
    tile.querySelector('p').textContent = meta(item) + (vidInfo ? ' · IA' : '');
    quick.title = 'Copiar código de '+item.name;
    quick.setAttribute('aria-label',quick.title);
    quick.onclick = () => copy(code(item.id),'Código copiado');
    open.onclick = e=>{
      if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button!==0) return;
      e.preventDefault();
      history.pushState({corinoScene:true},'','#'+item.id);
      display(item);
    };
    $('grid').append(tile);
    const terms = normalize([item.id,item.name,item.description,item.event,item.group,vidInfo?'video ia':''].join(' '));
    return {tile,item,terms};
  });
  function search() {
    const words = normalize($('query').value.trim()).split(/\s+/);
    visible = [];
    for (const {tile,item,terms} of entries) {
      const match = (!filter || item.group===filter) && words.every(word=>terms.includes(word));
      tile.hidden = !match;
      if (match) visible.push(item);
    }
    $('count').textContent = String(visible.length);
    $('results').textContent = visible.length===1 ? 'Uma animação' : visible.length+' animações';
    $('empty').hidden = visible.length>0;
    for(const btn of $('filters').children) btn.setAttribute('aria-pressed',String(btn.dataset.group===filter));
  }
  $('filters').onclick = e=>{
    const button = e.target.closest('[data-group]');
    if(button) { filter=button.dataset.group;search(); }
  };
  $('query').addEventListener('input',search);
  $('clear').onclick = ()=>{
    filter='';$('query').value='';search();$('query').focus();
  };
  search();

  // Vitrine interativa de animações com fundo transparente (24 estados 3D + 3 cenas IA)
  const alphaSelect = $('alphaSelect');
  const alphaVideo = $('alphaVideo');
  if (alphaSelect && alphaVideo) {
    const alphaOptions = [
      { id: 'ia-wave', label: 'Vídeo IA · Aceno (Google Flow · 8 s)', tag: 'Vídeo IA · Chroma Key recortado' },
      { id: 'ia-idle', label: 'Vídeo IA · Disponível (Google Flow · 8 s)', tag: 'Vídeo IA · Chroma Key recortado' },
      { id: 'ia-listening', label: 'Vídeo IA · Ouvindo (Google Flow · 8 s)', tag: 'Vídeo IA · Chroma Key recortado' },
      ...ordered.map(item => ({
        id: item.id,
        label: '3D · ' + item.name + ' (' + item.group + ' · ' + time(item.seconds || 4) + ')',
        tag: '3D Alfa nativo · ' + item.name
      }))
    ];
    for (const opt of alphaOptions) {
      const el = document.createElement('option');
      el.value = opt.id;
      el.textContent = opt.label;
      alphaSelect.append(el);
    }
    function setAlphaClip(id) {
      const opt = alphaOptions.find(o => o.id === id) || alphaOptions[0];
      alphaSelect.value = opt.id;
      $('alphaTag').textContent = opt.tag;
      $('alphaDlWebm').href = './alpha/' + opt.id + '.webm';
      $('alphaDlWebm').download = 'Korino-' + opt.id + '-alfa.webm';
      $('alphaDlMov').href = './alpha/' + opt.id + '.mov';
      $('alphaDlMov').download = 'Korino-' + opt.id + '-alfa.mov';
      for (const chip of $('alphaQuickChips').children) {
        chip.setAttribute('aria-pressed', String(chip.dataset.alpha === opt.id));
      }
      alphaVideo.poster = opt.id.startsWith('ia-') ? './alpha/' + opt.id + '.png' : thumb(opt.id);
      const sources = alphaVideo.querySelectorAll('source');
      sources[0].src = './alpha/' + opt.id + '.mov';
      sources[1].src = './alpha/' + opt.id + '.webm';
      alphaVideo.load();
      if (!reduced) alphaVideo.play().catch(()=>{});
    }
    alphaSelect.addEventListener('change', () => setAlphaClip(alphaSelect.value));
    $('alphaQuickChips').onclick = e => {
      const btn = e.target.closest('[data-alpha]');
      if (btn) setAlphaClip(btn.dataset.alpha);
    };
    $('bgSwatches').onclick = e => {
      const btn = e.target.closest('[data-bg]');
      if (!btn) return;
      $('alphaStage').dataset.bg = btn.dataset.bg;
      for (const b of $('bgSwatches').children) b.setAttribute('aria-pressed', String(b === btn));
    };
    if (reduced) alphaVideo.pause();
  }

  if (!catalog.length) {
    fallback();
    $('empty').innerHTML = '<h3>A galeria não carregou.</h3><a href="./Corino-Preview.mp4">Assistir ao vídeo do Korino</a>';
    return;
  }
  try {
    app = Corino.mount(canvas,{state:'wave',quality:'auto',background:null,paused:true});
    app.setView();
    app.setState('wave');
    app.seek(1.15);
    app.setPaused(true);
    $('heroPoster').hidden = true;
    setHeroMode('video');
  } catch(err) {
    console.warn('Prévia estática do Korino.',err);
    fallback();
  }
  route();
  window.addEventListener('pagehide',e=>{ if(!e.persisted) app?.dispose(); });
})();
