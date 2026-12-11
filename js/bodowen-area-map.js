/* Bodowen Surgery: practice area map.
   Draws the practice boundary, the towns and villages inside it, and the nearby places that are not included.
   Uses Leaflet with OpenStreetMap; if Leaflet cannot load, draws a simple outline map instead.
   The boundary is approximate and for guidance only. */
(function () {
	var AREA = {"boundary":[[53.32876,-3.28242],[53.32621,-3.27646],[53.3239,-3.27114],[53.3218,-3.26648],[53.31993,-3.26247],[53.31829,-3.25912],[53.31686,-3.25641],[53.31566,-3.25436],[53.31469,-3.25296],[53.31393,-3.25221],[53.313,-3.25085],[53.31187,-3.24886],[53.31057,-3.24626],[53.30908,-3.24304],[53.30741,-3.23921],[53.30555,-3.23475],[53.30351,-3.22968],[53.30129,-3.22399],[53.29917,-3.21873],[53.29717,-3.21391],[53.29527,-3.20951],[53.29349,-3.20555],[53.29181,-3.20201],[53.29025,-3.19891],[53.28879,-3.19625],[53.28744,-3.19401],[53.28612,-3.19208],[53.28481,-3.19045],[53.28352,-3.18913],[53.28224,-3.18812],[53.28099,-3.18741],[53.27975,-3.18702],[53.27854,-3.18692],[53.27734,-3.18713],[53.2761,-3.18752],[53.27481,-3.18809],[53.27348,-3.18883],[53.27211,-3.18975],[53.2707,-3.19084],[53.26924,-3.19211],[53.26774,-3.19355],[53.2662,-3.19517],[53.26459,-3.19643],[53.26292,-3.19732],[53.26118,-3.19784],[53.25938,-3.198],[53.25751,-3.19779],[53.25558,-3.19722],[53.25358,-3.19629],[53.25152,-3.19498],[53.24949,-3.19367],[53.24747,-3.19236],[53.24547,-3.19103],[53.2435,-3.18969],[53.24154,-3.18835],[53.23961,-3.18699],[53.2377,-3.18563],[53.2358,-3.18426],[53.23376,-3.1829],[53.23156,-3.18154],[53.22921,-3.18019],[53.2267,-3.17885],[53.22404,-3.17751],[53.22122,-3.17619],[53.21825,-3.17487],[53.21513,-3.17355],[53.21229,-3.17295],[53.20972,-3.17304],[53.20744,-3.17385],[53.20544,-3.17536],[53.20372,-3.17758],[53.20228,-3.1805],[53.20112,-3.18413],[53.20025,-3.18846],[53.199,-3.19274],[53.19739,-3.19696],[53.19541,-3.20113],[53.19306,-3.20524],[53.19034,-3.2093],[53.18726,-3.2133],[53.18381,-3.21725],[53.17999,-3.22114],[53.17737,-3.22491],[53.17593,-3.22856],[53.1757,-3.23208],[53.17665,-3.23547],[53.1788,-3.23875],[53.18214,-3.2419],[53.18667,-3.24493],[53.1924,-3.24783],[53.19775,-3.25137],[53.20273,-3.25554],[53.20735,-3.26034],[53.21158,-3.26578],[53.21545,-3.27185],[53.21895,-3.27856],[53.22207,-3.2859],[53.22483,-3.29387],[53.22739,-3.3002],[53.22975,-3.30489],[53.23192,-3.30795],[53.2339,-3.30936],[53.23569,-3.30914],[53.23728,-3.30727],[53.23867,-3.30377],[53.23988,-3.29863],[53.24146,-3.29438],[53.24344,-3.29102],[53.24579,-3.28857],[53.24853,-3.28701],[53.25166,-3.28634],[53.25517,-3.28657],[53.25906,-3.28769],[53.26334,-3.28971],[53.26735,-3.29207],[53.27111,-3.29478],[53.27459,-3.29782],[53.27782,-3.30122],[53.28078,-3.30495],[53.28348,-3.30903],[53.28591,-3.31345],[53.28808,-3.31821],[53.29015,-3.32321],[53.29212,-3.32845],[53.29398,-3.33392],[53.29575,-3.33963],[53.29741,-3.34557],[53.29897,-3.35174],[53.30044,-3.35816],[53.3018,-3.3648],[53.30312,-3.37009],[53.30442,-3.37401],[53.30568,-3.37656],[53.30691,-3.37775],[53.30811,-3.37758],[53.30928,-3.37604],[53.31042,-3.37313],[53.31152,-3.36886],[53.31267,-3.36514],[53.31387,-3.36195],[53.31512,-3.35929],[53.31641,-3.35718],[53.31775,-3.35561],[53.31915,-3.35457],[53.32059,-3.35407],[53.32207,-3.35412],[53.32344,-3.35349],[53.3247,-3.35219],[53.32583,-3.35021],[53.32685,-3.34757],[53.32776,-3.34425],[53.32854,-3.34027],[53.32921,-3.33561],[53.32976,-3.33028],[53.33034,-3.32549],[53.33094,-3.32123],[53.33156,-3.31751],[53.33221,-3.31432],[53.33288,-3.31167],[53.33358,-3.30956],[53.3343,-3.30798],[53.33504,-3.30694],[53.33538,-3.30529],[53.3353,-3.30301],[53.33481,-3.30013],[53.33391,-3.29662],[53.33261,-3.2925],[53.33089,-3.28777]],"in":[["Afonwen",53.234105,-3.306762],["Axton",53.311145,-3.344042],["Bagillt (west of Welston)",53.2745,-3.1935],["Berthengam",53.308232,-3.323238],["Bryn Celyn",53.28057,-3.22006],["Brynford",53.26069,-3.22999],["Calcoed",53.25692,-3.24637],["Carmel",53.281479,-3.259795],["Cilcain",53.1775,-3.232204],["Ffynnongroew (excluding Tan Lan)",53.33095,-3.30108],["Gorsedd",53.281271,-3.272907],["Greenfield",53.28876,-3.20979],["Halkyn",53.227206,-3.18867],["Hendre",53.200854,-3.208691],["Holway",53.278861,-3.238355],["Holywell",53.273374,-3.221774],["Lixwm",53.230932,-3.247142],["Llanasa",53.32238,-3.34436],["Lloc",53.28054,-3.290749],["Maes Pennant",53.30715,-3.25683],["Milwr",53.262039,-3.212065],["Moel y Crio",53.21871,-3.20332],["Mostyn",53.31338,-3.26302],["Mynydd Llan",53.24224,-3.27441],["Nannerch",53.21644,-3.24968],["Pantasaph",53.27477,-3.25888],["Pen y Ffordd",53.32641,-3.30545],["Pentre Halkyn",53.24212,-3.19948],["Rhes y Cae",53.22844,-3.21857],["Rhewl",53.31144,-3.27647],["Rhosesmor",53.20727,-3.17904],["Sarn",53.30096,-3.33018],["Trelawnyd",53.30685,-3.36638],["Trelogan",53.31093,-3.32299],["Walwen (nr Bagillt)",53.28084,-3.19307],["Walwen (nr Trelogan)",53.30547,-3.32882],["Whitford",53.293775,-3.279924],["Ysceifiog",53.23327,-3.27265]],"out":[["Flint",53.248264,-3.136557],["Bagillt (east of Welston)",53.269032,-3.171656],["Caerwys",53.246216,-3.30743],["Flint Mountain",53.222885,-3.144303],["Tan Lan (Ffynnongroew)",53.33786,-3.32682],["Pantymwyn",53.17282,-3.20802],["Rhydymwyn",53.19275,-3.19212]],"surgery":["Bodowen Surgery",53.27045,-3.217596]};
	var box = document.getElementById('bw-area-map');
	if (!box) return;
	var short = function (n) { return n.replace(/\s*\(.*\)$/, ''); };

	function leafletMap() {
		var L = window.L;
		var map = L.map(box, { scrollWheelZoom: false, tap: true });
		L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
			maxZoom: 18,
			attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
		}).addTo(map);
		var area = L.polygon(AREA.boundary, { color: '#0B3C5D', weight: 3, fillColor: '#1A76D1', fillOpacity: 0.12 }).addTo(map);
		AREA['in'].forEach(function (p) {
			L.circleMarker([p[1], p[2]], { radius: 6, color: '#fff', weight: 2, fillColor: '#1A76D1', fillOpacity: 1 })
				.bindTooltip(short(p[0]), { permanent: true, direction: 'right', offset: [6, 0], className: 'bw-map-label' })
				.bindPopup('<strong>' + p[0] + '</strong><br>Inside our practice area').addTo(map);
		});
		AREA.out.forEach(function (p) {
			L.circleMarker([p[1], p[2]], { radius: 6, color: '#C62828', weight: 3, fillColor: '#fff', fillOpacity: 1 })
				.bindTooltip(p[0], { permanent: true, direction: 'right', offset: [6, 0], className: 'bw-map-label bw-map-label-out' })
				.bindPopup('<strong>' + p[0] + '</strong><br>Not in our practice area').addTo(map);
		});
		var s = AREA.surgery;
		L.marker([s[1], s[2]], { title: s[0], alt: s[0] }).addTo(map)
			.bindTooltip(s[0], { permanent: true, direction: 'top', offset: [-15, -12], className: 'bw-map-label bw-map-label-surgery' });
		map.fitBounds(area.getBounds(), { padding: [20, 20] });
		// Names get crowded when zoomed out: show them from zoom 12
		function labels() { box.classList.toggle('bw-map-labels-off', map.getZoom() < 12); }
		map.on('zoomend', labels); labels();
		// Let the page scroll normally until the person clicks the map
		map.on('click', function () { map.scrollWheelZoom.enable(); });
		map.on('mouseout', function () { map.scrollWheelZoom.disable(); });
	}

	function outlineMap() {
		// Fallback: a plain outline drawing, no background map
		var lat0 = 53.26, k = Math.cos(lat0 * Math.PI / 180), all = AREA.boundary.concat(AREA.out.map(function (p) { return [p[1], p[2]]; }));
		var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
		all.forEach(function (c) { var x = c[1] * k, y = -c[0]; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
		var W = 800, pad = 30, padR = 170, sc = (W - pad - padR) / (maxX - minX), H = Math.round((maxY - minY) * sc + 2 * pad);
		var P = function (la, lo) { return [((lo * k - minX) * sc + pad).toFixed(1), ((-la - minY) * sc + pad).toFixed(1)]; };
		var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Outline map of the Bodowen Surgery practice area" style="width:100%;height:auto;display:block;background:#F4F8FC">';
		svg += '<polygon points="' + AREA.boundary.map(function (c) { return P(c[0], c[1]).join(','); }).join(' ') + '" fill="rgba(26,118,209,.12)" stroke="#0B3C5D" stroke-width="3"/>';
		AREA['in'].forEach(function (p) { var q = P(p[1], p[2]); svg += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="5" fill="#1A76D1" stroke="#fff" stroke-width="2"/><text x="' + (+q[0] + 8) + '" y="' + (+q[1] + 4) + '" font-size="12" fill="#0B3C5D">' + short(p[0]) + '</text>'; });
		AREA.out.forEach(function (p) { var q = P(p[1], p[2]); svg += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="5" fill="#fff" stroke="#C62828" stroke-width="3"/><text x="' + (+q[0] + 8) + '" y="' + (+q[1] + 4) + '" font-size="12" fill="#C62828">' + p[0] + '</text>'; });
		var s = AREA.surgery, q = P(s[1], s[2]);
		svg += '<rect x="' + (q[0] - 6) + '" y="' + (q[1] - 6) + '" width="12" height="12" fill="#0B3C5D"/><text x="' + (+q[0] + 10) + '" y="' + (+q[1] + 18) + '" font-size="13" font-weight="700" fill="#0B3C5D">Bodowen Surgery</text></svg>';
		box.innerHTML = svg; box.classList.add('bw-area-map-fallback');
	}

	function start() { try { if (window.L && window.L.map) leafletMap(); else outlineMap(); } catch (e) { box.innerHTML = ''; outlineMap(); } }
	if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
