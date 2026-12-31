/* Bodowen Surgery: the open / closed line in the home page banner.
   Works in UK time whatever the visitor's device is set to. Update the dates below each year:
   after LAST_DATE the line hides itself rather than risk being wrong. */
(function () {
	var LAST_DATE = '2027-12-23';
	// closed all day (bank holidays in Wales)
	var CLOSED = ['2026-12-25', '2026-12-28', '2027-01-01', '2027-03-26', '2027-03-29', '2027-05-03', '2027-05-31', '2027-08-30'];
	// normal weekday, then days with different hours: [from, to, state] in minutes after midnight
	var NORMAL = [[480, 1080, 'open'], [1080, 1110, 'emergency']];
	var EVE = [[480, 750, 'open'], [750, 930, 'phones'], [930, 1110, 'emergency']];
	var TRAINING = [[480, 780, 'open'], [780, 1020, 'training'], [1020, 1080, 'open'], [1080, 1110, 'emergency']];
	var SPECIAL = { '2026-12-24': EVE, '2026-12-31': EVE, '2027-02-25': TRAINING, '2027-09-08': TRAINING };

	var el = document.getElementById('bw-open-status');
	if (!el || !window.Intl) return;
	var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

	function hours(iso) {
		var d = new Date(iso + 'T12:00:00Z').getUTCDay();
		if (d === 0 || d === 6 || CLOSED.indexOf(iso) > -1) return [];
		return SPECIAL[iso] || NORMAL;
	}
	function clock(m) { var h = Math.floor(m / 60), n = m % 60; return (h % 12 || 12) + '.' + (n < 10 ? '0' : '') + n + (h < 12 ? 'am' : 'pm'); }
	function plus(iso, n) { var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
	function reopens(iso, mins) {
		if (hours(iso).length && mins < 480) return 'We open at 8.00am today.';
		for (var i = 1; i < 12; i++) {
			var day = plus(iso, i);
			if (hours(day).length) return 'We open again ' + (i === 1 ? 'tomorrow' : 'on ' + new Date(day + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' })) + ' at 8.00am.';
		}
		return '';
	}
	function update() {
		var p = {}; fmt.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
		var iso = p.year + '-' + p.month + '-' + p.day, mins = +p.hour * 60 + +p.minute;
		if (iso > LAST_DATE) { el.hidden = true; return; }
		var now = hours(iso).filter(function (h) { return mins >= h[0] && mins < h[1]; })[0];
		var state = now ? now[2] : 'closed', until = now ? clock(now[1]) : '';
		var text = {
			open: '<strong>Open now</strong> until ' + until,
			phones: '<strong>Telephones only</strong> until ' + until + '. Our doors are closed.',
			emergency: '<strong>Emergencies only</strong> until ' + until,
			training: '<strong>Closed for staff training</strong> until ' + until + '. For urgent help, call 111.',
			closed: '<strong>Closed now.</strong> For urgent help, call 111. ' + reopens(iso, mins)
		}[state];
		el.setAttribute('data-state', state);
		var t = el.querySelector('.bw-status-text');
		if (t.innerHTML !== text) t.innerHTML = text;
		el.hidden = false;
	}
	update();
	setInterval(update, 30000);
	document.addEventListener('visibilitychange', function () { if (!document.hidden) update(); });
})();
