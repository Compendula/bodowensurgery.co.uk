/* Bodowen Surgery: "Cymraeg" button – opens the current page translated into Welsh
   by Google Translate, and offers "English" to go back when a translated page is shown. */
(function () {
	var link = document.getElementById('bw-translate');
	if (!link) return;
	var SITE = 'www.bodowensurgery.co.uk';
	var PROXY = '.translate.goog';
	var host = location.hostname;
	var path = location.pathname + location.hash;

	if (host.slice(-PROXY.length) === PROXY) {
		// Already viewing the Welsh translation: link back to the English page
		link.textContent = 'English';
		link.setAttribute('lang', 'en');
		link.setAttribute('hreflang', 'en');
		link.title = 'Back to the English page';
		link.href = 'https://' + SITE + location.pathname + location.hash;
		return;
	}

	// The real site's address, even when the page is opened from a test copy
	var realHost = (location.protocol.indexOf('http') === 0 && host.indexOf('.') > 0) ? host : SITE;
	if (location.protocol.indexOf('http') !== 0) path = '/' + location.pathname.split('/').pop() + location.hash;
	var proxyHost = realHost.replace(/-/g, '--').replace(/\./g, '-') + PROXY;
	link.href = 'https://' + proxyHost + path.replace(/#.*$/, '') +
		'?_x_tr_sl=en&_x_tr_tl=cy&_x_tr_hl=cy' + (location.hash || '');
})();
