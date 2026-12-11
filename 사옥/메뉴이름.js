/* 기기별 메뉴 이름 (복제본 전용 · 12-12 회장님 「피씨·탭·폰1·폰2 마다 메뉴 이름 길이 따로따로 · 디자인과 메뉴 틀은 절대 바꾸지 않음」)
   사업시스템 고치기에서 팀(대메뉴)·세부팀(중메뉴)·업무지시(소메뉴=채팅방) 줄마다 적은 PC·탭·폰1·폰2 이름으로
   그 기기에서 보이는 버튼 글자만 바꿈 — 버튼 개수·자리·크기·모양은 원래 화면 그대로. 칸을 비워 두면 원래 이름.
   되돌리기: 이 파일을 불러오는 줄 한 줄 지우기 */
(function(){
  var H = document.documentElement;
  var TEAM_ID = {'아이템팀': 'item', '제품팀': 'product', '매장팀': 'store', '마케팅팀': 'marketing', '세일즈팀': 'sales', '운영팀': 'ops'};
  var TOP = {}, SUB = {}, ROOM = {}, SIG = '';
  var DEF = {item: '아이템', product: '제품', store: '매장', marketing: '마케팅', sales: '세일즈', ops: '운영'};
  function dev(){ var d = H.dataset.mcdev || ''; return d === 'phone' ? 'p1' : d === 'fold' ? 'p2' : d === 'tab' ? 'tab' : 'pc'; }
  function names(o){ var n = {}; ['pc', 'tab', 'p1', 'p2'].forEach(function(k){ var v = String(o['n_' + k] || '').trim(); if(v) n[k] = v; }); return n; }
  function build(d){
    TOP = {}; SUB = {}; ROOM = {};
    ((d && d.depts) || []).forEach(function(dp){ (dp.teams || []).forEach(function(t){
      var tid = t.tid || TEAM_ID[String(t.name || '').trim()]; if(!tid) return;
      TOP[tid] = names(t);
      /* 팀 이름을 고치면(예: 아이템팀 → 상품팀) 기기별 칸이 빈 기기에도 새 이름(끝 「팀」 뺌)이 메뉴에 보임 (12-12 회장님 「팀 이름 칸 수정할 수 있게」) */
      var base = String(t.name || '').trim().replace(/팀$/, ''), def = (DEF[tid] || '');
      if(base && base !== def) ['pc', 'tab', 'p1', 'p2'].forEach(function(k){ if(!TOP[tid][k]) TOP[tid][k] = base; }); SUB[tid] = {}; ROOM[tid] = {};
      (t.subs || []).forEach(function(sb){ var k = String(sb.name || '').trim(); if(k) SUB[tid][k] = names(sb);
        (sb.rooms || []).forEach(function(r){ var k2 = String(r.name || '').trim(); if(!k2) return; var nm = names(r); ROOM[tid][k2] = nm;
          /* 방 제목을 바꾸면 그 제목으로 만든 버튼도 찾을 수 있게 다른 기기 이름도 같은 방으로 */
          Object.keys(nm).forEach(function(d){ if(!ROOM[tid][nm[d]]) ROOM[tid][nm[d]] = nm; }); }); });
    }); });
  }
  /* 버튼 글자: 숫자 동그라미·색 점(i, .nbdg)은 빼고 글자만 */
  function texts(b){ var out = [], w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null), n;
    while((n = w.nextNode())){ var p = n.parentElement; if(!p || p.closest('i, .nbdg, .ktn, .nnb, small')) continue; if(!n.data.trim() && n.__mn == null) continue; out.push(n); }
    return out; }
  function orig(b){ return texts(b).map(function(n){ return n.__mn != null ? n.__mn : n.data; }).join('').replace(/\s+/g, ' ').trim(); }
  function setName(b, nm){
    var ns = texts(b); if(!ns.length) return;
    if(nm){ ns.forEach(function(n, i){ if(n.__mn == null) n.__mn = n.data; var v = i === 0 ? nm : ''; if(n.data !== v) n.data = v; }); b.setAttribute('data-mn', ''); }
    else if(b.hasAttribute('data-mn')){ ns.forEach(function(n){ if(n.__mn != null){ if(n.data !== n.__mn) n.data = n.__mn; n.__mn = null; } }); b.removeAttribute('data-mn'); }
  }
  function cur(){ var b = document.querySelector('#teamTabs button[data-ttab].on'); return b ? b.dataset.ttab : ''; }
  function pick(map, tid, key, dv){ var m = (map[tid] || {})[key]; if(m && m[dv]) return m[dv];
    for(var t in map){ var x = map[t][key]; if(x && x[dv]) return x[dv]; } return ''; }
  var busy = false;
  function apply(){
    if(busy) return; busy = true;
    try{
      var dv = dev(), tid = cur(), topChanged = false;
      document.querySelectorAll('#teamTabs button[data-ttab]').forEach(function(b){ var nm = (TOP[b.dataset.ttab] || {})[dv] || '';
        var before = b.textContent; setName(b, nm); if(b.textContent !== before) topChanged = true; });
      /* 중메뉴: 팀 화면 세부 탭 (한 줄에 묶인 세부팀은 「 · 」로 이어짐) · 세일즈 카톡 탭 · 운영 탭 */
      document.querySelectorAll('#teamCard .psectabs > button[data-psec]:not([data-psec="sys"]), #kakao .ktabs > button, #opsMainTabs > button[data-otab]').forEach(function(b){
        var o = orig(b); if(!o || o === '시스템') return;
        var t = b.closest('#kakao') ? 'sales' : b.closest('#opsMainTabs') ? 'ops' : tid;
        var parts = o.split(' · '), any = false;
        var nn = parts.map(function(p){ var v = pick(SUB, t, p, dv); if(v){ any = true; return v; } return p; });
        setName(b, any ? nn.join(' · ') : ''); });
      /* 소메뉴: 채팅방 버튼 */
      document.querySelectorAll('.mc-bar > button[data-mcgo], #kakao .kbizs > button[data-kbiz], .kchat .khead .tt').forEach(function(b){
        var o = orig(b); if(!o) return;
        var t = b.closest('#kakao') ? 'sales' : tid;
        setName(b, pick(ROOM, t, o, dv)); });
      if(topChanged && typeof window.fitTabs === 'function') window.fitTabs();
    }catch(e){ console && console.warn && console.warn('메뉴이름', e); }
    busy = false;
  }
  var raf = 0; function soon(){ if(raf) return; raf = setTimeout(function(){ raf = 0; apply(); }, 30); }   /* rAF는 창이 가려지면 멈춰서 setTimeout */
  new MutationObserver(function(){ if(!busy) soon(); }).observe(document.documentElement, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['data-mcdev', 'class']});
  function load(){
    fetch('business_system.json?ts=' + Date.now(), {cache: 'no-store'}).then(function(r){ return r.json(); }).then(function(j){
      var d = (j && (j.data || j)) || {}, s = JSON.stringify(d.depts || []);
      if(s !== SIG){ SIG = s; build(d); apply(); }
    }).catch(function(){});
  }
  load();
  setInterval(load, 15000);   // 사업시스템에서 고치면 15초 안에 화면에도
  window.__menuNames = function(){ return {dev: dev(), TOP: TOP, SUB: SUB, ROOM: ROOM}; };
})();
