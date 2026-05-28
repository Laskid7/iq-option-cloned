/* ── DROPDOWNS ─────────────────────────────────────── */
const dropdowns=document.querySelectorAll('.dropdown');
function closeDropdowns(except){dropdowns.forEach(d=>{if(d===except)return;d.classList.remove('is-open');d.querySelector('.nav-button')?.setAttribute('aria-expanded','false')})}
dropdowns.forEach(d=>{
  const btn=d.querySelector('.nav-button');
  btn.addEventListener('click',e=>{e.stopPropagation();const open=d.classList.toggle('is-open');btn.setAttribute('aria-expanded',String(open));closeDropdowns(d)});
  d.addEventListener('mouseenter',()=>btn.setAttribute('aria-expanded','true'));
  d.addEventListener('mouseleave',()=>{if(!d.classList.contains('is-open'))btn.setAttribute('aria-expanded','false')});
});
document.addEventListener('click',()=>closeDropdowns());
document.addEventListener('keydown',e=>e.key==='Escape'&&closeDropdowns());

/* ── TICKER ────────────────────────────────────────── */
const tickerName=document.querySelector('.ticker-name'),tickerIcon=document.querySelector('.ticker-icon'),
  tickerPrice=document.querySelector('.ticker-price'),tickerChange=document.querySelector('.ticker-change'),
  tickerArrow=document.querySelector('.ticker-arrow');
const quotes=[
  {name:'EUR/USD (OTC)',price:1.0864,change:-0.48,icon:'assets/ticker-eurusd.png',decimals:4},
  {name:'Apple',price:197.84,change:0.64,icon:'assets/ticker-apple.svg',decimals:2},
  {name:'Tesla',price:184.31,change:-0.73,icon:'assets/ticker-tesla.svg',decimals:2},
  {name:'Bitcoin',price:67280.5,change:1.18,icon:'assets/ticker-bitcoin.svg',decimals:1},
  {name:'Gold',price:2396.2,change:0.22,icon:'assets/ticker-gold.svg',decimals:1},
  {name:'Nasdaq 100',price:18734.6,change:-0.31,icon:'assets/ticker-nasdaq.svg',decimals:1},
];
let quoteIdx=0;
function updateTicker(){
  if(!tickerName)return;
  quoteIdx=(quoteIdx+1)%quotes.length;
  const q=quotes[quoteIdx],change=q.change+(Math.random()-.5)*.12,pos=change>=0;
  const price=q.price+q.price*(Math.random()-.5)*.0018;
  tickerIcon.src=q.icon;tickerName.textContent=q.name;
  tickerPrice.textContent=price.toLocaleString('en-US',{minimumFractionDigits:q.decimals,maximumFractionDigits:q.decimals});
  tickerChange.textContent=`${pos?'+':''}${change.toFixed(2)}%`;
  tickerChange.classList.toggle('is-positive',pos);tickerArrow.classList.toggle('is-positive',pos);
  tickerArrow.textContent=pos?'^':'v';
}
setInterval(updateTicker,3200);

/* ── PLATFORM VIDEO ────────────────────────────────── */
const platformVideo=document.querySelector('.fullscreen-video');
const INTRO_SRC='assets/loop.webm',ACTIVE_SRC='assets/end.webm';
let currentSrc=INTRO_SRC,isHovered=false,videoSettled=false,idleTimer;
function holdFrame(){if(!platformVideo||currentSrc!==ACTIVE_SRC)return;platformVideo.currentTime=Math.max((platformVideo.duration||0)-.05,0);platformVideo.pause();videoSettled=true}
function playSrc(src,restart=false){if(!platformVideo)return;if(currentSrc===src&&!(restart&&videoSettled))return;currentSrc=src;platformVideo.loop=src===INTRO_SRC;videoSettled=false;if(platformVideo.getAttribute('src')!==src)platformVideo.src=src;platformVideo.currentTime=0;platformVideo.play().catch(()=>{})}
function syncPlatformVideo(restartActive=false){const next=window.scrollY>8||isHovered?ACTIVE_SRC:INTRO_SRC;playSrc(next,restartActive&&next===ACTIVE_SRC)}
if(platformVideo){
  platformVideo.loop=true;platformVideo.play().catch(()=>{});
  window.addEventListener('scroll',()=>{syncPlatformVideo(true);clearTimeout(idleTimer);if(window.scrollY>8)idleTimer=setTimeout(holdFrame,800)},{passive:true});
  platformVideo.addEventListener('mouseenter',()=>{isHovered=true;syncPlatformVideo(true)});
  platformVideo.addEventListener('mouseleave',()=>{isHovered=false;holdFrame()});
  platformVideo.addEventListener('ended',holdFrame);
}

