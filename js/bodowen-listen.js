/* Bodowen Surgery – "Listen to this page"
   Reads the main page content aloud using the browser's built-in speech
   (Web Speech API). No audio files or outside services are used. */
(function () {
	var bar = document.getElementById('bw-listen');
	if (!bar) return;
	if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
		bar.style.display = 'none';
		return;
	}

	var synth = window.speechSynthesis;
	var btnPlay = bar.querySelector('[data-act="play"]');
	var btnStop = bar.querySelector('[data-act="stop"]');
	var status = bar.querySelector('.bw-listen-status');
	var queue = [], idx = 0, state = 'idle', voice = null;

	function pickVoice() {
		var vs = synth.getVoices();
		voice = vs.filter(function (v) { return /en-GB/i.test(v.lang); })[0] ||
		        vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
	}
	pickVoice();
	if (typeof synth.onvoiceschanged !== 'undefined') synth.onvoiceschanged = pickVoice;

	function clean(t) {
		return t.replace(/\s+/g, ' ')
			.replace(/(\S)[–—](\S)/g, '$1 to $2')
			.replace(/\s*[–—]\s*/g, ', ')
			.replace(/\b(\d{1,2})\.(\d{2})\s*(am|pm)\b/gi, '$1:$2 $3')
			.replace(/\b0\d{3,4}(?:\s?\d{3,4}){1,2}\b/g, function (m) { return m.split(/\s+/).map(function (g) { return g.split('').join(' '); }).join(', '); })
			.replace(/\b(111|999)\b/g, function (m) { return m.split('').join(' '); })
			.replace(/\b116\s?123\b/g, '1 1 6, 1 2 3')
			.replace(/\bGP\b/g, 'G P')
			.replace(/\bNHS\b/g, 'N H S')
			.trim();
	}

	function buildQueue() {
		var root = document.querySelector('main') || document.body;
		var nodes = root.querySelectorAll('.bw-page-title h1, .bw-section h2, .bw-section h3, .bw-section p, .bw-section li, .bw-section td.name, .slider .owl-item.active h1, .slider .owl-item.active p');
		var out = [];
		for (var i = 0; i < nodes.length; i++) {
			var n = nodes[i];
			if (n.closest('.bw-jump') || n.closest('.bw-swipe') || n.closest('#bw-listen')) continue;
			if (n.closest('.bw-section li') && n.tagName !== 'LI') continue;
			var t = clean(n.textContent || '');
			if (t.length > 1) out.push(t);
		}
		return out;
	}

	function speakNext() {
		if (state !== 'playing') return;
		if (idx >= queue.length) { reset(); return; }
		var u = new SpeechSynthesisUtterance(queue[idx]);
		u.lang = 'en-GB';
		if (voice) u.voice = voice;
		u.rate = 0.95;
		u.onend = function () { idx++; speakNext(); };
		u.onerror = function () { idx++; speakNext(); };
		synth.speak(u);
	}

	function setUI() {
		btnPlay.innerHTML = state === 'playing'
			? '<i class="fa fa-pause"></i> Pause'
			: (state === 'paused' ? '<i class="fa fa-play"></i> Resume' : '<i class="fa fa-volume-up"></i> Listen to this page');
		btnPlay.setAttribute('aria-pressed', state === 'playing' ? 'true' : 'false');
		btnStop.style.display = state === 'idle' ? 'none' : 'inline-block';
		status.textContent = state === 'playing' ? 'Reading aloud…' : (state === 'paused' ? 'Paused' : '');
	}

	function reset() {
		synth.cancel();
		state = 'idle'; idx = 0; queue = [];
		setUI();
	}

	btnPlay.addEventListener('click', function () {
		if (state === 'idle') {
			synth.cancel();
			queue = buildQueue(); idx = 0; state = 'playing';
			setUI(); speakNext();
		} else if (state === 'playing') {
			state = 'paused'; synth.cancel(); setUI();
		} else {
			state = 'playing'; setUI(); speakNext();
		}
	});
	btnStop.addEventListener('click', reset);
	window.addEventListener('beforeunload', function () { synth.cancel(); });
	setUI();
})();
