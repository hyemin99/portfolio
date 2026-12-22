/* =========================================================
   상세페이지 디자인 모음 (detail.html)
   - 탭: 전체 / 상세페이지 / 이벤트 (li 의 data-cat 으로 분류)
     주소 끝에 #detail 또는 #event 를 붙이면 그 탭으로 열림
   - 썸네일 클릭 시 뷰어에서 전체 상세페이지만 보여줌
   - <template class="compare-data"> 가 있는 작업은 '완성 디자인 / 기획안과 비교' 탭이 생김
   ========================================================= */
(function () {
	'use strict';

	var tabs = Array.prototype.slice.call(document.querySelectorAll('.detail-tab'));
	var panel = document.getElementById('detail-panel');
	var viewer = document.getElementById('viewer');
	if (!tabs.length || !panel || !viewer) return;

	var items = Array.prototype.slice.call(panel.querySelectorAll('.detail-item'));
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
	var switchBox = viewer.querySelector('.viewer-switch');
	var switchBtns = Array.prototype.slice.call(switchBox.querySelectorAll('.switch-btn'));
	var compareBox = viewer.querySelector('.viewer-compare');
	var compareList = compareBox.querySelector('.compare-list');
	var comparePdf = compareBox.querySelector('.compare-pdf');
	var compareTab = switchBox.querySelector('[data-view="compare"]');
	var compareLeft = compareBox.querySelector('.compare-left');
	var designScroll = 0;   // 비교 탭에 다녀와도 보던 위치로 돌아오게
	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* ---------- 탭 (전체 / 상세페이지 / 이벤트) ---------- */
	function catOf(tab) {
		return tab.getAttribute('data-cat');
	}

	// 탭 옆 숫자: 해당 분류의 작업 개수
	tabs.forEach(function (tab) {
		var cat = catOf(tab);
		var count = items.filter(function (li) {
			return cat === 'all' || li.getAttribute('data-cat') === cat;
		}).length;
		tab.querySelector('.tab-count').textContent = count;
	});

	function selectTab(tab, focus) {
		var cat = catOf(tab);
		tabs.forEach(function (t) {
			var on = t === tab;
			t.setAttribute('aria-selected', on ? 'true' : 'false');
			t.tabIndex = on ? 0 : -1;
		});
		panel.setAttribute('aria-labelledby', tab.id);

		items.forEach(function (li) {
			var show = cat === 'all' || li.getAttribute('data-cat') === cat;
			li.hidden = !show;
			if (show) {
				// 탭을 바꿀 때마다 나타나는 애니메이션을 다시 실행
				li.style.animation = 'none';
				void li.offsetWidth;
				li.style.animation = '';
			}
		});

		if (focus) tab.focus();
		history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + cat);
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

	// 메인 대표작에서 넘어온 경우: detail.html?open=번호 → 전체 탭 기준 그 순서의 작업을 바로 엶 (아래 뷰어 준비 후 실행)
	var openParam = Number(new URLSearchParams(location.search).get('open')) || 0;
	var startTab = document.getElementById('tab-' + location.hash.slice(1));
	selectTab(startTab && tabs.indexOf(startTab) > -1 ? startTab : tabs[0], false);

	/* ---------- 뷰어 ---------- */
	var list = [];      // 지금 탭에서 보이는 썸네일 버튼들
	var current = 0;
	var opener = null;  // 뷰어를 닫으면 포커스를 돌려줄 버튼

	function render() {
		var btn = list[current];
		var srcs = btn.getAttribute('data-src').split(',');
		var title = btn.getAttribute('data-title') || '';

		body.innerHTML = '';
		srcs.forEach(function (src, i) {
			src = src.trim();
			var label = srcs.length > 1 ? title + ' 상세페이지 ' + (i + 1) + '/' + srcs.length : title + ' 상세페이지';

			// .mp4 는 GIF 처럼 소리 없이 자동 재생 · 무한 반복
			if (/\.mp4$/i.test(src)) {
				var video = document.createElement('video');
				video.src = src;
				video.muted = true;          // 자동 재생은 음소거일 때만 허용됨
				video.loop = true;
				video.playsInline = true;    // 아이폰에서 전체화면으로 튀지 않게
				video.preload = 'auto';
				video.setAttribute('aria-label', label);
				if (reduceMotion) {
					// 움직임 줄이기 설정을 켠 사용자는 멈춘 채로 두고 재생 버튼 제공
					video.controls = true;
				} else {
					video.autoplay = true;
				}
				body.appendChild(video);
				return;
			}

			var img = document.createElement('img');
			img.src = src;
			img.alt = label;
			img.decoding = 'async';
			body.appendChild(img);
		});

		countEl.textContent = (current + 1) + ' / ' + list.length;
		titleEl.textContent = title;
		descEl.textContent = btn.getAttribute('data-desc') || '';

		// 클라이언트 가이드 PDF (data-guide 가 있는 작업만 버튼 표시)
		var guide = btn.getAttribute('data-guide');
		var compare = btn.parentNode.querySelector('.compare-data');
		guideBtn.hidden = !guide || !!compare;   // 비교 탭이 있으면 그 안의 '기획안 전체 보기'로 대신함
		if (guide) guideBtn.href = guide;

		// 기획안과 비교 (compare-data 가 있는 작업만 탭 표시, 항상 완성 디자인부터)
		switchBox.hidden = !compare;
		compareList.innerHTML = '';
		if (compare) {
			compareList.appendChild(compare.content.cloneNode(true));
			compareTab.textContent = compare.getAttribute('data-tab') || '기획안과 비교';
			compareLeft.textContent = compare.getAttribute('data-left') || '전달받은 기획안';
			compareBox.classList.toggle('is-point', compare.getAttribute('data-style') === 'point');
		}
		comparePdf.hidden = !guide;
		if (guide) comparePdf.href = guide;
		designScroll = 0;
		showView('design');

		prevBtn.disabled = current === 0;
		nextBtn.disabled = current === list.length - 1;
		endBox.hidden = current === list.length - 1;
		scrollBox.scrollTop = 0;
		updateProgress();
	}

	function showView(view) {
		var isCompare = view === 'compare';
		if (isCompare && compareBox.hidden) designScroll = scrollBox.scrollTop;
		body.hidden = isCompare;
		compareBox.hidden = !isCompare;
		switchBtns.forEach(function (b) {
			b.setAttribute('aria-pressed', b.getAttribute('data-view') === view ? 'true' : 'false');
		});
		scrollBox.setAttribute('aria-label', isCompare ? compareTab.textContent + ' 영역' : '상세페이지 이미지 영역');
		scrollBox.scrollTop = isCompare ? 0 : designScroll;
		updateProgress();
	}

	function setBackgroundInert(on) {
		Array.prototype.forEach.call(wrap.children, function (el) {
			if (el !== viewer) el.inert = on;
		});
		document.querySelector('.skip-link').inert = on;
	}

	function open(btn) {
		// 지금 선택된 탭에 보이는 작업들 안에서만 이전/다음 이동
		list = items.filter(function (li) { return !li.hidden; })
			.map(function (li) { return li.querySelector('.detail-thumb'); });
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

	panel.querySelectorAll('.detail-thumb').forEach(function (btn) {
		btn.addEventListener('click', function () {
			open(btn);
		});
	});
	prevBtn.addEventListener('click', function () { go(-1); });
	nextBtn.addEventListener('click', function () { go(1); });
	endBtn.addEventListener('click', function () { go(1); scrollBox.focus(); });
	closeBtn.addEventListener('click', close);
	switchBtns.forEach(function (b) {
		b.addEventListener('click', function () { showView(b.getAttribute('data-view')); });
	});
	scrollBox.addEventListener('scroll', updateProgress, { passive: true });
	// 이미지가 늦게 불러와져 길이가 바뀌어도 진행 막대를 맞춤
	body.addEventListener('load', updateProgress, true);
	body.addEventListener('loadedmetadata', updateProgress, true);   // 영상 크기가 정해졌을 때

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
				viewer.querySelectorAll('a[href], button, [tabindex="0"]'),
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
	if (openParam) {
		var openBtn = items[openParam - 1] && items[openParam - 1].querySelector('.detail-thumb');
		if (openBtn && !items[openParam - 1].hidden) open(openBtn);
	}
})();
