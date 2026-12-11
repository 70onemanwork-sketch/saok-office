/* 📌 고정할 때 어디에 고정할지 고르기 (12-12 회장님 「고정 누르면 전체에 할지 어느 메뉴에 할지 고르게 하자 · 사옥에도 적용」
   + 「세일즈 코칭카톡도 고정으로 바꿔 · 고정 메뉴마다 고를 수 있으니」)
   · 📌 누름 → [모든 메뉴에 고정] 또는 메뉴 골라 체크 → 고정. 고정은 여러 개 가능: 메뉴마다 다른 방을 오른쪽에 고정할 수 있음
     (한 메뉴에 둘 이상 걸리면 「메뉴를 골라 고정한 것」이 「모든 메뉴」보다 먼저, 같으면 나중에 고정한 것)
   · 고정한 방의 📌(또는 고정 칸의 📌)를 누르면 그 고정만 풀림
   · 세일즈: 오른쪽 코칭카톡도 처음부터 「세일즈」 고정 하나로 바뀜 → 풀기·다른 메뉴로 옮기기 가능. 세일즈에 고정이 없으면 [📌 코칭카톡 고정] 버튼
   · 원래 고정 코드(applyPin·CPIN)는 그대로 쓰고, 지금 메뉴에 맞는 고정 하나를 CPIN 에 넣어 줌. 저장: localStorage chatPin178 (기기마다)
   되돌리기: PINMENU178_ON = false */
