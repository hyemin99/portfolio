/* =========================================================
   출력물 디자인 모음 (print.html)
   - 탭: 전체 / 팸플릿 / 전단 / POP
     (주소 끝에 #pamphlet, #flyer, #pop 을 붙이면 그 탭으로 열림)
   - 한 페이지에 4개씩, 5개부터 페이지 버튼이 생김
   - 카드 클릭 시 뷰어에서 크게 보여줌 (지금 탭의 작업을 이전/다음으로 넘겨 봄)
   - data-layout="book"(카탈로그·잡지형) / "trifold"(3단 리플렛) 인 작업은
     데스크톱: 펼침면 뷰어 (book: 표지 1장 → 2쪽씩 / trifold: 바깥면 → 안쪽면, 아래 썸네일, ← → 로 넘김)
     모바일  : 사진 앱처럼 한 장씩 크게 좌우로 밀어서 넘기고, 아래 작은 썸네일 줄로 바로가기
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
		// 작업이 없는 탭은 숨김
		if (cat !== 'all' && count === 0) tab.hidden = true;
	});
	tabs = tabs.filter(function (t) { return !t.hidden; });
	// 작업이 적을 때(TAB_MIN 개 이하)는 탭 줄 전체를 숨기고 카드의 태그로만 구분. 작업이 늘면 자동으로 다시 보임
	var TAB_MIN = 4;
	if (items.length <= TAB_MIN) document.querySelector('.print-tabs').hidden = true;

	// 메인 대표작에서 넘어온 경우: print.html?open=번호 → 전체 탭 기준 그 순서의 작업을 바로 엶
	var openParam = Number(new URLSearchParams(location.search).get('open')) || 0;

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

	/* 펼침면 뷰어 상태 */
	var desktop = window.matchMedia('(min-width: 1025px)');
	var book = null;   // 펼침면 뷰어 상태 — 책·3단 모드가 아니면 null

	function thumbOf(li) {
		return li.querySelector('.print-thumb');
	}

	function render() {
		var btn = thumbOf(filtered[current]);
		var srcs = btn.getAttribute('data-src').split(',');
		var title = btn.getAttribute('data-title') || '';
		var cat = btn.getAttribute('data-cat') || '';
		var layout = btn.getAttribute('data-layout');

		body.innerHTML = '';
		book = null;

		var isBook = (layout === 'book' || layout === 'trifold') && srcs.length > 1;
		viewer.classList.toggle('is-book', isBook);
		viewer.classList.toggle('is-sheet', layout === 'sheet');
		if (isBook) {
			renderBook(srcs.map(function (s) { return s.trim(); }), title, layout);
		} else {
			srcs.forEach(function (src, i) {
				var img = document.createElement('img');
				img.src = src.trim();
				img.alt = title + ' ' + cat + ' 디자인' + (srcs.length > 1 ? ' ' + (i + 1) + '/' + srcs.length : '');
				img.decoding = 'async';
				body.appendChild(img);
			});
		}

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

	/* ---------- 펼침면 뷰어 (data-layout="book" · "trifold") ---------- */
	var ICON_PREV = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false"><path d="M10.828 12l4.95 4.95-1.414 1.414L8 12l6.364-6.364 1.414 1.414z"/></svg>';
	var ICON_NEXT = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false"><path d="M13.172 12l-4.95-4.95 1.414-1.414L16 12l-6.364 6.364-1.414-1.414z"/></svg>';
	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

	function el(tag, cls) {
		var node = document.createElement(tag);
		if (cls) node.className = cls;
		return node;
	}

	/* 쪽(items)과 한 번에 보여줄 묶음(spreads)을 만듦
	   book    : 표지 1장 → 2쪽씩 (남는 마지막 쪽은 1장)
	   trifold : 바깥면 / 안쪽면. 이미지 2장(펼친 면 통째) 또는 6장(면마다 1장, 바깥 3 + 안쪽 3) */
	function makeModel(srcs, title, layout) {
		var total = srcs.length;
		var items = [];
		var spreads = [];

		if (layout === 'trifold') {
			var sides = ['바깥면', '안쪽면'];
			var per = total >= 6 ? 3 : 1;
			srcs.forEach(function (src, n) {
				var side = sides[Math.floor(n / per)] || ('면 ' + (n + 1));
				var name = per === 3 ? side + ' ' + (n % 3 + 1) : side;
				items.push({ src: src, name: name, alt: title + ' 3단 리플렛 ' + name });
			});
			for (var i = 0; i < total; i += per) {
				var idx = [];
				for (var j = i; j < Math.min(i + per, total); j++) idx.push(j);
				var sideName = sides[i / per] || ('면 ' + (i / per + 1));
				spreads.push({ idx: idx, caption: sideName, label: sideName + ' / 전체 ' + Math.ceil(total / per) + '면' });
			}
		} else {
			srcs.forEach(function (src, n) {
				items.push({ src: src, name: pad(n + 1), alt: title + ' ' + (n + 1) + '쪽 / 전체 ' + total + '쪽' });
			});
			spreads.push({ idx: [0], caption: '표지', label: '표지 / 전체 ' + total + '쪽' });
			for (var k = 1; k < total; k += 2) {
				var pair = k + 1 < total ? [k, k + 1] : [k];
				var cap = pair.length === 1 ? pad(pair[0] + 1) : pad(pair[0] + 1) + '–' + pad(pair[1] + 1);
				spreads.push({ idx: pair, caption: cap, label: cap + '쪽 / 전체 ' + total + '쪽' });
			}
		}
		return { items: items, spreads: spreads, total: total, layout: layout };
	}

	function renderBook(srcs, title, layout) {
		var model = makeModel(srcs, title, layout);
		var items = model.items;
		var wrapEl = el('div', 'book');
		var unit = layout === 'trifold' ? '면' : '펼침면';

		/* 데스크톱: 펼침면 + 썸네일 */
		var stage = el('div', 'book-stage');
		var prev = el('button', 'book-nav book-prev');
		prev.type = 'button';
		prev.setAttribute('aria-label', '이전 ' + unit);
		prev.innerHTML = ICON_PREV;
		var spreadEl = el('div', 'book-spread');
		var next = el('button', 'book-nav book-next');
		next.type = 'button';
		next.setAttribute('aria-label', '다음 ' + unit);
		next.innerHTML = ICON_NEXT;
		stage.appendChild(prev);
		stage.appendChild(spreadEl);
		stage.appendChild(next);

		var labelEl = el('p', 'book-label');
		labelEl.setAttribute('aria-live', 'polite');

		var strip = el('div', 'book-strip');
		strip.setAttribute('role', 'group');
		strip.setAttribute('aria-label', unit + ' 바로가기');
		model.spreads.forEach(function (s, k) {
			var b = el('button', 'book-thumb');
			b.type = 'button';
			b.setAttribute('aria-label', s.caption + ' 보기');
			var pics = el('span', 'book-thumb-pics');
			s.idx.forEach(function (n) {
				var im = el('img');
				im.src = items[n].src;
				im.alt = '';
				im.loading = 'lazy';
				im.decoding = 'async';
				pics.appendChild(im);
			});
			var cap = el('span', 'book-thumb-num');
			cap.textContent = s.caption;
			b.appendChild(pics);
			b.appendChild(cap);
			b.addEventListener('click', function () { showSpread(k); });
			strip.appendChild(b);
		});

		/* 모바일: 사진 앱처럼 크게 한 장씩 좌우로 밀고, 아래 작은 썸네일 줄 */
		var mob = el('div', 'book-mobile');
		var counter = el('p', 'book-counter');
		counter.setAttribute('aria-live', 'polite');
		var swipe = el('div', 'book-swipe');
		swipe.tabIndex = 0;
		swipe.setAttribute('aria-label', '좌우로 밀어서 넘기기');
		var film = el('div', 'book-film');
		film.setAttribute('role', 'group');
		film.setAttribute('aria-label', '쪽 바로가기');
		items.forEach(function (it, n) {
			var slide = el('div', 'book-slide');
			var im = el('img');
			im.src = it.src;
			im.alt = it.alt;
			im.loading = n < 2 ? 'eager' : 'lazy';
			im.decoding = 'async';
			slide.appendChild(im);
			swipe.appendChild(slide);

			var t = el('button', 'book-film-thumb');
			t.type = 'button';
			t.setAttribute('aria-label', it.name + ' 보기');
			var ti = el('img');
			ti.src = it.src;
			ti.alt = '';
			ti.loading = 'lazy';
			t.appendChild(ti);
			t.addEventListener('click', function () { slideTo(n, true); });
			film.appendChild(t);
		});
		mob.appendChild(counter);
		mob.appendChild(swipe);
		mob.appendChild(film);

		wrapEl.appendChild(stage);
		wrapEl.appendChild(labelEl);
		wrapEl.appendChild(strip);
		wrapEl.appendChild(mob);
		body.appendChild(wrapEl);

		prev.addEventListener('click', function () { showSpread(book.index - 1); });
		next.addEventListener('click', function () { showSpread(book.index + 1); });

		// 밀어서 넘기면 썸네일 줄과 번호를 따라 맞춤
		var ticking = false;
		swipe.addEventListener('scroll', function () {
			if (ticking) return;
			ticking = true;
			requestAnimationFrame(function () {
				ticking = false;
				var n = Math.round(swipe.scrollLeft / (swipe.clientWidth || 1));
				if (n !== book.slide) setSlide(n);
			});
		}, { passive: true });

		book = { model: model, index: 0, slide: -1, spreadEl: spreadEl, labelEl: labelEl, strip: strip, prev: prev, next: next, counter: counter, swipe: swipe, film: film };
		showSpread(0);
		setSlide(0);
	}

	function showSpread(k) {
		if (!book) return;
		var s = book.model.spreads;
		book.index = Math.min(Math.max(k, 0), s.length - 1);
		var cur = s[book.index];

		book.spreadEl.innerHTML = '';
		book.spreadEl.classList.toggle('is-trifold', book.model.layout === 'trifold' && cur.idx.length > 1);
		cur.idx.forEach(function (n) {
			var im = el('img');
			im.src = book.model.items[n].src;
			im.alt = book.model.items[n].alt;
			im.decoding = 'async';
			book.spreadEl.appendChild(im);
		});

		book.labelEl.textContent = cur.label;
		book.prev.disabled = book.index === 0;
		book.next.disabled = book.index === s.length - 1;
		Array.prototype.forEach.call(book.strip.children, function (b, i) {
			if (i === book.index) {
				b.setAttribute('aria-current', 'true');
				b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
			} else {
				b.removeAttribute('aria-current');
			}
		});
	}

	// 모바일: n번째 쪽으로 이동 (썸네일을 눌렀을 때)
	function slideTo(n, smooth) {
		var w = book.swipe.clientWidth;
		book.swipe.scrollTo({ left: n * w, behavior: smooth && !reduceMotion.matches ? 'smooth' : 'auto' });
		setSlide(n);
	}

	// 모바일: 번호 표시와 아래 썸네일 줄 맞추기
	function setSlide(n) {
		var items = book.model.items;
		n = Math.min(Math.max(n, 0), items.length - 1);
		book.slide = n;
		var prefix = book.model.layout === 'trifold' ? items[n].name + ' · ' : '';
		book.counter.textContent = prefix + (n + 1) + ' / ' + items.length;
		var thumbs = book.film.children;
		Array.prototype.forEach.call(thumbs, function (t, i) {
			if (i === n) t.setAttribute('aria-current', 'true');
			else t.removeAttribute('aria-current');
		});
		// 지금 썸네일을 줄 가운데로 (페이지 전체가 움직이지 않도록 줄만 스크롤)
		var t = thumbs[n];
		if (t) {
			book.film.scrollTo({
				left: t.offsetLeft - (book.film.clientWidth - t.offsetWidth) / 2,
				behavior: reduceMotion.matches ? 'auto' : 'smooth'
			});
		}
	}

	function bookDesktop() {
		return book && desktop.matches;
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
			book = null;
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
			// 펼침면 뷰어에서는 화살표가 쪽을 넘김 (작업 이동은 위쪽 버튼)
			if (bookDesktop()) showSpread(book.index - 1); else go(-1);
		} else if (e.key === 'ArrowRight') {
			if (bookDesktop()) showSpread(book.index + 1); else go(1);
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
	if (openParam && items[openParam - 1] && filtered.indexOf(items[openParam - 1]) > -1) {
		showPage(Math.floor((openParam - 1) / PER_PAGE), false);
		open(items[openParam - 1]);
	}
})();
