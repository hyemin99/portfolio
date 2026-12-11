/* =========================================================
   마케팅 모음 (marketing.html)
   - 탭: 블로그 / 인스타그램 (주소 끝에 #insta 를 붙이면 인스타 탭으로 열림)
   - 페이지당 개수는 각 패널의 data-per (블로그 4, 인스타 9)
   - 블로그 글: 뷰어에서 본문 캡처를 세로로 이어서 보여줌
   - 인스타 게시물: 뷰어에서 카드뉴스를 한 장씩 넘겨 보고, 캡션 · 해시태그 표시
   ========================================================= */
(function () {
	'use strict';

	var tabs = Array.prototype.slice.call(document.querySelectorAll('.mk-tab'));
	var viewer = document.getElementById('viewer');
	if (!tabs.length || !viewer) return;

	var gallery = document.querySelector('.mk-gallery');

	function pad(n) {
		return (n < 10 ? '0' : '') + n;
	}
	function panelOf(tab) {
		return document.getElementById(tab.getAttribute('aria-controls'));
	}

	/* ---------- 패널마다 페이지 나누기 ---------- */
	var pagers = {};

	tabs.forEach(function (tab) {
		var panel = panelOf(tab);
		var items = Array.prototype.slice.call(panel.querySelectorAll('.mk-item'));
		var nav = panel.querySelector('.mk-paging');
		var pager = {
			panel: panel,
			items: items,
			per: Number(panel.getAttribute('data-per')) || 4,
			page: 0,
			nav: nav,
			prev: nav.querySelector('.paging-prev'),
			next: nav.querySelector('.paging-next'),
			nums: nav.querySelector('.paging-nums')
		};
		pagers[panel.id] = pager;

		tab.querySelector('.tab-count').textContent = items.length;
		items.forEach(function (li, i) {
			var num = li.querySelector('.mk-num');
			if (num) num.textContent = pad(i + 1);
		});

		pager.prev.addEventListener('click', function () { showPage(pager, pager.page - 1, true); });
		pager.next.addEventListener('click', function () { showPage(pager, pager.page + 1, true); });
		pager.nums.addEventListener('click', function (e) {
			var btn = e.target.closest('.paging-num');
			if (!btn) return;
			showPage(pager, Number(btn.getAttribute('data-page')), true);
			pager.nums.querySelectorAll('.paging-num')[pager.page].focus();
		});
		showPage(pager, 0, false);
	});

	function showPage(pager, n, scroll) {
		var total = Math.max(1, Math.ceil(pager.items.length / pager.per));
		pager.page = Math.min(Math.max(n, 0), total - 1);
		var from = pager.page * pager.per;

		pager.items.forEach(function (li, i) {
			var show = i >= from && i < from + pager.per;
			li.hidden = !show;
			li.classList.remove('is-in');
			if (show) {
				void li.offsetWidth;   // 애니메이션 다시 시작
				li.classList.add('is-in');
			}
		});

		pager.nav.hidden = total < 2;
		pager.prev.disabled = pager.page === 0;
		pager.next.disabled = pager.page === total - 1;
		pager.nums.innerHTML = '';
		for (var i = 0; i < total; i++) {
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'paging-num';
			btn.textContent = pad(i + 1);
			btn.setAttribute('aria-label', (i + 1) + '페이지');
			btn.setAttribute('data-page', i);
			if (i === pager.page) btn.setAttribute('aria-current', 'page');
			pager.nums.appendChild(btn);
		}
		if (scroll) gallery.querySelector('.mk-tabs').scrollIntoView({ block: 'start' });
	}

	/* ---------- 탭 ---------- */
	function selectTab(tab, focus) {
		tabs.forEach(function (t) {
			var on = t === tab;
			t.setAttribute('aria-selected', on ? 'true' : 'false');
			t.tabIndex = on ? 0 : -1;
			panelOf(t).hidden = !on;
		});
		if (focus) tab.focus();
		var key = tab.id.replace('tab-', '');
		history.replaceState(null, '', key === 'blog' ? location.pathname : '#' + key);
		var pager = pagers[panelOf(tab).id];
		showPage(pager, pager.page, false);
	}

	tabs.forEach(function (tab, i) {
		tab.addEventListener('click', function () {
			selectTab(tab, false);
		});
		tab.addEventListener('keydown', function (e) {
			var next = null;
			if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
			if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
			if (e.key === 'Home') next = tabs[0];
			if (e.key === 'End') next = tabs[tabs.length - 1];
			if (next) {
				e.preventDefault();
				selectTab(next, true);
			}
		});
	});

	var startTab = document.getElementById('tab-' + location.hash.slice(1));
	if (startTab && tabs.indexOf(startTab) > -1) selectTab(startTab, false);

	/* ---------- 뷰어 ---------- */
	var wrap = document.getElementById('wrap');
	var scrollBox = viewer.querySelector('.viewer-scroll');
	var countEl = viewer.querySelector('.viewer-count');
	var titleEl = viewer.querySelector('.viewer-title');
	var descEl = viewer.querySelector('.viewer-desc');
	var linkEl = viewer.querySelector('.viewer-link');
	var linkTxt = viewer.querySelector('.viewer-link-txt');
	var prevBtn = viewer.querySelector('.viewer-prev');
	var nextBtn = viewer.querySelector('.viewer-next');
	var closeBtn = viewer.querySelector('.viewer-close');

	var blogView = viewer.querySelector('.blog-view');
	var instaView = viewer.querySelector('.insta-view');
	var slideBox = viewer.querySelector('.insta-slide');
	var slideImg = slideBox.querySelector('img');
	var slidePrev = viewer.querySelector('.slide-prev');
	var slideNext = viewer.querySelector('.slide-next');
	var slideCount = viewer.querySelector('.slide-count');
	var slideDots = viewer.querySelector('.slide-dots');
	var captionEl = viewer.querySelector('.insta-caption');
	var tagsEl = viewer.querySelector('.insta-tags');

	var pager = null;   // 뷰어를 연 패널
	var current = 0;
	var srcs = [];
	var slide = 0;

	function btnOf(li) {
		return li.querySelector('.blog-row, .insta-post');
	}

	function renderSlide() {
		var title = titleEl.textContent;
		slideImg.src = srcs[slide];
		slideImg.alt = title + (srcs.length > 1 ? ' ' + (slide + 1) + '번째 장' : '');
		var multi = srcs.length > 1;
		slidePrev.hidden = !multi;
		slideNext.hidden = !multi;
		slideCount.hidden = !multi;
		slidePrev.disabled = slide === 0;
		slideNext.disabled = slide === srcs.length - 1;
		slideCount.textContent = (slide + 1) + ' / ' + srcs.length;
		slideDots.innerHTML = '';
		if (multi) {
			srcs.forEach(function (s, i) {
				var dot = document.createElement('i');
				if (i === slide) dot.className = 'is-on';
				slideDots.appendChild(dot);
			});
		}
	}

	function render() {
		var btn = btnOf(pager.items[current]);
		var isBlog = btn.classList.contains('blog-row');
		var title = btn.getAttribute('data-title') || '';
		var link = btn.getAttribute('data-link') || '';
		srcs = btn.getAttribute('data-src').split(',').map(function (s) { return s.trim(); });
		slide = 0;

		countEl.textContent = (current + 1) + ' / ' + pager.items.length;
		titleEl.textContent = title;
		descEl.textContent = btn.getAttribute('data-desc') || '';
		prevBtn.disabled = current === 0;
		nextBtn.disabled = current === pager.items.length - 1;

		var linkName = isBlog ? '원문 보기' : '게시물 보기';
		linkTxt.textContent = linkName;
		linkEl.setAttribute('aria-label', linkName + ' (새 창)');
		linkEl.hidden = !link;
		if (link) linkEl.href = link;

		blogView.hidden = !isBlog;
		instaView.hidden = isBlog;
		blogView.innerHTML = '';
		if (isBlog) {
			srcs.forEach(function (src, i) {
				var img = document.createElement('img');
				img.src = src;
				img.alt = title + ' 본문' + (srcs.length > 1 ? ' ' + (i + 1) + '/' + srcs.length : '');
				img.decoding = 'async';
				blogView.appendChild(img);
			});
		} else {
			captionEl.textContent = btn.getAttribute('data-caption') || '';
			tagsEl.textContent = btn.getAttribute('data-tags') || '';
			renderSlide();
		}
		scrollBox.scrollTop = 0;
	}

	function setBackgroundInert(on) {
		Array.prototype.forEach.call(wrap.children, function (el) {
			if (el !== viewer) el.inert = on;
		});
		document.querySelector('.skip-link').inert = on;
	}

	function open(li) {
		pager = pagers[li.closest('.mk-panel').id];
		current = pager.items.indexOf(li);
		render();
		viewer.hidden = false;
		document.body.classList.add('viewer-open');
		setBackgroundInert(true);
		requestAnimationFrame(function () {
			viewer.classList.add('is-visible');
		});
		scrollBox.focus();
	}

	function close() {
		viewer.classList.remove('is-visible');
		document.body.classList.remove('viewer-open');
		setBackgroundInert(false);
		setTimeout(function () {
			viewer.hidden = true;
			blogView.innerHTML = '';
		}, 300);
		// 뷰어에서 다른 페이지의 작업까지 넘겨 봤다면 그 페이지로 맞춘 뒤 포커스를 돌려줌
		var target = Math.floor(current / pager.per);
		if (target !== pager.page) showPage(pager, target, false);
		btnOf(pager.items[current]).focus();
	}

	function go(step) {
		var next = current + step;
		if (next < 0 || next >= pager.items.length) return;
		current = next;
		render();
	}

	function goSlide(step) {
		var next = slide + step;
		if (next < 0 || next >= srcs.length) return;
		slide = next;
		renderSlide();
	}

	Object.keys(pagers).forEach(function (id) {
		pagers[id].items.forEach(function (li) {
			btnOf(li).addEventListener('click', function () {
				open(li);
			});
		});
	});
	prevBtn.addEventListener('click', function () { go(-1); });
	nextBtn.addEventListener('click', function () { go(1); });
	closeBtn.addEventListener('click', close);
	slidePrev.addEventListener('click', function () { goSlide(-1); });
	slideNext.addEventListener('click', function () { goSlide(1); });

	// 모바일: 카드뉴스를 좌우로 밀어서 넘기기
	var touchX = null;
	slideBox.addEventListener('touchstart', function (e) {
		touchX = e.touches[0].clientX;
	}, { passive: true });
	slideBox.addEventListener('touchend', function (e) {
		if (touchX === null) return;
		var dx = e.changedTouches[0].clientX - touchX;
		if (Math.abs(dx) > 40) goSlide(dx < 0 ? 1 : -1);
		touchX = null;
	});

	viewer.addEventListener('keydown', function (e) {
		var inInsta = !instaView.hidden;
		if (e.key === 'Escape') {
			e.preventDefault();
			close();
		} else if (e.key === 'ArrowLeft') {
			// 인스타 게시물은 화살표로 카드뉴스를 먼저 넘기고, 끝나면 이전 게시물로
			if (inInsta && slide > 0) goSlide(-1); else go(-1);
		} else if (e.key === 'ArrowRight') {
			if (inInsta && slide < srcs.length - 1) goSlide(1); else go(1);
		} else if (e.key === 'Tab') {
			// 뷰어 안에서만 포커스가 돌도록
			var focusables = Array.prototype.filter.call(
				viewer.querySelectorAll('a[href], button, [tabindex="0"]'),
				function (el) { return !el.disabled && !el.hidden && el.offsetParent !== null; }
			);
			var first = focusables[0];
			var last = focusables[focusables.length - 1];
			if (e.shiftKey && document.activeElement === first) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && document.activeElement === last) {
				e.preventDefault();
				first.focus();
			}
		}
	});
})();
