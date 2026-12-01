/* about.html: 스킬 영역이 화면 중간에 오면 그래프 막대를 채움 (한 번만 실행) */
$(function () {
  var skills = document.getElementById('skills');
  if (!skills) return;

  var ticking = false;

  function check() {
    ticking = false;
    if (skills.getBoundingClientRect().top < window.innerHeight / 2) {
      $('.graph span').addClass('on');
      window.removeEventListener('scroll', onScroll);
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(check);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
});
