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
            <li><a href="tel:010-3607-8531">010.3607.8531</a></li>
            <li><a href="mailto:hyemin.k8531@gmail.com">hyemin.k8531@gmail.com</a></li>
            <li><a href="https://open.kakao.com/me/hyemink" target="_blank" rel="noopener noreferrer" aria-label="카카오톡 오픈채팅 (새 창)">카카오톡 오픈채팅</a></li>
          </ul>
        </div>
      </div>
    </aside>`;

  var container = document.getElementById('sidemenu-container');
  if (container) container.innerHTML = html;
})();
