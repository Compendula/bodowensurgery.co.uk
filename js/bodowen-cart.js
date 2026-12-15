/* Bodowen Surgery – private services basket and Stripe payment.
   The site has no server, so payments use Stripe Payment Links (one link per service).
   The basket works out the total, and checkout takes the patient to the Stripe page
   for each service in turn, with their reference number attached (client_reference_id). */
(function () {
	var SERVICES = window.BODOWEN_SERVICES || [];
	var KEY = 'bw-basket';
	var $ = function (id) { return document.getElementById(id); };
	var list = $('bw-services'), basketBox = $('bw-basket-items'), totalBox = $('bw-basket-total'),
		ref = $('bw-ref'), refErr = $('bw-ref-error'), payBtn = $('bw-pay'), steps = $('bw-pay-steps'),
		live = $('bw-basket-live'), empty = $('bw-basket-empty');
	if (!list) return;

	var money = function (n) { return '£' + Number(n).toFixed(2); };
	var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

	// Basket kept in this browser only (best effort: works even if storage is blocked)
	var basket = {};
	try { basket = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { basket = {}; }
	function save() { try { localStorage.setItem(KEY, JSON.stringify(basket)); } catch (e) {} }

	// Returning from a completed Stripe payment
	var params = new URLSearchParams(location.search);
	if (params.get('paid') === '1') {
		var done = $('bw-paid');
		if (done) done.hidden = false;
		basket = {}; save();
		try { localStorage.removeItem('bw-ref'); } catch (e) {}
	} else {
		try { ref.value = localStorage.getItem('bw-ref') || ''; } catch (e) {}
	}

	// Service cards
	list.innerHTML = SERVICES.map(function (s, i) {
		var online = !!s.link;
		return '<div class="col-lg-6 col-12"><div class="bw-service">' +
			'<div class="bw-service-main"><h3>' + esc(s.name) + '</h3><p>' + esc(s.description) + '</p></div>' +
			'<div class="bw-service-side"><span class="bw-service-price">' + money(s.price) + '</span>' +
			(online
				? '<button type="button" class="bw-add" data-i="' + i + '" aria-label="Add ' + esc(s.name) + ' to basket"><i class="fa fa-cart-plus" aria-hidden="true"></i> Add to basket</button>'
				: '<span class="bw-service-offline">Not yet available to pay online</span>') +
			'</div></div></div>';
	}).join('');

	list.addEventListener('click', function (e) {
		var b = e.target.closest('.bw-add'); if (!b) return;
		var i = b.getAttribute('data-i'); basket[i] = (basket[i] || 0) + 1; save(); render();
		say(SERVICES[i].name + ' added. Basket total ' + money(total()) + '.');
	});

	function total() { var t = 0; for (var i in basket) if (SERVICES[i]) t += SERVICES[i].price * basket[i]; return t; }
	function say(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 50); }

	function render() {
		var keys = Object.keys(basket).filter(function (i) { return SERVICES[i] && basket[i] > 0; });
		empty.hidden = keys.length > 0;
		basketBox.innerHTML = keys.map(function (i) {
			var s = SERVICES[i], q = basket[i];
			return '<li class="bw-basket-row"><span class="bw-basket-name">' + esc(s.name) + '</span>' +
				'<span class="bw-qty"><button type="button" data-act="dec" data-i="' + i + '" aria-label="One fewer ' + esc(s.name) + '">&minus;</button>' +
				'<span aria-label="Quantity">' + q + '</span>' +
				'<button type="button" data-act="inc" data-i="' + i + '" aria-label="One more ' + esc(s.name) + '">+</button></span>' +
				'<span class="bw-basket-line">' + money(s.price * q) + '</span>' +
				'<button type="button" class="bw-remove" data-act="del" data-i="' + i + '" aria-label="Remove ' + esc(s.name) + '"><i class="fa fa-trash-o" aria-hidden="true"></i></button></li>';
		}).join('');
		totalBox.textContent = money(total());
		updatePay();
		steps.hidden = true; steps.innerHTML = '';
		var c = $('bw-basket-count'); if (c) c.textContent = keys.reduce(function (n, i) { return n + basket[i]; }, 0);
	}

	basketBox.addEventListener('click', function (e) {
		var b = e.target.closest('button'); if (!b) return;
		var i = b.getAttribute('data-i'), a = b.getAttribute('data-act');
		if (a === 'inc') basket[i]++;
		if (a === 'dec') basket[i]--;
		if (a === 'del' || basket[i] <= 0) delete basket[i];
		save(); render(); say('Basket updated. Total ' + money(total()) + '.');
	});

	// Reference numbers look like 026.0001: the year code, a full stop, then four numbers.
	// The year code changes on 1 April: 1 Apr 2026 - 31 Mar 2027 is 026, from 1 Apr 2027 it is 027, and so on.
	function yearCode(d) { d = d || new Date(); var y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1; return ('00' + (y % 1000)).slice(-3); }
	var CODE = yearCode();
	document.querySelectorAll('.bw-ref-example').forEach(function (e) { e.textContent = CODE + '.0001'; });
	ref.setAttribute('placeholder', CODE + '.0001');
	function refProblem(v) {
		if (!v) return 'Please enter your reference number.';
		if (!/^\d{3}\.\d{4}$/.test(v)) return 'The reference number must be three numbers, a full stop, then four numbers, for example ' + CODE + '.0001.';
		if (v.slice(0, 3) !== CODE) return 'Reference numbers for this year start with ' + CODE + '. Please check the number we sent you, or email Privatework.W91029@wales.nhs.uk.';
		if (v.slice(4) === '0000') return 'This is not a valid reference number.';
		return '';
	}
	function checkRef() {
		var v = ref.value.trim(), problem = refProblem(v), ok = !problem;
		refErr.hidden = ok; ref.setAttribute('aria-invalid', ok ? 'false' : 'true');
		var et = $('bw-ref-error-text'); if (et && problem) et.textContent = problem;
		return ok ? v : null;
	}
	ref.addEventListener('input', function () {
		if (!refErr.hidden) checkRef();
		try { localStorage.setItem('bw-ref', ref.value.trim()); } catch (e) {}
		updatePay();
	});
	ref.addEventListener('blur', function () { if (ref.value.trim()) checkRef(); });

	// The Pay button only works once the basket has something in it AND a valid reference number is entered
	function refValid() { return !refProblem(ref.value.trim()); }
	function updatePay() {
		var hasItems = Object.keys(basket).some(function (i) { return SERVICES[i] && basket[i] > 0; });
		var ready = hasItems && refValid();
		payBtn.disabled = !ready;
		var hint = $('bw-pay-hint');
		if (hint) hint.textContent = !hasItems ? 'Add a service to your basket to pay.' : (!refValid() ? 'Enter a valid reference number (for example ' + CODE + '.0001) to pay.' : '');
	}

	function link(i, r) { var u = SERVICES[i].link; return u + (u.indexOf('?') < 0 ? '?' : '&') + 'client_reference_id=' + encodeURIComponent(r.replace('.', '-')); }

	payBtn.addEventListener('click', function () {
		var r = checkRef(); if (!r || payBtn.disabled) { ref.focus(); return; }
		var keys = Object.keys(basket).filter(function (i) { return SERVICES[i] && basket[i] > 0; });
		if (keys.length === 1 && basket[keys[0]] === 1) { location.href = link(keys[0], r); return; }
		// More than one item: one Stripe payment per service
		steps.innerHTML = '<p><strong>Your basket has ' + keys.length + (keys.length > 1 ? ' different services' : ' service') +
			'.</strong> Please pay for each one below. Each opens Stripe’s secure payment page in a new tab.' +
			(keys.some(function (i) { return basket[i] > 1; }) ? ' Where you need more than one, change the quantity on the Stripe page.' : '') + '</p><ol>' +
			keys.map(function (i) {
				var q = basket[i];
				return '<li><a class="bw-pay-link" href="' + esc(link(i, r)) + '" target="_blank" rel="noopener">Pay for ' + esc(SERVICES[i].name) +
					(q > 1 ? ' (quantity ' + q + ')' : '') + ' &ndash; ' + money(SERVICES[i].price * q) + '</a></li>';
			}).join('') + '</ol><p>When you have paid for everything, <button type="button" class="bw-link-btn" id="bw-clear">empty your basket</button>.</p>';
		steps.hidden = false; steps.querySelector('a').focus();
		$('bw-clear').addEventListener('click', function () { basket = {}; save(); render(); say('Basket emptied.'); });
		steps.querySelectorAll('.bw-pay-link').forEach(function (a) { a.addEventListener('click', function () { a.classList.add('bw-paid-step'); }); });
	});

	render();
})();
