$(function () {
  var $win = $(window);
  var $bottomNav = $('#bottom-nav');
  var $projectSection = $('#project-section');
  var $mainImgItems = $('.main-img *');
  var $projectArrow = $('.project-arrow');
  var NAV_HIDDEN = '-70px';
  var SCROLL_DELTA = 15;

  var lastScrollTop = 0;
  var faded = false;
  var ticking = false;

  $bottomNav.css({ bottom: NAV_HIDDEN });

  function onScroll() {
    ticking = false;
    var st = $win.scrollTop();

    /* 아래로 스크롤하면 하단 네비 숨김, 위로 스크롤하면 표시 */
    if (Math.abs(lastScrollTop - st) > SCROLL_DELTA) {
      var goingDown = st > lastScrollTop && lastScrollTop > 0;
      $bottomNav.css({ bottom: goingDown ? NAV_HIDDEN : '0' });
      lastScrollTop = st;
    }

    /* 프로젝트 본문이 화면 절반 아래에 있으면(상단 영역) 하단 네비 숨김 */
    if ($projectSection.length &&
        $projectSection[0].getBoundingClientRect().top > window.innerHeight / 2) {
      $bottomNav.css({ bottom: NAV_HIDDEN });
    }

    /* 스크롤을 시작하면 메인 이미지는 흐리게, 다음 프로젝트 화살표는 숨김 */
    var shouldFade = st > 0;
    if (shouldFade !== faded) {
      faded = shouldFade;
      $mainImgItems.css({ opacity: faded ? '0.5' : '1' });
      $projectArrow.css({ opacity: faded ? '0' : '1' });
    }
  }

  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onScroll);
  }, { passive: true });
});