/* ── SPEED VIDEO ───────────────────────────────────── */
const speedVideo = document.querySelector('.speed-video');
const speedCard  = document.querySelector('.speed-video-card');
const speedPlay  = document.querySelector('.speed-play');
const speedSound = document.querySelector('.speed-sound');
const speedTimer = document.querySelector('.speed-play em'); // the 1:17 display

/* ── Timer countdown ── */
const TOTAL_SECONDS = 77; // 1:17
let countdownInterval = null;

function formatTime(secs) {
  secs = Math.max(0, Math.floor(secs));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m + ':' + s.toString().padStart(2, '0');
}

function startCountdown() {
  stopCountdown(); // clear any existing
  countdownInterval = setInterval(() => {
    if (!speedVideo) return;
    const remaining = speedVideo.duration && isFinite(speedVideo.duration)
      ? speedVideo.duration - speedVideo.currentTime  // use real video time if available
      : Math.max(0, TOTAL_SECONDS - speedVideo.currentTime);
    if (speedTimer) speedTimer.textContent = formatTime(remaining);
    if (remaining <= 0) stopCountdown();
  }, 250); // update every 250ms for smooth display
}

function stopCountdown() {
  clearInterval(countdownInterval);
  countdownInterval = null;
}

function resetTimer() {
  stopCountdown();
  if (speedTimer) speedTimer.textContent = '1:17';
}

/* ── Sync play state ── */
function syncPlay() {
  if (!speedVideo || !speedPlay) return;
  const playing = !speedVideo.paused && !speedVideo.ended;
  speedPlay.classList.toggle('is-playing', playing);
  speedCard?.classList.toggle('is-playing', playing);
  speedPlay.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
  if (playing) {
    startCountdown();
  } else {
    stopCountdown();
  }
}

/* ── Sync sound state ── */
function syncSound() {
  if (!speedVideo || !speedSound) return;
  const unmuted = !speedVideo.muted && speedVideo.volume > 0;
  speedSound.classList.toggle('is-unmuted', unmuted);
  speedSound.setAttribute('aria-label', unmuted ? 'Mute' : 'Unmute');
}

/* ── Init play ── */
if (speedVideo && speedPlay) {
  speedVideo.muted = false;
  speedVideo.volume = 1;
  syncPlay();
  syncSound();

  speedPlay.addEventListener('click', () => {
    if (speedVideo.paused || speedVideo.ended) {
      speedVideo.muted = false;
      speedVideo.volume = 1;
      syncSound();
      speedVideo.play().catch(() => {});
    } else {
      speedVideo.pause();
    }
  });

  ['pause', 'play'].forEach(ev => speedVideo.addEventListener(ev, syncPlay));

  // On end: reset timer and UI
  speedVideo.addEventListener('ended', () => {
    syncPlay();
    resetTimer();
    speedVideo.currentTime = 0;
  });
}

