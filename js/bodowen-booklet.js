/* Bodowen Surgery – page-turning Practice Booklet.
   The pages are ordinary HTML (readable by screen readers, the Cymraeg button and
   "Listen to this page"). The pages you are reading always lie flat; only a copy of
   the page being turned is animated. Two-page spreads on wide screens, one page at a
   time on phones, or all pages as a list. */
(function () {
	var root = document.getElementById('booklet');
	if (!root) return;
	var stage = root.querySelector('.bk-stage'), book = root.querySelector('.bk-book');
	var sheets = Array.prototype.slice.call(book.querySelectorAll('.bk-sheet'));
	var pages = sheets.map(function (s) { return s.querySelector('.bk-page'); });
	var prevBtn = root.querySelector('.bk-prev'), nextBtn = root.querySelector('.bk-next');
	var status = root.querySelector('.bk-status'), modeBtn = root.querySelector('.bk-mode'), fullBtn = root.querySelector('.bk-full-btn');
	var N = sheets.length, DESIGN = 470, TURN = 700;
	var spread = null, pos = 0, listMode = false, turning = null, queued = null, listKeep = 1, full = false;
	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function el(cls) { var e = document.createElement('div'); e.className = cls; return e; }
	var slotL = el('bk-slot bk-slot-l'), slotR = el('bk-slot bk-slot-r');
	var store = el('bk-store'); store.hidden = true;

	// -------- layout
	function maxPos() { return spread ? Math.floor(N / 2) : N - 1; }
	function pagesAt(p) { // page numbers (1-based) shown at position p
		return spread ? { l: 2 * p, r: 2 * p + 1 } : { l: 0, r: p + 1 };
	}
	function posForPage(n) { return spread ? Math.floor(n / 2) : n - 1; }
	function currentPage() { var a = pagesAt(pos); return a.l >= 1 && a.l <= N ? a.l : Math.min(a.r, N); }

	function size() {
		var w = stage.clientWidth;
		if (full) w = window.innerWidth - 32;
		var wantSpread = w >= 720;
		var pw = Math.min(wantSpread ? w / 2 - 8 : w, full ? 900 : DESIGN);
		// fit the height of the screen too: below the sticky menu bar, with room for the arrows
		var bar = document.querySelector('.header .header-inner');
		var barH = full ? 0 : (bar ? bar.offsetHeight : 0);
		var navH = (root.querySelector('.bk-nav') || {}).offsetHeight || 64;
		var topH = full ? (root.querySelector('.bk-bar') || {}).offsetHeight || 60 : 0;
		var avail = window.innerHeight - barH - topH - navH - (full ? 72 : 70);
		pw = Math.floor(Math.max(240, Math.min(pw, avail / 1.414)));
		root.style.setProperty('--pw', pw + 'px');
		root.style.setProperty('--k', pw / DESIGN);
		if (wantSpread !== spread) {
			var keep = spread === null ? listKeep : currentPage();
			spread = wantSpread;
			root.classList.toggle('bk-spread', spread);
			root.classList.toggle('bk-single', !spread);
			pos = Math.min(posForPage(keep), maxPos());
			show();
		}
	}

	function sheet(n) { return n >= 1 && n <= N ? sheets[n - 1] : null; }
	function fill(slot, n) {
		var s = sheet(n);
		while (slot.firstChild) store.appendChild(slot.firstChild);
		if (s) slot.appendChild(s);
		slot.classList.toggle('bk-empty', !s);
	}
	// put the real pages for the current position into the flat slots
	function show() {
		var a = pagesAt(pos);
		if (spread) fill(slotL, a.l); else fill(slotL, 0);
		fill(slotR, a.r);
		book.classList.toggle('bk-closed-front', spread && pos === 0);
		book.classList.toggle('bk-closed-back', spread && pos === maxPos() && !sheet(a.r));
		access();
		prevBtn.disabled = pos === 0;
		nextBtn.disabled = pos >= maxPos();
		status.textContent = label();
	}
	function label() {
		var a = pagesAt(pos);
		if (pos === 0) return 'Cover';
		if (spread) {
			if (!sheet(a.r)) return 'Back cover';
			return 'Pages ' + a.l + '–' + a.r + ' of ' + N;
		}
		return a.r === N ? 'Back cover' : 'Page ' + a.r + ' of ' + N;
	}
	// only pages on show can be reached by keyboard or screen reader
	function access() {
		sheets.forEach(function (s, i) {
			var on = listMode || s.parentNode === slotL || s.parentNode === slotR;
			pages[i].setAttribute('aria-hidden', on ? 'false' : 'true');
			if (on) pages[i].removeAttribute('inert'); else pages[i].setAttribute('inert', '');
		});
	}

	// -------- turning
	function copyOf(n) {
		var face = el('bk-face');
		var s = sheet(n);
		if (s) { var c = s.cloneNode(true); c.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); }); face.appendChild(c); }
		else face.classList.add('bk-face-blank');
		return face;
	}
	function turn(to) {
		to = Math.max(0, Math.min(maxPos(), to));
		if (turning) { queued = to; return; }
		if (to === pos) return;
		var from = pos, fwd = to > from;
		if (reduce) { pos = to; show(); return; }
		var A = pagesAt(from), B = pagesAt(to);
		var leaf = el('bk-leaf'), front, back;
		leaf.setAttribute('aria-hidden', 'true');
		if (spread) {
			// the leaf hinges on the spine: front = a right-hand page, back = a left-hand page
			front = copyOf(fwd ? A.r : B.r); back = copyOf(fwd ? B.l : A.l);
		} else {
			front = copyOf(fwd ? A.r : B.r); back = copyOf(0);
		}
		back.classList.add('bk-face-back');
		leaf.appendChild(front); leaf.appendChild(back);
		if (!fwd) leaf.classList.add('bk-turned');
		book.appendChild(leaf);
		// what lies underneath while the leaf turns
		if (spread) { if (fwd) fill(slotR, B.r); else fill(slotL, B.l); }
		else if (fwd) fill(slotR, B.r);
		pos = to;
		book.classList.toggle('bk-closed-front', spread && pos === 0);
		book.classList.toggle('bk-closed-back', spread && pos === maxPos() && !sheet(B.r));
		prevBtn.disabled = pos === 0; nextBtn.disabled = pos >= maxPos(); status.textContent = label();
		void leaf.offsetWidth; // start the animation
		turning = leaf;
		leaf.classList.add('bk-moving');
		leaf.classList.toggle('bk-turned', fwd);
		setTimeout(function () {
			leaf.remove(); turning = null; show();
			if (queued !== null) { var q = queued; queued = null; turn(q); }
		}, TURN);
	}
	function fitView() {
		if (full) return;
		var bar = document.querySelector('.header .header-inner');
		var top = stage.getBoundingClientRect().top - (bar ? bar.offsetHeight : 0) - 10;
		var bottom = root.querySelector('.bk-nav').getBoundingClientRect().bottom - window.innerHeight + 10;
		if (top < 0 || bottom > 0) window.scrollBy({ top: top < 0 ? top : Math.min(bottom, top), behavior: reduce ? 'auto' : 'smooth' });
	}
	function next() { turn((queued !== null ? queued : pos) + 1); }
	function prev() { turn((queued !== null ? queued : pos) - 1); }
	function goPage(n) {
		if (listMode) { var t = sheet(n); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); return; }
		turn(posForPage(n)); stage.focus({ preventScroll: true });
	}

	prevBtn.addEventListener('click', function () { prev(); fitView(); });
	nextBtn.addEventListener('click', function () { next(); fitView(); });
	root.addEventListener('click', function (e) {
		var g = e.target.closest('.bk-goto');
		if (g) { e.preventDefault(); goPage(parseInt(g.getAttribute('data-page'), 10)); }
	});
	// click the right or left side of the book to turn (not on links or buttons)
	stage.addEventListener('click', function (e) {
		if (listMode || e.target.closest('a,button')) return;
		var r = book.getBoundingClientRect(), x = e.clientX - r.left;
		if (x > r.width / 2) next(); else prev();
	});
	stage.addEventListener('keydown', function (e) {
		if (listMode) return;
		if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); next(); }
		else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
		else if (e.key === 'Home') { e.preventDefault(); turn(0); }
		else if (e.key === 'End') { e.preventDefault(); turn(maxPos()); }
	});
	var sx = null, sy = null;
	stage.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
	stage.addEventListener('pointerup', function (e) {
		if (sx === null) return;
		var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
		if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { if (dx < 0) next(); else prev(); }
	});

	// -------- all pages as a list, and back
	function setList(on) {
		listMode = on;
		modeBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
		modeBtn.textContent = on ? 'Show as a booklet' : 'Show all pages';
		root.classList.toggle('bk-list', on);
		if (on) {
			var keep = currentPage(); listKeep = keep;
			var lw = Math.min(DESIGN, stage.clientWidth || DESIGN);
			root.style.setProperty('--pw', lw + 'px'); root.style.setProperty('--k', lw / DESIGN);
			sheets.forEach(function (s) { book.appendChild(s); });
			slotL.remove(); slotR.remove();
			access();
			var t = sheet(keep); if (t) t.scrollIntoView({ block: 'nearest' });
		} else {
			book.appendChild(slotL); book.appendChild(slotR);
			sheets.forEach(function (s) { store.appendChild(s); });
			spread = null; size(); pos = Math.min(posForPage(listKeep), maxPos()); show();
		}
	}
	modeBtn.addEventListener('click', function () { setList(!listMode); });

	// -------- full screen (a fixed layer over the page; real full screen where the browser allows it)
	function setFull(on) {
		if (on === full) return;
		full = on;
		root.classList.toggle('bk-full', on);
		document.documentElement.classList.toggle('bk-full-open', on);
		fullBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
		fullBtn.innerHTML = on ? '<i class="fa fa-compress" aria-hidden="true"></i> <span>Close full screen</span>' : '<i class="fa fa-expand" aria-hidden="true"></i> <span>Full screen</span>';
		try {
			if (on && root.requestFullscreen && !document.fullscreenElement) root.requestFullscreen().catch(function () {});
			if (!on && document.fullscreenElement) document.exitFullscreen().catch(function () {});
		} catch (e) {}
		if (listMode) setList(false);
		listKeep = currentPage();
		spread = null; size(); show();
		if (on) stage.focus({ preventScroll: true }); else root.scrollIntoView({ block: 'start' });
	}
	fullBtn.addEventListener('click', function () { setFull(!full); });
	document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && full) setFull(false); else if (full) { listKeep = currentPage(); spread = null; size(); show(); } });
	document.addEventListener('keydown', function (e) { if (full && e.key === 'Escape') setFull(false); });

	// start
	sheets.forEach(function (s) { store.appendChild(s); });
	book.appendChild(slotL); book.appendChild(slotR); root.appendChild(store);
	root.classList.add('bk-ready');
	size(); show();
	var rt = null;
	window.addEventListener('resize', function () { if (listMode) return; clearTimeout(rt); rt = setTimeout(function () { var keep = currentPage(); spread = null; size(); pos = Math.min(posForPage(keep), maxPos()); show(); }, 150); });
})();
