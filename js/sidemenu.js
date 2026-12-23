(function () {
  // 현재 페이지 표시(aria-current): 프로젝트 상세 페이지에서는 project 메뉴를 "현재 영역"으로 표시
  var file = location.pathname.split('/').pop() || 'index.html';
  var detail = { 'detail.html': 'project.html', 'print.html': 'project.html', 'marketing.html': 'project.html' };
  function cur(href) {
    if (file === href) return ' aria-current="page"';
    if (detail[file] === href) return ' aria-current="true"';
    return '';
  }

  var html = `
    <aside class="sidemenu" id="sidemenu" aria-label="전체 메뉴">
      <div class="side-content">
        <nav aria-label="사이트 메뉴">
          <ul class="uppercase">
            <li class="side-nav"><span aria-hidden="true">01</span><a href="./index.html"${cur('index.html')}>home</a></li>
            <li class="side-nav"><span aria-hidden="true">02</span><a href="./about.html"${cur('about.html')}>about</a></li>
            <li class="side-nav"><span aria-hidden="true">03</span><a href="./project.html"${cur('project.html')}>project</a></li>
            <li class="side-nav"><span aria-hidden="true">04</span><a href="./contact.html"${cur('contact.html')}>contact</a></li>
          </ul>
        </nav>
        <div class="side-info">
          김혜민 · hyemin kim
          <ul class="side-contact">
            <li><a href="tel:010-3607-8531"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2"/></svg>010.3607.8531</a></li>
            <li><a href="mailto:hyemin.k8531@gmail.com"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z"/><path d="M3 7l9 6l9 -6"/></svg>hyemin.k8531@gmail.com</a></li>
            <li><a href="https://open.kakao.com/me/hyemink" target="_blank" rel="noopener noreferrer" aria-label="카카오톡 오픈채팅 (새 창)"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M3 20l1.3 -3.9c-2.324 -3.437 -1.426 -7.872 2.1 -10.374c3.526 -2.501 8.59 -2.296 11.845 .48c3.255 2.777 3.695 7.266 1.029 10.501c-2.666 3.235 -7.615 4.215 -11.574 2.293l-4.7 1"/></svg>카카오톡 오픈채팅</a></li>
          </ul>
        </div>
      </div>
    </aside>`;

  var container = document.getElementById('sidemenu-container');
  if (container) container.innerHTML = html;
})();
