/**
 * Jingle Paws game logic: "Which cat are you today?"
 * Uses CATMAS_ORDER / CATMAS_CATS / CATMAS_DAYS from catmas-data.js (English)
 * and CATMAS_EL from catmas-data-el.js (Greek).
 * Progress and the chosen language are saved in this browser (localStorage), no server needed.
 *
 * Testing: add ?day=N to the address (e.g. index.html?day=31) to pretend it is December N.
 * Reset: add ?reset to the address once.
 */
;(function(window) {
	'use strict';

	var STORE_KEY = 'catmandu.v1';
	var LANG_KEY = 'catmandu.lang';
	var TOTAL_DAYS = CATMAS_DAYS.length;

	// ---------- language ----------
	// Every piece of interface text, in both languages. {n}, {t}, {name} are filled in.
	var TEXT = {
		en: {
			tagline: 'Cat Family Game',
			welcome: 'Welcome',
			howTo: 'How to play',
			rulesTitle: 'Which cat are you today?',
			rules: [
				'A new box opens every day, from December 1 to December 31.',
				'Each box asks 3 Christmas questions. Pick the answer that sounds most like you.',
				'Your answers decide which of our 7 cats you are that day.',
				'Missed a day? Earlier boxes stay open, so you can catch up.',
				'On December 31, all your answers together reveal which cat you really are.'
			],
			cont: 'Continue',
			meet: 'Meet the cats',
			meetTitle: 'Which one will you be?',
			back: 'Back',
			begin: 'Begin',
			question: 'Question {n} of {t}',
			today: 'Today you are...',
			tonight: 'Tonight you are...',
			after1: 'After 1 day of Jingle Paws, your cat is...',
			afterN: 'After {n} days of Jingle Paws, your cat is...',
			soFar: 'Your month so far ({n} of {t} days)',
			hint: 'Come back every day. On December 31 you find out which cat you really are.',
			thanks: 'Happy New Year from Tuco, Tertel, Pritsos, Zifio, Gkri, Mavro and Mum! 🐾',
			date: 'December {n}',
			opens: 'Opens on December {n}',
			youWere: 'You were {name}'
		},
		el: {
			tagline: 'Ένα παιχνίδι της γατίσιας οικογένειας',
			welcome: 'Καλώς ήρθες',
			howTo: 'Πώς παίζεται',
			rulesTitle: 'Ποια γάτα είσαι σήμερα;',
			rules: [
				'Κάθε μέρα ανοίγει ένα καινούργιο κουτί, από την 1η έως τις 31 Δεκεμβρίου.',
				'Κάθε κουτί έχει 3 χριστουγεννιάτικες ερωτήσεις. Διάλεξε την απάντηση που σου μοιάζει περισσότερο.',
				'Οι απαντήσεις σου δείχνουν ποια από τις 7 γάτες μας είσαι εκείνη τη μέρα.',
				'Έχασες μια μέρα; Τα προηγούμενα κουτιά μένουν ανοιχτά, για να προλάβεις.',
				'Στις 31 Δεκεμβρίου, όλες οι απαντήσεις σου μαζί δείχνουν ποια γάτα είσαι στ\' αλήθεια.'
			],
			cont: 'Συνέχεια',
			meet: 'Γνώρισε τις γάτες',
			meetTitle: 'Ποια θα είσαι εσύ;',
			back: 'Πίσω',
			begin: 'Ξεκίνα',
			question: 'Ερώτηση {n} από {t}',
			today: 'Σήμερα είσαι...',
			tonight: 'Απόψε είσαι...',
			after1: 'Μετά από 1 μέρα Jingle Paws, η γάτα σου είναι...',
			afterN: 'Μετά από {n} μέρες Jingle Paws, η γάτα σου είναι...',
			soFar: 'Ο μήνας σου μέχρι τώρα ({n} από {t} μέρες)',
			hint: 'Έλα κάθε μέρα. Στις 31 Δεκεμβρίου θα μάθεις ποια γάτα είσαι στ\' αλήθεια.',
			thanks: 'Καλή χρονιά από τον Τούκο, την Τέρτελ, τον Πρίτσο, τη Ζίφι, το Γκρίζο, το Μαύρο και τη Μαμά! 🐾',
			date: '{n} Δεκεμβρίου',
			opens: 'Ανοίγει στις {n} Δεκεμβρίου',
			youWere: 'Ήσουν: {name}'
		}
	};

	var lang = 'en';
	try { if( localStorage.getItem(LANG_KEY) === 'el' ) lang = 'el'; } catch(e) {}

	function setLang(l) {
		lang = (l === 'el') ? 'el' : 'en';
		try { localStorage.setItem(LANG_KEY, lang); } catch(e) {}
		applyLang();
	}
	// Text that lives in the page itself (the second line of the game title).
	function applyLang() {
		document.documentElement.lang = lang;
		var sub = document.querySelector('.title-sub');
		if( sub ) sub.textContent = TEXT[lang].tagline;
	}

	function t(key, vals) {
		var s = TEXT[lang][key];
		if( vals ) Object.keys(vals).forEach(function(k) { s = s.replace('{' + k + '}', vals[k]); });
		return s;
	}

	// A cat's words in the current language (photo and face crop always come from the English file).
	function catText(key) {
		var base = CATMAS_CATS[key];
		var tr = (lang === 'el' && window.CATMAS_EL) ? CATMAS_EL.cats[key] : null;
		return {
			name: tr ? tr.name : base.name,
			title: tr ? tr.title : base.title,
			about: tr ? tr.about : base.about,
			lines: tr ? tr.lines : base.lines,
			photo: base.photo,
			face: base.face
		};
	}
	// A day's title and questions in the current language.
	function dayText(day) {
		return (lang === 'el' && window.CATMAS_EL) ? CATMAS_EL.days[day - 1] : CATMAS_DAYS[day - 1];
	}

	// ---------- saved progress ----------
	function load() {
		try {
			var s = JSON.parse(localStorage.getItem(STORE_KEY));
			if( s && s.days ) return s;
		} catch(e) {}
		return { days: {} };
	}
	function save() {
		try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch(e) {}
	}
	if( /[?&]reset\b/.test(window.location.search) ) {
		try { localStorage.removeItem(STORE_KEY); } catch(e) {}
	}
	var state = load();

	// ---------- which days are open ----------
	// December: days up to today. January: all. Any other month: none yet.
	function today() {
		var m = window.location.search.match(/[?&]day=(\d+)/);
		if( m ) return Math.max(0, Math.min(TOTAL_DAYS, parseInt(m[1], 10)));
		var now = new Date();
		if( now.getMonth() === 11 ) return now.getDate();
		if( now.getMonth() === 0 ) return TOTAL_DAYS;
		return 0;
	}
	function isOpen(day) { return day <= today(); }
	function result(day) { var d = state.days[day]; return d ? d.cat : null; }

	// ---------- scoring ----------
	// Today's cat: most picked of the 3 answers; a tie goes to the latest answer.
	function dayWinner(answers) {
		var count = {}, best = null;
		answers.forEach(function(c) { count[c] = (count[c] || 0) + 1; });
		for( var i = answers.length - 1; i >= 0; --i ) {
			if( best === null || count[answers[i]] > count[best] ) best = answers[i];
		}
		return best;
	}
	// The month: every answer from every day counts. Ties go to whoever won more days.
	function monthScores() {
		var points = {}, wins = {}, total = 0;
		CATMAS_ORDER.forEach(function(k) { points[k] = 0; wins[k] = 0; });
		Object.keys(state.days).forEach(function(d) {
			var e = state.days[d];
			e.answers.forEach(function(c) { if( c in points ) { points[c]++; total++; } });
			if( e.cat in wins ) wins[e.cat]++;
		});
		var ranked = CATMAS_ORDER.slice().sort(function(a, b) {
			return (points[b] - points[a]) || (wins[b] - wins[a]);
		});
		return { points: points, total: total, ranked: ranked, daysPlayed: Object.keys(state.days).length };
	}

	// ---------- drawing ----------
	function el(tag, cls, text) {
		var e = document.createElement(tag);
		if( cls ) e.className = cls;
		if( text != null ) e.textContent = text;
		return e;
	}

	// Cat photo, or a round badge with the initial until the photo file exists.
	function catPic(key, cls) {
		var cat = catText(key), wrap = el('div', 'catpic ' + (cls || ''));
		var badge = el('span', 'catpic__initial', cat.name.split(' ').pop().charAt(0)); // first letter of the last word of the name
		wrap.appendChild(badge);
		var img = new Image();
		img.alt = cat.name;
		img.onload = function() {
			wrap.innerHTML = '';
			if( cat.face ) {
				// Zoom in and centre the circle on the face, without showing gaps at the edges.
				var f = cat.face, z = Math.max(1, f.zoom || 1),
					w = 100 * z, h = w * img.naturalHeight / img.naturalWidth;
				if( h < 100 ) { w = w * 100 / h; h = 100; }
				img.className = 'catpic__img--face';
				img.style.width = w + '%';
				img.style.left = Math.min(0, Math.max(100 - w, 50 - f.x * w)) + '%';
				img.style.top = Math.min(0, Math.max(100 - h, 50 - f.y * h)) + '%';
			}
			wrap.appendChild(img);
		};
		img.src = cat.photo;
		return wrap;
	}

	function monthBars(scores, limit) {
		var box = el('div', 'quiz__bars');
		scores.ranked.slice(0, limit || CATMAS_ORDER.length).forEach(function(k) {
			var pct = scores.total ? Math.round(scores.points[k] / scores.total * 100) : 0;
			var row = el('div', 'quiz__bar');
			row.appendChild(el('span', 'quiz__bar-name', catText(k).name));
			var track = el('span', 'quiz__bar-track'), fill = el('span', 'quiz__bar-fill');
			fill.style.width = pct + '%';
			track.appendChild(fill);
			row.appendChild(track);
			row.appendChild(el('span', 'quiz__bar-pct', pct + '%'));
			box.appendChild(row);
		});
		return box;
	}

	function showResult(box, day) {
		var key = result(day), cat = catText(key);
		box.innerHTML = '';
		box.appendChild(el('p', 'quiz__kicker', day === TOTAL_DAYS ? t('tonight') : t('today')));
		var card = el('div', 'quiz__result');
		card.appendChild(catPic(key));
		var txt = el('div', 'quiz__result-text');
		txt.appendChild(el('h4', 'quiz__cat', cat.name));
		txt.appendChild(el('p', 'quiz__cat-title', cat.title));
		txt.appendChild(el('p', 'quiz__line', '“' + cat.lines[day % cat.lines.length] + '”'));
		card.appendChild(txt);
		box.appendChild(card);

		var scores = monthScores();
		if( day === TOTAL_DAYS ) {
			// The big reveal: the whole month.
			var top = scores.ranked[0], topCat = catText(top);
			var fin = el('div', 'quiz__final');
			fin.appendChild(el('p', 'quiz__kicker', scores.daysPlayed === 1 ? t('after1') : t('afterN', { n: scores.daysPlayed })));
			var card2 = el('div', 'quiz__result quiz__result--big');
			card2.appendChild(catPic(top, 'catpic--big'));
			var t2 = el('div', 'quiz__result-text');
			t2.appendChild(el('h4', 'quiz__cat', topCat.name + '!'));
			t2.appendChild(el('p', 'quiz__cat-title', topCat.title));
			t2.appendChild(el('p', 'quiz__about', topCat.about));
			card2.appendChild(t2);
			fin.appendChild(card2);
			fin.appendChild(monthBars(scores));
			fin.appendChild(el('p', 'quiz__thanks', t('thanks')));
			box.appendChild(fin);
		}
		else {
			box.appendChild(el('p', 'quiz__about', cat.about));
			var so = el('div', 'quiz__sofar');
			so.appendChild(el('p', 'quiz__kicker', t('soFar', { n: scores.daysPlayed, t: TOTAL_DAYS })));
			so.appendChild(monthBars(scores, 3));
			so.appendChild(el('p', 'quiz__hint', t('hint')));
			box.appendChild(so);
		}
	}

	function showQuestion(box, day, step, answers, onDone) {
		var d = dayText(day), q = d.q[step];
		box.innerHTML = '';
		box.appendChild(el('p', 'quiz__kicker', t('question', { n: step + 1, t: d.q.length })));
		box.appendChild(el('h4', 'quiz__question', q[0]));
		var list = el('div', 'quiz__answers');
		Object.keys(q[1]).forEach(function(key) {
			var b = el('button', 'quiz__answer', q[1][key]);
			b.type = 'button';
			b.addEventListener('click', function() {
				var next = answers.concat(key);
				if( step + 1 < d.q.length ) {
					showQuestion(box, day, step + 1, next, onDone);
				}
				else {
					state.days[day] = { answers: next, cat: dayWinner(next) };
					save();
					showResult(box, day);
					if( onDone ) onDone(state.days[day].cat);
				}
			});
			list.appendChild(b);
		});
		box.appendChild(list);
	}

	// Fill a day's box: the questions if not played yet, otherwise the saved result.
	function render(box, day, onDone) {
		box.classList.add('quiz');
		if( result(day) ) showResult(box, day);
		else showQuestion(box, day, 0, [], onDone);
	}

	// Build the 31 content blocks (title + quiz area + date) and set each cube's hover title.
	// Runs after the language is chosen, so everything is in the right language.
	function prepare(calendarEl, contentEl) {
		[].slice.call(contentEl.querySelectorAll('.content__block')).forEach(function(b) { b.parentNode.removeChild(b); });
		var anchor = contentEl.querySelector('.content__number');
		var cubes = calendarEl.querySelectorAll('.cube');
		CATMAS_DAYS.forEach(function(d, i) {
			var day = i + 1, block = el('div', 'content__block');
			block.appendChild(titleEl(dayText(day).title));
			block.appendChild(el('div', 'content__description'));
			block.appendChild(el('p', 'content__meta', t('date', { n: day })));
			contentEl.insertBefore(block, anchor);
			if( cubes[i] ) cubes[i].setAttribute('data-title', previewTitle(day));
		});
	}

	// Day title with each word kept whole: the letter animation splits text into single
	// letters, so without this a long word could break across two lines.
	// (Words use <b>, not <span>, because the animation targets every <span>.)
	function titleEl(text) {
		var h = el('h3', 'content__title');
		text.split(' ').forEach(function(word, i) {
			if( i ) h.appendChild(document.createTextNode(' '));
			h.appendChild(el('b', 'content__word', word));
		});
		return h;
	}

	function previewTitle(day) {
		if( !isOpen(day) ) return t('opens', { n: day });
		var r = result(day);
		return r ? t('youWere', { name: catText(r).name }) : dayText(day).title;
	}

	// Small flags drawn as SVG (emoji flags show as plain letters on Windows).
	var FLAG_UK = '<svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><clipPath id="flag-uk-t"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath>' +
		'<path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/>' +
		'<path d="M0,0L60,30M60,0L0,30" clip-path="url(#flag-uk-t)" stroke="#C8102E" stroke-width="4"/>' +
		'<path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>';
	var FLAG_GR = '<svg viewBox="0 0 27 18" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="27" height="18" fill="#0D5EAF"/>' +
		'<path d="M0,3h27M0,7h27M0,11h27M0,15h27" stroke="#fff" stroke-width="2"/>' +
		'<rect width="10" height="10" fill="#0D5EAF"/><path d="M5,0v10M0,5h10" stroke="#fff" stroke-width="2"/></svg>';

	// ---------- intro: language -> how to play -> meet the cats -> Begin ----------
	function intro(mount, onBegin) {
		document.body.classList.add('intro-active');
		var wrap = el('div', 'intro'), card = el('div', 'intro__card');
		wrap.appendChild(card);
		mount.appendChild(wrap);

		function button(label, fn) {
			var b = el('button', 'intro__btn', label);
			b.type = 'button';
			b.addEventListener('click', fn);
			return b;
		}

		function showLanguage() {
			card.innerHTML = '';
			card.appendChild(el('p', 'quiz__kicker', 'Welcome · Καλώς ήρθες'));
			var title = el('h2', 'intro__title intro__title--lang');
			title.appendChild(el('span', '', 'Choose your language'));
			title.appendChild(el('span', 'intro__title-sub', 'Διάλεξε γλώσσα'));
			card.appendChild(title);
			var langs = el('div', 'intro__langs');
			[['en', FLAG_UK, 'English'], ['el', FLAG_GR, 'Ελληνικά']].forEach(function(l) {
				var b = button('', function() { setLang(l[0]); showRules(); });
				b.className += ' intro__btn--lang' + (lang === l[0] ? ' is-current' : ' intro__btn--ghost');
				var flag = el('span', 'intro__flag');
				flag.innerHTML = l[1];
				b.appendChild(flag);
				b.appendChild(el('span', '', l[2]));
				b.setAttribute('lang', l[0]);
				langs.appendChild(b);
			});
			card.appendChild(langs);
			wrap.scrollTop = 0;
		}

		function showRules() {
			card.innerHTML = '';
			card.appendChild(el('p', 'quiz__kicker', t('howTo')));
			card.appendChild(el('h2', 'intro__title', t('rulesTitle')));
			var list = el('ul', 'intro__rules');
			var icons = ['🎁', '❓', '🐱', '📅', '🏆'];
			t('rules').forEach(function(text, i) {
				var li = el('li');
				li.appendChild(el('span', 'intro__icon', icons[i]));
				li.appendChild(el('span', '', text));
				list.appendChild(li);
			});
			card.appendChild(list);
			var nav = el('div', 'intro__nav');
			var back = button(t('back'), showLanguage);
			back.className += ' intro__btn--ghost';
			nav.appendChild(back);
			nav.appendChild(button(t('cont'), showCats));
			card.appendChild(nav);
			wrap.scrollTop = 0;
		}

		function showCats() {
			card.innerHTML = '';
			card.appendChild(el('p', 'quiz__kicker', t('meet')));
			card.appendChild(el('h2', 'intro__title', t('meetTitle')));
			var list = el('div', 'intro__cats');
			CATMAS_ORDER.forEach(function(key) {
				var cat = catText(key), row = el('div', 'intro__cat');
				row.appendChild(catPic(key, 'catpic--small'));
				var tx = el('div', 'intro__cat-text');
				var head = el('p', 'intro__cat-head');
				head.appendChild(el('span', 'intro__cat-name', cat.name));
				head.appendChild(el('span', 'intro__cat-title', cat.title));
				tx.appendChild(head);
				tx.appendChild(el('p', 'intro__cat-about', cat.about));
				row.appendChild(tx);
				list.appendChild(row);
			});
			card.appendChild(list);
			var nav = el('div', 'intro__nav');
			var back = button(t('back'), showRules);
			back.className += ' intro__btn--ghost';
			nav.appendChild(back);
			nav.appendChild(button(t('begin'), function() {
				wrap.parentNode.removeChild(wrap);
				document.body.classList.remove('intro-active');
				if( onBegin ) onBegin();
			}));
			card.appendChild(nav);
			wrap.scrollTop = 0;
		}

		showLanguage();
	}

	applyLang();

	window.Catmandu = {
		intro: intro,
		prepare: prepare,
		render: render,
		isOpen: isOpen,
		result: result,
		previewTitle: previewTitle
	};

})(window);
