'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const safeUrl = url => { if (!url) return ''; if (url.startsWith('assets/') || url.startsWith('./') || url.startsWith('/')) return url; try { const u = new URL(url); return ['https:', 'http:'].includes(u.protocol) ? u.href : ''; } catch {return '';} };
const escapeHtml = str => String(str ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d||'') ? d.replace(/-/g,'.') : escapeHtml(d);
let data; let newsCategory='전체', tourCategory='all', historyEra='all';
async function load(){
 try {const response=await fetch('data/site.json?ts='+Date.now(),{cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);data=await response.json();}
 catch(e){ const stored=localStorage.getItem('jinhee-site-json');if(stored){try{data=JSON.parse(stored);}catch{}} if(!data){$('#news-grid').innerHTML='<div class="empty">데이터를 읽을 수 없습니다. 웹 서버에서 열거나 관리자 화면에서 데이터를 불러와 주세요.</div>';return;} }
 render();
}
function render(){
 const p=data.profile,meta=data.meta;
 $('#hero-photo').src=safeUrl(p.image);$('#about-photo').src=safeUrl(p.image);$('#image-credit').textContent=p.imageCredit||'';
 $('#profile-bio').textContent=p.bio||''; $('#stat-klpga').textContent=p.klpgaWins||'–';$('#stat-lpga').textContent=p.lpgaWins||'–';
 $('#profile-facts').innerHTML=[['생년월일',p.born],['국적',p.country],['프로 데뷔',p.pro],['LPGA 진출',p.lpga]].map(([label,value])=>`<div class="profile-fact"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join('');
 $('#milestones').innerHTML=(data.highlights||[]).map(x=>`<div class="milestone-row"><div class="year">${escapeHtml(x.year)}</div><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.detail)}</p><a aria-label="출처 보기" href="${escapeHtml(safeUrl(x.source))}" target="_blank" rel="noopener noreferrer">↗</a></div>`).join('');
 $('#fan-disclaimer').textContent=meta.notice||'';
 $('#resource-links').innerHTML=(data.links||[]).filter(x=>safeUrl(x.url)).map(x=>`<a target="_blank" rel="noopener noreferrer" href="${escapeHtml(safeUrl(x.url))}">${escapeHtml(x.label)} <span>↗</span></a>`).join('');
 renderTours();renderNews();renderGallery();renderCheers();renderHistory();renderEarlyYears();
}
function renderTours(){let items=(data.tournaments||[]).filter(x=>tourCategory==='all'||x.status===tourCategory).sort((a,b)=>(b.start||'').localeCompare(a.start||''));$('#tour-list').innerHTML=items.length?items.map(x=>`<div class="tour-row"><div class="tour-date">${fmtDate(x.start)}<br>~ ${fmtDate(x.end)}</div><div class="tour-name">${escapeHtml(x.name)}${x.note?'<div class="tour-note">'+escapeHtml(x.note)+'</div>':''}</div><div class="tour-location">${escapeHtml(x.location)} · ${escapeHtml(x.status)}</div><div class="tour-result"><b>${escapeHtml(x.result||x.status)}</b></div><a target="_blank" rel="noopener noreferrer" title="공식 출처" href="${escapeHtml(safeUrl(x.source)||'https://www.lpga.com/athletes/jin-hee-im/100380/overview')}">↗</a></div>`).join(''):'<div class="empty">등록된 대회가 없습니다.</div>';}
function renderNews(){const q=($('#search-news').value||'').trim().toLowerCase();let items=(data.posts||[]).filter(x=>(newsCategory==='전체'||x.category===newsCategory)&&(!q||[x.title,x.body,x.category].join(' ').toLowerCase().includes(q))).sort((a,b)=>(b.date||'').localeCompare(a.date||''));$('#news-grid').innerHTML=items.length?items.map(x=>`<button class="news-card" data-post-id="${escapeHtml(x.id)}">${safeUrl(x.image)?`<div class="news-thumb"><img loading="lazy" src="${escapeHtml(safeUrl(x.image))}" alt="${escapeHtml(x.title)}"></div>`:''}<div class="news-meta"><span class="tag">${escapeHtml(x.category)}</span><span class="news-date">${fmtDate(x.date)}</span></div><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml((x.body||'').slice(0,85))}${(x.body||'').length>85?'…':''}</p><div class="news-arrow">↗</div></button>`).join(''):'<div class="empty">검색 결과가 없습니다.</div>';$$('[data-post-id]').forEach(b=>b.onclick=()=>openPost(b.dataset.postId));}
function openPost(id){const p=(data.posts||[]).find(x=>x.id===id);if(!p)return;$('#modal-category').textContent=p.category;$('#modal-title').textContent=p.title;$('#modal-date').textContent=fmtDate(p.date);$('#modal-body').textContent=p.body;const ph=$('#modal-photo'),pimg=safeUrl(p.image);if(ph){const pimgEl=ph.querySelector('img');if(pimg){pimgEl.src=pimg;pimgEl.alt=p.title||'';ph.hidden=false;}else{ph.hidden=true;}}const a=$('#modal-source');a.hidden=!safeUrl(p.source);if(!a.hidden)a.href=safeUrl(p.source);$('#article-modal').hidden=false;document.body.style.overflow='hidden';}
function closePost(){$('#article-modal').hidden=true;document.body.style.overflow='';}
const isVideoFile=u=>/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(u||'');
function galleryItem(x){
 const img=safeUrl(x.image),link=safeUrl(x.link),title=escapeHtml(x.title),year=String(x.date||'').slice(0,4);
 const sourceOnly=x.type==='photo'&&!img;
 const desc='<div class="gallery-description"><small>'+escapeHtml(x.type==='video'?'VIDEO':sourceOnly?'PHOTO SOURCE':'PHOTO')+' · '+fmtDate(x.date)+'</small><h3>'+title+'</h3><p>'+escapeHtml(x.credit)+'</p>'+(sourceOnly?'<span class="gallery-source-cta">원본 사진 페이지 보기 ↗</span>':'')+'</div>';
 if(x.type==='video'&&link.startsWith('assets/')&&isVideoFile(link))return '<div class="gallery-card"><div class="gallery-image gallery-video"><video controls playsinline preload="metadata"'+(img?' poster="'+escapeHtml(img)+'"':'')+' src="'+escapeHtml(link)+'"></video></div>'+desc+'</div>';
 return '<a class="gallery-card'+(sourceOnly?' gallery-source-card':'')+'" target="_blank" rel="noopener noreferrer" href="'+escapeHtml(link)+'"><div class="gallery-image">'+(img?'<img loading="lazy" src="'+escapeHtml(img)+'" alt="'+title+'">':sourceOnly?'<div class="gallery-source-cover"><span class="gallery-source-year">'+escapeHtml(year)+'</span><span class="gallery-source-icon">↗</span><strong>ARCHIVE<br>PHOTO</strong><small>출처에서 사진 보기</small></div>':'<div class="gallery-placeholder">J✦</div>')+(x.type==='video'?'<span class="play">▶</span>':'')+'</div>'+desc+'</a>';
}
let galleryFilter='전체',galleryYear='전체 연도',galleryQuery='',galleryShown=[],galleryCurrent=0;
const galleryCats=['전체','미소·귀여움','경기·스윙','우승·세리머니','영상'];
function galleryCat(x){if(x.type==='video')return '영상';let t=(x.title||'')+' '+(x.image||'');if(/우승|세리머니|버디|파이팅|주먹|챔피언|fist|somi|championship|ceremony/i.test(t))return '우승·세리머니';if(/미소|웃|볼콕|화보|프로필|브이|손인사|친근|sunshine|smile|cheek|pink|closeup|wave|greeting|instagram|studio|fullbody|peace|scorecard/i.test(t))return '미소·귀여움';return '경기·스윙';}
function renderGallery(){
 let grid=$('#gallery-grid');if(!grid)return;
 let tools=$('#gallery-tools');
 if(!tools){tools=document.createElement('div');tools.id='gallery-tools';tools.className='gallery-tools';tools.innerHTML='<div id="gallery-filter-list" class="gallery-filter-list"></div><label class="gallery-year">연도 <select id="gallery-year-select" aria-label="사진 촬영 연도"></select></label><label class="gallery-search">⌕ <input id="gallery-search-input" type="search" placeholder="사진 검색" aria-label="사진 검색"></label><span id="gallery-counter" class="gallery-counter"></span>';grid.parentNode.insertBefore(tools,grid);$('#gallery-search-input').oninput=e=>{galleryQuery=e.target.value.trim().toLowerCase();renderGallery();};}
 const years=['전체 연도',...Array.from(new Set((data.gallery||[]).map(x=>String(x.date||'').slice(0,4)).filter(y=>/^\d{4}$/.test(y)))).sort().reverse()];
 const yearSelect=$('#gallery-year-select');
 yearSelect.innerHTML=years.map(y=>'<option value="'+escapeHtml(y)+'">'+escapeHtml(y)+'</option>').join('');
 yearSelect.value=years.includes(galleryYear)?galleryYear:'전체 연도';
 yearSelect.onchange=e=>{galleryYear=e.target.value;renderGallery();};
 $('#gallery-filter-list').innerHTML=galleryCats.map(cat=>'<button type="button" class="'+(galleryFilter===cat?'active':'')+'" data-gallery-filter="'+escapeHtml(cat)+'">'+escapeHtml(cat)+'</button>').join('');
 $$('[data-gallery-filter]').forEach(b=>b.onclick=()=>{galleryFilter=b.dataset.galleryFilter;renderGallery();});
 galleryShown=(data.gallery||[]).filter(x=>(galleryFilter==='전체'||galleryCat(x)===galleryFilter)&&(galleryYear==='전체 연도'||String(x.date||'').slice(0,4)===galleryYear)&&(!galleryQuery||[x.title,x.credit,x.date].join(' ').toLowerCase().includes(galleryQuery)));
 $('#gallery-counter').textContent='사이트 사진 '+(data.gallery||[]).filter(x=>x.type==='photo'&&safeUrl(x.image)).length+'장 · 외부 사진 자료 '+(data.gallery||[]).filter(x=>x.type==='photo'&&!safeUrl(x.image)).length+'건 · 표시 '+galleryShown.length+'개';
 grid.innerHTML=galleryShown.length ? galleryShown.map((x,i)=>
   x.type==='photo' && safeUrl(x.image)
     ? galleryItem(x).replace('class="gallery-card"','class="gallery-card gallery-photo-link" data-gallery-index="'+i+'"')
     : galleryItem(x)
 ).join('') : '<div class="empty">검색 결과가 없습니다.</div>';
 // Real image links remain usable even when the lightbox JavaScript fails.
 grid.querySelectorAll('a.gallery-photo-link').forEach(a=>{
   a.addEventListener('click',e=>{
     if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
     e.preventDefault();
     showGallery(Number(a.dataset.galleryIndex));
   });
 });
}
function prepareGalleryViewer(){
 if($('#gallery-viewer'))return;const el=document.createElement('div');el.id='gallery-viewer';el.className='gallery-viewer';el.hidden=true;el.innerHTML='<div class="gallery-viewer-dialog" role="dialog" aria-modal="true" aria-label="사진 확대보기"><button id="gallery-close" type="button" aria-label="닫기">✕</button><div class="gallery-viewer-stage"><button id="gallery-prev" type="button" aria-label="이전">‹</button><img id="gallery-large" alt=""><button id="gallery-next" type="button" aria-label="다음">›</button></div><div class="gallery-viewer-info"><div><small id="gallery-count"></small><h3 id="gallery-title"></h3><p id="gallery-credit"></p></div><a id="gallery-original" target="_blank" rel="noopener noreferrer">원본 보기 ↗</a></div></div>';document.body.appendChild(el);$('#gallery-close').onclick=closeGallery;$('#gallery-prev').onclick=()=>shiftGallery(-1);$('#gallery-next').onclick=()=>shiftGallery(1);el.onclick=e=>{if(e.target===el)closeGallery();};document.addEventListener('keydown',e=>{if(el.hidden)return;if(e.key==='Escape')closeGallery();if(e.key==='ArrowLeft')shiftGallery(-1);if(e.key==='ArrowRight')shiftGallery(1);});
}
function showGallery(i){prepareGalleryViewer();galleryCurrent=i;const x=galleryShown[i];if(!x||x.type!=='photo')return;$('#gallery-large').src=safeUrl(x.image);$('#gallery-large').alt=x.title||'임진희 프로';$('#gallery-title').textContent=x.title||'';$('#gallery-credit').textContent=x.credit||'';$('#gallery-count').textContent=(i+1)+' / '+galleryShown.length;const link=$('#gallery-original');link.href=safeUrl(x.link||x.image);$('#gallery-viewer').hidden=false;document.body.style.overflow='hidden';}
function shiftGallery(delta){const ids=galleryShown.map((x,i)=>x.type==='photo'?i:-1).filter(i=>i>=0);const idx=ids.indexOf(galleryCurrent);if(ids.length)showGallery(ids[(idx+delta+ids.length)%ids.length]);}
function closeGallery(){const v=$('#gallery-viewer');if(v)v.hidden=true;document.body.style.overflow='';}

function renderEarlyYears(){
 const target=$('#early-years-grid');if(!target)return;
 const items=data.earlyYears||[];
 target.innerHTML=items.length?items.map((x,i)=>'<article class="early-year-card"><div class="early-year-number">'+String(i+1).padStart(2,'0')+'</div><div class="early-year-period">'+escapeHtml(x.period||'')+'</div><span class="early-year-stage">'+escapeHtml(x.stage||'')+'</span><small>'+escapeHtml(x.label||'')+'</small><h3>'+escapeHtml(x.title||'')+'</h3><p>'+escapeHtml(x.body||'')+'</p><ul>'+(x.highlights||[]).map(v=>'<li>'+escapeHtml(v)+'</li>').join('')+'</ul><a href="'+escapeHtml(safeUrl(x.source))+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(x.sourceLabel||'원문 확인')+' ↗</a></article>').join(''):'<div class="empty">확인된 성장 이야기를 준비 중입니다.</div>';
}
function renderHistory(){const box=$('#history-timeline');if(!box)return;const eras=data.historyEras||[],items=data.history||[];const shown=items.filter(x=>historyEra==='all'||x.era===historyEra);const count=$('#history-count');if(count)count.textContent=`${shown.length}개의 이정표 · ${historyEra==='all'?'전체 시기':historyEra}`;box.innerHTML=eras.filter(e=>historyEra==='all'||e.id===historyEra).map(e=>{const list=shown.filter(x=>x.era===e.id);if(!list.length)return '';return `<div class="history-era"><div class="history-era-head"><span class="history-era-label">${escapeHtml(e.id)}</span><strong>${escapeHtml(e.title||'')}</strong><em>${escapeHtml(e.note||'')}</em></div>${list.map(historyCard).join('')}</div>`;}).join('')||'<div class="empty">해당 시기의 기록이 없습니다.</div>';box.querySelectorAll('img').forEach(img=>{img.onerror=()=>{const fig=img.closest('.history-photo');if(fig)fig.remove();};});}
function historyCard(x){const img=safeUrl(x.image),ls=(x.links||[]).filter(l=>safeUrl(l.url));return `<article class="history-card" id="${escapeHtml(x.id)}"><span class="history-node" aria-hidden="true"></span><div class="history-card-inner${img?'':' no-photo'}"><div class="history-main"><div class="history-meta"><span class="history-year">${escapeHtml(x.year||'')}</span>${x.date?`<span class="history-date">${escapeHtml(x.date)}</span>`:''}<span class="history-era-chip">${escapeHtml(x.era||'')}</span></div><h3>${escapeHtml(x.title)}</h3><p class="history-summary">${escapeHtml(x.summary)}</p>${(x.points||[]).length?`<ul class="history-points">${x.points.map(p=>`<li>${escapeHtml(p)}</li>`).join('')}</ul>`:''}${(x.tags||[]).length?`<div class="history-tags">${x.tags.map(t=>`<span>#${escapeHtml(t)}</span>`).join('')}</div>`:''}${ls.length?`<div class="history-links">${ls.map(l=>`<a target="_blank" rel="noopener noreferrer" href="${escapeHtml(safeUrl(l.url))}">${escapeHtml(l.label)} <span>↗</span></a>`).join('')}</div>`:''}</div>${img?`<figure class="history-photo"><img loading="lazy" src="${escapeHtml(img)}" alt="${escapeHtml(x.title)}"><figcaption>${escapeHtml(x.imageCredit||'')}</figcaption></figure>`:''}</div></article>`;}
function renderCheers(){$('#cheer-list').innerHTML=(data.cheers||[]).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,8).map(x=>`<div class="cheer-item"><p>${escapeHtml(x.message)}</p><small>${escapeHtml(x.name)} · ${fmtDate(x.date)}</small></div>`).join('')||'<div class="empty">첫 응원 메시지를 등록해 보세요.</div>';}
$('#close-modal').onclick=closePost;$('#article-modal').onclick=e=>{if(e.target.id==='article-modal')closePost();};document.addEventListener('keydown',e=>{if(e.key==='Escape')closePost();});
$$('[data-era]').forEach(b=>b.onclick=()=>{historyEra=b.dataset.era;$$('[data-era]').forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',on?'true':'false');});renderHistory();});
$$('[data-tour]').forEach(b=>b.onclick=()=>{tourCategory=b.dataset.tour;$$('[data-tour]').forEach(x=>x.classList.toggle('active',x===b));renderTours();});
$$('[data-news]').forEach(b=>b.onclick=()=>{newsCategory=b.dataset.news;$$('[data-news]').forEach(x=>x.classList.toggle('active',x===b));renderNews();});
$('#search-news').addEventListener('input',renderNews);
$('#menu-toggle').onclick=()=>{const nav=$('.nav');nav.classList.toggle('open');$('#menu-toggle').setAttribute('aria-expanded',nav.classList.contains('open'));};$$('.nav a').forEach(a=>a.onclick=()=>{$('.nav').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');});
load();
