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
          </ul>
          <ul class="side-sns">
            <li>
              <a href="https://open.kakao.com/me/hyemink" target="_blank" rel="noopener noreferrer" aria-label="카카오톡 오픈채팅 (새 창)">
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
                  <path fill="none" d="M0 0h24v24H0z"/><path d="M12 3c5.799 0 10.5 3.664 10.5 8.185 0 4.52-4.701 8.184-10.5 8.184a13.5 13.5 0 0 1-1.727-.11l-4.408 2.883c-.501.265-.678.236-.472-.413l.892-3.678c-2.88-1.46-4.785-3.99-4.785-6.866C1.5 6.665 6.201 3 12 3zm5.907 8.06l1.47-1.424a.472.472 0 0 0-.656-.678l-1.928 1.866V9.282a.472.472 0 0 0-.944 0v2.557a.471.471 0 0 0 0 .222V13.5a.472.472 0 0 0 .944 0v-1.363l.427-.413 1.428 2.033a.472.472 0 1 0 .773-.543l-1.514-2.155zm-2.958 1.924h-1.46V9.297a.472.472 0 0 0-.943 0v4.159c0 .26.21.472.471.472h1.932a.472.472 0 1 0 0-.944zm-5.857-1.092l.696-1.707.638 1.707H9.092zm2.523.488l.002-.016a.469.469 0 0 0-.127-.32l-1.046-2.8a.69.69 0 0 0-.627-.474.696.696 0 0 0-.653.447l-1.661 4.075a.472.472 0 0 0 .874.357l.33-.813h2.07l.299.8a.472.472 0 1 0 .884-.33l-.345-.926zM8.293 9.302a.472.472 0 0 0-.471-.472H4.577a.472.472 0 1 0 0 .944h1.16v3.736a.472.472 0 0 0 .944 0V9.774h1.14c.261 0 .472-.212.472-.472z"/>
                </svg>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </aside>`;

  var container = document.getElementById('sidemenu-container');
  if (container) container.innerHTML = html;
})();
