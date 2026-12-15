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
		var n = Math.round(Math.min(70, W / 18));
		flakes = []; for (var i = 0; i < n; i++) flakes.push(make(true));
	}
	function make(anyY) { return { x: Math.random() * W, y: anyY ? Math.random() * H : -10, r: 1.2 + Math.random() * 2.6, s: 0.4 + Math.random() * 0.9, w: Math.random() * Math.PI * 2 }; }
	function frame() {
		ctx.clearRect(0, 0, W, H); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.strokeStyle = 'rgba(120,160,200,.45)'; ctx.lineWidth = 0.8;
		flakes.forEach(function (f, i) {
			f.y += f.s; f.w += 0.01; f.x += Math.sin(f.w) * 0.4;
			if (f.y > H + 10) flakes[i] = make(false);
			ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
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