/* ── Init sound ── */
if (speedVideo && speedSound) {
  syncSound();
  speedSound.addEventListener('click', () => {
    speedVideo.muted = !speedVideo.muted;
    if (!speedVideo.muted && speedVideo.volume === 0) speedVideo.volume = 1;
    syncSound();
  });
  speedVideo.addEventListener('volumechange', syncSound);
}
/* ── MILESTONES CAROUSEL ───────────────────────────── */
(function(){
  const TOTAL=13,GAP=16,SPEED=600;
  const track=document.getElementById('carouselTrack'),viewport=document.getElementById('carouselViewport'),
    prevBtn=document.getElementById('prevBtn'),nextBtn=document.getElementById('nextBtn'),
    fillEl=document.getElementById('timelineFill'),dotEl=document.getElementById('timelineDot'),
    cards=Array.from(document.querySelectorAll('.card'));
  let current=11,animating=false;

  function buildTicks(){const trackEl=document.querySelector('.timeline-track');for(let i=0;i<TOTAL;i++){const t=document.createElement('span');t.className='timeline-tick';t.style.left=(i/(TOTAL-1))*100+'%';t.dataset.index=i;trackEl.appendChild(t)}}
  function updateTimeline(idx){const pct=(idx/(TOTAL-1))*100;fillEl.style.width=pct+'%';dotEl.style.left=pct+'%';document.querySelectorAll('.timeline-tick').forEach(t=>t.classList.toggle('passed',+t.dataset.index<=idx))}
  function updateCards(idx){cards.forEach((c,i)=>c.classList.toggle('active',i===idx))}
  function cardWidth(){return(cards[0]?.getBoundingClientRect().width||0)+GAP}
  function getOffset(idx){const cw=cardWidth();return Math.max(0,Math.min(idx*cw-cw*.35,(TOTAL-4)*cw))}
  function moveTo(idx,animate=true){
    if(animating)return;animating=true;current=Math.max(0,Math.min(TOTAL-1,idx));
    track.style.transition=animate?`transform ${SPEED}ms cubic-bezier(.4,0,.2,1)`:'none';
    track.style.transform=`translateX(-${getOffset(current)}px)`;
    updateTimeline(current);updateCards(current);
    prevBtn.disabled=current===0;nextBtn.disabled=current===TOTAL-1;
    setTimeout(()=>{animating=false},animate?SPEED:0);
  }
  
 

  /* ── HOVER ZONES ───────────────────────────────────── */
  let hoverInterval=null;

  function startHoverScroll(dir){
    if(hoverInterval)return;
    hoverInterval=setInterval(()=>moveTo(current+dir),SPEED+80);
  }

  function stopHoverScroll(){
    clearInterval(hoverInterval);
    hoverInterval=null;
  }

  function setupHoverZones(){
    const leftZone=document.createElement('div');
    const rightZone=document.createElement('div');

    const base={
      position:'absolute',top:'0',height:'100%',width:'80px',
      zIndex:'10',cursor:'pointer'
    };

    Object.assign(leftZone.style,{...base,left:'0'});
    Object.assign(rightZone.style,{...base,right:'0'});

    leftZone.addEventListener('mouseenter',()=>startHoverScroll(-1));
    leftZone.addEventListener('mouseleave',stopHoverScroll);
    leftZone.addEventListener('click',()=>moveTo(current-1));

    rightZone.addEventListener('mouseenter',()=>startHoverScroll(1));
    rightZone.addEventListener('mouseleave',stopHoverScroll);
    rightZone.addEventListener('click',()=>moveTo(current+1));

    viewport.style.position='relative';
    viewport.appendChild(leftZone);
    viewport.appendChild(rightZone);
  }

  /* ── EXISTING CONTROLS ─────────────────────────────── */
  prevBtn.addEventListener('click',()=>moveTo(current-1));
  nextBtn.addEventListener('click',()=>moveTo(current+1));
  cards.forEach((c,i)=>c.addEventListener('click',()=>moveTo(i)));
  document.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')moveTo(current-1);if(e.key==='ArrowRight')moveTo(current+1)});

  let touchX=0;
  viewport.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX},{passive:true});
  viewport.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>50)moveTo(current+(dx<0?1:-1))},{passive:true});

  function rollIn(){
    ['width','left'].forEach(p=>{fillEl.style.transition='none';dotEl.style.transition='none'});
    fillEl.style.width='0%';dotEl.style.left='0%';track.style.transition='none';track.style.transform='translateX(0)';
    updateCards(0);prevBtn.disabled=true;nextBtn.disabled=false;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      fillEl.style.transition=`width ${SPEED*1.8}ms cubic-bezier(.4,0,.2,1)`;
      dotEl.style.transition=`left ${SPEED*1.8}ms cubic-bezier(.4,0,.2,1)`;
      setTimeout(()=>{moveTo(current)},SPEED*1.8+100);
    }));
  }

  function init(){
    buildTicks();moveTo(current,false);setupHoverZones();
    const section=document.getElementById('milestones');
    if(!section)return;
    const io=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){io.disconnect();setTimeout(rollIn,300)}},{threshold:.25});
    io.observe(section);
  }

  let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>moveTo(current,false),150)});
  init();
})();

