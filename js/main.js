/* ════════════════════════════════════════════════
   main.js  –  Anta Hillum Maulana Birthday Gift
   ════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─── Elements ─── */
  const sIntro     = document.getElementById('intro');
  const sGame      = document.getElementById('game');
  const sLetter    = document.getElementById('letter');
  const typingLine = document.getElementById('typing-line');
  const cursor     = document.getElementById('typing-cursor');
  const introSub   = document.getElementById('intro-sub');
  const arena      = document.getElementById('hearts-arena');
  const hudTime    = document.getElementById('hud-time');
  const hudScore   = document.getElementById('hud-score');
  const overlayFail = document.getElementById('overlay-fail');
  const overlayWin  = document.getElementById('overlay-win');
  const retryBtn   = document.getElementById('retry-btn');
  const letterInner = document.getElementById('letter-inner');
  const ctaBtn     = document.getElementById('cta-btn');
  const finaleOverlay = document.getElementById('finale-overlay');
  const canvas     = document.getElementById('particle-canvas');

  /* ─── Helpers ─── */
  function show(el)       { el.classList.add('active'); }
  function hide(el)       { el.classList.remove('active'); }

  function addRipple(btn) {
    btn.addEventListener('click', function(e) {
      const r = document.createElement('span');
      r.className = 'ripple-el';
      r.style.left = (e.clientX - btn.getBoundingClientRect().left) + 'px';
      r.style.top  = (e.clientY - btn.getBoundingClientRect().top)  + 'px';
      btn.appendChild(r);
      setTimeout(() => r.remove(), 750);
    });
  }


  /* ═══════════════════════════════════════
     INTRO STAR CANVAS
     ═══════════════════════════════════════ */
  const ctx2d = canvas.getContext('2d');
  let stars = [];

  function resizeCanvas() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  function initStars() {
    stars = [];
    const n = 160;
    for (let i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.6 + .3,
        a: Math.random(),
        aDir: (Math.random() - .5) * .0055,
        speed: Math.random() * .12 + .03,
        bright: Math.random() > .88,
      });
    }
  }

  function drawStarfield() {
    ctx2d.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      s.a += s.aDir;
      if (s.a < .05 || s.a > 1) s.aDir *= -1;
      s.y += s.speed;
      if (s.y > canvas.height) { s.y = 0; s.x = Math.random() * canvas.width; }

      ctx2d.globalAlpha = Math.max(0, Math.min(1, s.a));
      if (s.bright) {
        const grd = ctx2d.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4.5);
        grd.addColorStop(0, 'rgba(174,212,236,0.9)');
        grd.addColorStop(1, 'rgba(122,174,200,0)');
        ctx2d.beginPath(); ctx2d.arc(s.x, s.y, s.r * 4.5, 0, Math.PI*2);
        ctx2d.fillStyle = grd; ctx2d.fill();
        // cross sparkle
        ctx2d.globalAlpha = s.a * .7;
        ctx2d.strokeStyle = '#c8e4f4'; ctx2d.lineWidth = .7;
        const len = s.r * 7;
        ctx2d.beginPath(); ctx2d.moveTo(s.x - len, s.y); ctx2d.lineTo(s.x + len, s.y);
        ctx2d.moveTo(s.x, s.y - len); ctx2d.lineTo(s.x, s.y + len);
        ctx2d.stroke();
      } else {
        ctx2d.fillStyle = '#c8e4f4';
        ctx2d.beginPath(); ctx2d.arc(s.x, s.y, s.r, 0, Math.PI*2); ctx2d.fill();
      }
    }
    ctx2d.globalAlpha = 1;
    requestAnimationFrame(drawStarfield);
  }

  resizeCanvas(); initStars(); drawStarfield();
  window.addEventListener('resize', () => { resizeCanvas(); initStars(); });


  /* ═══════════════════════════════════════
     INTRO TYPING
     ═══════════════════════════════════════ */
  const introLines = [
    'Kamu tidak tahu...',
    'betapa semestamu',
    ' memancarkan cahaya',
    ' yang sangat tenang',
    ' di antara kebisingan dunia.',
  ];

  function typeText(lines, lineDone) {
    let li = 0, ci = 0;
    typingLine.textContent = '';

    function tick() {
      if (li >= lines.length) { lineDone(); return; }
      const line = lines[li];
      if (ci < line.length) {
        typingLine.textContent += line[ci++];
        setTimeout(tick, 48 + Math.random() * 55);
      } else {
        typingLine.innerHTML += '<br>';
        li++; ci = 0;
        setTimeout(tick, 520);
      }
    }
    tick();
  }

  function startIntro() {
    show(sIntro);
    setTimeout(() => {
      typeText(introLines, () => {
        setTimeout(() => {
          introSub.classList.add('visible');
          setTimeout(() => {
            hide(sIntro);
            setTimeout(() => { show(sGame); startGame(); }, 650);
          }, 3400);
        }, 600);
      });
    }, 900);
  }


  /* ═══════════════════════════════════════
     GAME — CANVAS SHAPES
     ═══════════════════════════════════════ */
  const GAME_GOAL = 7;
  const GAME_TIME = 30;

  /* ── Shape draw functions (canvas 80×80) ── */
  function drawStar5(ctx, S) {
    const cx = S/2, cy = S/2, R = S*.38, r = S*.16;
    // soft glow blob
    const gb = ctx.createRadialGradient(cx, cy, 0, cx, cy, R*1.8);
    gb.addColorStop(0, 'rgba(255,230,50,.5)');
    gb.addColorStop(1, 'rgba(255,180,0,0)');
    ctx.beginPath(); ctx.arc(cx, cy, R*1.8, 0, Math.PI*2);
    ctx.fillStyle = gb; ctx.fill();
    // 5-pointed star
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI/5) - Math.PI/2;
      const d = i%2===0 ? R : r;
      i===0 ? ctx.moveTo(cx+d*Math.cos(a), cy+d*Math.sin(a))
            : ctx.lineTo(cx+d*Math.cos(a), cy+d*Math.sin(a));
    }
    ctx.closePath();
    const sg = ctx.createLinearGradient(cx-R, cy-R, cx+R, cy+R);
    sg.addColorStop(0, '#fff9cc'); sg.addColorStop(.4, '#ffd700'); sg.addColorStop(1, '#ff9900');
    ctx.fillStyle = sg; ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,60,.7)'; ctx.lineWidth = 1.5; ctx.stroke();
    // inner glint
    ctx.beginPath(); ctx.arc(cx-R*.18, cy-R*.22, R*.11, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(255,255,220,.75)'; ctx.fill();
  }

  function drawSparkle4(ctx, S) {
    const cx = S/2, cy = S/2, R = S*.38;
    const gb = ctx.createRadialGradient(cx, cy, 0, cx, cy, R*1.5);
    gb.addColorStop(0, 'rgba(180,230,255,.5)');
    gb.addColorStop(1, 'rgba(120,180,255,0)');
    ctx.beginPath(); ctx.arc(cx, cy, R*1.5, 0, Math.PI*2);
    ctx.fillStyle = gb; ctx.fill();
    // 4-point star (sharp)
    ctx.beginPath();
    const pts = [[cx,cy-R],[cx+R*.4,cy-R*.4],[cx+R,cy],[cx+R*.4,cy+R*.4],
                 [cx,cy+R],[cx-R*.4,cy+R*.4],[cx-R,cy],[cx-R*.4,cy-R*.4]];
    ctx.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]);
    ctx.closePath();
    const sg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    sg.addColorStop(0, '#ffffff'); sg.addColorStop(.5, '#a8d8ff'); sg.addColorStop(1, '#6098d0');
    ctx.fillStyle = sg; ctx.fill();
    ctx.strokeStyle = 'rgba(160,210,255,.6)'; ctx.lineWidth = 1; ctx.stroke();
  }

  function drawMoon(ctx, S) {
    const cx = S/2, cy = S/2, R = S*.34;
    const gb = ctx.createRadialGradient(cx, cy, 0, cx, cy, R*1.7);
    gb.addColorStop(0, 'rgba(100,160,220,.35)');
    gb.addColorStop(1, 'rgba(60,100,180,0)');
    ctx.beginPath(); ctx.arc(cx, cy, R*1.7, 0, Math.PI*2);
    ctx.fillStyle = gb; ctx.fill();
    // crescent: full circle minus offset circle
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2);
    ctx.clip(); // clip to the main circle
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2);
    const mg = ctx.createLinearGradient(cx-R, cy, cx+R, cy);
    mg.addColorStop(0, '#b8d8f0'); mg.addColorStop(.5, '#7ab4e0'); mg.addColorStop(1, '#4080b8');
    ctx.fillStyle = mg; ctx.fill();
    // cutout
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(cx+R*.32, cy-R*.12, R*.78, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();
    // small star beside moon
    ctx.beginPath(); ctx.arc(cx+R*.85, cy-R*.75, R*.08, 0, Math.PI*2);
    ctx.fillStyle = '#d0eaff'; ctx.fill();
  }

  function drawFlower(ctx, S) {
    const cx = S/2, cy = S/2, R = S*.32, pr = R*.52;
    const gb = ctx.createRadialGradient(cx, cy, 0, cx, cy, R*1.6);
    gb.addColorStop(0, 'rgba(255,160,130,.35)');
    gb.addColorStop(1, 'rgba(255,100,100,0)');
    ctx.beginPath(); ctx.arc(cx, cy, R*1.6, 0, Math.PI*2);
    ctx.fillStyle = gb; ctx.fill();
    const petals = 6;
    for(let i=0;i<petals;i++){
      const a = (i/petals)*Math.PI*2 - Math.PI/2;
      const px = cx + R*.55*Math.cos(a), py = cy + R*.55*Math.sin(a);
      ctx.beginPath(); ctx.ellipse(px, py, pr, pr*.55, a, 0, Math.PI*2);
      const pg = ctx.createRadialGradient(px, py, 0, px, py, pr);
      pg.addColorStop(0, '#ffe0d0'); pg.addColorStop(1, '#e07060');
      ctx.fillStyle = pg; ctx.fill();
    }
    // center
    ctx.beginPath(); ctx.arc(cx, cy, R*.28, 0, Math.PI*2);
    const cg = ctx.createRadialGradient(cx-2, cy-2, 0, cx, cy, R*.28);
    cg.addColorStop(0, '#fff5c0'); cg.addColorStop(1, '#ffc030');
    ctx.fillStyle = cg; ctx.fill();
  }

  function drawDiamond(ctx, S) {
    const cx = S/2, cy = S/2, W = S*.34, H = S*.42;
    const gb = ctx.createRadialGradient(cx, cy, 0, cx, cy, H*1.4);
    gb.addColorStop(0, 'rgba(180,100,240,.35)');
    gb.addColorStop(1, 'rgba(100,60,200,0)');
    ctx.beginPath(); ctx.arc(cx, cy, H*1.4, 0, Math.PI*2);
    ctx.fillStyle = gb; ctx.fill();
    // gem shape
    const pts = [[cx,cy-H],[cx+W,cy-H*.1],[cx+W*.65,cy+H],[cx-W*.65,cy+H],[cx-W,cy-H*.1]];
    ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]);
    ctx.closePath();
    const dg = ctx.createLinearGradient(cx-W, cy-H, cx+W, cy+H);
    dg.addColorStop(0, '#e8c0ff'); dg.addColorStop(.3, '#c888ff'); dg.addColorStop(.7,'#9040e0'); dg.addColorStop(1,'#6020a8');
    ctx.fillStyle = dg; ctx.fill();
    ctx.strokeStyle = 'rgba(220,160,255,.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    // facet lines
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = .8;
    ctx.beginPath();
    ctx.moveTo(pts[0][0],pts[0][1]); ctx.lineTo(cx,cy-H*.1);
    ctx.moveTo(pts[1][0],pts[1][1]); ctx.lineTo(cx,cy-H*.1);
    ctx.moveTo(pts[4][0],pts[4][1]); ctx.lineTo(cx,cy-H*.1);
    ctx.stroke();
  }

  function drawCrown(ctx, S) {
    const cx = S/2, cy = S/2+S*.04, W = S*.38, H = S*.26, base = S*.1;
    const gb = ctx.createRadialGradient(cx, cy, 0, cx, cy, W*1.4);
    gb.addColorStop(0, 'rgba(255,210,50,.4)');
    gb.addColorStop(1, 'rgba(255,160,0,0)');
    ctx.beginPath(); ctx.arc(cx, cy, W*1.4, 0, Math.PI*2);
    ctx.fillStyle = gb; ctx.fill();
    // crown outline
    const bY = cy+base, tY = cy-H;
    const path = [
      [cx-W, bY],    [cx-W, cy],
      [cx-W*.55, tY+H*.3], [cx-W*.28, cy],  // left tooth
      [cx, tY],            [cx+W*.28, cy],  // center peak
      [cx+W*.55, tY+H*.3], [cx+W, cy],      // right tooth
      [cx+W, bY],
    ];
    ctx.beginPath();
    ctx.moveTo(path[0][0],path[0][1]);
    for(let i=1;i<path.length;i++) ctx.lineTo(path[i][0],path[i][1]);
    // close bottom
    ctx.lineTo(cx+W, bY+base); ctx.lineTo(cx-W, bY+base); ctx.closePath();
    const cg = ctx.createLinearGradient(cx-W, tY, cx+W, bY+base);
    cg.addColorStop(0,'#fff0a0'); cg.addColorStop(.4,'#ffc800'); cg.addColorStop(1,'#c87800');
    ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,50,.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    // jewels
    [[cx, tY+H*.18], [cx-W*.72, cy-H*.15], [cx+W*.72, cy-H*.15]].forEach(([jx,jy],k)=>{
      const col = ['#ff6080','#60c0ff','#80ff90'][k];
      ctx.beginPath(); ctx.arc(jx, jy, S*.045, 0, Math.PI*2);
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = .8; ctx.stroke();
    });
  }

  function drawComet(ctx, S) {
    const cx = S/2, cy = S/2;
    // tail
    const grad = ctx.createLinearGradient(cx-S*.38, cy+S*.22, cx+S*.15, cy-S*.18);
    grad.addColorStop(0, 'rgba(80,220,200,0)');
    grad.addColorStop(.4, 'rgba(80,220,200,.25)');
    grad.addColorStop(1, 'rgba(80,220,200,.55)');
    ctx.save();
    ctx.rotate(-Math.PI/5);
    ctx.beginPath();
    ctx.moveTo(cx-S*.38, cy+S*.22);
    ctx.quadraticCurveTo(cx-S*.05, cy-S*.06, cx+S*.2, cy-S*.3);
    ctx.lineWidth = 18; ctx.strokeStyle = grad;
    ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(180,255,245,.25)'; ctx.stroke();
    ctx.restore();
    // head glow
    const gb = ctx.createRadialGradient(cx+S*.06,cy-S*.06,0, cx+S*.06,cy-S*.06, S*.22);
    gb.addColorStop(0, 'rgba(160,255,240,.65)');
    gb.addColorStop(1, 'rgba(60,200,190,0)');
    ctx.beginPath(); ctx.arc(cx+S*.06, cy-S*.06, S*.22, 0, Math.PI*2);
    ctx.fillStyle = gb; ctx.fill();
    // nucleus
    ctx.beginPath(); ctx.arc(cx+S*.06, cy-S*.06, S*.11, 0, Math.PI*2);
    const hg = ctx.createRadialGradient(cx, cy-S*.1, 0, cx+S*.06, cy-S*.06, S*.11);
    hg.addColorStop(0, '#e0fffc'); hg.addColorStop(1, '#30c8b8');
    ctx.fillStyle = hg; ctx.fill();
  }

  function drawButterfly(ctx, S) {
    const cx = S/2, cy = S/2;
    const gb = ctx.createRadialGradient(cx, cy, 0, cx, cy, S*.48);
    gb.addColorStop(0, 'rgba(255,180,240,.4)');
    gb.addColorStop(1, 'rgba(180,100,220,0)');
    ctx.beginPath(); ctx.arc(cx, cy, S*.48, 0, Math.PI*2);
    ctx.fillStyle = gb; ctx.fill();
    // 4 wings as ellipses
    const pairs = [[-1,-.5,.38,.24,-.4],[-1,.5,.38,.24,.4],[1,-.5,.38,.24,.4],[1,.5,.38,.24,-.4]];
    pairs.forEach(([sx,sy,rx,ry,ang])=>{
      ctx.save(); ctx.translate(cx+sx*S*.18, cy+sy*S*.16);
      ctx.rotate(ang);
      ctx.beginPath(); ctx.ellipse(0,0,S*rx,S*ry,0,0,Math.PI*2);
      const wg = ctx.createRadialGradient(0,0,0,0,0,S*rx);
      wg.addColorStop(0, '#ffd0f8'); wg.addColorStop(.5, '#d060e0'); wg.addColorStop(1, '#8020a0');
      ctx.fillStyle = wg; ctx.globalAlpha = .85; ctx.fill();
      ctx.restore();
    });
    // body
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.ellipse(cx, cy, S*.04, S*.2, 0, 0, Math.PI*2);
    ctx.fillStyle = '#3a1040'; ctx.fill();
    // antennae  
    ctx.strokeStyle = '#8040b0'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cx,cy-S*.18); ctx.quadraticCurveTo(cx-S*.12,cy-S*.4,cx-S*.1,cy-S*.42);
    ctx.moveTo(cx,cy-S*.18); ctx.quadraticCurveTo(cx+S*.12,cy-S*.4,cx+S*.1,cy-S*.42);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx-S*.1, cy-S*.42, S*.025, 0, Math.PI*2);
    ctx.arc(cx+S*.1, cy-S*.42, S*.025, 0, Math.PI*2);
    ctx.fillStyle = '#d090f0'; ctx.fill();
  }

  /* Only 3 shape types: star, flower, crown */
  const SHAPE_DEFS = [
    { draw: drawStar5,  glow: [255,215,0],   score: ['+1','nice!','✨'] },
    { draw: drawFlower, glow: [255,130,100], score: ['+1','bloom~','🌸'] },
    { draw: drawCrown,  glow: [255,190,40],  score: ['+1','keren!','👑'] },
  ];

  function makeShapeCanvas(def, size = 80) {
    const dpr = window.devicePixelRatio || 1;
    const cv  = document.createElement('canvas');
    cv.width  = size * dpr; cv.height = size * dpr;
    cv.style.width = size + 'px'; cv.style.height = size + 'px';
    cv.className = 'shape-canvas';
    const c = cv.getContext('2d');
    c.scale(dpr, dpr);
    def.draw(c, size);
    return cv;
  }


  /* ═══════════════════════════════════════
     GAME LOGIC
     ═══════════════════════════════════════ */
  let score = 0, timeLeft = GAME_TIME, timer = null, spawnTimer = null, active = false;

  function updateHUD() {
    hudScore.textContent = score + ' / ' + GAME_GOAL;
    hudTime.textContent  = timeLeft;
    hudTime.classList.toggle('urgent', timeLeft <= 5);
  }

  function spawnPop(x, y, def) {
    const pop = document.createElement('div');
    pop.className = 'score-pop';
    const label = def.score[Math.floor(Math.random() * def.score.length)];
    pop.textContent = label;
    pop.style.left    = (x - 20) + 'px';
    pop.style.top     = (y - 30) + 'px';
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 1150);
  }

  function spawnShape() {
    if (!active) return;
    const def   = SHAPE_DEFS[Math.floor(Math.random() * SHAPE_DEFS.length)];
    const size  = 56 + Math.floor(Math.random() * 42); // 56–98 px
    const wrap  = document.createElement('div');
    wrap.className = 'falling-shape';

    const dur  = 4.2 + Math.random() * 4.5;
    const sway = 4 + Math.random() * 7;
    const left = 4 + Math.random() * 88;

    wrap.style.left             = left + '%';
    wrap.style.animationDuration = dur + 's, ' + (sway/2) + 's';
    const [r,g,b] = def.glow;
    wrap.style.filter = `drop-shadow(0 0 10px rgba(${r},${g},${b},.7)) drop-shadow(0 0 28px rgba(${r},${g},${b},.35))`;

    const cv = makeShapeCanvas(def, size);
    wrap.appendChild(cv);

    wrap.addEventListener('click', function onHit(e) {
      if (!active) return;
      wrap.removeEventListener('click', onHit);
      wrap.classList.add('collected');
      score++;
      updateHUD();
      spawnPop(e.clientX, e.clientY, def);
      setTimeout(() => wrap.remove(), 500);
      if (score >= GAME_GOAL) endGame(true);
    });

    arena.appendChild(wrap);
    setTimeout(() => { if (wrap.parentNode) wrap.remove(); }, (dur + sway) * 1000);
  }

  function clearArena() {
    while (arena.firstChild) arena.removeChild(arena.firstChild);
  }

  function startGame() {
    score = 0; timeLeft = GAME_TIME; active = true;
    overlayFail.classList.remove('visible');
    overlayWin.classList.remove('visible');
    clearArena();
    updateHUD();

    timer = setInterval(() => {
      timeLeft--;
      updateHUD();
      if (timeLeft <= 0) endGame(false);
    }, 1000);

    spawnTimer = setInterval(spawnShape, 700);
    spawnShape(); spawnShape();
  }

  function endGame(won) {
    active = false;
    clearInterval(timer); clearInterval(spawnTimer);

    if (won) {
      overlayWin.classList.add('visible');
      setTimeout(() => {
        overlayWin.classList.remove('visible');
        setTimeout(() => { hide(sGame); show(sLetter); showLetter(); }, 500);
      }, 3200);
    } else {
      overlayFail.classList.add('visible');
    }
  }

  retryBtn.addEventListener('click', () => {
    overlayFail.classList.remove('visible');
    setTimeout(startGame, 600);
  });
  addRipple(retryBtn);


  /* ═══════════════════════════════════════
     LETTER SECTION
     ═══════════════════════════════════════ */

  /* ─── Decorative sparkles on letter card ─── */
  function addLetterSparkles() {
    const card = document.querySelector('.letter-card');
    if (!card) return;
    const chars = ['✦','✧','⋆','·','✦','✧'];
    chars.forEach((ch, i) => {
      const sp = document.createElement('span');
      sp.className = 'letter-sparkle';
      sp.textContent = ch;
      const angle = (i / chars.length) * Math.PI * 2;
      const dist = 90 + Math.random() * 60;
      sp.style.setProperty('--sx', Math.cos(angle) * dist + 'px');
      sp.style.setProperty('--sy', Math.sin(angle) * dist + 'px');
      sp.style.setProperty('--dur',  (3 + Math.random() * 3) + 's');
      sp.style.setProperty('--delay',(i * .55 + Math.random()) + 's');
      sp.style.left = (50 + Math.cos(angle) * 42) + '%';
      sp.style.top  = (50 + Math.sin(angle) * 42) + '%';
      card.appendChild(sp);
    });
  }

  /* ─── Floating deco stars scattered in letter bg ─── */
  function addLetterDecoShapes() {
    const symbols = ['✦','✧','⋆','·','✦','⋆','✧','✦','·','⋆'];
    symbols.forEach((ch, i) => {
      const el = document.createElement('div');
      el.className = 'letter-deco';
      el.textContent = ch;
      el.style.left = (4 + Math.random() * 92) + '%';
      el.style.top  = (4 + Math.random() * 92) + '%';
      el.style.setProperty('--fd', (4.5 + Math.random() * 5) + 's');
      el.style.setProperty('--fdelay', (i * 0.3 + Math.random() * 2) + 's');
      el.style.fontSize = (0.6 + Math.random() * 0.6) + 'rem';
      el.style.opacity = (0.15 + Math.random() * 0.3).toFixed(2);
      sLetter.appendChild(el);
    });
  }

  /* ─── Twinkling starfield for letter section canvas ─── */
  let letterStars = [], letterAnimId = null;

  function initLetterCanvas() {
    const lc = document.getElementById('letter-canvas');
    if (!lc) return;
    const ltx = lc.getContext('2d');
    lc.width  = window.innerWidth;
    lc.height = window.innerHeight;

    letterStars = [];
    for (let i = 0; i < 130; i++) {
      letterStars.push({
        x: Math.random() * lc.width,
        y: Math.random() * lc.height,
        r: Math.random() * 1.5 + 0.25,
        a: Math.random(),
        aDir: (Math.random() - 0.5) * 0.004,
        bright: Math.random() > 0.88,
        gold: Math.random() > 0.75,
      });
    }

    function animLC() {
      ltx.clearRect(0, 0, lc.width, lc.height);
      for (const s of letterStars) {
        s.a += s.aDir;
        if (s.a < 0.04 || s.a > 1) s.aDir *= -1;
        ltx.globalAlpha = Math.max(0, Math.min(1, s.a));
        const col = s.gold ? 'rgba(201,165,80,' : 'rgba(174,212,236,';
        if (s.bright) {
          const g = ltx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4.5);
          g.addColorStop(0, col + '0.9)'); g.addColorStop(1, col + '0)');
          ltx.beginPath(); ltx.arc(s.x, s.y, s.r * 4.5, 0, Math.PI * 2);
          ltx.fillStyle = g; ltx.fill();
          ltx.globalAlpha = s.a * 0.55;
          ltx.strokeStyle = col + '0.7)'; ltx.lineWidth = 0.6;
          const len = s.r * 7;
          ltx.beginPath();
          ltx.moveTo(s.x - len, s.y); ltx.lineTo(s.x + len, s.y);
          ltx.moveTo(s.x, s.y - len); ltx.lineTo(s.x, s.y + len);
          ltx.stroke();
        } else {
          ltx.fillStyle = col + '0.75)';
          ltx.beginPath(); ltx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ltx.fill();
        }
      }
      ltx.globalAlpha = 1;
      letterAnimId = requestAnimationFrame(animLC);
    }
    if (letterAnimId) cancelAnimationFrame(letterAnimId);
    animLC();
  }

  /* ─────────────────────────────────────────────────
     setupLetterReveal
     Subtitle-style: each .letter-line element fades in
     as user scrolls, using IntersectionObserver
     with root = sLetter (the actual scroll container)
     ───────────────────────────────────────────────── */
  function setupLetterReveal() {
    addLetterSparkles();
    addLetterDecoShapes();
    initLetterCanvas();

    const lineEls = document.querySelectorAll('.letter-line');
    if (!lineEls.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('line-visible');
          observer.unobserve(e.target);
        }
      });
    }, {
      root: sLetter,   /* scroll container — not the viewport */
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.1,
    });

    lineEls.forEach(el => observer.observe(el));
  }

  function showLetter() {
    // Immediately mark revealed — .letter-card handles its own CSS fade-in transition
    letterInner.classList.add('revealed');
    setTimeout(setupLetterReveal, 800);
  }

  /* ═══════════════════════════════════════
     FINALE — fireworks + star-fall canvas
     ═══════════════════════════════════════ */
  function launchFinale() {
    const cv  = document.getElementById('finale-canvas');
    const ctx = cv.getContext('2d');
    cv.width  = window.innerWidth;
    cv.height = window.innerHeight;

    /* ── Falling stars ── */
    const fallingStars = [];
    for (let i = 0; i < 55; i++) {
      fallingStars.push({
        x:     Math.random() * cv.width,
        y:     Math.random() * -cv.height,
        speed: 1.5 + Math.random() * 3.5,
        len:   18 + Math.random() * 35,
        w:     0.8 + Math.random() * 1.6,
        a:     0.5 + Math.random() * 0.5,
        gold:  Math.random() > 0.55,
      });
    }

    /* ── Firework bursts ── */
    const particles = [];
    const COLORS = [
      '#ffd700','#c9a550','#ffe680',   // gold
      '#7ab0cc','#a8d8ff','#d0eaff',   // blue
      '#ffffff','#f8f8ff',             // white
      '#ffb3c8','#ff9999',             // rose
    ];

    function burst(cx, cy) {
      const count = 55 + Math.floor(Math.random() * 35);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const speed = 2.5 + Math.random() * 5.5;
        particles.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.014,
          r: 1.8 + Math.random() * 2.8,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          gravity: 0.06 + Math.random() * 0.04,
          trail: [],
          isStar: Math.random() > 0.65,
        });
      }
    }

    /* Schedule bursts every 1.2s, start immediately then repeat */

    /* Get the card rect once — used to keep bursts out of it */
    const cardEl  = document.querySelector('.finale-center');
    const pad     = 40; // extra clearance around card in px

    function burstOutsideCard() {
      const cr = cardEl ? cardEl.getBoundingClientRect() : null;
      let cx, cy;
      if (!cr) {
        cx = 0.15 * cv.width  + Math.random() * 0.7 * cv.width;
        cy = 0.1  * cv.height + Math.random() * 0.55 * cv.height;
      } else {
        const left   = cr.left   - pad;
        const right  = cr.right  + pad;
        const top    = cr.top    - pad;
        const bottom = cr.bottom + pad;

        /* Four peripheral zones (top-strip, bottom-strip, left-strip, right-strip) */
        /* Weight each zone by its approximate area so distribution looks natural */
        const topH    = Math.max(0, top);
        const botH    = Math.max(0, cv.height - bottom);
        const midH    = bottom - top;   // height of the card band
        const leftW   = Math.max(0, left);
        const rightW  = Math.max(0, cv.width - right);

        const total = topH * cv.width + botH * cv.width + midH * leftW + midH * rightW;
        let rng = Math.random() * total;

        if ((rng -= topH * cv.width) <= 0) {
          // top strip — full width, above card
          cx = Math.random() * cv.width;
          cy = Math.random() * topH;
        } else if ((rng -= botH * cv.width) <= 0) {
          // bottom strip — full width, below card
          cx = Math.random() * cv.width;
          cy = bottom + Math.random() * botH;
        } else if ((rng -= midH * leftW) <= 0) {
          // left strip — left of card, card-band height
          cx = Math.random() * leftW;
          cy = top + Math.random() * midH;
        } else {
          // right strip — right of card, card-band height
          cx = right + Math.random() * rightW;
          cy = top + Math.random() * midH;
        }
      }
      burst(cx, cy);
    }

    function scheduleBurst() {
      if (!finaleOverlay.classList.contains('active')) return;
      burstOutsideCard();
      setTimeout(scheduleBurst, 1100 + Math.random() * 600);
    }
    // fire first 2 bursts immediately for impact
    burstOutsideCard();
    burstOutsideCard();
    setTimeout(scheduleBurst, 1000);

    function draw5Star(ctx, x, y, r, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI / 5) - Math.PI / 2;
        const d = i % 2 === 0 ? r : r * 0.42;
        i === 0 ? ctx.moveTo(x + d * Math.cos(a), y + d * Math.sin(a))
                : ctx.lineTo(x + d * Math.cos(a), y + d * Math.sin(a));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function frame() {
      if (!finaleOverlay.classList.contains('active')) return;

      ctx.fillStyle = 'rgba(4,8,16,0.22)';
      ctx.fillRect(0, 0, cv.width, cv.height);

      /* draw falling stars */
      for (const s of fallingStars) {
        s.y += s.speed;
        if (s.y - s.len > cv.height) { s.y = -s.len; s.x = Math.random() * cv.width; }
        const col = s.gold ? `rgba(220,175,60,${s.a})` : `rgba(200,228,248,${s.a})`;
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = s.w;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x + s.len * 0.18, s.y - s.len);
        ctx.stroke();
        // glint at head
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.w * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill();
        ctx.restore();
      }

      /* draw firework particles */
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.trail.push({ x: p.x, y: p.y, a: p.alpha });
        if (p.trail.length > 5) p.trail.shift();

        // draw trail
        p.trail.forEach((pt, ti) => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, p.r * 0.4, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = pt.a * (ti / p.trail.length) * 0.35;
          ctx.fill();
        });
        ctx.globalAlpha = 1;

        p.x  += p.vx;
        p.y  += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.97;
        p.alpha -= p.decay;

        if (p.alpha <= 0) { particles.splice(i, 1); continue; }

        if (p.isStar) {
          draw5Star(ctx, p.x, p.y, p.r * 1.4, p.color, p.alpha);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    frame();
  }

  /* ─── CTA button ─── */
  addRipple(ctaBtn);
  ctaBtn.addEventListener('click', () => {
    ctaBtn.disabled = true;

    /* 1) fade out the letter card */
    const card = document.querySelector('.letter-card');
    if (card) {
      card.style.transition = 'opacity 0.9s ease, transform 0.9s ease';
      card.style.opacity    = '0';
      card.style.transform  = 'translateY(-20px)';
    }

    /* 2) show finale overlay after card has faded */
    setTimeout(() => {
      finaleOverlay.classList.add('active');
      launchFinale();

      /* 3) stagger the text lines in */
      const lines = finaleOverlay.querySelectorAll('.finale-line');
      const flower = finaleOverlay.querySelector('.finale-flower');
      flower.style.opacity = '0';
      flower.style.transition = 'opacity 1s ease';
      setTimeout(() => { flower.style.opacity = '1'; }, 200);

      lines.forEach(el => {
        const delay = parseFloat(el.dataset.delay || 0) * 1000 + 500;
        setTimeout(() => el.classList.add('show'), delay);
      });
    }, 800);
  });


  /* ─── Boot ─── */
  startIntro();

})();
