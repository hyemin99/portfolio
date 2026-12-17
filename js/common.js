/* jQuery UI 없이 쓰는 이징 (메뉴 슬라이드용) */
$.easing.easeInOutSine = function (p) {
  return -(Math.cos(Math.PI * p) - 1) / 2;
};

$(function () {
  var $win = $(window);
  var $header = $('header');
  var $scrollAni = $('.scroll-ani');
  var $topBtn = $('.top-btn');
  var $hamburger = $('#hamburger');
  var $sidemenu = $('#sidemenu-container');
  var $aside = $('.sidemenu');
  var $wrap = $('#wrap');
  var MENU_DURATION = 400;
  var SCROLL_DELTA = 15;

  /* 첫 진입 애니메이션 */
  $header.animate({ top: '0' }, 1000);
  // 햄버거 버튼이 위에서 내려오는 효과: 'on' 상태의 top 값까지 1초간 이동한 뒤 클래스를 적용
  var hamburgerTop = $hamburger.addClass('on').css('top');
  $hamburger.removeClass('on').animate({ top: hamburgerTop }, 1000, function () {
    $hamburger.addClass('on').css('top', '');
  });
  $scrollAni.animate({ bottom: '0' }, 600);
  $('.swiper-container').delay(600).animate({ left: '0', opacity: '1' });

  /* 스크롤: 헤더 배경 + 스크롤 방향에 따른 버튼 표시 (한 번만 등록, 프레임당 1회 실행) */
  var lastScrollTop = 0;
  var headerSolid = false;
  var ticking = false;

  function onScroll() {
    ticking = false;
    var st = $win.scrollTop();

    var solid = st > 0;
    if (solid !== headerSolid) {
      headerSolid = solid;
      $header.toggleClass('is-scrolled', solid);
    }

    if (Math.abs(lastScrollTop - st) <= SCROLL_DELTA) return;
    if (st > lastScrollTop && lastScrollTop > 0) {
      $scrollAni.css({ bottom: '0' });
      $topBtn.css({ bottom: '-10%' });
    } else {
      $scrollAni.css({ bottom: '-110px' });
      $topBtn.css({ bottom: '2%' });
    }
    lastScrollTop = st;
  }

  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onScroll);
  }, { passive: true });

  /* 사이드 메뉴 열기/닫기 */
  function blockScroll(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  $sidemenu.hide();

  $hamburger.on('click', function () {
    $(this).toggleClass('active').find('div').removeClass('no-ani');
    $sidemenu.toggleClass('open');

    if ($sidemenu.hasClass('open')) {
      $sidemenu.fadeIn(MENU_DURATION);
      $aside.stop().animate({ right: '0' }, MENU_DURATION, 'easeInOutSine');
      $wrap.on('wheel touchmove', blockScroll);
    } else {
      $aside.stop().animate({ right: '-100%' }, MENU_DURATION, 'easeInOutSine');
      $wrap.off('wheel touchmove', blockScroll);
      $sidemenu.fadeOut(MENU_DURATION);
    }
  });

  /* 맨 위로 */
  $('.go-top').on('click', function () {
    $('html, body').animate({ scrollTop: 0 }, 200);
    return false;
  });

  /* AOS: 라이브러리를 불러온 페이지(index · project)에서만 실행
     아래 3개 외에는 라이브러리 기본값과 같아서 생략 */
  if (window.AOS) {
    AOS.init({
      offset: 200,
      duration: 700,
      once: true
    });
  }
});