/* ── TABS ──────────────────────────────────────────── */
(function(){
  const tabs=document.querySelectorAll('.tab-item');
  tabs.forEach(tab=>tab.addEventListener('click',()=>{tabs.forEach(t=>{t.classList.remove('active');t.setAttribute('aria-selected','false')});tab.classList.add('active');tab.setAttribute('aria-selected','true')}));
})();

/* ── FADE IN ON SCROLL ─────────────────────────────── */
(function(){
  const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}})},{threshold:.1});
  document.querySelectorAll('.fade-in').forEach(el=>io.observe(el));
})();

/* ── CANDLESTICK CHART ─────────────────────────────── */
(function(){
  const canvas=document.getElementById('chartCanvas');if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const MOVES=[2,-3,4,-1,5,-2,6,-4,3,-2,7,-5,4,-1,2,8,-6,3,-2,4,-3,6,-4,5,-1,3,7,-5,2,-3];
  function genCandles(count){let price=100;return Array.from({length:count},(_,i)=>{const move=MOVES[i%MOVES.length]+Math.sin(i*.4)*2,vol=2+Math.abs(Math.sin(i*.7))*4,open=price,close=price+move,c={open,close,high:Math.max(open,close)+Math.abs(Math.cos(i*1.1))*vol*.7,low:Math.min(open,close)-Math.abs(Math.sin(i*1.3))*vol*.7};price=close;return c})}
  function movingAvg(candles,period,fn){return candles.map((_,i)=>{if(i<period-1)return null;return candles.slice(i-period+1,i+1).reduce((s,c)=>s+fn(c),0)/period})}
  function draw(){
    const W=canvas.width,H=canvas.height;if(!W||!H)return;ctx.clearRect(0,0,W,H);
    const COUNT=30,PL=16,PR=16,PT=20,PB=20,candles=genCandles(COUNT);
    const prices=candles.flatMap(c=>[c.high,c.low]),pad=(Math.max(...prices)-Math.min(...prices))*.12;
    const pMin=Math.min(...prices)-pad,pMax=Math.max(...prices)+pad,cW=W-PL-PR,cH=H-PT-PB;
    const slot=cW/COUNT,candleW=Math.max(slot*.55,4);
    const toY=p=>PT+cH-((p-pMin)/(pMax-pMin))*cH,xAt=i=>PL+(i+.5)*slot;
    ctx.save();ctx.strokeStyle='#3A3835';ctx.lineWidth=1;ctx.setLineDash([4,5]);
    for(let g=0;g<=6;g++){ctx.beginPath();ctx.moveTo(PL,PT+(g/6)*cH);ctx.lineTo(W-PR,PT+(g/6)*cH);ctx.stroke()}
    ctx.setLineDash([]);ctx.restore();
    candles.forEach((c,i)=>{const x=xAt(i),green=c.close>=c.open,col=green?'#00E5A0':'#FF4D6A';const bTop=toY(Math.max(c.open,c.close)),bBot=toY(Math.min(c.open,c.close));ctx.save();ctx.strokeStyle=ctx.fillStyle=col;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,toY(c.high));ctx.lineTo(x,toY(c.low));ctx.stroke();ctx.fillRect(x-candleW/2,bTop,candleW,Math.max(bBot-bTop,2));ctx.restore()});
    [{period:5,color:'#3B82F6',width:2,fn:c=>c.close},{period:10,color:'#FACC15',width:1.5,fn:c=>c.close},{period:3,color:'#FF4D6A',width:1.5,fn:c=>(c.high+c.low)/2}].forEach(({period,color,width,fn})=>{
      const pts=movingAvg(candles,period,fn).map((v,i)=>v==null?null:{x:xAt(i),y:toY(v)}).filter(Boolean);
      if(pts.length<2)return;
      ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.globalAlpha=.85;
      ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
      for(let i=1;i<pts.length-1;i++){const mx=(pts[i].x+pts[i+1].x)/2,my=(pts[i].y+pts[i+1].y)/2;ctx.quadraticCurveTo(pts[i].x,pts[i].y,mx,my)}
      ctx.lineTo(pts[pts.length-1].x,pts[pts.length-1].y);ctx.stroke();ctx.restore();
    });
  }
  function resize(){const p=canvas.parentElement;canvas.width=p.clientWidth;canvas.height=p.clientHeight;draw()}
  resize();let t;window.addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(resize,100)});
})();