var PINMENU178_ON = true;
(function(){
  if(!PINMENU178_ON || typeof applyPin !== 'function') return;
  document.documentElement.setAttribute('data-pin178', '');
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var cur = function(){ return (typeof FOCUS === 'function' && FOCUS()) || 'chair'; };
  var KEY = 'chatPin178';
  var LIST = null;
  try{ LIST = JSON.parse(localStorage.getItem(KEY) || 'null'); }catch(_){ LIST = null; }
  if(!Array.isArray(LIST)){ LIST = []; if(typeof CPIN !== 'undefined' && CPIN && CPIN.src) LIST.push(Object.assign({}, CPIN, {menus: CPIN.menus || 'all'})); }   /* 예전 고정 1개는 「모든 메뉴」로 이어받음 */
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(LIST)); }catch(_){} }
  save();
  function hits(p, m){ return p.menus === 'all' || (Array.isArray(p.menus) && p.menus.indexOf(m) >= 0); }
  function forMenu(m){ var sp = null, al = null; LIST.forEach(function(p){ if(!hits(p, m)) return; if(p.menus === 'all') al = p; else sp = p; }); return sp || al; }
  /* 세일즈 오른쪽 코칭카톡 = 처음에 「세일즈」 고정 하나로 바꿈 (12-12 회장님 「세일즈에 코칭카톡은 고정해제 안돼?」) → 다른 고정처럼 풀고·옮기고·다시 고정 */
  function coachSlot(){ try{ return ((typeof KAKAO !== 'undefined' && KAKAO.slots) || []).find(function(s){ return s.group && /^코칭카톡/.test(String(s.type || '')) && s.type !== '코칭카톡 회장'; }) || null; }catch(_){ return null; } }
  function coachInit(){
    var done = false; try{ done = !!localStorage.getItem('chatPin178coach'); }catch(_){}
    if(done) return; var c = coachSlot(); if(!c) return;
    try{ localStorage.setItem('chatPin178coach', '1'); }catch(_){}
    if(!LIST.some(function(x){ return x.src === c.id; })){ LIST.unshift({src: c.id, slot: {name: chatTitle(c), type: c.type, biz: c.biz, group: c.group, topic: c.topic, cmds: c.cmds}, menus: ['sales']}); save(); }
  }
  /* 세일즈에 고정이 없을 때 오른쪽: 코칭카톡 다시 고정 버튼 */
  function emptyBox(show){
    var e = document.getElementById('pin178empty'), pc = document.getElementById('pinCard');
    if(!show){ if(e) e.style.display = 'none'; return; }
    if(!e){ if(!pc || !pc.parentElement) return; e = document.createElement('div'); e.id = 'pin178empty'; e.className = 'card chatcard';
      e.innerHTML = '<div class="sidetab">📌 고정</div><div style="padding:14px;color:#6b7280;font-size:13px;line-height:1.6">세일즈에 고정한 방이 없어요.<br><button type="button" data-pin178coach style="margin-top:8px;padding:7px 12px;border-radius:9px;border:1px solid #d6d9de;background:#fff;cursor:pointer;font-weight:700">📌 코칭카톡 고정</button></div>';
      pc.after(e); }
    e.style.display = '';
    try{ e.style.top = ((typeof salesBarH === 'function' ? salesBarH() : 0) + 8) / (window.FZ || 1) + 'px'; }catch(_){}   /* 메뉴 줄 바로 밑 (고정 칸과 같은 자리) */
  }
  var orig = applyPin;
  applyPin = function(){
    coachInit();
    var p = forMenu(cur());
    CPIN = p ? {src: p.src, slot: p.slot, menus: p.menus} : null;
    var r = orig();
    var pc = document.getElementById('pinCard'), cc = document.getElementById('chatCard');
    /* PC: 오른쪽 코칭카톡 칸 대신 고정 칸만 (코칭카톡도 고정으로) */
    var big = innerWidth > 1400, cs = coachSlot();
    if(cc) cc.style.display = (big && cs) ? 'none' : '';
    emptyBox(big && !!cs && cur() === 'sales' && !!pc && pc.hidden);
    document.querySelectorAll('[data-cpin]').forEach(function(b){ var id = b.dataset.cpin; if(id === 'pin-x') return;
      b.classList.toggle('on', LIST.some(function(x){ return x.src === id; })); });
    return r;
  };
  var st = document.createElement('style');
  st.textContent = 'html[data-pin178] #chatCard .pinbtn{display:inline-block!important}'
    + '.pm178{position:fixed;inset:0;z-index:100000;background:rgba(20,20,20,.25);display:flex;align-items:center;justify-content:center}'
    + '.pm178 .b{background:#fff;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.2);padding:16px 18px;min-width:300px;max-width:92vw;font-size:14px}'
    + '.pm178 h3{margin:0 0 4px;font-size:16px}.pm178 .s{color:#6b7280;font-size:12.5px;margin-bottom:10px}'
    + '.pm178 .all{display:block;width:100%;padding:9px;border-radius:10px;border:1px solid #2b2b2b;background:#2b2b2b;color:#fff;font-weight:700;cursor:pointer;margin-bottom:10px}'
    + '.pm178 .ms{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-bottom:12px}'
    + '.pm178 label{display:flex;align-items:center;gap:6px;border:1px solid #e3e5e8;border-radius:9px;padding:7px 9px;cursor:pointer}'
    + '.pm178 label i{width:9px;height:9px;border-radius:50%;display:inline-block;flex:0 0 auto}'
    + '.pm178 label em{font-style:normal;color:#9aa0a8;font-size:11px;margin-left:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:90px}'
    + '.pm178 .f{display:flex;gap:8px;justify-content:flex-end}.pm178 .f button{padding:7px 14px;border-radius:9px;border:1px solid #d6d9de;background:#fff;cursor:pointer;font-weight:600}'
    + '.pm178 .f .go{background:#15925F;border-color:#15925F;color:#fff}';
  document.head.appendChild(st);
  function menus(){ return [].slice.call(document.querySelectorAll('#teamTabs button[data-ttab]')).map(function(b){
    var dot = b.querySelector('i'); return {id: b.dataset.ttab, name: (b.textContent || '').replace(/\d+\+?$/, '').trim(), color: dot ? dot.style.background : '#999'}; }); }
  function slotOf(id){ var s = slotById(id); if(!s) return null; return {name: chatTitle(s), type: s.type, biz: s.biz, group: s.group, topic: s.topic, cmds: s.cmds}; }
  function redraw(){ applyPin(); if(typeof applyChatSizes === 'function') applyChatSizes(); }
  function pinNow(id, sel){
    var slot = slotOf(id); if(!slot) return;
    LIST = LIST.filter(function(x){ return x.src !== id; });
    LIST.push({src: id, slot: slot, menus: sel}); save(); redraw();
  }
  function ask(id){
    var slot = slotOf(id); if(!slot) return;
    var m = document.createElement('div'); m.className = 'pm178';
    var now = cur();
    var who = function(mid){ var p = forMenu(mid); return p ? '<em title="지금 고정">📌 ' + esc(p.slot && p.slot.name || '') + '</em>' : ''; };
    m.innerHTML = '<div class="b" role="dialog" aria-label="고정할 곳 고르기"><h3>📌 어디에 고정할까요?</h3><div class="s">「' + esc(slot.name) + '」 방을 오른쪽에 계속 보이게 해요</div>'
      + '<button type="button" class="all" data-pm="all">모든 메뉴에 고정</button>'
      + '<div class="s">또는 메뉴 고르기 (메뉴마다 다른 방을 고정할 수 있어요)</div><div class="ms">' + menus().map(function(x){ return '<label><input type="checkbox" value="' + esc(x.id) + '"' + (x.id === now ? ' checked' : '') + '><i style="background:' + esc(x.color) + '"></i>' + esc(x.name) + who(x.id) + '</label>'; }).join('') + '</div>'
      + '<div class="f"><button type="button" data-pm="x">취소</button><button type="button" class="go" data-pm="go">고른 메뉴에 고정</button></div></div>';
    m.addEventListener('click', function(e){
      var b = e.target.closest('[data-pm]'); if(e.target === m){ m.remove(); return; } if(!b) return;
      var k = b.dataset.pm;
      if(k === 'x'){ m.remove(); return; }
      if(k === 'all'){ m.remove(); pinNow(id, 'all'); return; }
      var sel = [].slice.call(m.querySelectorAll('input:checked')).map(function(i){ return i.value; });
      if(!sel.length){ alert('메뉴를 하나 이상 골라 주세요'); return; }
      m.remove(); pinNow(id, sel);
    });
    document.body.appendChild(m);
  }
  /* 📌 누름 — 원래 클릭 처리 대신 이것만 (먼저 잡음) */
  document.addEventListener('click', function(e){
    var c0 = e.target.closest && e.target.closest('[data-pin178coach]'); if(c0){ var cs = coachSlot(); if(cs) ask(cs.id); return; }
    var b = e.target.closest && e.target.closest('[data-cpin]'); if(!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var id = b.dataset.cpin;
    if(id === 'pin-x'){ var p = forMenu(cur()); if(p){ LIST = LIST.filter(function(x){ return x !== p; }); save(); } redraw(); return; }   /* 고정 칸의 📌 = 지금 보이는 고정 풀기 */
    if(LIST.some(function(x){ return x.src === id; })){ LIST = LIST.filter(function(x){ return x.src !== id; }); save(); redraw(); return; }   /* 고정한 방 = 풀기 */
    ask(id);
  }, true);
  /* 메뉴를 바꿀 때마다 그 메뉴의 고정으로 */
  document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('#teamTabs [data-ttab]')) setTimeout(function(){ applyPin(); }, 80); });
  setTimeout(redraw, 300); setTimeout(redraw, 2500);
  window.__pm178 = {list: function(){ return LIST; }, forMenu: forMenu};
})();
