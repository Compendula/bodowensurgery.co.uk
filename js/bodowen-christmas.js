/* Bodowen Surgery – New Year fireworks.
   A 90-second display over the page at midnight (UK time) on New Year's Eve, then it stops by itself.
   Anyone on the site at midnight sees it; anyone arriving during the 90 seconds sees the rest.
   To preview it at any time, add ?fireworks to the address, e.g. index.html?fireworks
   Everything festive switches itself off after 6 January 2027 (Twelfth Night). */
(function () {
	var END = new Date(2027, 0, 7); // 7 January 2027, 00:00
	if (new Date() >= END) {
		document.querySelectorAll('[data-xmas]').forEach(function (el) { el.parentNode.removeChild(el); });
		return;
	}
	var START = Date.UTC(2027, 0, 1, 0, 0, 0);   // midnight in the UK (GMT) on 1 January 2027
	var LENGTH = 90 * 1000;
	var test = /[?&#]fireworks\b/.test(location.search + location.hash);
	var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var started = false, timer = null;

	function check() {
		if (started) return;
		var now = Date.now();
		if (test) return begin(0);
		if (now >= START && now < START + LENGTH) return begin(now - START);
		if (now < START && START - now < 36e5 * 24) { clearTimeout(timer); timer = setTimeout(check, Math.min(START - now, 6e4)); }
	}
	// timers can be slowed down in background tabs, so check again whenever the page comes back into view
	document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });

	function begin(already) {
		started = true; clearTimeout(timer);
		var left = LENGTH - already;
		var wrap = document.createElement('div'); wrap.className = 'bw-fw'; wrap.setAttribute('data-xmas', '');
		wrap.innerHTML =
			'<canvas class="bw-fw-sky" aria-hidden="true"></canvas>' +
			'<div class="bw-fw-greet" role="status"><p class="bw-fw-big">Happy New Year <span>2027</span></p>' +
			'<p class="bw-fw-cy" lang="cy">Blwyddyn Newydd Dda</p><p class="bw-fw-from">from everyone at Bodowen Surgery</p></div>' +
			'<button type="button" class="bw-fw-stop">&times;&nbsp; Stop fireworks</button>';
		document.body.appendChild(wrap);
		var stopBtn = wrap.querySelector('.bw-fw-stop');
		requestAnimationFrame(function () { wrap.classList.add('bw-fw-on'); });
		var finished = false, raf = null, endTimer = setTimeout(finish, left);
		function finish() {
			if (finished) return; finished = true; clearTimeout(endTimer);
			wrap.classList.remove('bw-fw-on'); wrap.classList.add('bw-fw-off');
			setTimeout(function () { cancelAnimationFrame(raf); if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 1600);
			document.removeEventListener('keydown', onKey);
		}
		function onKey(e) { if (e.key === 'Escape') finish(); }
		stopBtn.addEventListener('click', finish);
		document.addEventListener('keydown', onKey);
		if (still) return;   // a still greeting only, for people who prefer less motion

		var cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d'), W, H, D;
		function size() { D = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; ctx.setTransform(D, 0, 0, D, 0, 0); }
		size(); addEventListener('resize', size);

		var COLOURS = [[255, 214, 102], [255, 107, 107], [90, 170, 255], [120, 230, 160], [200, 140, 255], [255, 160, 70], [255, 255, 255], [255, 120, 200]];
		var rockets = [], sparks = [], MAX = W < 700 ? 900 : 1800;
		var t0 = performance.now() - already, last = performance.now(), nextLaunch = 0;
		function rnd(a, b) { return a + Math.random() * (b - a); }
		function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

		function launch() {
			var x = rnd(W * 0.12, W * 0.88);
			var h = rnd(H * 0.42, H * 0.86);   // burst height above the bottom of the screen
			rockets.push({ x: x, y: H + 10, vx: rnd(-0.5, 0.5), vy: -Math.sqrt(2 * 0.09 * h), fuse: 4,
				col: pick(COLOURS), kind: pick(['peony', 'peony', 'ring', 'willow', 'crackle']) , age: 0, trail: [] });
		}
		function burst(r) {
			var n = r.kind === 'ring' ? 70 : r.kind === 'willow' ? 90 : Math.round(rnd(90, 140));
			var col2 = Math.random() < 0.4 ? pick(COLOURS) : null, speed = rnd(2.6, 4.2) * Math.min(1.25, Math.max(0.75, W / 1100));
			for (var i = 0; i < n && sparks.length < MAX; i++) {
				var a = (i / n) * Math.PI * 2 + rnd(-0.05, 0.05), s = r.kind === 'ring' ? speed : speed * Math.sqrt(Math.random());
				var c = col2 && i % 2 ? col2 : r.col;
				sparks.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
					life: r.kind === 'willow' ? rnd(2.2, 3.2) : rnd(1.1, 1.9), age: 0, col: r.kind === 'willow' ? [255, 200, 110] : c,
					drag: r.kind === 'willow' ? 0.975 : 0.985, g: r.kind === 'willow' ? 0.035 : 0.05, flick: r.kind === 'crackle', w: r.kind === 'willow' ? 1.6 : 2.1 });
			}
			// a soft flash where it bursts
			sparks.push({ flash: true, x: r.x, y: r.y, age: 0, life: 0.35, col: r.col });
		}

		function frame(now) {
			var dt = Math.min(0.05, (now - last) / 1000); last = now;
			var el = now - t0, f = dt * 60;
			// fade the previous frame, keeping the sky see-through, to leave glowing trails
			ctx.globalCompositeOperation = 'destination-out';
			ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, 0.22 * f) + ')'; ctx.fillRect(0, 0, W, H);
			ctx.globalCompositeOperation = 'lighter';

			// pace: gentle start, steady middle, a big finale in the last 15 seconds, quiet for the last 3
			var gap = el < 6000 ? 1100 : el < LENGTH - 15000 ? 520 : el < LENGTH - 3000 ? 130 : 1e9;
			if (W < 700) gap *= 1.5;
			if (el >= nextLaunch && !finished) { launch(); if (gap < 200 && Math.random() < 0.5) launch(); nextLaunch = el + gap * rnd(0.6, 1.4); }

			for (var i = rockets.length - 1; i >= 0; i--) {
				var r = rockets[i]; r.age += dt; r.vy += 0.09 * f; r.x += r.vx * f; r.y += r.vy * f;
				ctx.strokeStyle = 'rgba(255,225,170,.85)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.vx * 3, r.y - r.vy * 3); ctx.stroke();
				if (Math.random() < 0.6) sparks.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: rnd(-0.3, 0.3), vy: rnd(0.2, 0.8), life: rnd(0.3, 0.6), age: 0, col: [255, 190, 120], drag: 0.96, g: 0.02, w: 1.2 });
				if (r.vy >= -1.2 || r.age > r.fuse) { burst(r); rockets.splice(i, 1); }
			}
			for (var j = sparks.length - 1; j >= 0; j--) {
				var s = sparks[j]; s.age += dt;
				if (s.age >= s.life) { sparks.splice(j, 1); continue; }
				var k = 1 - s.age / s.life;
				if (s.flash) {
					var g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 90);
					g.addColorStop(0, 'rgba(' + s.col + ',' + 0.35 * k + ')'); g.addColorStop(1, 'rgba(' + s.col + ',0)');
					ctx.fillStyle = g; ctx.fillRect(s.x - 90, s.y - 90, 180, 180); continue;
				}
				s.px = s.x; s.py = s.y; s.vx *= Math.pow(s.drag, f); s.vy = s.vy * Math.pow(s.drag, f) + s.g * f; s.x += s.vx * f; s.y += s.vy * f;
				var a = k * (s.flick ? (Math.random() < 0.5 ? 1 : 0.15) : 1);
				ctx.strokeStyle = 'rgba(' + s.col + ',' + a + ')'; ctx.lineWidth = s.w * (0.5 + k * 0.6);
				ctx.beginPath(); ctx.moveTo(s.px, s.py); ctx.lineTo(s.x, s.y); ctx.stroke();
			}
			raf = requestAnimationFrame(frame);
		}
		raf = requestAnimationFrame(frame);
		document.addEventListener('visibilitychange', function () {
			if (document.hidden) { cancelAnimationFrame(raf); raf = null; }
			else if (!finished && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
		});
	}
	check();
})();