/* ── VIRTUAL FUNDS SLOT MACHINE ────────────────────── */
(function(){
  const START = 30000;
  const END   = 100000;
  const DURATION = 3200;
  const CELL_H = 300;

  function easeOutQuart(t){ return 1 - Math.pow(1 - t, 4); }

  function getDigits(num){
    return String(Math.round(num)).padStart(6, '0').split('').map(Number);
  }

  function buildStrips(){
    const strips = document.querySelectorAll('.vh-strip');
    const startDigits = getDigits(START);
    const endDigits   = getDigits(END);

    strips.forEach((strip, i) => {
      const fromD = startDigits[i];
      const toD   = endDigits[i];
      const travel = ((toD - fromD + 10) % 10) || 10;

      strip.innerHTML = '';
      for(let j = 0; j <= travel; j++){
        const cell = document.createElement('div');
        cell.className = 'vh-cell';
        cell.textContent = (fromD + j) % 10;
        strip.appendChild(cell);
      }

      strip.style.transition = 'none';
      strip.style.transform = 'translateY(0px)';
      strip.offsetHeight; // force reflow
    });
  }

  function runAnimation(){
    buildStrips();

    const strips = document.querySelectorAll('.vh-strip');
    const startDigits = getDigits(START);
    const endDigits   = getDigits(END);
    let startTs = null;
    let rafId;

    function tick(ts){
      if(!startTs) startTs = ts;
      const elapsed = ts - startTs;
      const t = Math.min(elapsed / DURATION, 1);
      const eased = easeOutQuart(t);

      strips.forEach((strip, i) => {
        const fromD  = startDigits[i];
        const toD    = endDigits[i];
        const travel = ((toD - fromD + 10) % 10) || 10;
        const finalY = -(travel * CELL_H);
        strip.style.transform = `translateY(${eased * finalY}px)`;
      });

      if(t < 1){
        rafId = requestAnimationFrame(tick);
      } else {
        strips.forEach((strip, i) => {
          const fromD  = startDigits[i];
          const toD    = endDigits[i];
          const travel = ((toD - fromD + 10) % 10) || 10;
          strip.style.transform = `translateY(${-(travel * CELL_H)}px)`;
        });
      }
    }

    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  function initObserver(){
    const section = document.querySelector('.vh-section'); // add this class to your section wrapper
    if(!section) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          runAnimation();
        }
      });
    }, {
      threshold: 0.2  // triggers when 20% of section is visible
    });

    observer.observe(section);
  }

  window.addEventListener('DOMContentLoaded', initObserver);
})();

/* ── ADVANTAGES: SCROLL REVEAL ─────────────────────── */
(function(){
  const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
})();

/* ── ADVANTAGES: CROWN FLOAT ───────────────────────── */
(function(){
  const crown=document.querySelector('.crown-img');if(!crown)return;
  let startTime=null;
  function animate(ts){if(!startTime)startTime=ts;const t=(ts-startTime)/3200;crown.style.transform=`translateX(-50%) translateY(${Math.sin(t*Math.PI*2)*7}px)`;requestAnimationFrame(animate)}
  requestAnimationFrame(animate);
})();

/* ── ADVANTAGES: GLOW TRACKING ─────────────────────── */
(function(){
  document.querySelectorAll('.adv-card').forEach(card=>{
    const glow=card.querySelector('.adv-card__glow');if(!glow)return;
    let hovered=false;
    card.addEventListener('mouseenter',()=>{hovered=true});
    card.addEventListener('mouseleave',()=>{hovered=false;glow.style.transition='transform .6s ease';glow.style.transform=''});
    card.addEventListener('mousemove',e=>{
      if(!hovered)return;const r=card.getBoundingClientRect();
      const nx=(e.clientX-r.left)/r.width-.5,ny=(e.clientY-r.top)/r.height-.5;
      glow.style.transition='transform .4s ease';glow.style.transform=`translate(${nx*24}px,${ny*24}px)`;
    });
  });
})();

