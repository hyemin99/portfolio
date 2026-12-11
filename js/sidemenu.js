(function () {
  // 현재 페이지 표시(aria-current): 프로젝트 상세 페이지에서는 project 메뉴를 "현재 영역"으로 표시
  var file = location.pathname.split('/').pop() || 'index.html';
  var detail = { 'detail.html': 'project.html', 'print.html': 'project.html', 'vipsrenewal.html': 'project.html', 'awesomey.html': 'project.html', 'ssg.html': 'project.html' };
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
            <li>
              <a href="https://www.instagram.com/ddubi_toon/" target="_blank" rel="noopener noreferrer" aria-label="인스타그램 (새 창)">
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
                  <path fill="none" d="M0 0h24v24H0z"/><path d="M12 2c2.717 0 3.056.01 4.122.06 1.065.05 1.79.217 2.428.465.66.254 1.216.598 1.772 1.153a4.908 4.908 0 0 1 1.153 1.772c.247.637.415 1.363.465 2.428.047 1.066.06 1.405.06 4.122 0 2.717-.01 3.056-.06 4.122-.05 1.065-.218 1.79-.465 2.428a4.883 4.883 0 0 1-1.153 1.772 4.915 4.915 0 0 1-1.772 1.153c-.637.247-1.363.415-2.428.465-1.066.047-1.405.06-4.122.06-2.717 0-3.056-.01-4.122-.06-1.065-.05-1.79-.218-2.428-.465a4.89 4.89 0 0 1-1.772-1.153 4.904 4.904 0 0 1-1.153-1.772c-.248-.637-.415-1.363-.465-2.428C2.013 15.056 2 14.717 2 12c0-2.717.01-3.056.06-4.122.05-1.066.217-1.79.465-2.428a4.88 4.88 0 0 1 1.153-1.772A4.897 4.897 0 0 1 5.45 2.525c.638-.248 1.362-.415 2.428-.465C8.944 2.013 9.283 2 12 2zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm6.5-.25a1.25 1.25 0 0 0-2.5 0 1.25 1.25 0 0 0 2.5 0zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/>
                </svg>
              </a>
            </li>
            <li>
              <a href="https://github.com/hyemin99" target="_blank" rel="noopener noreferrer" aria-label="깃허브 (새 창)">
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
                  <path fill="none" d="M0 0h24v24H0z"/><path d="M12 2C6.475 2 2 6.475 2 12a9.994 9.994 0 0 0 6.838 9.488c.5.087.687-.213.687-.476 0-.237-.013-1.024-.013-1.862-2.512.463-3.162-.612-3.362-1.175-.113-.288-.6-1.175-1.025-1.413-.35-.187-.85-.65-.013-.662.788-.013 1.35.725 1.538 1.025.9 1.512 2.338 1.087 2.912.825.088-.65.35-1.087.638-1.337-2.225-.25-4.55-1.113-4.55-4.938 0-1.088.387-1.987 1.025-2.688-.1-.25-.45-1.275.1-2.65 0 0 .837-.262 2.75 1.026a9.28 9.28 0 0 1 2.5-.338c.85 0 1.7.112 2.5.337 1.912-1.3 2.75-1.024 2.75-1.024.55 1.375.2 2.4.1 2.65.637.7 1.025 1.587 1.025 2.687 0 3.838-2.337 4.688-4.562 4.938.362.312.675.912.675 1.85 0 1.337-.013 2.412-.013 2.75 0 .262.188.574.688.474A10.016 10.016 0 0 0 22 12c0-5.525-4.475-10-10-10z"/>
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
