/* Bodowen Surgery – Christmas extras: gentle snowfall with a Stop/Start button.
   Everything festive switches itself off after 6 January 2027 (Twelfth Night). */
(function () {
	var END = new Date(2027, 0, 7); // 7 January 2027, 00:00
	if (new Date() >= END) {
		document.querySelectorAll('[data-xmas]').forEach(function (el) { el.parentNode.removeChild(el); });
		return;
	}
	var KEY = 'bw-snow-off';
	var off = false; try { off = localStorage.getItem(KEY) === '1'; } catch (e) {}
	if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) off = true;

	var canvas = document.createElement('canvas'); canvas.className = 'bw-snow'; canvas.setAttribute('aria-hidden', 'true');
	var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'bw-snow-toggle';
	document.body.appendChild(canvas); document.body.appendChild(btn);
	var ctx = canvas.getContext('2d'), flakes = [], W = 0, H = 0, raf = null;

	function size() {
		var d = window.devicePixelRatio || 1; W = window.innerWidth; H = window.innerHeight;
		canvas.width = W * d; canvas.height = H * d; canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; ctx.setTransform(d, 0, 0, d, 0, 0);
		sprites();
		var n = Math.round(Math.min(70, W / 18));
		flakes = []; for (var i = 0; i < n; i++) flakes.push(make(true));
	}
	// Tiny six-armed snowflakes, drawn once into small images and reused
	var SPRITES = [], SPR = 32;
	function flakeSprite(style) {
		var c = document.createElement('canvas'), d = window.devicePixelRatio || 1;
		c.width = c.height = SPR * d; var g = c.getContext('2d'); g.scale(d, d); g.translate(SPR / 2, SPR / 2);
		g.lineCap = 'round';
		function arms(colour, width) {
			g.strokeStyle = colour; g.lineWidth = width;
			for (var a = 0; a < 6; a++) {
				g.save(); g.rotate(a * Math.PI / 3);
				g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -13);
				if (style !== 2) { g.moveTo(0, -6); g.lineTo(-3.5, -9); g.moveTo(0, -6); g.lineTo(3.5, -9); }
				if (style === 1) { g.moveTo(0, -10); g.lineTo(-2.5, -12.5); g.moveTo(0, -10); g.lineTo(2.5, -12.5); }
				if (style === 2) { g.moveTo(0, -8); g.lineTo(-3, -11); g.moveTo(0, -8); g.lineTo(3, -11); g.moveTo(-2, -3.5); g.lineTo(2, -3.5); }
				g.stroke(); g.restore();
			}
		}
		arms('rgba(90,140,190,.55)', 3.2);   // soft blue edge so flakes show on white
		arms('rgba(255,255,255,.98)', 1.6);
		return c;
	}
	function sprites() { SPRITES = [flakeSprite(0), flakeSprite(1), flakeSprite(2)]; }
	function make(anyY) {
		return { x: Math.random() * W, y: anyY ? Math.random() * H : -12, z: 6 + Math.random() * 7, s: 0.35 + Math.random() * 0.8,
			w: Math.random() * Math.PI * 2, a: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 0.02, k: Math.floor(Math.random() * 3) };
	}
	function frame() {
		ctx.clearRect(0, 0, W, H);
		flakes.forEach(function (f, i) {
			f.y += f.s; f.w += 0.01; f.x += Math.sin(f.w) * 0.4; f.a += f.spin;
			if (f.y > H + 12) flakes[i] = make(false);
			ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a);
			ctx.drawImage(SPRITES[f.k], -f.z / 2, -f.z / 2, f.z, f.z);
			ctx.restore();
		});
		raf = requestAnimationFrame(frame);
	}
	function set(stop) {
		off = stop; try { localStorage.setItem(KEY, stop ? '1' : '0'); } catch (e) {}
		if (stop) { cancelAnimationFrame(raf); raf = null; ctx.clearRect(0, 0, W, H); canvas.style.display = 'none'; }
		else { canvas.style.display = ''; if (!raf) frame(); }
		btn.innerHTML = stop ? '❄ Start snow' : '❄ Stop snow';
		btn.setAttribute('aria-pressed', stop ? 'true' : 'false');
	}
	btn.addEventListener('click', function () { set(!off); });
	window.addEventListener('resize', size);
	document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = null; } else if (!off && !raf) frame(); });
	size(); set(off);
})();
