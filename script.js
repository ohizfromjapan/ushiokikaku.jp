/* 共通設定を読み込みます。外部ライブラリなしで動作します。 */
const config=window.SITE_CONFIG||{};
const dialog=document.querySelector('#notice');
function showNotice(title,body,href='#contact',label='フォームへ',editorial=false){if(!dialog)return;document.querySelector('#notice-title').textContent=title;dialog.classList.toggle('editorial-notice',editorial);document.querySelector('#notice-body').textContent=editorial?body.replace(/。[^\S\r\n]*(?:\r?\n)?/g,'。\n').trim():body;const action=document.querySelector('#notice-action');action.textContent=label;action.href=href;action.hidden=!href;dialog.showModal();}
document.querySelector('.dialog-close')?.addEventListener('click',()=>dialog.close());
document.querySelector('#notice-action')?.addEventListener('click',()=>dialog.close());
dialog?.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
const validUrl=value=>{try{return new URL(value).protocol==='https:';}catch{return false;}};
/* LINEのリンク先はconfig.jsだけで一括変更 */
document.querySelectorAll('[data-line]').forEach(link=>{if(validUrl(config.lineUrl)){link.href=config.lineUrl;link.target='_blank';link.rel='noopener noreferrer';}else{link.addEventListener('click',e=>{e.preventDefault();showNotice('LINEのご案内を準備しています','現在、LINEのリンク先は未設定です。フォームは入力内容の確認までお試しいただけます。');});}});
const menu=document.querySelector('.menu'),nav=document.querySelector('#nav');
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');nav.classList.toggle('open',open);menu.textContent=open?'×':'☰';});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','メニューを開く');menu.textContent='☰';}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open'))menu.click();});
/* 関連事業カード：imageに画像パスを入れると文字パネルから写真に切り替わります。 */
const grid=document.querySelector('#related-grid');
(config.related||[]).forEach(item=>{if(!grid)return;const a=document.createElement('a');a.className='related-card';if(item.imageEffect==='zoom-dark')a.classList.add('related-zoom-dark');a.href=validUrl(item.url)?item.url:'#related';if(validUrl(item.url)){a.target='_blank';a.rel='noopener noreferrer';}else a.addEventListener('click',e=>{e.preventDefault();showNotice(item.title,item.notice || 'こちらの事業ページはリンク先を準備中です。関連事業についてのご相談は、お問い合わせ欄をご利用ください。','#contact','フォームへ',true);});const visual=document.createElement('div');visual.className='related-image';if(item.image){const img=document.createElement('img');img.src=item.image;if(item.imageFit==='cover')img.style.objectFit='cover';img.alt=item.title;img.loading='lazy';visual.append(img);}else{const label=document.createElement('span');label.textContent=item.label;visual.append(label);}const h=document.createElement('h3');h.textContent=item.title;const arrow=document.createElement('span');arrow.textContent='↗';h.append(arrow);const p=document.createElement('p');p.textContent=item.description;a.append(visual,h);if(item.description)a.append(p);grid.append(a);});
const year=document.querySelector('#year');if(year)year.textContent=new Date().getFullYear();

/* ヘッダーとフッターのロゴを別々に設定。読込失敗時は文字ロゴを残します。 */
document.querySelectorAll('[data-brand]').forEach(brand => {
  const settings = brand.closest('footer') ? (config.footerLogo || config.logo) : config.logo;
  if (!settings?.src) return;
  const img = new Image();
  img.className = 'brand-logo';
  img.alt = settings.alt || 'ウシオ企画';
  img.style.setProperty('--logo-width', `${Number(settings.width) || 190}px`);
  img.addEventListener('load', () => {
    brand.replaceChildren(img);
    brand.classList.add('has-image');
  }, { once: true });
  img.src = settings.src;
});

/* 制作実績：横長画像と、別サイトへの導線を一括設定。 */
const works = config.works || {};
const worksImage = document.querySelector('#works-image');
if (worksImage) {
  if (works.image) worksImage.src = works.image;
  worksImage.alt = works.alt || 'ウシオ企画の制作実績';
  document.querySelector('#works-mobile').srcset = works.mobileImage || works.image || worksImage.src;
  document.querySelector('#works-caption').textContent = works.caption || '';
  const link = document.querySelector('#works-link');
  if (validUrl(works.url)) {
    link.href = works.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  } else {
    link.addEventListener('click', event => {
      event.preventDefault();
      showNotice('制作実績について', '実績一覧ページへのリンクを準備しています。制作に関するご相談はLINEからお聞かせください。', config.lineUrl || '#line', 'LINEで相談する',true);
    });
  }
}

/* 固定ヘッダーの実寸をアンカー位置に反映。ロゴ画像読込や文字拡大にも追従します。 */
const fixedHeader = document.querySelector('.header');
if (fixedHeader) {
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--header-height', `${fixedHeader.getBoundingClientRect().height}px`);
  }).observe(fixedHeader);
}
