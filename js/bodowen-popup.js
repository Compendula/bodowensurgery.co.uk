/* Bodowen Surgery: home page pop-up message that stays until OK is pressed.
   It shows once per visit: after OK it does not reappear until the browser is closed and reopened.
   To show it on every page load instead, set ONCE_PER_VISIT to false. */
(function () {
	var ONCE_PER_VISIT = true;
	var KEY = 'bw-popup-phone-2026-12-21';          // change this text to make a new message show again
	var modal = document.getElementById('bw-modal');
	var ok = document.getElementById('bw-modal-ok');
	if (!modal || !ok) return;

	function seen() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
	function remember() { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }
	if (ONCE_PER_VISIT && seen()) { modal.hidden = true; document.body.classList.remove('bw-modal-open'); return; }

	var lastFocus = document.activeElement;
	modal.hidden = false;
	document.body.classList.add('bw-modal-open');
	setTimeout(function () { ok.focus(); }, 50);

	// Keep keyboard focus on the OK button while the message is open
	modal.addEventListener('keydown', function (e) {
		if (e.key === 'Tab') { e.preventDefault(); ok.focus(); }
	});
	ok.addEventListener('click', function () {
		modal.hidden = true;
		document.body.classList.remove('bw-modal-open');
		remember();
		if (lastFocus && lastFocus.focus) lastFocus.focus();
	});
})();
