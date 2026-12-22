/* Bodowen Surgery – notice board: open a tile's full notice in a dialog */
(function () {
	var lastTile = null;
	function open(id, tile) {
		var d = document.getElementById('notice-' + id);
		if (!d) return;
		lastTile = tile || document.querySelector('[data-notice="' + id + '"]');
		if (typeof d.showModal === 'function') { d.showModal(); } else { d.setAttribute('open', ''); }
		var paper = d.querySelector('.bw-notice-paper'); if (paper) paper.focus({ preventScroll: true });
		document.documentElement.classList.add('bw-nb-lock');
		if (history.replaceState) history.replaceState(null, '', '#' + id);
	}
	function closed() {
		document.documentElement.classList.remove('bw-nb-lock');
		if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
		if (lastTile) lastTile.focus();
	}
	document.querySelectorAll('.bw-nb-tile').forEach(function (t) {
		t.addEventListener('click', function () { open(t.getAttribute('data-notice'), t); });
	});
	document.querySelectorAll('.bw-nb-dialog').forEach(function (d) {
		d.addEventListener('close', closed);
		d.querySelector('.bw-nb-close').addEventListener('click', function () {
			if (typeof d.close === 'function') d.close(); else { d.removeAttribute('open'); closed(); }
		});
		// click on the dark area outside the paper closes it
		d.addEventListener('click', function (e) { if (e.target === d && typeof d.close === 'function') d.close(); });
	});
	// open straight away when the page is visited with #notice-name
	if (location.hash.length > 1) open(decodeURIComponent(location.hash.slice(1)));
})();
