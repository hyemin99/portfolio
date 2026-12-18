/* =========================================================
   마케팅 모음 (marketing.html)
   - 블로그 글 목록: 4개씩 페이지로 나눠 보여줌 (페이지당 개수는 패널의 data-per)
   - 글을 누르면 a 태그의 href(블로그 원문)로 새 창에서 바로 이동
   ========================================================= */
(function () {
	'use strict';

	var panel = document.getElementById('panel-blog');
	if (!panel) return;

	var gallery = document.querySelector('.mk-gallery');
	var items = Array.prototype.slice.call(panel.querySelectorAll('.mk-item'));
	var nav = panel.querySelector('.mk-paging');
	var prev = nav.querySelector('.paging-prev');
	var next = nav.querySelector('.paging-next');
	var nums = nav.querySelector('.paging-nums');
	var per = Number(panel.getAttribute('data-per')) || 4;
	var page = 0;

	function pad(n) {
		return (n < 10 ? '0' : '') + n;
	}

	var count = gallery.querySelector('.tab-count');
	if (count) count.textContent = items.length;
	items.forEach(function (li, i) {
		var num = li.querySelector('.mk-num');
		if (num) num.textContent = pad(i + 1);
	});

	function showPage(n, scroll) {
		var total = Math.max(1, Math.ceil(items.length / per));
		page = Math.min(Math.max(n, 0), total - 1);
		var from = page * per;

		items.forEach(function (li, i) {
			var show = i >= from && i < from + per;
			li.hidden = !show;
			li.classList.remove('is-in');
			if (show) {
				void li.offsetWidth;   // 애니메이션 다시 시작
				li.classList.add('is-in');
			}
		});

		nav.hidden = total < 2;
		prev.disabled = page === 0;
		next.disabled = page === total - 1;
		nums.innerHTML = '';
		for (var i = 0; i < total; i++) {
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'paging-num';
			btn.textContent = pad(i + 1);
			btn.setAttribute('aria-label', (i + 1) + '페이지');
			btn.setAttribute('data-page', i);
			if (i === page) btn.setAttribute('aria-current', 'page');
			nums.appendChild(btn);
		}
		if (scroll) gallery.scrollIntoView({ block: 'start' });
	}

	prev.addEventListener('click', function () { showPage(page - 1, true); });
	next.addEventListener('click', function () { showPage(page + 1, true); });
	nums.addEventListener('click', function (e) {
		var btn = e.target.closest('.paging-num');
		if (!btn) return;
		showPage(Number(btn.getAttribute('data-page')), true);
		nums.querySelectorAll('.paging-num')[page].focus();
	});

	showPage(0, false);
})();