/* ── ADVANTAGES: LINK ARROW BOUNCE ─────────────────── */
(function(){
  document.querySelectorAll('.adv-link').forEach(link=>{
    const icon=link.querySelector('.adv-link__icon');if(!icon)return;
    link.addEventListener('mouseenter',()=>{icon.style.transition='transform .22s cubic-bezier(.34,1.56,.64,1)';icon.style.transform='translateX(4px)'});
    link.addEventListener('mouseleave',()=>{icon.style.transition='transform .18s ease';icon.style.transform='translateX(0)'});
  });
})();

/* ── ADVANTAGES: VIDEO FALLBACK ─────────────────────── */
(function(){
  document.querySelectorAll('.card-video,.dashboard-video').forEach(v=>{
    v.addEventListener('error',()=>{const m=v.closest('.adv-card__media');if(m)m.style.visibility='hidden'});
    const p=v.play();if(p)p.catch(()=>document.addEventListener('click',()=>v.play(),{once:true}));
  });
})();

'use strict';

/* ════════════════════════════════════════
   PAYMENT CAROUSEL
════════════════════════════════════════ */
(function initCarousel() {
  const track = document.getElementById('paymentTrack');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  if (!track || !prevBtn || !nextBtn) return;

  const cards = track.querySelectorAll('.payment-card');
  const cardWidth = () => cards[0].getBoundingClientRect().width + 12; // width + gap
  const visibleCount = () => Math.floor(track.parentElement.getBoundingClientRect().width / cardWidth());
  const maxIndex = () => Math.max(0, cards.length - visibleCount());

  let currentIndex = 0;

  function updateTrack() {
    const offset = currentIndex * cardWidth();
    track.style.transform = `translateX(-${offset}px)`;
    prevBtn.style.opacity = currentIndex <= 0 ? '0.3' : '1';
    prevBtn.style.pointerEvents = currentIndex <= 0 ? 'none' : 'auto';
    nextBtn.style.opacity = currentIndex >= maxIndex() ? '0.3' : '1';
    nextBtn.style.pointerEvents = currentIndex >= maxIndex() ? 'none' : 'auto';
  }

  prevBtn.addEventListener('click', () => {
    currentIndex = Math.max(0, currentIndex - 1);
    updateTrack();
  });

  nextBtn.addEventListener('click', () => {
    currentIndex = Math.min(maxIndex(), currentIndex + 1);
    updateTrack();
  });

  // Touch / drag support
  let startX = 0;
  let isDragging = false;

  track.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    isDragging = true;
  }, { passive: true });

  track.addEventListener('touchend', e => {
    if (!isDragging) return;
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) currentIndex = Math.min(maxIndex(), currentIndex + 1);
      else currentIndex = Math.max(0, currentIndex - 1);
      updateTrack();
    }
    isDragging = false;
  }, { passive: true });

  window.addEventListener('resize', updateTrack);
  updateTrack();
})();


/* ════════════════════════════════════════
   PLAY BUTTON INTERACTIONS
════════════════════════════════════════ */
(function initPlayButtons() {
  const playBtns = document.querySelectorAll('.play-btn');

  playBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      const card = this.closest('.review-card');
      if (!card) return;
      const video = card.querySelector('video');
      if (!video) return;

      if (video.paused) {
        video.play();
        this.style.opacity = '0';
      } else {
        video.pause();
        this.style.opacity = '1';
      }
    });
  });

  // Show play button again on video pause / end
  document.querySelectorAll('.review-card video').forEach(video => {
    video.addEventListener('pause', () => {
      const card = video.closest('.review-card');
      if (!card) return;
      const btn = card.querySelector('.play-btn');
      if (btn) btn.style.opacity = '1';
    });
  });
})();


/* ════════════════════════════════════════
   MUTE BUTTON
════════════════════════════════════════ */
(function initMuteButton() {
  const muteBtn = document.querySelector('.mute-btn');
  if (!muteBtn) return;

  const card = muteBtn.closest('.review-card');
  const video = card ? card.querySelector('video') : null;

  muteBtn.addEventListener('click', () => {
    if (!video) return;
    video.muted = !video.muted;
    muteBtn.textContent = video.muted ? '🔇' : '🔊';
  });
})();


