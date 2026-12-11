/* 사업시스템 고치기 — 기기별 이름 칸 (복제본 전용 · 12-12 회장님 「피씨·탭·폰1·폰2 마다 메뉴 이름 길이 따로따로」)
   팀(대메뉴) · 세부팀(중메뉴) · 업무지시(소메뉴=채팅방) 줄마다 [PC][탭][폰1][폰2] 칸 4개를 더함.
   칸에 적으면 그 기기 사옥 화면에서만 그 이름으로 보임 · 비워 두면 원래 이름. 저장은 기존 고치기와 같은 길(바로 저장).
   기존 사업시스템 화면·기능은 그대로. 되돌리기: 이 파일을 불러오는 줄 한 줄 지우기 */
(function(){
  var DEV = [['pc', 'PC'], ['tab', '탭'], ['p1', '폰1'], ['p2', '폰2']];
  var st = document.createElement('style');
  st.textContent = '.devn{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;margin:4px 0 2px;font-size:12px;color:var(--sub,#7a7f87)}'
    + '.devn>b{font-weight:600;margin-right:2px;white-space:nowrap}'
    + '.devn label{display:flex;align-items:center;gap:3px;white-space:nowrap}'
    + '.devn input.f{width:96px;min-width:0;padding:3px 6px;font-size:12.5px;height:auto}'
    + '.eroom .devn{grid-column:1/-1}'
    + '@media (max-width:600px){.devn input.f{width:72px}}';
  document.head.appendChild(st);
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function box(kind, path, obj, base){
    return '<div class="devn" data-devn="' + kind + ':' + path + '"><b>기기별 이름</b>' + DEV.map(function(d){
      return '<label>' + d[1] + '<input class="f" data-' + kind + '="' + path + '" data-k="n_' + d[0] + '" value="' + esc(obj['n_' + d[0]] || '') + '" placeholder="' + esc(base) + '" aria-label="' + d[1] + '에서 보이는 이름"></label>'; }).join('') + '</div>';
  }
  function add(){
    if(typeof S === 'undefined' || !S || !S.depts) return;
    var ed = document.getElementById('edit'); if(!ed) return;
    ed.querySelectorAll('.eteam > .head input[data-team][data-k="name"]').forEach(function(inp){
      var p = inp.dataset.team, h = inp.closest('.head'); if(!h || h.nextElementSibling && h.nextElementSibling.matches('.devn')) return;
      var ix = p.split('.').map(Number), t = S.depts[ix[0]].teams[ix[1]];
      h.insertAdjacentHTML('afterend', box('team', p, t, String(t.name || '').replace(/팀$/, ''))); });
    ed.querySelectorAll('.esub > .head input[data-sub][data-k="name"]').forEach(function(inp){
      var p = inp.dataset.sub, h = inp.closest('.head'); if(!h || h.nextElementSibling && h.nextElementSibling.matches('.devn')) return;
      var ix = p.split('.').map(Number), sb = S.depts[ix[0]].teams[ix[1]].subs[ix[2]];
      h.insertAdjacentHTML('afterend', box('sub', p, sb, sb.name || '')); });
    ed.querySelectorAll('.eroom').forEach(function(row){
      var inp = row.querySelector('input[data-room][data-k="name"]'); if(!inp || row.querySelector('.devn')) return;
      var p = inp.dataset.room, ix = p.split('.').map(Number), r = S.depts[ix[0]].teams[ix[1]].subs[ix[2]].rooms[ix[3]];
      var ch = row.querySelector(':scope > .ch'), h = box('room', p, r, r.name || '');
      if(ch) ch.insertAdjacentHTML('beforebegin', h); else row.insertAdjacentHTML('beforeend', h); });
  }
  if(typeof window.render === 'function'){ var R = window.render; window.render = function(){ var x = R.apply(this, arguments); try{ add(); }catch(_){} return x; }; }
  /* 그리기 함수를 감쌀 수 없을 때도 칸이 빠지지 않게 */
  var ed = document.getElementById('edit');
  if(ed) new MutationObserver(function(){ try{ add(); }catch(_){} }).observe(ed, {childList: true});
  try{ add(); }catch(_){}
})();
