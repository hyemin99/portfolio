/* =========================================================
   출력물 디자인 모음 (print.html)
   - 탭: 전체 / 팜플렛 / 로고 / 간판
     (주소 끝에 #pamphlet, #logo, #sign 을 붙이면 그 탭으로 열림)
   - 한 페이지에 4개씩, 5개부터 페이지 버튼이 생김
   - 카드 클릭 시 뷰어에서 크게 보여줌 (지금 탭의 작업을 이전/다음으로 넘겨 봄)
   ========================================================= */
(function () {
	'use strict';

	var PER_PAGE = 4;

	var tabs = Array.prototype.slice.call(document.querySelectorAll('.print-tab'));
	var panel = document.getElementById('print-panel');
	var viewer = document.getElementById('viewer');
	if (!tabs.length || !panel || !viewer) return;

	var items = Array.prototype.slice.call(panel.querySelectorAll('.print-item'));
	var gallery = document.querySelector('.print-gallery');
	var paging = document.querySelector('.print-paging');
	var pagePrev = paging.querySelector('.paging-prev');
	var pageNext = paging.querySelector('.paging-next');
	var pageNums = paging.querySelector('.paging-nums');

	var filtered = [];  // 지금 탭에 해당하는 li 들
	var page = 0;

	function pad(n) {
		return (n < 10 ? '0' : '') + n;
	}

	/* ---------- 탭 ---------- */
	tabs.forEach(function (tab) {
		var cat = tab.getAttribute('data-cat');
		var count = cat === 'all' ? items.length : items.filter(function (li) {
			return li.getAttribute('data-cat') === cat;
		}).length;
		tab.querySelector('.tab-count').textContent = count;
	});

	function selectTab(tab, focus) {
		var cat = tab.getAttribute('data-cat');
		tabs.forEach(function (t) {
			var on = t === tab;
			t.setAttribute('aria-selected', on ? 'true' : 'false');
			t.tabIndex = on ? 0 : -1;
		});
		panel.setAttribute('aria-labelledby', tab.id);
		if (focus) tab.focus();
		history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + cat);

		filtered = items.filter(function (li) {
			return cat === 'all' || li.getAttribute('data-cat') === cat;
		});
		filtered.forEach(function (li, i) {
			li.querySelector('.thumb-num').textContent = pad(i + 1);
		});
		showPage(0, false);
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

	/* ---------- 페이지 ---------- */
	function pageCount() {
		return Math.max(1, Math.ceil(filtered.length / PER_PAGE));
	}

	function showPage(n, scroll) {
		var total = pageCount();
		page = Math.min(Math.max(n, 0), total - 1);
		var from = page * PER_PAGE;
		var to = from + PER_PAGE;

		items.forEach(function (li) {
			var idx = filtered.indexOf(li);
			var show = idx >= from && idx < to;
			li.hidden = !show;
			li.classList.remove('is-in');
			if (show) {
				void li.offsetWidth;   // 애니메이션 다시 시작
				li.classList.add('is-in');
			}
		});

		paging.hidden = total < 2;
		pagePrev.disabled = page === 0;
		pageNext.disabled = page === total - 1;
		pageNums.innerHTML = '';
		for (var i = 0; i < total; i++) {
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'paging-num';
			btn.textContent = pad(i + 1);
			btn.setAttribute('aria-label', (i + 1) + '페이지');
			if (i === page) btn.setAttribute('aria-current', 'page');
			btn.setAttribute('data-page', i);
			pageNums.appendChild(btn);
		}

		if (scroll) gallery.scrollIntoView({ block: 'start' });
	}

	pagePrev.addEventListener('click', function () { showPage(page - 1, true); });
	pageNext.addEventListener('click', function () { showPage(page + 1, true); });
	pageNums.addEventListener('click', function (e) {
		var btn = e.target.closest('.paging-num');
		if (!btn) return;
		showPage(Number(btn.getAttribute('data-page')), true);
		pageNums.querySelectorAll('.paging-num')[page].focus();
	});

	/* ---------- 뷰어 ---------- */
	var wrap = document.getElementById('wrap');
	var scrollBox = viewer.querySelector('.viewer-scroll');
	var body = viewer.querySelector('.viewer-body');
	var countEl = viewer.querySelector('.viewer-count');
	var titleEl = viewer.querySelector('.viewer-title');
	var descEl = viewer.querySelector('.viewer-desc');
	var prevBtn = viewer.querySelector('.viewer-prev');
	var nextBtn = viewer.querySelector('.viewer-next');
	var closeBtn = viewer.querySelector('.viewer-close');
	var specs = {
		cat: viewer.querySelector('.spec-cat'),
		size: viewer.querySelector('.spec-size'),
		paper: viewer.querySelector('.spec-paper'),
		tool: viewer.querySelector('.spec-tool')
	};
	var current = 0;

	function thumbOf(li) {
		return li.querySelector('.print-thumb');
	}

	function render() {
		var btn = thumbOf(filtered[current]);
		var srcs = btn.getAttribute('data-src').split(',');
		var title = btn.getAttribute('data-title') || '';
		var cat = btn.getAttribute('data-cat') || '';

		body.innerHTML = '';
		srcs.forEach(function (src, i) {
			var img = document.createElement('img');
			img.src = src.trim();
			img.alt = title + ' ' + cat + ' 디자인' + (srcs.length > 1 ? ' ' + (i + 1) + '/' + srcs.length : '');
			img.decoding = 'async';
			body.appendChild(img);
		});

		Object.keys(specs).forEach(function (key) {
			var value = btn.getAttribute('data-' + key) || '';
			specs[key].querySelector('dd').textContent = value;
			specs[key].hidden = !value;
		});

		countEl.textContent = (current + 1) + ' / ' + filtered.length;
		titleEl.textContent = title;
		descEl.textContent = btn.getAttribute('data-desc') || '';
		prevBtn.disabled = current === 0;
		nextBtn.disabled = current === filtered.length - 1;
		scrollBox.scrollTop = 0;
	}

	function setBackgroundInert(on) {
		Array.prototype.forEach.call(wrap.children, function (el) {
			if (el !== viewer) el.inert = on;
		});
		document.querySelector('.skip-link').inert = on;
	}

	function open(li) {
		current = filtered.indexOf(li);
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
			body.innerHTML = '';
		}, 300);
		// 뷰어에서 다른 페이지의 작업까지 넘겨 봤다면 그 페이지로 맞춘 뒤 포커스를 돌려줌
		var li = filtered[current];
		var target = Math.floor(current / PER_PAGE);
		if (target !== page) showPage(target, false);
		thumbOf(li).focus();
	}

	function go(step) {
		var next = current + step;
		if (next < 0 || next >= filtered.length) return;
		current = next;
		render();
	}

	items.forEach(function (li) {
		thumbOf(li).addEventListener('click', function () {
			open(li);
		});
	});
	prevBtn.addEventListener('click', function () { go(-1); });
	nextBtn.addEventListener('click', function () { go(1); });
	closeBtn.addEventListener('click', close);

	viewer.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') {
			e.preventDefault();
			close();
		} else if (e.key === 'ArrowLeft') {
			go(-1);
		} else if (e.key === 'ArrowRight') {
			go(1);
		} else if (e.key === 'Tab') {
			// 뷰어 안에서만 포커스가 돌도록
			var focusables = Array.prototype.filter.call(
				viewer.querySelectorAll('button, [tabindex="0"]'),
				function (el) { return !el.disabled && el.offsetParent !== null; }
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

	/* ---------- 시작 ---------- */
	var startTab = document.getElementById('tab-' + location.hash.slice(1));
	selectTab(startTab && tabs.indexOf(startTab) > -1 ? startTab : tabs[0], false);
})();