/* ════════════════════════════════════════
   SCROLL ANIMATIONS (Intersection Observer)
════════════════════════════════════════ */
(function initScrollAnimations() {
  const animatables = document.querySelectorAll(
    '.deposits-heading, .payment-carousel-wrapper, ' +
    '.testimonials-heading, .stats-row, ' +
    '.review-card'
  );

  const style = document.createElement('style');
  style.textContent = `
    .anim-hidden {
      opacity: 0;
      transform: translateY(28px);
      transition: opacity 0.6s ease, transform 0.6s ease;
    }
    .anim-visible {
      opacity: 1;
      transform: translateY(0);
    }
  `;
  document.head.appendChild(style);

  animatables.forEach((el, i) => {
    el.classList.add('anim-hidden');
    el.style.transitionDelay = `${(i % 5) * 0.08}s`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('anim-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  animatables.forEach(el => observer.observe(el));
})();


/* ── SCROLL REVEAL ───────────────────────────────────────── */
(function () {
  'use strict';
 
  var els = document.querySelectorAll('.reveal');
  if (!els.length) return;
 
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
 
  els.forEach(function (el) { io.observe(el); });
})();
 
 
/* ── DEPOSITS CAROUSEL ───────────────────────────────────── */
(function () {
  'use strict';
 
  var track = document.getElementById('dwTrack');
  var clip  = document.getElementById('dwClip');
  var prev  = document.getElementById('dwPrev');
  var next  = document.getElementById('dwNext');
 
  if (!track || !clip) return;
 
  var cards = track.querySelectorAll('.dw-card');
  var idx   = 0;
  var tx    = 0; // touch start X
 
  function cardW() {
    return (cards[0] ? cards[0].getBoundingClientRect().width : 140) + 12;
  }
 
  function visible() {
    return Math.floor(clip.getBoundingClientRect().width / cardW());
  }
 
  function maxIdx() {
    return Math.max(0, cards.length - visible());
  }
 
  function sync() {
    track.style.transform = 'translateX(-' + (idx * cardW()) + 'px)';
    if (prev) prev.disabled = idx <= 0;
    if (next) next.disabled = idx >= maxIdx();
  }
 
  if (prev) {
    prev.addEventListener('click', function () {
      idx = Math.max(0, idx - 1);
      sync();
    });
  }
 
  if (next) {
    next.addEventListener('click', function () {
      idx = Math.min(maxIdx(), idx + 1);
      sync();
    });
  }
 
  track.addEventListener('touchstart', function (e) {
    tx = e.touches[0].clientX;
  }, { passive: true });
 
  track.addEventListener('touchend', function (e) {
    var d = tx - e.changedTouches[0].clientX;
    if (Math.abs(d) > 40) {
      idx = Math.max(0, Math.min(maxIdx(), idx + (d > 0 ? 1 : -1)));
      sync();
    }
  }, { passive: true });
 
  window.addEventListener('resize', sync, { passive: true });
 
  sync();
})();
 
 
/* ── TESTIMONIALS — PLAY / PAUSE ─────────────────────────── */
(function () {
  'use strict';
 
  document.querySelectorAll('.tm-play').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cell  = btn.closest('.tm-cell');
      var video = cell ? cell.querySelector('video') : null;
      if (!video) return;
 
      if (video.paused) {
        video.play();
        btn.style.opacity = '0';
      } else {
        video.pause();
        btn.style.opacity = '1';
      }
    });
  });
 
  /* Restore play button when video pauses for any reason */
  document.querySelectorAll('.tm-cell video').forEach(function (v) {
    v.addEventListener('pause', function () {
      var btn = v.closest('.tm-cell') ? v.closest('.tm-cell').querySelector('.tm-play') : null;
      if (btn) btn.style.opacity = '1';
    });
  });
})();
 
 
/* ── TESTIMONIALS — MUTE TOGGLE ──────────────────────────── */
(function () {
  'use strict';
 
  var muteBtn = document.querySelector('.tm-mute');
  if (!muteBtn) return;
 
  var cell  = muteBtn.closest('.tm-cell');
  var video = cell ? cell.querySelector('video') : null;
 
  muteBtn.addEventListener('click', function () {
    if (!video) return;
    video.muted       = !video.muted;
    muteBtn.textContent = video.muted ? '🔇' : '🔊';
  });
})();
 
 
/* ── TESTIMONIALS — STAT COUNT-UP ────────────────────────── */
(function () {
  'use strict';
 
  var els = document.querySelectorAll(
    '.tm-stat-num[data-target], .tm-countup[data-target]'
  );
  if (!els.length) return;
 
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
 
      var el     = e.target;
      var fmt    = el.dataset.fmt;
      var target = parseFloat(el.dataset.target);
      io.unobserve(el);
 
      var dur   = 1400;
      var start = performance.now();
      var from  = target * 0.15;
 
      (function tick(now) {
        var p = Math.min((now - start) / dur, 1);
        var v = from + (target - from) * (1 - Math.pow(1 - p, 3));
 
        if (fmt === 'spaced') {
          el.textContent = Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        } else if (fmt === 'M') {
          el.textContent = Math.round(v) + 'M';
        } else if (fmt === 'decimal') {
          el.textContent = v.toFixed(1);
        }
 
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    });
  }, { threshold: 0.5 });
 
  els.forEach(function (el) { io.observe(el); });
})();
 
 
/* ── TESTIMONIALS — HOVER GLOW ON TEXT / ROUND CARDS ─────── */
(function () {
  'use strict';
 
  var cards = document.querySelectorAll('.tm-cell--text, .tm-cell--dark, .tm-cell--round');
 
  cards.forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var rect = card.getBoundingClientRect();
      var x    = e.clientX - rect.left;
      var y    = e.clientY - rect.top;
      var grad;
 
      if (card.classList.contains('tm-cell--dark')) {
        grad = 'radial-gradient(circle at ' + x + 'px ' + y + 'px, #2a2a2a 0%, #1a1815 70%)';
      } else if (card.classList.contains('tm-cell--round')) {
        grad = 'radial-gradient(circle at ' + x + 'px ' + y + 'px, #2a2722 0%, #1c1a17 70%)';
      } else {
        grad = 'radial-gradient(circle at ' + x + 'px ' + y + 'px, #2e2b28 0%, #232220 70%)';
      }
 
      card.style.background = grad;
    });
 
    card.addEventListener('mouseleave', function () {
      card.style.background = '';
    });
  });
})();

