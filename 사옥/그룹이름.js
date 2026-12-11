/* 그룹 이름 (복제본 전용 · 12-12 회장님 「그룹 이름은 사업시스템에서 넣을 수 있도록」)
   사업시스템에 적은 그룹 이름으로 화면 글자 「열정그룹」을 바꿔 보여 줌 — 화면 코드·배열·디자인은 그대로, 보이는 글자만
   되돌리기: 이 파일을 불러오는 줄 한 줄 지우기 */
(function(){
  /* 처음부터 바로 바꿈: 이 기기에 기억한 이름 → 없으면 기본 이름(설치 때 정함). 사업시스템에서 이름이 바뀌면 화면을 한 번 새로 그림 */
  var DEF = '그룹', MEMK = 'saokGroupName';
  var saved = null; try{ saved = localStorage.getItem(MEMK); }catch(_){}
  var OLD = '열정그룹', NAME = saved || DEF, SKIP = {SCRIPT:1, STYLE:1, TEXTAREA:1, NOSCRIPT:1};
  function fix(node){
    if(!NAME || NAME === OLD) return;
    if(node.nodeType === 3){
      if(node.nodeValue.indexOf(OLD) >= 0 && !(node.parentNode && SKIP[node.parentNode.nodeName])) node.nodeValue = node.nodeValue.split(OLD).join(NAME);
      return;
    }
    if(node.nodeType !== 1 || SKIP[node.nodeName]) return;
    ['title', 'placeholder', 'aria-label'].forEach(function(a){ var v = node.getAttribute && node.getAttribute(a); if(v && v.indexOf(OLD) >= 0) node.setAttribute(a, v.split(OLD).join(NAME)); });
    if(node.nodeName === 'INPUT' && node.value && node.value.indexOf(OLD) >= 0 && node.type !== 'text') node.value = node.value.split(OLD).join(NAME);
    for(var c = node.firstChild; c; c = c.nextSibling) fix(c);
  }
  /* 간판: 복제본 hq_frame 그림은 글씨를 지운 빈 간판 → 그 자리에 그룹 이름을 그려 넣은 그림으로 바꿔 끼움 (자리·크기·모양 그대로) */
  var SIGN = {x: 681, y: 0, w: 222, h: 73}, FRAME_URL = null, FRAME_FOR = null;   /* 원본 그림(1586폭) 기준 간판 판 자리 */
  function swapFrame(root){
    if(!FRAME_URL) return;
    var re = /hq_frame\.(png|webp)(\?[^)'"\s]*)?/g;
    (root || document).querySelectorAll('img').forEach(function(im){ var s = im.getAttribute('src') || ''; if(/hq_frame\./.test(s) && s !== FRAME_URL) im.src = FRAME_URL; });
    document.querySelectorAll('style').forEach(function(st){ if(re.test(st.textContent)){ st.textContent = st.textContent.replace(re, FRAME_URL); } re.lastIndex = 0; });
    document.querySelectorAll('[style*="hq_frame"]').forEach(function(el){ el.setAttribute('style', el.getAttribute('style').replace(re, FRAME_URL)); });
  }
  /* 원본 「열정그룹」 간판과 같은 느낌: 은색 금속 글자(위 밝고 아래 어두운 결) + 글자 뒤 따뜻한 조명 번짐 + 얇은 어두운 테두리 */
  function drawSign(){
    if(!NAME || FRAME_FOR === NAME) return;
    var want = NAME, img = new Image();
    img.onload = function(){
      try{
        var W = img.naturalWidth, Hh = img.naturalHeight, k = W / 1586;
        var c = document.createElement('canvas'); c.width = W; c.height = Hh;
        var g = c.getContext('2d'); g.drawImage(img, 0, 0);
        var bx = SIGN.x * k, by = SIGN.y * k, bw = SIGN.w * k, bh = SIGN.h * k;
        var FONT = '"Noto Sans KR","Pretendard","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
        var fs = Math.round(48 * k), sp = 4 * k;
        var setF = function(){ g.font = '700 ' + fs + 'px ' + FONT; try{ g.letterSpacing = sp + 'px'; }catch(_){} };
        setF();
        while(g.measureText(want).width > bw - 22 * k && fs > 14 * k){ fs -= 1; sp = Math.max(1 * k, sp * .97); setF(); }
        var tw = g.measureText(want).width, cx = bx + bw / 2, cy = by + bh / 2 + 1 * k;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        /* ① 글자 뒤 따뜻한 조명 (뒤에서 판에 비친 부드러운 번짐 · 아래로 조금 더) */
        g.save(); g.fillStyle = 'rgba(255,214,150,0.55)';
        [[20, 3, 'rgba(255,196,118,1)'], [10, 2, 'rgba(255,186,105,1)'], [4, 1, 'rgba(255,170,90,.95)']].forEach(function(L){
          g.shadowColor = L[2]; g.shadowBlur = L[0] * k; g.shadowOffsetY = L[1] * k; g.fillText(want, cx, cy); });
        g.restore();
        /* ② 글자 두께(입체): 오른쪽 아래로 살짝 어두운 옆면 */
        g.save(); g.fillStyle = 'rgba(70,66,62,.85)'; g.fillText(want, cx + .8 * k, cy + 1.3 * k); g.restore();
        /* ③ 금속 글자: 위 밝고 가운데 어둡고 아래 다시 밝은 은색 + 아주 옅은 가로 결 */
        var o = document.createElement('canvas'); o.width = W; o.height = Hh; var q = o.getContext('2d');
        q.font = g.font; try{ q.letterSpacing = sp + 'px'; }catch(_){} q.textAlign = 'center'; q.textBaseline = 'middle';
        var top = cy - fs * .52, bot = cy + fs * .52, gr = q.createLinearGradient(0, top, 0, bot);
        gr.addColorStop(0, '#b3b1ae'); gr.addColorStop(.38, '#83817e'); gr.addColorStop(.55, '#6d6b68'); gr.addColorStop(.8, '#8a8783'); gr.addColorStop(1, '#a29f9b');
        q.fillStyle = gr; q.fillText(want, cx, cy);
        q.globalCompositeOperation = 'source-atop';
        var seed = 7; var rnd = function(){ seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
        for(var yy = Math.floor(top); yy < bot; yy += Math.max(1, k)){ q.fillStyle = 'rgba(' + (rnd() < .5 ? '255,255,255,' : '0,0,0,') + (rnd() * .045).toFixed(3) + ')'; q.fillRect(cx - tw / 2 - 6 * k, yy, tw + 12 * k, Math.max(1, k)); }
        var sh = q.createLinearGradient(cx - tw / 2, 0, cx + tw / 2, 0); sh.addColorStop(0, 'rgba(255,255,255,.10)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.06)');
        q.fillStyle = sh; q.fillRect(cx - tw / 2 - 6 * k, top, tw + 12 * k, bot - top);
        q.globalCompositeOperation = 'source-over';
        g.drawImage(o, 0, 0);
        c.toBlob(function(b){ if(!b) return; if(FRAME_URL) URL.revokeObjectURL(FRAME_URL); FRAME_URL = URL.createObjectURL(b); FRAME_FOR = want; window.__signURL = FRAME_URL; swapFrame(); }, 'image/png');
      }catch(_){}
    };
    img.src = 'hq_frame.png?sign=' + Date.now();
  }
  function all(){ drawSign(); if(NAME === OLD) return; if(document.title.indexOf(OLD) >= 0) document.title = document.title.split(OLD).join(NAME); fix(document.body); }
  function load(){
    fetch('business_system.json?ts=' + Date.now(), {cache: 'no-store'}).then(function(r){ return r.json(); }).then(function(d){
      var n = String((d && (d.data || d).name) || '').trim();
      if(n && n !== NAME){
        try{ localStorage.setItem(MEMK, n); }catch(_){}
        var last = 0; try{ last = +sessionStorage.getItem(MEMK + 'R') || 0; }catch(_){}
        if(Date.now() - last > 20000){ try{ sessionStorage.setItem(MEMK + 'R', String(Date.now())); }catch(_){} location.reload(); return; }   /* 이미 바꾼 글자까지 새 이름으로 */
        NAME = n; all();
      }
    }).catch(function(){});
  }
  new MutationObserver(function(ms){
    if(!NAME) return;
    if(FRAME_URL) ms.forEach(function(m){ m.addedNodes && m.addedNodes.forEach(function(n){ if(n.nodeType === 1 && (n.nodeName === 'STYLE' || n.nodeName === 'IMG' || n.querySelector && n.querySelector('img,style'))) swapFrame(); }); });
    ms.forEach(function(m){
      if(m.type === 'characterData') fix(m.target);
      m.addedNodes && m.addedNodes.forEach(fix);
    });
  }).observe(document.documentElement, {childList: true, subtree: true, characterData: true});
  all();
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all);
  load();
  setInterval(load, 15000);   // 사업시스템에서 이름을 바꾸면 15초 안에 화면에도
  window.__groupName = function(){ return NAME; };
})();
