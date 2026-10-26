/* =============================================================
   スクロール演出
   ・木/人物の連続アニメーション。場面の画像切り替えは行いません。
   ・requestAnimationFrameでスクロール量に追従（スクロールを奪わない）。
   ・見えていないときは描画停止。OS設定と停止ボタンに対応。
   ============================================================= */
(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const story = document.querySelector('.growth-story');
  const stage = document.querySelector('.growth-stage');
  const flow = document.querySelector('.steps');
  const motionButton = document.querySelector('#motion-toggle');
  let paused = false;
  let target = 0;
  let current = 0;
  let frameId = 0;
  let inView = true;
  let lastTime = 0;
  let heldProgress = 0;

  const clamp = (v) => Math.max(0, Math.min(1, v));
  // 加速・減速が途切れない補間。値は開始点と終了点の間で滑らかにつながる。
  const ease = (a, b, p) => {
    const t = clamp((p - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const el = (name) => story?.querySelector(name);
  const parts = {
    tree: el('.tree-growth'), sway: el('.tree-sway'),
    leaves: el('.leaves'), blossoms: el('.blossoms'), cherries: el('.cherries'),
    girl: el('.girl'), woman: el('.woman'), community: el('.community'), conversation: el('.conversation-group'),
    landscape: el('.landscape'), progress: el('.growth-progress > span'),
  };

  const walkers = [...document.querySelectorAll('.walker')];

  function draw(p, now = 0) {
    if (!story) return;
    const plant = ease(0, .16, p);
    const growth = ease(.10, .55, p);
    const leaf = ease(.19, .47, p);
    const flower = ease(.42, .65, p);
    const fruit = ease(.62, .82, p);
    const grown = ease(.48, .65, p);
    const foreground = ease(.64, .85, p);
    const conversation = ease(.95, .998, p);

    const quiet = paused || reduced.matches;
    // 根元を固定したまま、小さな苗木が連続的に伸びます。
    // 来訪者の顔に枝が重ならないよう、終盤は木の下部を柔らかく奥へ退かせます。
    parts.tree.style.maskImage = `linear-gradient(to bottom, #000 ${100 - 70 * foreground}%, transparent ${110 - 51 * foreground}%)`;
    parts.tree.style.transform = `scale(${.14 + .86 * growth})`;
    parts.sway.style.transform = `rotate(${quiet ? 0 : Math.sin(now / 2200) * .55 * growth}deg)`;
    parts.leaves.style.opacity = .18 + .82 * leaf;
    parts.leaves.style.transform = `scale(${.72 + .28 * leaf}, ${(.72 + .28 * leaf) * .88})`;
    // 花・実を別レイヤーで育て、木そのものは終始同じ位置に残します。
    parts.blossoms.style.opacity = flower * (1 - fruit * .4);
    parts.blossoms.style.transform = `scale(${.80 + .20 * flower}, ${(.80 + .20 * flower) * .83})`;
    parts.cherries.style.opacity = fruit;
    parts.cherries.style.transform = `translateY(${-12 * (1 - fruit)}px) scale(${.8 + .2 * fruit}, ${(.8 + .2 * fruit) * .83})`;
    // 植える仕草→成長した女性。風景全体の切り替えではなく、人物だけをつなぎます。
    parts.girl.style.opacity = 1 - grown;
    parts.girl.style.transform = `translate(${plant * 7 - grown * 18}px, ${plant * 3 - grown * 32}px) rotate(${-plant * 3}deg) scale(${1 + grown * .25})`;
    parts.woman.style.opacity = grown * (1 - conversation);
    parts.woman.style.transform = `translateY(${24 * (1 - grown)}px) scale(${.62 + .38 * grown})`;
    // 人物ごとに開始をずらし、足の振りと上下動を移動距離に同期。
    // スクロールを止めると足も止まり、逆スクロールでは同じ経路を戻ります。
    walkers.forEach((walker, i) => {
      const arrival = ease(.65 + i * .03, .81 + i * .03, p);
      const steps = arrival * Math.PI * 8;
      const moving = Math.sin(arrival * Math.PI);
      const sway = Math.sin(steps) * 6 * moving;
      const rise = -Math.abs(Math.sin(steps)) * 3 * moving;
      walker.style.opacity = ease(0, .12, arrival) * (1 - conversation);
      walker.style.transform = `translate(${(1 - arrival) * 280}px, ${rise}px) rotate(${Math.sin(steps) * .6 * moving}deg)`;
      walker.style.setProperty('--stride', `${quiet ? 0 : sway}deg`);
    });
    // 全員が到着してから会話姿勢へ。木・草地は動かさず、同じ場に集います。
    parts.conversation.style.opacity = conversation;
    parts.conversation.style.transform = `translateY(${(1 - conversation) * 6}px)`;
    parts.landscape.style.transform = `translateX(-50%) translateY(${-8 * (1 - growth)}%) scale(${1.25 - .25 * growth})`;
    parts.progress.style.transform = `scaleX(${p})`;
    story.dataset.progress = p.toFixed(3);
  }

  function drawFlow() {
    if (!flow) return;
    const box = flow.getBoundingClientRect();
    const progress = reduced.matches || paused ? 1 : clamp((innerHeight * .72 - box.top) / Math.max(1, box.height - 60));
    flow.style.setProperty('--flow-progress', progress);
  }

  function tick(now) {
    frameId = 0;
    if (document.hidden || !inView || !story) return;
    const delta = Math.min(64, now - (lastTime || now));
    lastTime = now;
    if (reduced.matches) current = 1;
    else if (paused) current = heldProgress;
    else current += (target - current) * (1 - Math.exp(-delta / 95));
    if (Math.abs(target - current) < .0002 && !paused) current = target;
    draw(current, now);
    // 揺れは表示中だけ実行。停止時は連続ループを終了します。
    if (!paused && !reduced.matches) frameId = requestAnimationFrame(tick);
  }

  function requestDraw() {
    if (!frameId && inView && !document.hidden) frameId = requestAnimationFrame(tick);
  }

  function measure() {
    if (story) {
      const rect = story.getBoundingClientRect();
      target = clamp(-rect.top / Math.max(1, story.offsetHeight - stage.offsetHeight));
    }
    drawFlow();
    requestDraw();
  }

  if (story) {
    current = reduced.matches ? 1 : 0;
    draw(current);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) { lastTime = 0; measure(); }
      else { cancelAnimationFrame(frameId); frameId = 0; }
    }).observe(story);
    addEventListener('scroll', measure, { passive: true });
    addEventListener('resize', measure);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(frameId); frameId = 0; }
      else { lastTime = 0; measure(); }
    });
  }

  // 参考ファイルのfade-up / 800ms / 100ms刻み / 一度だけ表示を再現します。
  const revealTargets = new Set();
  document.querySelectorAll('.section-top, .section-label, .philosophy > div:last-child, .faq > div:first-child, .business > div:first-child, .business dl, .contact > div, .contact form, .voice-empty, .price-banner, .works-panorama, .works-more, .voices > h2, .voices > .eyebrow, .line-section > *, .intro > *').forEach(node => revealTargets.add(node));
  document.querySelectorAll('.service-grid, .reason-list, .steps, .related-grid, .voice-grid').forEach(group => {
    [...group.children].forEach((node, i) => {
      node.style.setProperty('--reveal-delay', `${(Math.min(i, 3) + 1) * 100}ms`);
      revealTargets.add(node);
    });
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px -50px 0px' });

  revealTargets.forEach(node => {
    node.classList.add('reveal');
    if (reduced.matches || node.getBoundingClientRect().bottom < 0) node.classList.add('is-visible');
    observer.observe(node);
  });
  root.classList.add('motion-ready');

  // キーボード操作・ハッシュ移動で、遷移先が透明なままにならないようにします。
  document.addEventListener('focusin', event => {
    event.target.closest('.reveal')?.classList.add('is-visible');
  });
  motionButton?.addEventListener('click', () => {
    paused = !paused;
    heldProgress = current;
    root.classList.toggle('motion-paused', paused);
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.textContent = paused ? '動きを再開する' : '動きを止める';
    draw(current);
    drawFlow();
    requestDraw();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      revealTargets.forEach(node => node.classList.add('is-visible'));
      current = 1;
      draw(1);
    }
    measure();
  });
  measure();
})();