/* ── FOOTER JS ── */
(function () {
  'use strict';

  /* ── PROMO CARD HOVER: subtle lift ── */
  document.querySelectorAll('.ft-promo-card, .ft-qr-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-2px)';
      card.style.borderColor = 'rgba(245,166,35,.3)';
      card.style.transition = 'transform .22s cubic-bezier(.34,1.56,.64,1), background .2s, border-color .2s';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0)';
      card.style.borderColor = '';
    });
  });

  /* ── SOCIAL LINK ARROW NUDGE ── */
  document.querySelectorAll('.ft-social-link').forEach(link => {
    link.addEventListener('mouseenter', () => {
      link.style.letterSpacing = '.01em';
      link.style.transition = 'color .18s, letter-spacing .18s';
    });
    link.addEventListener('mouseleave', () => {
      link.style.letterSpacing = '';
    });
  });

  /* ── FOOTER REVEAL ON SCROLL ── */
  const ft = document.querySelector('.ft');
  if (!ft) return;

  const cols = ft.querySelectorAll('.ft-col, .ft-promo-card, .ft-qr-card');

  /* set initial hidden state */
  cols.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(18px)';
    el.style.transition = `opacity .5s ease ${i * 0.045}s, transform .5s ease ${i * 0.045}s`;
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        cols.forEach(el => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        });
        io.disconnect();
      }
    });
  }, { threshold: 0.08 });

  io.observe(ft);

  /* ── RISK TEXT FADE-IN ── */
  const riskParas = ft.querySelectorAll('.ft-risk__body');
  riskParas.forEach((p, i) => {
    p.style.opacity = '0';
    p.style.transition = `opacity .6s ease ${0.1 + i * 0.12}s`;
  });

  const riskIo = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        riskParas.forEach(p => { p.style.opacity = '1'; });
        riskIo.disconnect();
      }
    });
  }, { threshold: 0.1 });

  const riskEl = ft.querySelector('.ft-risk');
  if (riskEl) riskIo.observe(riskEl);

})();

