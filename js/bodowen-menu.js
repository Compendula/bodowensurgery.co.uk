/* Bodowen Surgery: dropdown menus.
   Opens on hover (with a short delay before closing, so the menu doesn't vanish if the mouse wanders),
   on the arrow button (click, tap, Enter or Space), and stays open while keyboard focus is inside.
   Esc closes it and returns focus to the arrow. */
(function () {
	var items = [].slice.call(document.querySelectorAll('.header .nav li.bw-has-dd'));
	if (!items.length) return;
	document.documentElement.classList.remove('no-js');
	var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
	var timers = new WeakMap();

	function set(li, open) {
		clearTimeout(timers.get(li));
		li.classList.toggle('bw-open', open);
		var b = li.querySelector('.bw-dd-toggle');
		if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
	}
	function closeAll(except) { items.forEach(function (li) { if (li !== except) set(li, false); }); }

	// mark the link for the page and section you are on
	var here = location.pathname.split('/').pop() || 'index.html';
	items.forEach(function (li) {
		li.querySelectorAll('.bw-dd a').forEach(function (a) {
			var u = a.getAttribute('href');
			if (u === here || u === here + location.hash) a.setAttribute('aria-current', 'page');
		});
	});

	items.forEach(function (li) {
		var btn = li.querySelector('.bw-dd-toggle');
		li.addEventListener('mouseenter', function () { if (!fine.matches) return; closeAll(li); set(li, true); });
		li.addEventListener('mouseleave', function () {
			if (!fine.matches) return;
			clearTimeout(timers.get(li));
			timers.set(li, setTimeout(function () { set(li, false); }, 260));
		});
		btn.addEventListener('click', function (e) {
			e.preventDefault();
			var open = !li.classList.contains('bw-open');
			closeAll(li); set(li, open);
			if (open && e.detail === 0) { var first = li.querySelector('.bw-dd a'); if (first) setTimeout(function () { first.focus(); }, 60); }
		});
		li.addEventListener('keydown', function (e) {
			var links = [].slice.call(li.querySelectorAll('.bw-dd a')), i = links.indexOf(document.activeElement);
			if (e.key === 'Escape') { set(li, false); btn.focus(); }
			else if (e.key === 'ArrowDown' && (document.activeElement === btn || i > -1)) { e.preventDefault(); set(li, true); (links[i + 1] || links[0]).focus(); }
			else if (e.key === 'ArrowUp' && i > -1) { e.preventDefault(); (links[i - 1] || btn).focus(); }
		});
		li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) set(li, false); });
		// a section on this page: close the menu as you go there
		li.querySelectorAll('.bw-dd a').forEach(function (a) { a.addEventListener('click', function () { set(li, false); a.blur(); }); });
	});
	document.addEventListener('click', function (e) { if (!e.target.closest('.bw-has-dd')) closeAll(); });

	// links to a section of the page you are already on glide there smoothly
	var still = window.matchMedia('(prefers-reduced-motion: reduce)');
	document.addEventListener('click', function (e) {
		var a = e.target.closest('a[href*="#"]');
		if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
		var url = new URL(a.href, location.href);
		if (url.pathname !== location.pathname || !url.hash || url.hash.length < 2) return;
		var t = document.getElementById(decodeURIComponent(url.hash.slice(1)));
		if (!t) return;
		e.preventDefault();
		t.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
		history.pushState(null, '', url.hash);
	});
	window.addEventListener('blur', function () { closeAll(); });
})();
