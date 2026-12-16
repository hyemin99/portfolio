/* =========================================================
   상세페이지 디자인 모음 (detail.html)
   - 탭: 상세페이지 / 이벤트 (주소 끝에 #event 를 붙이면 이벤트 탭으로 열림)
   - 썸네일 클릭 시 뷰어에서 전체 상세페이지만 보여줌
   ========================================================= */
(function () {
	'use strict';

	var tabs = Array.prototype.slice.call(document.querySelectorAll('.detail-tab'));
	var viewer = document.getElementById('viewer');
	if (!tabs.length || !viewer) return;

	var wrap = document.getElementById('wrap');
	var scrollBox = viewer.querySelector('.viewer-scroll');
	var body = viewer.querySelector('.viewer-body');
	var countEl = viewer.querySelector('.viewer-count');
	var titleEl = viewer.querySelector('.viewer-title');
	var descEl = viewer.querySelector('.viewer-desc');
	var prevBtn = viewer.querySelector('.viewer-prev');
	var nextBtn = viewer.querySelector('.viewer-next');
	var closeBtn = viewer.querySelector('.viewer-close');
	var endBox = viewer.querySelector('.viewer-end');
	var endBtn = viewer.querySelector('.viewer-next-end');
	var progress = viewer.querySelector('.viewer-progress span');
	var guideBtn = viewer.querySelector('.viewer-guide');

	/* ---------- 탭 ---------- */
	function panelOf(tab) {
		return document.getElementById(tab.getAttribute('aria-controls'));
	}

	tabs.forEach(function (tab) {
		var count = panelOf(tab).querySelectorAll('.detail-item').length;
		tab.querySelector('.tab-count').textContent = count;
	});

	function selectTab(tab, focus) {
		tabs.forEach(function (t) {
			var on = t === tab;
			t.setAttribute('aria-selected', on ? 'true' : 'false');
			t.tabIndex = on ? 0 : -1;
			panelOf(t).hidden = !on;
		});
		if (focus) tab.focus();
		var key = tab.id.replace('tab-', '');
		history.replaceState(null, '', key === 'detail' ? location.pathname : '#' + key);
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
	var list = [];      // 지금 열린 탭의 썸네일 버튼들
	var current = 0;
	var opener = null;  // 뷰어를 닫으면 포커스를 돌려줄 버튼

	function render() {
		var btn = list[current];
		var srcs = btn.getAttribute('data-src').split(',');
		var title = btn.getAttribute('data-title') || '';

		body.innerHTML = '';
		srcs.forEach(function (src, i) {
			var img = document.createElement('img');
			img.src = src.trim();
			img.alt = srcs.length > 1 ? title + ' 상세페이지 ' + (i + 1) + '/' + srcs.length : title + ' 상세페이지';
			img.decoding = 'async';
			body.appendChild(img);
		});

		countEl.textContent = (current + 1) + ' / ' + list.length;
		titleEl.textContent = title;
		descEl.textContent = btn.getAttribute('data-desc') || '';

		// 클라이언트 가이드 PDF (data-guide 가 있는 작업만 버튼 표시)
		var guide = btn.getAttribute('data-guide');
		guideBtn.hidden = !guide;
		if (guide) guideBtn.href = guide;

		prevBtn.disabled = current === 0;
		nextBtn.disabled = current === list.length - 1;
		endBox.hidden = current === list.length - 1;
		scrollBox.scrollTop = 0;
		updateProgress();
	}

	function setBackgroundInert(on) {
		Array.prototype.forEach.call(wrap.children, function (el) {
			if (el !== viewer) el.inert = on;
		});
		document.querySelector('.skip-link').inert = on;
	}

	function open(btn) {
		var panel = btn.closest('.detail-panel');
		list = Array.prototype.slice.call(panel.querySelectorAll('.detail-thumb'));
		current = list.indexOf(btn);
		opener = btn;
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
		if (opener) opener.focus();
	}

	function go(step) {
		var next = current + step;
		if (next < 0 || next >= list.length) return;
		current = next;
		opener = list[current];
		render();
	}

	function updateProgress() {
		var max = scrollBox.scrollHeight - scrollBox.clientHeight;
		var ratio = max > 0 ? scrollBox.scrollTop / max : 0;
		progress.style.transform = 'scaleX(' + ratio + ')';
	}

	document.querySelectorAll('.detail-thumb').forEach(function (btn) {
		btn.addEventListener('click', function () {
			open(btn);
		});
	});
	prevBtn.addEventListener('click', function () { go(-1); });
	nextBtn.addEventListener('click', function () { go(1); });
	endBtn.addEventListener('click', function () { go(1); scrollBox.focus(); });
	closeBtn.addEventListener('click', close);
	scrollBox.addEventListener('scroll', updateProgress, { passive: true });
	// 이미지가 늦게 불러와져 길이가 바뀌어도 진행 막대를 맞춤
	body.addEventListener('load', updateProgress, true);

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
			var items = Array.prototype.filter.call(
				viewer.querySelectorAll('a[href], button, [tabindex="0"]'),
				function (el) { return !el.disabled && el.offsetParent !== null; }
			);
			var first = items[0];
			var last = items[items.length - 1];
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
