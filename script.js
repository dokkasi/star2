/* 멤버 데이터: 7명 전원 */
const members = [
  {id:'dokkasi', name:'독까시', avatar:'images/dokkasi.png', caption:'오늘도 모임 완료🔥', time:'방금 전', likes:72},
  {id:'hyuni',    name:'현이',   avatar:'images/hyuni.jpeg',   caption:'분위기 카페 ☕',   time:'1시간 전', likes:38},
  {id:'jeongran', name:'정란',   avatar:'images/jeongran.jpeg',caption:'오늘은 편한 하루 💜', time:'2시간 전', likes:56},
  {id:'jeongwoo', name:'정우',   avatar:'images/jeongwoo.jpeg',caption:'브이 ✌',          time:'어제',     likes:41},
  {id:'seongguk', name:'성국',   avatar:'images/seongguk.jpeg',caption:'운동은 배신 안 함 💪', time:'2일 전', likes:88},
  {id:'minji',    name:'민지',   avatar:'images/minji.jpeg',   caption:'오늘 OOTD 💃',     time:'3일 전', likes:102},
  {id:'woong',    name:'웅',     avatar:'images/woong.jpeg',   caption:'오늘은 chill 🕶️',  time:'3일 전', likes:64},
];

/* 닉네임 설정 */
const prefsBtn = document.querySelector('.prefs-btn');
function getNickname(){ return localStorage.getItem('nickname') || '나'; }
function setNickname(n){ localStorage.setItem('nickname', n || '나'); }
prefsBtn.addEventListener('click', ()=>{
  const cur = getNickname();
  const next = prompt('댓글에 표시될 닉네임을 입력하세요', cur);
  if(next!==null){
    setNickname((next||'').trim() || '나');
    document.querySelectorAll('.comment-box input').forEach(i=>{
      i.placeholder = `${getNickname()}로 댓글 달기…`;
    });
  }
});

/* 공지 틱커 끊김 방지: 내용 충분히 복제 */
(function ensureTickerLoop(){
  const t = document.getElementById('ticker');
  if(!t) return;
  const base = t.innerHTML;
  while(t.scrollWidth < (t.clientWidth * 4)){
    t.innerHTML += base;
  }
})();

/* 스토리 렌더링: 독까시 맨앞 + 나머지 */
(function renderStoriesRow(){
  const row = document.getElementById('storiesRow');
  if(!row) return;
  const ordered = [
    members.find(m=>m.id==='dokkasi'),
    ...members.filter(m=>m.id!=='dokkasi')
  ].filter(Boolean);
  row.innerHTML = ordered.map(m=>`
    <div class="story">
      <div class="ring"><div class="inner">
        <div class="frame"><img src="${m.avatar}" alt="${m.name}"></div>
      </div></div>
      <p>${m.name}</p>
    </div>
  `).join('');
})();

/* 피드 렌더링: 7명 전원 큰 이미지 카드 */
(function renderFeed(){
  const feed = document.getElementById('feed');
  if(!feed) return;
  const ordered = [
    members.find(m=>m.id==='dokkasi'),
    ...members.filter(m=>m.id!=='dokkasi')
  ].filter(Boolean);

  feed.innerHTML = ordered.map(m=>`
    <article class="post" data-id="${m.id}">
      <header class="post-head">
        <div class="user">
          <img src="${m.avatar}" alt="${m.name}" />
          <div class="meta"><strong>${m.name}</strong><span>${m.time}</span></div>
        </div>
      </header>
      <div class="post-media">
        <img src="${m.avatar}" alt="${m.name} 사진" />
      </div>
      <div class="post-body">
        <div class="actions">
          <button class="icon like-btn" aria-label="좋아요">♡</button>
          <button class="icon comment-btn" aria-label="댓글">💬</button>
          <button class="icon share-btn" aria-label="공유">📤</button>
          <button class="icon save-btn" aria-label="저장">🔖</button>
        </div>

        <div class="reactions" role="group" aria-label="리액션">
          <button class="rx heart" data-rx="heart">❤️<span class="n">0</span></button>
          <button class="rx fire"  data-rx="fire">🔥<span class="n">0</span></button>
          <button class="rx love"  data-rx="love">😍<span class="n">0</span></button>
          <button class="rx lol"   data-rx="lol">🤣<span class="n">0</span></button>
        </div>

        <p class="watching"></p>

        <p class="likes"><strong>좋아요 <span class="like-count">${m.likes}</span></strong></p>
        <p class="caption"><strong>${m.name}</strong> ${m.caption}</p>

        <div class="comments"></div>

        <div class="comment-box hidden">
          <input type="text" placeholder="${getNickname()}로 댓글 달기…" inputmode="text" />
          <button class="send-btn" aria-label="댓글 게시">게시</button>
        </div>
      </div>
    </article>
  `).join('');

  wireUpInteractions();
})();

/* 공통 인터랙션(좋아요/리액션/댓글/태그라인) */
function wireUpInteractions(){
  document.querySelectorAll('.post').forEach(post=>{
    const likeBtn = post.querySelector('.like-btn');
    const likeCount = post.querySelector('.like-count');
    likeBtn?.addEventListener('click', ()=>{
      likeCount.textContent = String(parseInt(likeCount.textContent,10)+1);
      likeBtn.textContent = '❤️';
    });

    post.querySelectorAll('.rx').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const n = btn.querySelector('.n');
        n.textContent = String(parseInt(n.textContent,10)+1);
        btn.classList.add('active');
        setTimeout(()=>btn.classList.remove('active'), 200);
      });
    });

    const watchingEl = post.querySelector('.watching');
    if(watchingEl){
      const shuffled = [...members].sort(()=>Math.random()-0.5);
      const pick = shuffled.slice(1, 5).map(x=>x.name);
      const text = (pick.length>3) ? `${pick[0]}, ${pick[1]}, ${pick[2]} 외 ${pick.length-3}명` : pick.join(', ');
      watchingEl.innerHTML = `👀 <b>${text}</b> 이(가) 이 게시글을 보고 있어요`;
    }

    const cBox = post.querySelector('.comment-box');
    const cInput = cBox?.querySelector('input');
    const send = cBox?.querySelector('.send-btn');
    const commentsWrap = post.querySelector('.comments');
    const cToggle = post.querySelector('.comment-btn');

    cInput && (cInput.placeholder = `${getNickname()}로 댓글 달기…`);
    cToggle?.addEventListener('click', ()=>{
      cBox.classList.toggle('hidden');
      if(!cBox.classList.contains('hidden')) cInput?.focus();
    });
    send?.addEventListener('click', ()=>{
      const txt = (cInput.value||'').trim();
      if(!txt) return;
      const nick = getNickname();
      const me = members[0];
      const item = document.createElement('div');
      item.className = 'comment-item';
      item.innerHTML = `
        <img src="${me.avatar}" alt="${nick}">
        <div class="comment-bubble"><b>${nick}</b>${txt}</div>
      `;
      commentsWrap.appendChild(item);
      cInput.value = '';
    });
  });
}
