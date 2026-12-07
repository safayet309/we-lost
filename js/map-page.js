/* map-page.js — 3D district map (MapLibre GL, no map tiles needed)
   Needs:  data/bangladesh-districts.json  (64 districts, GeoJSON)
   Each district rises in height and darkens with the number of people remembered. */
(function () {
  'use strict';

  var GEOJSON_URL = 'data/bangladesh-districts.json';

  // Property that holds the district name inside the GeoJSON (first match wins)
  var NAME_FIELDS = ['adm2_name', 'ADM2_EN', 'shapeName', 'NAME_2', 'District', 'district', 'DISTRICT', 'ADM2_NAME', 'name', 'Name'];

  // Different spellings of the same district
  var ALIASES = {
    chapainababganj: 'chapainawabganj',
    chittagong: 'chattogram', comilla: 'cumilla', barisal: 'barishal', bogra: 'bogura',
    jessore: 'jashore', nawabganj: 'chapainawabganj', chapainawabganj: 'chapainawabganj',
    chapai: 'chapainawabganj', brahamanbaria: 'brahmanbaria', jhalokati: 'jhalakathi',
    jhalokathi: 'jhalakathi', maulvibazar: 'moulvibazar', netrokona: 'netrakona',
    narsingdi: 'narsinghdi', lakshmipur: 'laxmipur', joypurhat: 'jaipurhat',
    khagrachhari: 'khagrachari', coxbazar: 'coxsbazar', kishorganj: 'kishoreganj',
    munshigonj: 'munshiganj', narayangonj: 'narayanganj', nawabgonj: 'chapainawabganj',
    gopalgonj: 'gopalganj', habigonj: 'habiganj', sunamgonj: 'sunamganj',
    sirajgonj: 'sirajganj', maulvibazar2: 'moulvibazar'
  };

  // Bangla district names (spaces removed) -> same key as the English name
  var BN = {
    'বাগেরহাট': 'bagerhat', 'বান্দরবান': 'bandarban', 'বরগুনা': 'barguna', 'বরিশাল': 'barishal',
    'ভোলা': 'bhola', 'বগুড়া': 'bogura', 'ব্রাহ্মণবাড়িয়া': 'brahmanbaria', 'চাঁদপুর': 'chandpur',
    'চাঁপাইনবাবগঞ্জ': 'chapainawabganj', 'চট্টগ্রাম': 'chattogram', 'চুয়াডাঙ্গা': 'chuadanga',
    'কক্সবাজার': 'coxsbazar', 'কুমিল্লা': 'cumilla', 'ঢাকা': 'dhaka', 'দিনাজপুর': 'dinajpur',
    'ফরিদপুর': 'faridpur', 'ফেনী': 'feni', 'গাইবান্ধা': 'gaibandha', 'গাজীপুর': 'gazipur',
    'গোপালগঞ্জ': 'gopalganj', 'হবিগঞ্জ': 'habiganj', 'জামালপুর': 'jamalpur', 'যশোর': 'jashore',
    'ঝালকাঠি': 'jhalakathi', 'ঝিনাইদহ': 'jhenaidah', 'জয়পুরহাট': 'jaipurhat', 'খাগড়াছড়ি': 'khagrachari',
    'খুলনা': 'khulna', 'কিশোরগঞ্জ': 'kishoreganj', 'কুড়িগ্রাম': 'kurigram', 'কুষ্টিয়া': 'kushtia',
    'লক্ষ্মীপুর': 'laxmipur', 'লালমনিরহাট': 'lalmonirhat', 'মাদারীপুর': 'madaripur', 'মাগুরা': 'magura',
    'মানিকগঞ্জ': 'manikganj', 'মেহেরপুর': 'meherpur', 'মৌলভীবাজার': 'moulvibazar', 'মুন্সিগঞ্জ': 'munshiganj',
    'ময়মনসিংহ': 'mymensingh', 'নওগাঁ': 'naogaon', 'নড়াইল': 'narail', 'নারায়ণগঞ্জ': 'narayanganj',
    'নরসিংদী': 'narsinghdi', 'নাটোর': 'natore', 'নেত্রকোণা': 'netrakona', 'নেত্রকোনা': 'netrakona',
    'নীলফামারী': 'nilphamari', 'নীলফামারি': 'nilphamari', 'নোয়াখালী': 'noakhali', 'পাবনা': 'pabna',
    'পঞ্চগড়': 'panchagarh', 'পটুয়াখালী': 'patuakhali', 'পিরোজপুর': 'pirojpur', 'রাজবাড়ী': 'rajbari',
    'রাজশাহী': 'rajshahi', 'রাঙ্গামাটি': 'rangamati', 'রাঙামাটি': 'rangamati', 'রংপুর': 'rangpur',
    'সাতক্ষীরা': 'satkhira', 'শরীয়তপুর': 'shariatpur', 'শেরপুর': 'sherpur', 'সিরাজগঞ্জ': 'sirajganj',
    'সুনামগঞ্জ': 'sunamganj', 'সিলেট': 'sylhet', 'টাঙ্গাইল': 'tangail', 'ঠাকুরগাঁও': 'thakurgaon'
  };

  var STOPS = ['#F1D9D4', '#E5A89E', '#D6685F', '#C62828', '#8E1B1B'];
  var NONE_COLOR = '#E4E1DA';
  var HOVER_COLOR = '#2E5B87';
  var SELECTED_COLOR = '#183653';
  var MAX_HEIGHT = 55000;               // metres, for the highest district
  var HOME = { center: [90.35, 23.75], zoom: 6.1, pitch: 58, bearing: -18 };
  var TOP = { center: [90.35, 23.75], zoom: 6.1, pitch: 0, bearing: 0 };

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var statusEl = document.getElementById('map-status');
  var layoutEl = document.getElementById('map-layout');
  if (!layoutEl) return;

  var map, popup, hoverKey = null, selectedKey = null, rotating = false, rafId = null;
  var geo, byKey = {}, recordsByKey = {}, maxCount = 0, unmatched = [];

  /* ---------- helpers ---------- */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function canon(name) {
    var bn = String(name || '').replace(/[\s\u200c\u200d]+/g, '').replace(/জেলা$/, '');
    if (BN[bn]) return BN[bn];

    var k = String(name || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z]/g, '')
      .replace(/(district|zilla|zila)$/, '');
    return ALIASES[k] || k;
  }

  function featureName(props) {
    for (var i = 0; i < NAME_FIELDS.length; i++) {
      if (props && props[NAME_FIELDS[i]]) return String(props[NAME_FIELDS[i]]);
    }
    for (var key in props) {
      if (typeof props[key] === 'string' && props[key]) return props[key];
    }
    return '';
  }

  function colorFor(count) {
    if (!count) return NONE_COLOR;
    var t = maxCount > 1 ? (count - 1) / (maxCount - 1) : 1;
    return STOPS[Math.min(STOPS.length - 1, Math.floor(t * STOPS.length))];
  }

  function heightFor(count) {
    return count ? 4000 + (count / maxCount) * MAX_HEIGHT : 1500;
  }

  function bboxOf(geometry) {
    var b = [Infinity, Infinity, -Infinity, -Infinity];
    (function walk(c) {
      if (typeof c[0] === 'number') {
        if (c[0] < b[0]) b[0] = c[0];
        if (c[1] < b[1]) b[1] = c[1];
        if (c[0] > b[2]) b[2] = c[0];
        if (c[1] > b[3]) b[3] = c[1];
      } else {
        c.forEach(walk);
      }
    })(geometry.coordinates);
    return b;
  }

  function fail(text) {
    statusEl.textContent = text;
    statusEl.hidden = false;
    layoutEl.hidden = true;
  }

  /* ---------- prepare data ---------- */
  function prepare(records, geojson) {
    geo = geojson;

    records.forEach(function (r) {
      var key = canon(r.district);
      if (!key) {
        if (r.district) unmatched.push(String(r.district));
        return;
      }
      (recordsByKey[key] = recordsByKey[key] || []).push(r);
    });

    Object.keys(recordsByKey).forEach(function (k) {
      if (recordsByKey[k].length > maxCount) maxCount = recordsByKey[k].length;
    });

    geo.features.forEach(function (f) {
      var name = featureName(f.properties);
      var key = canon(name);
      var count = (recordsByKey[key] || []).length;
      f.properties = {
        _name: name, _key: key, _count: count,
        _color: colorFor(count), _h: heightFor(count)
      };
      byKey[key] = f;
    });

    Object.keys(recordsByKey).forEach(function (k) {
      if (!byKey[k]) {
        unmatched.push(String(recordsByKey[k][0].district));
        console.warn('We Lost map: no map area matches the district "' + recordsByKey[k][0].district + '".');
      }
    });
  }

  /* ---------- side panel and list ---------- */
  function buildLegend() {
    var box = document.getElementById('map-legend');
    box.appendChild(document.createTextNode('Fewer'));
    STOPS.forEach(function (c) {
      var sw = el('span', 'map-legend__swatch');
      sw.style.background = c;
      box.appendChild(sw);
    });
    box.appendChild(document.createTextNode('More'));
  }

  function buildRank() {
    var list = document.getElementById('map-rank');
    var rows = Object.keys(recordsByKey)
      .filter(function (k) { return byKey[k]; })
      .sort(function (a, b) {
        return recordsByKey[b].length - recordsByKey[a].length || (a < b ? -1 : 1);
      });

    if (!rows.length) {
      list.appendChild(el('li', 'map-panel__count', 'No districts to show yet.'));
      return;
    }

    rows.forEach(function (k) {
      var li = el('li');
      var btn = el('button', 'map-rank__btn');
      btn.type = 'button';
      btn.setAttribute('data-key', k);
      btn.appendChild(el('span', '', byKey[k].properties._name));
      btn.appendChild(el('span', 'map-rank__num', recordsByKey[k].length));
      btn.addEventListener('click', function () { select(k, true); });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function showPanel(key) {
    var f = byKey[key];
    var people = recordsByKey[key] || [];
    var title = document.getElementById('panel-title');
    var count = document.getElementById('panel-count');
    var ul = document.getElementById('panel-people');

    title.textContent = f.properties._name;
    count.textContent = '';
    var strong = el('strong', '', people.length);
    count.appendChild(strong);
    count.appendChild(document.createTextNode(people.length === 1 ? ' person remembered' : ' people remembered'));

    ul.textContent = '';
    people.slice(0, 50).forEach(function (r) {
      var li = el('li');
      var a = el('a');
      a.href = WeLostData.detailUrl(r.slug);
      a.appendChild(document.createTextNode(r.full_name));
      a.appendChild(el('small', '', WeLostData.formatDate(r.death_date)));
      li.appendChild(a);
      ul.appendChild(li);
    });
    if (people.length > 50) {
      ul.appendChild(el('li', 'map-panel__count', 'and ' + (people.length - 50) + ' more'));
    }

    document.querySelectorAll('.map-rank__btn').forEach(function (b) {
      b.setAttribute('aria-current', b.getAttribute('data-key') === key ? 'true' : 'false');
    });
  }

  function select(key, fly) {
    if (!byKey[key]) return;
    if (selectedKey) map.setFeatureState({ source: 'districts', id: selectedKey }, { selected: false });
    selectedKey = key;
    map.setFeatureState({ source: 'districts', id: key }, { selected: true });
    showPanel(key);

    if (fly) {
      var b = bboxOf(byKey[key].geometry);
      map.fitBounds([[b[0], b[1]], [b[2], b[3]]], {
        padding: 80, maxZoom: 8.2, pitch: 58,
        duration: reduceMotion ? 0 : 1400
      });
    }
  }

  /* ---------- map ---------- */
  function setGrow(g) {
    map.setPaintProperty('districts-3d', 'fill-extrusion-height', ['*', ['get', '_h'], g]);
  }

  function intro() {
    if (reduceMotion) { setGrow(1); map.jumpTo(HOME); return; }

    setGrow(0.001);
    map.easeTo({ center: HOME.center, zoom: HOME.zoom, pitch: HOME.pitch, bearing: HOME.bearing, duration: 2600 });

    var start = null;
    function step(now) {
      if (start === null) start = now + 500;       // small pause before rising
      var t = Math.max(0, Math.min((now - start) / 2200, 1));
      var eased = 1 - Math.pow(1 - t, 3);
      setGrow(Math.max(eased, 0.001));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function tipFor(f) {
    var box = el('div');
    box.appendChild(el('span', 'map-tip__name', f.properties._name));
    var n = f.properties._count;
    box.appendChild(el('span', 'map-tip__count', n + (n === 1 ? ' person remembered' : ' people remembered')));
    return box;
  }

  function setHover(key) {
    if (hoverKey === key) return;
    if (hoverKey) map.setFeatureState({ source: 'districts', id: hoverKey }, { hover: false });
    hoverKey = key;
    if (key) map.setFeatureState({ source: 'districts', id: key }, { hover: true });
  }

  function rotateLoop() {
    if (!rotating) return;
    map.setBearing(map.getBearing() + 0.12);
    rafId = requestAnimationFrame(rotateLoop);
  }

  function setRotating(on) {
    rotating = on;
    document.getElementById('btn-rotate').setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) rotateLoop(); else if (rafId) cancelAnimationFrame(rafId);
  }

  function startMap() {
    map = new maplibregl.Map({
      container: 'map',
      style: {
        version: 8,
        sources: {},
        layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#F7F5F0' } }]
      },
      center: TOP.center, zoom: 5.4, pitch: 0, bearing: 0,
      minZoom: 5, maxZoom: 9.5, maxPitch: 75,
      attributionControl: false
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
    popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12 });

    map.on('load', function () {
      map.addSource('districts', { type: 'geojson', data: geo, promoteId: '_key' });

      map.addLayer({
        id: 'districts-lines', type: 'line', source: 'districts',
        paint: { 'line-color': '#FFFDFC', 'line-width': 0.8, 'line-opacity': 0.9 }
      });

      map.addLayer({
        id: 'districts-3d', type: 'fill-extrusion', source: 'districts',
        paint: {
          'fill-extrusion-color': [
            'case',
            ['boolean', ['feature-state', 'selected'], false], SELECTED_COLOR,
            ['boolean', ['feature-state', 'hover'], false], HOVER_COLOR,
            ['get', '_color']
          ],
          'fill-extrusion-height': ['*', ['get', '_h'], 0.001],
          'fill-extrusion-base': 0,
          'fill-extrusion-opacity': 0.94
        }
      });

      map.on('mousemove', 'districts-3d', function (e) {
        if (!e.features.length) return;
        var f = e.features[0];
        map.getCanvas().style.cursor = 'pointer';
        setHover(f.properties._key);
        popup.setLngLat(e.lngLat).setDOMContent(tipFor(f)).addTo(map);
      });

      map.on('mouseleave', 'districts-3d', function () {
        map.getCanvas().style.cursor = '';
        setHover(null);
        popup.remove();
      });

      map.on('click', 'districts-3d', function (e) {
        if (e.features.length) select(e.features[0].properties._key, false);
      });

      map.on('dragstart', function () { if (rotating) setRotating(false); });

      statusEl.hidden = true;
      layoutEl.hidden = false;
      map.resize();
      intro();
    });
  }

  function showUnmatched() {
    if (!unmatched.length) return;
    var names = unmatched.filter(function (n, i) { return unmatched.indexOf(n) === i; });
    var note = el('p', 'map-status',
      'Some records could not be placed on the map because the district name was not recognised: ' +
      names.join(', ') + '. Please check the spelling of the district in the admin panel.');
    layoutEl.parentNode.insertBefore(note, layoutEl);
  }

  /* ---------- buttons ---------- */
  function bindButtons() {
    document.getElementById('btn-reset').addEventListener('click', function () {
      setRotating(false);
      map.easeTo({ center: HOME.center, zoom: HOME.zoom, pitch: HOME.pitch, bearing: HOME.bearing, duration: reduceMotion ? 0 : 1200 });
    });
    document.getElementById('btn-top').addEventListener('click', function () {
      setRotating(false);
      map.easeTo({ center: TOP.center, zoom: TOP.zoom, pitch: 0, bearing: 0, duration: reduceMotion ? 0 : 1200 });
    });
    document.getElementById('btn-rotate').addEventListener('click', function () {
      setRotating(!rotating);
    });
  }

  /* ---------- start ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    if (typeof WeLostData === 'undefined') { fail('The map could not be loaded.'); return; }
    if (!window.maplibregl) { fail('The map library could not be loaded. Check your internet connection.'); return; }

    Promise.all([
      WeLostData.getAll(),
      fetch(GEOJSON_URL).then(function (res) {
        if (!res.ok) throw new Error('District boundary file not found (' + res.status + '): ' + GEOJSON_URL);
        return res.json();
      })
    ])
      .then(function (results) {
        if (!results[1] || !Array.isArray(results[1].features)) {
          throw new Error('The district boundary file is not valid GeoJSON.');
        }
        prepare(results[0], results[1]);
        buildLegend();
        buildRank();
        bindButtons();
        showUnmatched();
        startMap();
      })
      .catch(function (err) {
        console.warn('We Lost: could not build the map.', err);
        fail('The map could not be loaded. Make sure data/bangladesh-districts.json exists, and run the site with Live Server.');
      });
  });
})();
