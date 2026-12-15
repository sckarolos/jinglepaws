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

	var SHARE_URL = 'https://sckarolos.github.io/jinglepaws'; // link used by "Share my cat"
	var STORE_KEY = 'catmandu.v1';
	var LANG_KEY = 'catmandu.lang';
	var MODE_KEY = 'catmandu.mode';    // 'advent' (31 days) or 'quick' (10 questions)
	var QUICK_KEY = 'catmandu.quick3'; // the quick game's rounds and answers (v3: questions dealt from the whole pool)
	var QUICK_PER_ROUND = 2;
	var QUICK_COUNT = 10;
	var TOTAL_DAYS = CATMAS_DAYS.length;

	// ---------- language ----------
	// Every piece of interface text, in both languages. {n}, {t}, {name} are filled in.
	var TEXT = {
		en: {
			tagline: 'Cat Family Game',
			navBack: '← Back',
			soundBtn: 'Sound and music on / off',
			navNext: 'Next day →',
			navPrev: '← Previous day',
			navNextShort: 'Next day →',
			navList: 'Back to calendar',
			navNextQ: 'Next round →',
			navPrevQ: '← Previous round',
			navListQ: 'Back to rounds',
			round: 'Round {n} of {t}',
			roundQ: 'Question {n} of {t}',
			hintAdvent: 'Tap a tile to play, starting from day 1. A new tile opens every day.',
			album: 'Album',
			resumeKicker: 'Welcome back',
			resumeTitle: 'Continue your game?',
			resumeAdvent: '{n} of {t} days played',
			resumeQuick: '{n} of {t} rounds played',
			resumeContinue: 'Continue',
			resumeNew: 'Start a new game',
			resumeNote: 'A new game clears your answers for the game you choose, once you press Begin.',
			albumKicker: 'Your photo album',
			albumCount: '{n} of {t} photos unlocked',
			albumPage: 'Page {n} of {t}',
			expandVideo: 'Show the video bigger',
			expandPhoto: 'show the photo bigger',
			albumEmpty: "Answer a day's questions to unlock your first photo.",
			unlockedNew: 'New photo unlocked!',
			unlockedDay: 'Your photo from this day',
			unlockedAll: "You've unlocked every photo so far!",
			tapBigger: 'Tap the photo to see it bigger, or find it any time in the Album.',
			albumBack: '← Album',
			close: 'Close',
			photoDay: 'Unlocked on December {n}',
			photoQuestion: 'Unlocked in round {n}',
			albumEmptyQuick: 'Finish a round to unlock your first photo.',
			hintQuick: 'Tap the tiles to play, starting from 1. Each round has 2 questions. Finish all 10 to find out which cat you are.',
			modeKicker: 'Choose your game',
			modeTitle: 'How do you want to play?',
			modeAdvent: 'Advent calendar',
			modeAdventText: '31 days of December, 3 questions a day. Your cat is revealed on December 31.',
			modeQuick: 'Quick game',
			modeQuickText: '10 rounds of 2 questions, play right now. Find out your cat in a few minutes.',
			quickRulesTitle: 'Which cat are you?',
			quickRules: [
				'Tap any of the 10 tiles to start a round.',
				'Each round has 2 Christmas questions. Pick the answer that sounds most like you.',
				'Every answer belongs to one of our 6 cats.',
				'Finish all 10 rounds to find out which cat you are.'
			],
			answerIs: 'In this round you are...',
			quickProgress: 'Your game so far ({n} of {t} rounds)',
			quickHint: 'Finish all 10 rounds to find out which cat you are.',
			seeResult: 'Show results',
			quickAfter: 'After 10 rounds, you are...',
			statQs: 'rounds played',
			statAnswersAs: 'rounds as {name}',
			glanceQuick: 'Your rounds at a glance',
			playAgain: 'Play again',
			youAnswered: 'You were {name}',
			welcome: 'Welcome',
			howTo: 'How to play',
			rulesTitle: 'Which cat are you today?',
			rules: [
				'A new box opens every day, from December 1 to December 31.',
				'Each box asks 3 Christmas questions. Pick the answer that sounds most like you.',
				'Your answers decide which of our 6 cats you are that day.',
				'Missed a day? Earlier boxes stay open, so you can catch up.',
				'On December 31, all your answers together reveal which cat you really are.'
			],
			cont: 'Continue',
			meet: 'Meet the cats',
			meetTitle: 'Which one will you be?',
			back: 'Back',
			begin: 'Begin',
			next: 'Next',
			readyKicker: 'Almost there',
			readyTitle: 'Are you ready?',
			question: 'Question {n} of {t}',
			today: 'Today you are...',
			tonight: 'Tonight you are...',
			after1: 'After 1 day of Jingle Paws, you are...',
			afterN: 'After {n} days of Jingle Paws, you are...',
			finalKicker: 'The results are in!',
			second: 'Your second side: {name} ({pct}%)',
			statPlayed: 'days played',
			statWins: 'days as {name}',
			statPct: 'your match',
			glance: 'Your month at a glance',
			allCats: 'All the cats in you',
			share: 'Share my cat',
			copied: 'Copied! Paste it anywhere.',
			shareText: "I'm {name} ({title}) on Jingle Paws! Which cat are you?",
			soFar: 'Your month so far ({n} of {t} days)',
			hint: 'Come back every day. On December 31 you find out which cat you really are.',
			thanks: 'Happy New Year from Tuco, Tertel, Pritsos, Zifio, Gkri and Mum! 🐾',
			thanksQuick: 'Happy holidays from Tuco, Tertel, Pritsos, Zifio, Gkri and Mum! 🐾',
			date: 'December {n}',
			opens: 'Opens on December {n}',
			youWere: 'You were {name}'
		},
		el: {
			tagline: 'Ένα παιχνίδι της γατίσιας οικογένειας',
			navBack: '← Πίσω',
			soundBtn: 'Ήχος και μουσική ναι / όχι',
			navNext: 'Επόμενη μέρα →',
			navPrev: '← Προηγούμενο',
			navNextShort: 'Επόμενο →',
			navList: 'Πίσω στο ημερολόγιο',
			navNextQ: 'Επόμενος γύρος →',
			navPrevQ: '← Προηγούμενο',
			navNextQShort: 'Επόμενο →',
			navListQ: 'Πίσω',
			round: 'Γύρος {n} από {t}',
			roundQ: 'Ερώτηση {n} από {t}',
			hintAdvent: 'Πάτησε έναν κύκλο για να παίξεις, ξεκινώντας από την 1η μέρα. Κάθε μέρα ανοίγει ένας καινούργιος.',
			album: 'Άλμπουμ',
			resumeKicker: 'Καλώς ήρθες ξανά',
			resumeTitle: 'Συνεχίζεις το παιχνίδι σου;',
			resumeAdvent: '{n} από {t} μέρες',
			resumeQuick: '{n} από {t} γύρους',
			resumeContinue: 'Συνέχεια',
			resumeNew: 'Νέο παιχνίδι',
			resumeNote: 'Ένα νέο παιχνίδι σβήνει τις απαντήσεις του παιχνιδιού που θα διαλέξεις, μόλις πατήσεις Ξεκίνα.',
			albumKicker: 'Το άλμπουμ σου',
			albumCount: '{n} από {t} φωτογραφίες',
			albumPage: 'Σελίδα {n} από {t}',
			expandVideo: 'Δες το βίντεο μεγαλύτερο',
			expandPhoto: 'δες τη φωτογραφία μεγαλύτερη',
			albumEmpty: 'Απάντησε στις ερωτήσεις μιας μέρας για να ξεκλειδώσεις την πρώτη σου φωτογραφία.',
			unlockedNew: 'Νέα φωτογραφία!',
			unlockedDay: 'Η φωτογραφία αυτής της μέρας',
			unlockedAll: 'Ξεκλείδωσες όλες τις φωτογραφίες!',
			tapBigger: 'Πάτησε τη φωτογραφία για να τη δεις μεγαλύτερη, ή βρες τη στο Άλμπουμ.',
			albumBack: '← Άλμπουμ',
			close: 'Κλείσιμο',
			photoDay: 'Ξεκλειδώθηκε στις {n} Δεκεμβρίου',
			photoQuestion: 'Ξεκλειδώθηκε στον γύρο {n}',
			albumEmptyQuick: 'Τελείωσε έναν γύρο για να ξεκλειδώσεις την πρώτη σου φωτογραφία.',
			hintQuick: 'Πάτησε τους κύκλους για να παίξεις, ξεκινώντας από το 1. Κάθε γύρος έχει 2 ερωτήσεις. Τελείωσε και τους 10 για να μάθεις ποια γάτα είσαι.',
			modeKicker: 'Διάλεξε παιχνίδι',
			modeTitle: 'Πώς θέλεις να παίξεις;',
			modeAdvent: 'Ημερολόγιο Δεκεμβρίου',
			modeAdventText: '31 μέρες του Δεκέμβρη, 3 ερωτήσεις τη μέρα. Η γάτα σου αποκαλύπτεται στις 31 Δεκεμβρίου.',
			modeQuick: 'Γρήγορο παιχνίδι',
			modeQuickText: '10 γύροι με 2 ερωτήσεις, παίζεις αμέσως. Μάθε ποια γάτα είσαι σε λίγα λεπτά.',
			quickRulesTitle: 'Ποια γάτα είσαι;',
			quickRules: [
				'Πάτησε όποιον από τους 10 κύκλους θέλεις για να ξεκινήσεις έναν γύρο.',
				'Κάθε γύρος έχει 2 χριστουγεννιάτικες ερωτήσεις. Διάλεξε την απάντηση που σου μοιάζει περισσότερο.',
				'Κάθε απάντηση ανήκει σε μία από τις 6 γάτες μας.',
				'Τελείωσε και τους 10 γύρους για να μάθεις ποια γάτα είσαι.'
			],
			answerIs: 'Σε αυτόν τον γύρο είσαι...',
			quickProgress: 'Το παιχνίδι σου μέχρι τώρα ({n} από {t} γύρους)',
			quickHint: 'Τελείωσε και τους 10 γύρους για να μάθεις ποια γάτα είσαι.',
			seeResult: 'Δες τα αποτελέσματα',
			quickAfter: 'Μετά από 10 γύρους, είσαι...',
			statQs: 'γύροι',
			statAnswersAs: 'γύροι ως {name}',
			glanceQuick: 'Οι γύροι σου με μια ματιά',
			playAgain: 'Παίξε ξανά',
			youAnswered: 'Ήσουν: {name}',
			welcome: 'Καλώς ήρθες',
			howTo: 'Πώς παίζεται',
			rulesTitle: 'Ποια γάτα είσαι σήμερα;',
			rules: [
				'Κάθε μέρα ανοίγει ένα καινούργιο κουτί, από την 1η έως τις 31 Δεκεμβρίου.',
				'Κάθε κουτί έχει 3 χριστουγεννιάτικες ερωτήσεις. Διάλεξε την απάντηση που σου μοιάζει περισσότερο.',
				'Οι απαντήσεις σου δείχνουν ποια από τις 6 γάτες μας είσαι εκείνη τη μέρα.',
				'Έχασες μια μέρα; Τα προηγούμενα κουτιά μένουν ανοιχτά, για να προλάβεις.',
				'Στις 31 Δεκεμβρίου, όλες οι απαντήσεις σου μαζί δείχνουν ποια γάτα είσαι στ\' αλήθεια.'
			],
			cont: 'Συνέχεια',
			meet: 'Γνώρισε τις γάτες',
			meetTitle: 'Ποια θα είσαι εσύ;',
			back: 'Πίσω',
			begin: 'Ξεκίνα',
			next: 'Επόμενο',
			readyKicker: 'Σχεδόν εκεί',
			readyTitle: 'Έτοιμος / Έτοιμη;',
			question: 'Ερώτηση {n} από {t}',
			today: 'Σήμερα είσαι...',
			tonight: 'Απόψε είσαι...',
			after1: 'Μετά από 1 μέρα Jingle Paws, είσαι...',
			afterN: 'Μετά από {n} μέρες Jingle Paws, είσαι...',
			finalKicker: 'Τα αποτελέσματα βγήκαν!',
			second: 'Η δεύτερη πλευρά σου: {name} ({pct}%)',
			statPlayed: 'μέρες παιχνιδιού',
			statWins: 'μέρες ως {name}',
			statPct: 'ταίριασμα',
			glance: 'Ο μήνας σου με μια ματιά',
			allCats: 'Όλες οι γάτες μέσα σου',
			share: 'Μοιράσου τη γάτα σου',
			copied: 'Αντιγράφηκε! Κάνε επικόλληση όπου θες.',
			shareText: 'Είμαι {name} ({title}) στο Jingle Paws! Εσύ ποια γάτα είσαι;',
			soFar: 'Ο μήνας σου μέχρι τώρα ({n} από {t} μέρες)',
			hint: 'Έλα κάθε μέρα. Στις 31 Δεκεμβρίου θα μάθεις ποια γάτα είσαι στ\' αλήθεια.',
			thanks: 'Καλή χρονιά από τον Τούκο, την Τέρτελ, τον Πρίτσο, τη Ζίφι, το Γκρίζο και τη Μαμά! 🐾',
			thanksQuick: 'Χρόνια πολλά από τον Τούκο, την Τέρτελ, τον Πρίτσο, τη Ζίφι, το Γκρίζο και τη Μαμά! 🐾',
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
		if( soundControls.refresh ) soundControls.refresh();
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
			face: base.face,
			video: base.video,
			videoLabel: (tr && tr.videoLabel) || base.videoLabel
		};
	}
	// A day's title and questions in the current language.
	function dayText(day) {
		return (lang === 'el' && window.CATMAS_EL) ? CATMAS_EL.days[day - 1] : CATMAS_DAYS[day - 1];
	}

	// ---------- the question pool ----------
	// Every question (the days' ones + CATMAS_EXTRA) has an id: 'd5-2' = day 5, question 3; 'x7' = extra 8.
	// Each new game deals random questions from the pool, never the same one twice in a game.
	function allQuestionIds() {
		var ids = [];
		CATMAS_DAYS.forEach(function(d, i) { d.q.forEach(function(q, j) { ids.push('d' + (i + 1) + '-' + j); }); });
		(window.CATMAS_EXTRA || []).forEach(function(q, i) { ids.push('x' + i); });
		return ids;
	}
	// [question text, { cat: answer }] in the current language
	function questionById(id) {
		var el_ = lang === 'el' && window.CATMAS_EL;
		if( id.charAt(0) === 'x' ) {
			var i = parseInt(id.slice(1), 10);
			return (el_ && CATMAS_EL.extra && CATMAS_EL.extra[i]) || CATMAS_EXTRA[i];
		}
		var m = id.match(/^d(\d+)-(\d+)$/);
		return dayText(parseInt(m[1], 10)).q[parseInt(m[2], 10)];
	}
	function questionExists(id) {
		if( typeof id !== 'string' ) return false;
		if( id.charAt(0) === 'x' ) return !!(window.CATMAS_EXTRA && CATMAS_EXTRA[parseInt(id.slice(1), 10)]);
		var m = id.match(/^d(\d+)-(\d+)$/);
		return !!(m && CATMAS_DAYS[m[1] - 1] && CATMAS_DAYS[m[1] - 1].q[m[2]]);
	}
	// Deal `groups` groups of `size` different random questions.
	function deal(groups, size) {
		var pool = shuffle(allQuestionIds()), out = [];
		for( var g = 0; g < groups; ++g ) out.push(pool.splice(0, size));
		return out;
	}
	function validDeck(deck, groups, size) {
		if( !deck || deck.length !== groups ) return false;
		var seen = {};
		return deck.every(function(g) {
			return g && g.length === size && g.every(function(id) { var ok = questionExists(id) && !seen[id]; seen[id] = true; return ok; });
		});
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
	var ADVENT_PER_DAY = 3;
	if( !validDeck(state.deck, TOTAL_DAYS, ADVENT_PER_DAY) ) {
		state.deck = deal(TOTAL_DAYS, ADVENT_PER_DAY);
		try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch(e) {}
	}

	// Answers saved for a cat that is no longer in the game (e.g. Mavro) are dropped,
	// and that day's cat is worked out again from the remaining answers.
	function isCat(c) { return CATMAS_ORDER.indexOf(c) !== -1; }
	Object.keys(state.days).forEach(function(d) {
		var e = state.days[d], kept = (e.answers || []).filter(isCat);
		if( !kept.length ) delete state.days[d];
		else if( kept.length !== e.answers.length || !isCat(e.cat) ) state.days[d] = { answers: kept, cat: dayWinner(kept) };
	});
	save();

	// ---------- photo album ----------
	// Each finished advent day stores one photo id (state.days[d].photo).
	var PHOTOS = window.CATMAS_PHOTOS || [];
	function photoById(id) { for( var i = 0; i < PHOTOS.length; ++i ) if( PHOTOS[i].id === id ) return PHOTOS[i]; return null; }
	// The photo unlocked by a tile: an advent day, or (quick game) a question.
	function photoIdFor(n) {
		if( isQuick() ) return quick && quick.photos ? quick.photos[n] : null;
		return state.days[n] ? state.days[n].photo : null;
	}
	function unlockedPhotos() { // [{ photo, day }] for the current game, in tile order
		var keys = isQuick() ? Object.keys((quick && quick.photos) || {}) : Object.keys(state.days);
		return keys.map(Number).sort(function(a, b) { return a - b; })
			.map(function(d) { return { photo: photoById(photoIdFor(d)), day: d }; })
			.filter(function(u) { return !!u.photo; });
	}
	// A photo for a newly finished day/round, picked at random from the photos this game hasn't
	// unlocked yet, so a photo never shows up twice in one game and every new game gets a different mix.
	// (There are more photos than days, so the repeat below is only a safety net.)
	function pickPhoto() {
		if( !PHOTOS.length ) return null;
		var got = unlockedPhotos(), have = {};
		got.forEach(function(u) { have[u.photo.id] = true; });
		var left = PHOTOS.filter(function(p) { return !have[p.id]; });
		if( !left.length ) {
			var last = got.length ? got[got.length - 1].photo.id : null;
			left = PHOTOS.length > 1 ? PHOTOS.filter(function(p) { return p.id !== last; }) : PHOTOS;
		}
		return left[Math.floor(Math.random() * left.length)].id;
	}
	// The name and title under a photo: a quiz cat, or Mavro / a group photo (CATMAS_PHOTO_WHO).
	function photoWho(p) {
		if( CATMAS_CATS[p.cat] ) return catText(p.cat);
		var base = (window.CATMAS_PHOTO_WHO && CATMAS_PHOTO_WHO[p.cat]) || { name: '', title: '' };
		var tr = (lang === 'el' && window.CATMAS_EL && CATMAS_EL.photoWho) ? CATMAS_EL.photoWho[p.cat] : null;
		return tr || base;
	}
	function photoCaption(p) {
		return (lang === 'el' && window.CATMAS_EL && CATMAS_EL.photos && CATMAS_EL.photos[p.id]) || p.caption;
	}
	// Days finished before the album existed get their photos now.
	Object.keys(state.days).map(Number).sort(function(a, b) { return a - b; }).forEach(function(d) {
		var e = state.days[d];
		if( !e.photo || !photoById(e.photo) ) { var id = pickPhoto(); if( id ) e.photo = id; else delete e.photo; }
	});
	save();
	var justUnlocked = null; // the day whose photo was unlocked a moment ago

	// ---------- game mode ----------
	var mode = 'advent';
	try { if( localStorage.getItem(MODE_KEY) === 'quick' ) mode = 'quick'; } catch(e) {}
	function setMode(m) {
		mode = (m === 'quick') ? 'quick' : 'advent';
		try { localStorage.setItem(MODE_KEY, mode); } catch(e) {}
	}
	function isQuick() { return mode === 'quick'; }
	function count() { return isQuick() ? QUICK_COUNT : TOTAL_DAYS; } // how many tiles

	// Quick game: 10 rounds, each with 2 random questions from one day (a different day per round).
	// Saved so a refresh keeps them.
	function shuffle(a) {
		for( var i = a.length - 1; i > 0; --i ) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
		return a;
	}
	function newQuickGame() {
		return {
			qs: deal(QUICK_COUNT, QUICK_PER_ROUND),  // round -> its 2 question ids
			answers: {},  // round -> that round's cat
			picks: {},    // round -> every answer given in it (all of them count in the final result)
			photos: {}    // round -> photo id
		};
	}
	function loadQuick() {
		try {
			var q = JSON.parse(localStorage.getItem(QUICK_KEY));
			if( q && validDeck(q.qs, QUICK_COUNT, QUICK_PER_ROUND) && q.answers ) {
				q.photos = q.photos || {};
				q.picks = q.picks || {};
				return q;
			}
		} catch(e) {}
		return newQuickGame();
	}
	function saveQuick() {
		try { localStorage.setItem(QUICK_KEY, JSON.stringify(quick)); } catch(e) {}
	}
	if( /[?&]reset\b/.test(window.location.search) ) {
		try { localStorage.removeItem(QUICK_KEY); localStorage.removeItem('catmandu.intro'); localStorage.removeItem('catmandu.view'); } catch(e) {}
	}
	try { localStorage.removeItem('catmandu.quick'); localStorage.removeItem('catmandu.quick2'); } catch(e) {}  // older formats
	var quick = loadQuick();
	Object.keys(quick.answers).forEach(function(n) { if( !isCat(quick.answers[n]) ) { delete quick.answers[n]; delete quick.picks[n]; } });
	// Questions answered before the album existed get their photos now (like advent days do).
	Object.keys(quick.answers).map(Number).sort(function(a, b) { return a - b; }).forEach(function(n) {
		if( quick.photos[n] && photoById(quick.photos[n]) ) return;
		var have = {};
		Object.keys(quick.photos).forEach(function(k) { have[quick.photos[k]] = true; });
		var left = PHOTOS.filter(function(p) { return !have[p.id]; });
		if( !left.length ) left = PHOTOS;  // all used: repeats are fine
		if( left.length ) quick.photos[n] = left[Math.floor(Math.random() * left.length)].id;
		else delete quick.photos[n];
	});
	saveQuick();
	function quickAnswered() { return Object.keys(quick.answers).length; }
	function quickDone() { return quickAnswered() >= QUICK_COUNT; }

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
	function isOpen(day) { return isQuick() ? true : day <= today(); }
	function result(day) {
		if( isQuick() ) return quick.answers[day] || null;
		var d = state.days[day]; return d ? d.cat : null;
	}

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
	// Scoring: every answer = 1 point, and the cat that WINS a day/round gets WIN_BONUS extra points,
	// so the cat you were most often also counts most in the final result.
	var WIN_BONUS = 2;
	function monthScores() {
		var points = {}, wins = {}, answersFor = {}, total = 0;
		CATMAS_ORDER.forEach(function(k) { points[k] = 0; wins[k] = 0; answersFor[k] = 0; });
		// quick game: every answer is its own little "day"
		var entries = isQuick() ? Object.keys(quick.answers).reduce(function(o, n) { var c = quick.answers[n]; o[n] = { answers: (quick.picks[n] || [c]).filter(isCat), cat: c }; return o; }, {}) : state.days;
		Object.keys(entries).forEach(function(d) {
			var e = entries[d];
			e.answers.forEach(function(c) { if( c in points ) { points[c]++; answersFor[c]++; total++; } });
			if( e.cat in wins ) { wins[e.cat]++; points[e.cat] += WIN_BONUS; total += WIN_BONUS; }
		});
		var ranked = CATMAS_ORDER.slice().sort(function(a, b) {
			return (points[b] - points[a]) || (wins[b] - wins[a]);
		});
		return { points: points, wins: wins, answers: answersFor, total: total, ranked: ranked, daysPlayed: Object.keys(entries).length };
	}

	// ---------- sounds (js/sounds.js) ----------
	function sound(name) { if( window.JPSound ) JPSound.play(name); }

	// One 🔊/🔇 button in the top-right corner: all sounds and the background music together.
	function soundControls() {
		if( !window.JPSound || document.querySelector('.sound-controls') ) return;
		var box = el('div', 'sound-controls');
		var snd = el('button', 'sound-btn');
		snd.type = 'button';
		function refresh() {
			snd.textContent = JPSound.isOn() ? '🔊' : '🔇';
			snd.setAttribute('aria-label', t('soundBtn'));
			snd.title = t('soundBtn');
			snd.setAttribute('aria-pressed', JPSound.isOn() ? 'true' : 'false');
			snd.classList.toggle('is-off', !JPSound.isOn());
		}
		snd.addEventListener('click', function() { JPSound.setOn(!JPSound.isOn()); refresh(); sound('pop'); });
		box.appendChild(snd);
		document.body.appendChild(box);
		refresh();
		soundControls.refresh = refresh;
	}

	// ---------- drawing ----------
	function el(tag, cls, text) {
		var e = document.createElement(tag);
		if( cls ) e.className = cls;
		if( text != null ) e.textContent = (cls && /\bquiz__kicker\b/.test(cls)) ? capsText(text) : text;
		return e;
	}

	// ---------- expandable videos ----------
	// Tap a video to see it large in a dark overlay (silent, looping). Closes with ×, a tap outside it, or Escape.
	// withSound: play it once with its own sound and player controls (if the game's sound is on),
	// instead of the silent loop. The background music keeps playing.
	function expandVideo(src, withSound) {
		var old = document.querySelector('.video-zoom');
		if( old ) old.parentNode.removeChild(old);
		var overlay = el('div', 'video-zoom');
		var big = el('video', 'video-zoom__video');
		big.src = src;
		big.playsInline = true; big.autoplay = true;
		big.setAttribute('playsinline', '');
		var audible = withSound && window.JPSound && JPSound.isOn();
		if( withSound ) big.controls = true;  // replay / pause / volume
		var holdMusic = null;
		if( audible ) {
			big.muted = false;
			// Phones (iPhone) pause the music while a video plays its own sound: hold it while the video
			// plays, and bring it back (from where it stopped) when the video pauses, ends or is closed.
			var holding = false;
			holdMusic = function(v) { if( JPSound.hold && v !== holding ) { holding = v; JPSound.hold(v); } };
			big.addEventListener('play', function() { if( !big.muted ) holdMusic(true); });
			big.addEventListener('pause', function() { holdMusic(false); });
			big.addEventListener('ended', function() { holdMusic(false); });
			big.addEventListener('volumechange', function() { if( big.muted ) holdMusic(false); else if( !big.paused ) holdMusic(true); });
			if( JPSound.onChange ) JPSound.onChange(function(on) { if( !on ) big.muted = true; });  // 🔇 silences it
		}
		else {
			big.muted = true; big.loop = !withSound;
			big.setAttribute('muted', '');
		}
		var x = el('button', 'video-zoom__close', '×');
		x.type = 'button';
		x.setAttribute('aria-label', t('close'));
		overlay.appendChild(big);
		overlay.appendChild(x);
		document.body.appendChild(overlay);
		var p = big.play();
		if( p && p.catch ) p.catch(function() {
			// not allowed with sound: play it silently (the controls can unmute it)
			if( !big.muted ) { big.muted = true; var q = big.play(); if( q && q.catch ) q.catch(function() {}); }
		});
		function close() {
			big.pause();
			if( holdMusic ) holdMusic(false);  // the music carries on (a tap, so phones allow it)
			if( overlay.parentNode ) overlay.parentNode.removeChild(overlay);
			document.removeEventListener('keydown', onKey, true);
		}
		function onKey(ev) { if( ev.key === 'Escape' || ev.keyCode === 27 ) { ev.stopPropagation(); close(); } }
		document.addEventListener('keydown', onKey, true);
		overlay.addEventListener('click', function(ev) { if( ev.target !== big ) close(); });
		x.focus();
	}
	// A photo shown large in the same dark overlay as the videos, with a caption (name and title).
	function expandImage(src, name, title) {
		var old = document.querySelector('.video-zoom');
		if( old ) old.parentNode.removeChild(old);
		var overlay = el('div', 'video-zoom video-zoom--photo');
		var fig = el('figure', 'video-zoom__figure');
		var big = el('img', 'video-zoom__video video-zoom__img');
		big.src = src;
		big.alt = name;
		fig.appendChild(big);
		var cap = el('figcaption', 'video-zoom__caption');
		cap.appendChild(el('span', 'intro__cat-name', name));
		if( title ) cap.appendChild(el('span', 'intro__cat-title', title));
		fig.appendChild(cap);
		var x = el('button', 'video-zoom__close', '×');
		x.type = 'button';
		x.setAttribute('aria-label', t('close'));
		overlay.appendChild(fig);
		overlay.appendChild(x);
		document.body.appendChild(overlay);
		function close() {
			if( overlay.parentNode ) overlay.parentNode.removeChild(overlay);
			document.removeEventListener('keydown', onKey, true);
		}
		function onKey(ev) { if( ev.key === 'Escape' || ev.keyCode === 27 ) { ev.stopPropagation(); close(); } }
		document.addEventListener('keydown', onKey, true);
		overlay.addEventListener('click', function(ev) { if( ev.target !== big ) close(); });
		x.focus();
	}

	// Make a video tappable, and return the small ⤢ badge to place right after it.
	function makeExpandable(v) {
		v.classList.add('is-expandable');
		v.setAttribute('role', 'button');
		v.setAttribute('tabindex', '0');
		v.setAttribute('aria-label', t('expandVideo'));
		v.removeAttribute('aria-hidden');
		function open() { sound('pop'); expandVideo(v.getAttribute('src')); }
		v.addEventListener('click', open);
		v.addEventListener('keydown', function(ev) { if( ev.key === 'Enter' || ev.key === ' ' ) { ev.preventDefault(); open(); } });
		var badge = el('button', 'video-expand', '⤢');
		badge.type = 'button';
		badge.setAttribute('aria-label', t('expandVideo'));
		badge.addEventListener('click', open);
		return badge;
	}

	// Text shown in CAPITALS (the small red headings): Greek capitals don't take accents,
	// so remove them (ά -> α, έ -> ε, ...). The two dots (ϊ, ϋ) stay, as Greek keeps those in capitals.
	function capsText(text) {
		if( !text.normalize ) return text;
		return text.normalize('NFD').replace(/[\u0300\u0301\u0342]/g, '').normalize('NFC');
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

	function monthBars(scores, limit, withPics) {
		var box = el('div', 'quiz__bars' + (withPics ? ' quiz__bars--pics' : ''));
		scores.ranked.slice(0, limit || CATMAS_ORDER.length).forEach(function(k) {
			var pct = scores.total ? Math.round(scores.points[k] / scores.total * 100) : 0;
			var row = el('div', 'quiz__bar');
			var name = el('span', 'quiz__bar-name');
			if( withPics ) name.appendChild(catPic(k, 'catpic--tiny'));
			name.appendChild(el('span', '', catText(k).name));
			row.appendChild(name);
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

		setFinalPage(box, false);
		var scores = monthScores();
		box.appendChild(el('p', 'quiz__about', cat.about));
		var so = el('div', 'quiz__sofar');
		so.appendChild(el('p', 'quiz__kicker', t('soFar', { n: scores.daysPlayed, t: TOTAL_DAYS })));
		so.appendChild(monthBars(scores, 3));
		if( day < TOTAL_DAYS ) so.appendChild(el('p', 'quiz__hint', t('hint')));
		box.appendChild(so);
		box.appendChild(unlockSection(day));
		box.appendChild(resultNav(day, box));
	}

	// ---------- where the player is, so a refresh + Continue brings them back there ----------
	// Saved: the open tile (its questions or result) and whether its results page is showing.
	// Back on the tiles list nothing is saved, so Continue shows the tiles.
	var VIEW_KEY = 'catmandu.view', viewTile = 0, resumeFinal = false;
	// tile 0 = the tiles list (a game has begun, but no tile is open).
	function setView(tile, final) {
		viewTile = tile || 0;
		try { localStorage.setItem(VIEW_KEY, JSON.stringify({ mode: mode, tile: viewTile, final: !!final })); } catch(e) {}
	}
	// Back on the tiles list.
	function clearView() { resumeFinal = false; setView(0); }
	// A new game: nothing to come back to yet.
	function forgetView() {
		resumeFinal = false; viewTile = 0;
		try { localStorage.removeItem(VIEW_KEY); } catch(e) {}
	}
	// The page to reopen after Continue (or null for the tiles list). Called once, right after the tiles are built.
	function takeSavedView() {
		var v = null;
		try { v = JSON.parse(localStorage.getItem(VIEW_KEY)); } catch(e) {}
		if( !v || v.mode !== mode || !(v.tile >= 1 && v.tile <= count()) || !isOpen(v.tile) ) return null;
		resumeFinal = !!(v.final && result(v.tile));
		return { tile: v.tile, final: resumeFinal };
	}

	// The final page (both games): the day/round title is hidden so it reads as its own page.
	function setFinalPage(box, on) {
		if( viewTile ) setView(viewTile, on);
		var c = box.closest ? box.closest('.content__block') : null;
		if( c ) {
			c.classList.toggle('is-final', on);
			if( on ) c.scrollTop = 0;
		}
	}

	// Advent calendar: the big reveal after December 31.
	function showAdventFinal(box) {
		sound('fanfare');
		box.innerHTML = '';
		setFinalPage(box, true);
		box.appendChild(finale(monthScores()));
		pawConfetti();
		var row = el('div', 'quiz__nav');
		var back = el('button', 'intro__btn intro__btn--ghost', t('navBack'));
		back.type = 'button';
		back.addEventListener('click', function() { showResult(box, TOTAL_DAYS); });
		row.appendChild(back);
		var list = el('button', 'intro__btn intro__btn--ghost', t('navList'));
		list.type = 'button';
		list.addEventListener('click', function(ev) { if( nav && nav.back ) nav.back(ev); });
		row.appendChild(list);
		box.appendChild(row);
	}

	// "New photo unlocked!" with the day's photo and caption (tap to see it big in the album).
	function unlockSection(day) {
		var sec = el('div', 'quiz__unlock'), p = photoById(photoIdFor(day));
		var isNew = justUnlocked === day;
		if( isNew && photoIdFor(day) ) setTimeout(function() { sound('shutter'); }, 1100);
		if( isNew ) justUnlocked = null;
		if( !p ) {
			sec.appendChild(el('p', 'quiz__kicker', '\uD83D\uDCF8 ' + t('unlockedAll')));
			return sec;
		}
		sec.appendChild(el('p', 'quiz__kicker', '\uD83D\uDCF8 ' + (isNew ? t('unlockedNew') : t('unlockedDay'))));
		var fig = el('button', 'quiz__unlock-photo' + (isNew ? ' is-new' : ''));
		fig.type = 'button';
		fig.appendChild(photoImg(p));
		fig.addEventListener('click', function() { openAlbum(day); });
		sec.appendChild(fig);
		sec.appendChild(el('p', 'quiz__unlock-caption', photoCaption(p)));
		sec.appendChild(el('p', 'quiz__hint', t('tapBigger')));
		return sec;
	}

	function photoImg(p, cls) {
		var img = el('img', cls || '');
		img.src = p.src;
		img.alt = photoWho(p).name;
		img.loading = 'lazy';
		if( p.focus ) img.style.objectPosition = (p.focus.x * 100) + '% ' + (p.focus.y * 100) + '%';
		return img;
	}

	// ---------- the album window ----------
	var albumBtn = null;
	function updateAlbumButton() {
		if( albumBtn ) albumBtn.textContent = '📸 ' + t('album') + ' ' + unlockedPhotos().length + '/' + count();
	}


	// The album: one slot per day (advent calendar, 31) or per round (quick game, 10), shown in pages.
	// showDay: open straight on the photo of that day / round.
	function openAlbum(showDay) {
		var old = document.querySelector('.album');
		if( old ) old.parentNode.removeChild(old);
		var overlay = el('div', 'album'), card = el('div', 'album__card');
		overlay.appendChild(card);
		document.body.appendChild(overlay);

		var page = 0;  // the page of the grid being shown

		function close() {
			if( overlay.parentNode ) overlay.parentNode.removeChild(overlay);
			document.removeEventListener('keydown', onKey, true);
		}
		function onKey(ev) {
			if( ev.key === 'Escape' || ev.keyCode === 27 ) { ev.stopPropagation(); close(); }
		}
		document.addEventListener('keydown', onKey, true);
		overlay.addEventListener('click', function(ev) { if( ev.target === overlay ) close(); });

		function perPage() {  // 10 on wider screens (5 x 2), 9 on phones (3 x 3)
			return (window.matchMedia && window.matchMedia('(max-width: 50.75em)').matches) ? 9 : 10;
		}
		function button(cls, label, fn, off) {
			var b = el('button', cls, label);
			b.type = 'button';
			if( off ) { b.disabled = true; b.className += ' is-disabled'; }
			b.addEventListener('click', fn);
			return b;
		}

		function header() {
			card.appendChild(button('album__close', '×', close));
			card.lastChild.setAttribute('aria-label', t('close'));
			var got = unlockedPhotos();
			card.appendChild(el('p', 'quiz__kicker', t('albumKicker')));
			card.appendChild(el('h2', 'intro__title', t('albumCount', { n: got.length, t: count() })));
			return got;
		}

		function showGrid() {
			card.innerHTML = '';
			var got = header(), byDay = {};
			got.forEach(function(u) { byDay[u.day] = u; });
			var size = perPage(), pages = Math.max(1, Math.ceil(count() / size));
			page = Math.max(0, Math.min(page, pages - 1));

			var grid = el('div', 'album__grid');
			for( var d = page * size + 1; d <= Math.min(count(), (page + 1) * size); ++d ) {
				(function(u, day) {
					if( u ) {
						var b = el('button', 'album__item');
						b.type = 'button';
						b.appendChild(photoImg(u.photo));
						b.appendChild(el('span', 'album__item-day', String(day)));
						b.addEventListener('click', function() { showPhoto(u); });
						grid.appendChild(b);
					}
					else {
						var slot = el('div', 'album__item album__item--locked');
						slot.appendChild(el('span', 'album__lock', '🔒'));
						slot.appendChild(el('span', 'album__item-day album__item-day--locked', String(day)));
						grid.appendChild(slot);
					}
				})(byDay[d], d);
			}
			card.appendChild(grid);

			if( pages > 1 ) {
				var pager = el('div', 'album__pager');
				pager.appendChild(button('album__page-btn', '‹', function() { page--; showGrid(); }, page === 0));
				pager.appendChild(el('span', 'album__page-text', t('albumPage', { n: page + 1, t: pages })));
				pager.appendChild(button('album__page-btn', '›', function() { page++; showGrid(); }, page === pages - 1));
				card.appendChild(pager);
			}
			if( !got.length ) card.appendChild(el('p', 'quiz__hint', isQuick() ? t('albumEmptyQuick') : t('albumEmpty')));
		}

		function showPhoto(u) {
			card.innerHTML = '';
			var got = header();
			page = Math.floor((u.day - 1) / perPage());  // "← Album" returns to the page this photo is on
			var i = 0;
			got.forEach(function(g, k) { if( g.day === u.day ) i = k; });

			var view = el('div', 'album__view');
			view.appendChild(photoImg(u.photo, 'album__big'));
			var cat = photoWho(u.photo);
			var who = el('p', 'album__who');
			who.appendChild(el('span', 'intro__cat-name', cat.name));
			who.appendChild(el('span', 'intro__cat-title', cat.title));
			view.appendChild(who);
			view.appendChild(el('p', 'album__caption', photoCaption(u.photo)));
			view.appendChild(el('p', 'quiz__hint', isQuick() ? t('photoQuestion', { n: u.day }) : t('photoDay', { n: u.day })));
			card.appendChild(view);

			// ‹ previous photo · ← Album · next photo ›
			var nav = el('div', 'quiz__nav album__view-nav');
			nav.appendChild(button('album__page-btn', '‹', function() { showPhoto(got[i - 1]); }, i === 0));
			nav.appendChild(button('intro__btn intro__btn--ghost', t('albumBack'), showGrid));
			nav.appendChild(button('album__page-btn', '›', function() { showPhoto(got[i + 1]); }, i === got.length - 1));
			card.appendChild(nav);
		}

		var start = null;
		if( showDay ) unlockedPhotos().forEach(function(u) { if( u.day === showDay ) start = u; });
		if( start ) showPhoto(start); else showGrid();
	}

	// Buttons under a day's result: back to the calendar, and on to the next day
	// (greyed out with "Opens on December N" if the next day isn't open yet).
	var nav = null;
	function backButton() {
		var back = el('button', 'intro__btn intro__btn--ghost', t('navBack'));
		back.type = 'button';
		back.addEventListener('click', function(ev) { if( nav && nav.back ) nav.back(ev); });
		return back;
	}
	// Three ways on from a day's result: previous day, back to the list of days, next day.
	function resultNav(day, box) {
		var row = el('div', 'quiz__nav quiz__nav--days' + (day < TOTAL_DAYS ? '' : ' quiz__nav--no-next'));

		var prev = el('button', 'intro__btn intro__btn--ghost quiz__nav-prev' + (day > 1 ? '' : ' is-disabled'), t('navPrev'));
		prev.type = 'button';
		prev.disabled = day <= 1;
		prev.addEventListener('click', function() { if( day > 1 && nav && nav.next ) nav.next(day - 1); });
		row.appendChild(prev);

		var list = el('button', 'intro__btn intro__btn--ghost quiz__nav-list', t('navList'));
		list.type = 'button';
		list.addEventListener('click', function(ev) { if( nav && nav.back ) nav.back(ev); });
		row.appendChild(list);

		if( day < TOTAL_DAYS ) {
			var open = isOpen(day + 1);
			var next = el('button', 'intro__btn quiz__nav-next' + (open ? '' : ' is-disabled'), open ? t('navNextShort') : t('opens', { n: day + 1 }));
			next.type = 'button';
			next.disabled = !open;
			next.addEventListener('click', function() { if( open && nav && nav.next ) nav.next(day + 1); });
			row.appendChild(next);
		}
		else if( box ) {
			var res = el('button', 'intro__btn quiz__nav-result', t('seeResult'));
			res.type = 'button';
			res.addEventListener('click', function() { showAdventFinal(box); });
			row.appendChild(res);
		}
		return row;
	}

	// ---------- Dec 31: the big reveal ----------
	function finale(scores) {
		var top = scores.ranked[0], topCat = catText(top), n = scores.daysPlayed;
		var pct = function(k) { return scores.total ? Math.round(scores.points[k] / scores.total * 100) : 0; };
		var fin = el('div', 'final');

		// The end-of-game video (both games), silent and looping above the reveal
		var fv = finalVideo();
		fin.appendChild(fv);
		fin.appendChild(makeExpandable(fv));

		// The reveal
		fin.appendChild(el('p', 'final__kicker', t('finalKicker')));
		fin.appendChild(el('p', 'final__lead', isQuick() ? t('quickAfter') : (n === 1 ? t('after1') : t('afterN', { n: n }))));
		fin.appendChild(catPic(top, 'catpic--hero'));
		fin.appendChild(el('h3', 'final__name', topCat.name + '!'));
		fin.appendChild(el('p', 'final__title', topCat.title));
		fin.appendChild(el('p', 'final__about', topCat.about));
		fin.appendChild(el('p', 'final__line', '\u201c' + topCat.lines[0] + '\u201d'));
		var second = scores.ranked[1];
		if( second && scores.points[second] > 0 ) {
			fin.appendChild(el('p', 'final__second', t('second', { name: catText(second).name, pct: pct(second) })));
		}

		// Your month in numbers
		var stats = el('div', 'final__stats');
		var statList = isQuick() ?
			[[n + '/' + QUICK_COUNT, t('statQs')], [String(scores.wins[top]), t('statAnswersAs', { name: topCat.name })], [pct(top) + '%', t('statPct')]] :
			[[n + '/' + TOTAL_DAYS, t('statPlayed')], [String(scores.wins[top]), t('statWins', { name: topCat.name })], [pct(top) + '%', t('statPct')]];
		statList.forEach(function(st) {
			var tile = el('div', 'final__stat');
			tile.appendChild(el('span', 'final__stat-num', st[0]));
			tile.appendChild(el('span', 'final__stat-label', st[1]));
			stats.appendChild(tile);
		});
		fin.appendChild(stats);

		// Your month at a glance: one circle per day, showing the cat you were
		fin.appendChild(el('p', 'quiz__kicker final__section', isQuick() ? t('glanceQuick') : t('glance')));
		var grid = el('div', 'final__days' + (isQuick() ? ' final__days--quick' : ''));
		for( var d = 1; d <= count(); ++d ) {
			var cell = el('div', 'final__day'), r = result(d);
			if( r ) {
				cell.appendChild(catPic(r, 'catpic--tiny'));
				cell.title = (isQuick() ? t('round', { n: d, t: QUICK_COUNT }) : t('date', { n: d })) + ': ' + catText(r).name;
			}
			else {
				cell.appendChild(el('span', 'final__day-empty', String(d)));
			}
			grid.appendChild(cell);
		}
		fin.appendChild(grid);

		// All seven cats
		fin.appendChild(el('p', 'quiz__kicker final__section', t('allCats')));
		fin.appendChild(monthBars(scores, 0, true));

		// Share
		var share = el('button', 'intro__btn final__share', t('share'));
		share.type = 'button';
		share.addEventListener('click', function() {
			var text = t('shareText', { name: topCat.name, title: topCat.title }),
				url = SHARE_URL;
			if( navigator.share ) {
				navigator.share({ title: 'Jingle Paws', text: text, url: url }).catch(function() {});
			}
			else if( navigator.clipboard ) {
				navigator.clipboard.writeText(text + ' ' + url).then(function() { share.textContent = t('copied'); });
			}
		});
		fin.appendChild(share);
		fin.appendChild(el('p', 'quiz__thanks', isQuick() ? t('thanksQuick') : t('thanks')));
		return fin;
	}

	// img/cats/finalscene.mp4: only created (and downloaded) when a game ends.
	function finalVideo() {
		var v = el('video', 'final__video');
		v.src = 'img/cats/finalscene.mp4';
		v.muted = true;
		v.loop = true;
		v.playsInline = true;
		v.setAttribute('muted', '');
		v.setAttribute('playsinline', '');
		v.setAttribute('aria-hidden', 'true');
		var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if( !calm ) {
			v.autoplay = true;
			// The first play has its own sound (if the game's sound is on); every replay of the loop
			// is silent. The background music keeps playing the whole time.
			var withSound = !!(window.JPSound && JPSound.isOn());
			function silent() {
				v.muted = true;
				v.setAttribute('muted', '');
				v.loop = true;
			}
			function start() {
				var p = v.play();
				if( p && p.catch ) p.catch(function() {
					// the browser won't play it with sound (no tap yet): play it silently instead
					if( !v.muted ) { silent(); var q = v.play(); if( q && q.catch ) q.catch(function() {}); }
				});
			}
			if( withSound ) {
				v.muted = false;
				v.removeAttribute('muted');
				v.loop = false;  // stop after the first play, then loop silently from there
				// phones pause the music while this plays with sound: hold it, and bring it back afterwards
				v.addEventListener('play', function() { if( !v.muted && JPSound.hold ) JPSound.hold(true); }, { once: true });
				// it pauses when it reaches the end, or when the page is left mid-way: the music carries on
				v.addEventListener('pause', function() { if( JPSound.hold ) JPSound.hold(false); }, { once: true });
				v.addEventListener('ended', function() {
					silent();
					start();
				}, { once: true });
				// pressing 🔇 during the first play silences the video too
				if( JPSound.onChange ) JPSound.onChange(function(on) { if( !on ) { silent(); if( JPSound.hold ) JPSound.hold(false); } });
			}
			// start once it is on the page
			setTimeout(start, 0);
		}
		else {
			v.preload = 'metadata'; // a still first frame for people who asked for less motion
		}
		return v;
	}

	// Gold and green paw prints raining down for a few seconds.
	function pawConfetti() {
		var layer = el('div', 'paw-confetti');
		for( var i = 0; i < 36; ++i ) {
			var p = el('span', 'paw-confetti__paw' + (i % 3 === 0 ? ' is-green' : ''));
			p.style.left = (Math.random() * 100) + '%';
			p.style.animationDelay = (0.8 + Math.random() * 2.2) + 's';
			p.style.animationDuration = (2.8 + Math.random() * 2) + 's';
			p.style.setProperty('--size', (14 + Math.random() * 18) + 'px');
			p.style.setProperty('--spin', (Math.random() * 720 - 360) + 'deg');
			layer.appendChild(p);
		}
		document.body.appendChild(layer);
		setTimeout(function() { if( layer.parentNode ) layer.parentNode.removeChild(layer); }, 8000);
	}

	// ---------- quick game screens ----------
	function showQuickQuestion(box, n, onDone, step, given) {
		step = step || 0;
		given = given || [];
		var q = questionById(quick.qs[n - 1][step]);
		box.innerHTML = '';
		box.appendChild(el('p', 'quiz__kicker', t('roundQ', { n: step + 1, t: QUICK_PER_ROUND })));
		box.appendChild(el('h4', 'quiz__question', q[0]));
		var list = el('div', 'quiz__answers');
		Object.keys(q[1]).forEach(function(key) {
			var b = el('button', 'quiz__answer', q[1][key]);
			b.type = 'button';
			b.addEventListener('click', function() {
				sound('pop');
				var picks = given.concat(key);
				if( step + 1 < QUICK_PER_ROUND ) {
					showQuickQuestion(box, n, onDone, step + 1, picks);
					return;
				}
				quick.picks[n] = picks;
				quick.answers[n] = dayWinner(picks);
				var pid = pickPhoto();
				if( pid ) quick.photos[n] = pid;
				justUnlocked = n;
				saveQuick();
				updateAlbumButton();
				if( onDone ) onDone(key);
				showQuickResult(box, n);
				sound('chime');
			});
			list.appendChild(b);
		});
		box.appendChild(list);
		var row = el('div', 'quiz__nav quiz__nav--question');
		row.appendChild(backButton());
		box.appendChild(row);
		if( document.activeElement && document.activeElement.blur ) document.activeElement.blur();
	}

	// After one quick answer: which cat it belongs to, and how the game is going.
	function showQuickResult(box, n) {
		var key = result(n), cat = catText(key), scores = monthScores();
		box.innerHTML = '';
		setFinalPage(box, false);
		box.appendChild(el('p', 'quiz__kicker', t('answerIs')));
		var card = el('div', 'quiz__result');
		card.appendChild(catPic(key));
		var txt = el('div', 'quiz__result-text');
		txt.appendChild(el('h4', 'quiz__cat', cat.name));
		txt.appendChild(el('p', 'quiz__cat-title', cat.title));
		txt.appendChild(el('p', 'quiz__line', '\u201c' + cat.lines[n % cat.lines.length] + '\u201d'));
		card.appendChild(txt);
		box.appendChild(card);
		box.appendChild(el('p', 'quiz__about', cat.about));
		var so = el('div', 'quiz__sofar');
		so.appendChild(el('p', 'quiz__kicker', t('quickProgress', { n: scores.daysPlayed, t: QUICK_COUNT })));
		so.appendChild(monthBars(scores, 3));
		if( !quickDone() ) so.appendChild(el('p', 'quiz__hint', t('quickHint')));
		box.appendChild(so);
		box.appendChild(unlockSection(n));

		box.appendChild(quickNav(box, n));
	}

	// Under a quick answer: previous question, back to the questions, next question
	// (and "See my result" once all 10 are answered).
	function quickNav(box, n) {
		var row = el('div', 'quiz__nav quiz__nav--days' + (n < QUICK_COUNT ? '' : ' quiz__nav--no-next'));
		function btn(cls, label, fn, off) {
			var b = el('button', 'intro__btn ' + cls + (off ? ' is-disabled' : ''), label);
			b.type = 'button';
			b.disabled = !!off;
			b.addEventListener('click', fn);
			row.appendChild(b);
			return b;
		}
		btn('intro__btn--ghost quiz__nav-prev', t('navPrevQ'), function() { if( n > 1 && nav && nav.next ) nav.next(n - 1); }, n <= 1);
		btn('intro__btn--ghost quiz__nav-list', t('navListQ'), function(ev) { if( nav && nav.back ) nav.back(ev); });
		if( n < QUICK_COUNT ) {
			btn('quiz__nav-next', lang === 'el' ? t('navNextQShort') : t('navNextQ'), function() { if( nav && nav.next ) nav.next(n + 1); });
		}
		if( quickDone() ) {
			btn('quiz__nav-result', t('seeResult'), function() { showQuickFinal(box, n); });
		}
		return row;
	}

	// All 10 answered: the big reveal, plus "Play again" (a new set of 10 questions).
	function showQuickFinal(box, fromN) {
		sound('fanfare');
		box.innerHTML = '';
		setFinalPage(box, true);
		box.appendChild(finale(monthScores()));
		pawConfetti();
		var row = el('div', 'quiz__nav');
		var back = el('button', 'intro__btn intro__btn--ghost', t('navBack'));
		back.type = 'button';
		back.addEventListener('click', function() { showQuickResult(box, fromN || QUICK_COUNT); });
		row.appendChild(back);
		var again = el('button', 'intro__btn', t('playAgain'));
		again.type = 'button';
		again.addEventListener('click', function() {
			quick = newQuickGame();
			saveQuick();
			forgetView();
			window.location.reload();
		});
		row.appendChild(again);
		box.appendChild(row);
	}

	function showQuestion(box, day, step, answers, onDone) {
		var d = { q: state.deck[day - 1].map(questionById) }, q = d.q[step];
		box.innerHTML = '';
		box.appendChild(el('p', 'quiz__kicker', t('question', { n: step + 1, t: d.q.length })));
		box.appendChild(el('h4', 'quiz__question', q[0]));
		var list = el('div', 'quiz__answers');
		Object.keys(q[1]).forEach(function(key) {
			var b = el('button', 'quiz__answer', q[1][key]);
			b.type = 'button';
			b.addEventListener('click', function() {
				sound('pop');
				var next = answers.concat(key);
				if( step + 1 < d.q.length ) {
					showQuestion(box, day, step + 1, next, onDone);
				}
				else {
					state.days[day] = { answers: next, cat: dayWinner(next), photo: pickPhoto() };
					if( !state.days[day].photo ) delete state.days[day].photo;
					justUnlocked = day;
					save();
					updateAlbumButton();
					showResult(box, day);
					sound('chime');
					if( onDone ) onDone(state.days[day].cat);
				}
			});
			list.appendChild(b);
		});
		box.appendChild(list);
		// Back to the list of days (the only way back now that the corner button is gone)
		var row = el('div', 'quiz__nav quiz__nav--question');
		row.appendChild(backButton());
		box.appendChild(row);
		// Nothing starts out selected: drop focus from the button that was just tapped.
		if( document.activeElement && document.activeElement.blur ) document.activeElement.blur();
	}

	// Fill a day's box: the questions if not played yet, otherwise the saved result.
	// navigation: { back: fn, next: fn(dayNumber) } from the calendar
	function render(box, day, onDone, navigation) {
		nav = navigation || null;
		box.classList.add('quiz');
		if( resumeFinal ) {  // reopening the results page after a refresh
			resumeFinal = false;
			setView(day, true);
			if( isQuick() ) showQuickFinal(box, day); else showAdventFinal(box);
			return;
		}
		setView(day, false);
		setFinalPage(box, false);
		if( isQuick() ) {
			if( result(day) ) showQuickResult(box, day);
			else showQuickQuestion(box, day, onDone);
			return;
		}
		if( result(day) ) showResult(box, day);
		else showQuestion(box, day, 0, [], onDone);
	}

	// Build the 31 content blocks (title + quiz area + date) and set each cube's hover title.
	// Runs after the language is chosen, so everything is in the right language.
	function prepare(calendarEl, contentEl) {
		[].slice.call(contentEl.querySelectorAll('.content__block')).forEach(function(b) { b.parentNode.removeChild(b); });
		var anchor = contentEl.querySelector('.content__number');
		var cubes = [].slice.call(calendarEl.querySelectorAll('.cube'));
		document.body.classList.toggle('mode-quick', isQuick());
		// Short instruction above the tiles (inside the calendar, so it fades out with it when a day opens)
		var oldBar = calendarEl.querySelector('.calendar-bar');
		if( oldBar ) oldBar.parentNode.removeChild(oldBar);
		var bar = el('div', 'calendar-bar');
		bar.appendChild(el('p', 'calendar-hint', isQuick() ? t('hintQuick') : t('hintAdvent')));
		albumBtn = null;
		if( PHOTOS.length ) {
			// the photo album lives next to the instruction (each game has its own album)
			albumBtn = el('button', 'album-btn');
			albumBtn.type = 'button';
			albumBtn.addEventListener('click', function() { openAlbum(); });
			updateAlbumButton();
			bar.appendChild(albumBtn);
		}
		calendarEl.insertBefore(bar, calendarEl.firstChild);
		// quick game: only 10 tiles
		cubes.slice(count()).forEach(function(c) { c.parentNode.removeChild(c); });
		for( var i = 0; i < count(); ++i ) {
			var day = i + 1, block = el('div', 'content__block');
			block.appendChild(el('h3', 'content__title'));  // kept empty: the day titles are gone
			block.appendChild(el('div', 'content__description'));
			block.appendChild(el('p', 'content__meta', isQuick() ? t('round', { n: day, t: QUICK_COUNT }) : t('date', { n: day })));
			contentEl.insertBefore(block, anchor);
			if( cubes[i] ) cubes[i].setAttribute('data-title', previewTitle(day));
		}
	}


	// One calendar tile: the day number, or (once played) the photo of the cat you were,
	// with the date on a small badge. Today's open tile gets a highlight.
	function fillTile(cube, day) {
		var r = result(day), tile = el('div', 'tile');
		cube.innerHTML = '';
		cube.classList.toggle('cube--done', !!r);
		cube.classList.toggle('cube--today', !isQuick() && !r && isOpen(day) && day === today());
		if( r ) {
			tile.appendChild(catPic(r, 'catpic--tile'));
			tile.appendChild(el('span', 'tile__badge', String(day)));
		}
		else {
			tile.appendChild(el('span', 'tile__num', String(day)));
		}
		cube.appendChild(tile);
	}

	function previewTitle(day) {
		if( !isOpen(day) ) return t('opens', { n: day });
		var r = result(day);
		if( r ) return isQuick() ? t('youAnswered', { name: catText(r).name }) : t('youWere', { name: catText(r).name });
		return isQuick() ? t('round', { n: day, t: QUICK_COUNT }) : t('date', { n: day });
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
			b.addEventListener('click', function(ev) { sound('pop'); fn(ev); });
			return b;
		}

		// The starting page shows the picture of the cats around the tree at the top of the card.
		// A short silent video that loops (muted, so phones allow it to play by itself).
		var hero = el('video', 'intro__hero');
		hero.src = 'img/cats/gang.mp4';
		hero.muted = true;
		hero.loop = true;
		hero.autoplay = true;
		hero.playsInline = true;
		hero.setAttribute('muted', '');
		hero.setAttribute('playsinline', '');
		hero.setAttribute('aria-hidden', 'true');
		var heroBadge = makeExpandable(hero);
		var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		function playHero(v) {
			if( calm ) return; // people who asked for less motion see a still first frame
			var p = (v || hero).play();
			if( p && p.catch ) p.catch(function() {});
		}
		var readyVideo = el('video', 'intro__hero');
		readyVideo.src = 'img/cats/pritsosxezei.mp4';
		readyVideo.muted = true;
		readyVideo.loop = true;
		readyVideo.playsInline = true;
		readyVideo.preload = 'auto';
		readyVideo.setAttribute('muted', '');
		readyVideo.setAttribute('playsinline', '');
		readyVideo.setAttribute('aria-hidden', 'true');
		var readyBadge = makeExpandable(readyVideo);
		function setHero(on) {
			card.classList.toggle('intro__card--hero', on);
		}

		// Remember which setup page the player is on (and whether it's a "Start a new game" setup),
		// so a refresh brings them back to that page instead of starting over or jumping to the tiles.
		var INTRO_KEY = 'catmandu.intro';
		function saveStep(step) {
			try { localStorage.setItem(INTRO_KEY, JSON.stringify({ step: step, fresh: freshStart })); } catch(e) {}
		}
		function loadStep() {
			try {
				var s = JSON.parse(localStorage.getItem(INTRO_KEY));
				if( s && steps[s.step] ) return s;
			} catch(e) {}
			return null;
		}
		function clearStep() {
			try { localStorage.removeItem(INTRO_KEY); } catch(e) {}
		}
		function goToStep(s) {
			freshStart = !!s.fresh;
			steps[s.step]();
		}

		function showLanguage() {
			saveStep('language');
			setHero(true);
			card.innerHTML = '';
			card.appendChild(hero);
			card.appendChild(heroBadge);
			playHero();
			card.appendChild(el('p', 'quiz__kicker', 'Welcome · Καλώς ήρθες'));
			var title = el('h2', 'intro__title intro__title--lang');
			title.appendChild(el('span', '', 'Choose your language'));
			title.appendChild(el('span', 'intro__title-sub', 'Διάλεξε γλώσσα'));
			card.appendChild(title);
			var langs = el('div', 'intro__langs');
			[['en', FLAG_UK, 'English'], ['el', FLAG_GR, 'Ελληνικά']].forEach(function(l) {
				var b = button('', function() { setLang(l[0]); showMode(); });
				b.className += ' intro__btn--lang intro__btn--ghost'; // both look the same: nothing pre-selected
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

		// Choose the game: the 31-day advent calendar or a quick 10-question game.
		function showMode() {
			saveStep('mode');
			setHero(false);
			card.innerHTML = '';
			card.appendChild(el('p', 'quiz__kicker', t('modeKicker')));
			card.appendChild(el('h2', 'intro__title', t('modeTitle')));
			var modes = el('div', 'intro__modes');
			[['advent', '\uD83D\uDCC5', t('modeAdvent'), t('modeAdventText')], ['quick', '\u26A1', t('modeQuick'), t('modeQuickText')]].forEach(function(m) {
				var b = el('button', 'intro__mode'); // no option pre-selected: the player always chooses
				b.type = 'button';
				b.setAttribute('data-mode', m[0]);
				b.appendChild(el('span', 'intro__mode-icon', m[1]));
				var tx = el('span', 'intro__mode-text');
				tx.appendChild(el('span', 'intro__mode-title', m[2]));
				tx.appendChild(el('span', 'intro__mode-desc', m[3]));
				b.appendChild(tx);
				b.addEventListener('click', function() { sound('pop'); setMode(m[0]); showRules(); });
				modes.appendChild(b);
			});
			card.appendChild(modes);
			var nav = el('div', 'intro__nav');
			var back = button(t('back'), showLanguage);
			back.className += ' intro__btn--ghost';
			nav.appendChild(back);
			card.appendChild(nav);
			wrap.scrollTop = 0;
		}

		function showRules() {
			saveStep('rules');
			setHero(false);
			card.innerHTML = '';
			card.appendChild(el('p', 'quiz__kicker', t('howTo')));
			card.appendChild(el('h2', 'intro__title', isQuick() ? t('quickRulesTitle') : t('rulesTitle')));
			var list = el('ul', 'intro__rules');
			var icons = isQuick() ? ['\uD83D\uDD22', '\u2753', '\uD83D\uDC31', '\uD83C\uDFC6'] : ['🎁', '❓', '🐱', '📅', '🏆'];
			t(isQuick() ? 'quickRules' : 'rules').forEach(function(text, i) {
				var li = el('li');
				li.appendChild(el('span', 'intro__icon', icons[i]));
				li.appendChild(el('span', '', text));
				list.appendChild(li);
			});
			card.appendChild(list);
			var nav = el('div', 'intro__nav');
			var back = button(t('back'), showMode);
			back.className += ' intro__btn--ghost';
			nav.appendChild(back);
			nav.appendChild(button(t('cont'), showCats));
			card.appendChild(nav);
			wrap.scrollTop = 0;
		}

		function showCats() {
			saveStep('cats');
			setHero(false);
			card.innerHTML = '';
			card.appendChild(el('p', 'quiz__kicker', t('meet')));
			card.appendChild(el('h2', 'intro__title', t('meetTitle')));
			var list = el('div', 'intro__cats');
			CATMAS_ORDER.forEach(function(key) {
				var cat = catText(key), row = el('div', 'intro__cat');
				// the round photo: tap it to see the whole photo large
				var pic = catPic(key, 'catpic--small catpic--zoom');
				pic.setAttribute('role', 'button');
				pic.setAttribute('tabindex', '0');
				pic.setAttribute('aria-label', cat.name + ': ' + t('expandPhoto'));
				function openPic() { sound('pop'); expandImage(cat.photo, cat.name, cat.title); }
				pic.addEventListener('click', openPic);
				pic.addEventListener('keydown', function(ev) { if( ev.key === 'Enter' || ev.key === ' ' ) { ev.preventDefault(); openPic(); } });
				row.appendChild(pic);
				var tx = el('div', 'intro__cat-text');
				var head = el('p', 'intro__cat-head');
				head.appendChild(el('span', 'intro__cat-name', cat.name));
				var catTitle = el('span', 'intro__cat-title', cat.title);
				if( cat.video ) {  // a little ▶ next to the title: opens the cat's video, with sound
					// A drawn triangle, not the ▶ character: iPhones turn that into a blue emoji.
					var vb = el('button', 'intro__cat-video');
					vb.type = 'button';
					vb.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M2.5 1.2 L8.8 5 L2.5 8.8 Z" fill="currentColor"/></svg>';
					vb.title = cat.videoLabel || '';
					vb.setAttribute('aria-label', cat.videoLabel || cat.name);
					vb.addEventListener('click', function() { expandVideo(cat.video, true); });
					catTitle.appendChild(vb);
				}
				head.appendChild(catTitle);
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
			nav.appendChild(button(t('next'), showReady));
			card.appendChild(nav);
			wrap.scrollTop = 0;
		}

		// Last step: "Are you ready?" with Pritsos's video, then Begin.
		function showReady() {
			saveStep('ready');
			setHero(true);
			card.innerHTML = '';
			card.appendChild(readyVideo);
			card.appendChild(readyBadge);
			playHero(readyVideo);
			card.appendChild(el('p', 'quiz__kicker', t('readyKicker')));
			card.appendChild(el('h2', 'intro__title', t('readyTitle')));
			var nav = el('div', 'intro__nav');
			var back = button(t('back'), showCats);
			back.className += ' intro__btn--ghost';
			nav.appendChild(back);
			nav.appendChild(button(t('begin'), function() {
				if( freshStart ) clearGame();
				begin();
			}));
			card.appendChild(nav);
			wrap.scrollTop = 0;
		}

		// Leave the intro and show the tiles.
		function begin() {
			clearStep();
			// remember that this game has begun (on the tiles list), unless a page is already saved
			var v = null;
			try { v = JSON.parse(localStorage.getItem(VIEW_KEY)); } catch(e) {}
			if( !v || v.mode !== mode ) clearView();
			wrap.parentNode.removeChild(wrap);
			document.body.classList.remove('intro-active');
			if( onBegin ) onBegin();
		}

		// "Start a new game": the chosen game's answers are cleared when the player presses Begin.
		var freshStart = false;
		function clearGame() {
			if( isQuick() ) { quick = newQuickGame(); saveQuick(); }
			else { state.days = {}; state.deck = deal(TOTAL_DAYS, ADVENT_PER_DAY); save(); }
			forgetView();
		}

		// Shown on reload when a game is already under way: continue it, or start again.
		function showResume() {
			setHero(true);
			card.innerHTML = '';
			card.appendChild(hero);
			card.appendChild(heroBadge);
			playHero();
			card.appendChild(el('p', 'quiz__kicker', t('resumeKicker')));
			card.appendChild(el('h2', 'intro__title', t('resumeTitle')));
			var done = isQuick() ? quickAnswered() : Object.keys(state.days).length,
				total = isQuick() ? QUICK_COUNT : TOTAL_DAYS;
			var info = el('div', 'intro__mode intro__resume');
			info.appendChild(el('span', 'intro__mode-icon', isQuick() ? '⚡' : '📅'));
			var tx = el('span', 'intro__mode-text');
			tx.appendChild(el('span', 'intro__mode-title', isQuick() ? t('modeQuick') : t('modeAdvent')));
			tx.appendChild(el('span', 'intro__mode-desc', isQuick() ? t('resumeQuick', { n: done, t: total }) : t('resumeAdvent', { n: done, t: total })));
			var bar = el('span', 'intro__resume-bar'), fill = el('span', 'intro__resume-fill');
			fill.style.width = Math.round(done / total * 100) + '%';
			bar.appendChild(fill);
			tx.appendChild(bar);
			info.appendChild(tx);
			card.appendChild(info);
			var nav = el('div', 'intro__nav intro__nav--resume');
			var fresh = button(t('resumeNew'), function() { freshStart = true; showLanguage(); });
			fresh.className += ' intro__btn--ghost';
			nav.appendChild(fresh);
			// Continue: back to the setup page they left (if they were setting up a new game), else the tiles.
			nav.appendChild(button(t('resumeContinue'), function() { if( saved ) goToStep(saved); else begin(); }));
			card.appendChild(nav);
			card.appendChild(el('p', 'quiz__hint intro__resume-note', t('resumeNote')));
			wrap.scrollTop = 0;
		}

		var steps = { language: showLanguage, mode: showMode, rules: showRules, cats: showCats, ready: showReady };
		var saved = loadStep();
		if( saved && saved.step === 'language' && !saved.fresh ) saved = null;  // nothing chosen yet: just start
		// "Welcome back" (Continue / Start a new game) whenever there is somewhere to go back to:
		// answers in this game, a setup that was under way, or a tile that was open.
		var started = isQuick() ? quickAnswered() > 0 : Object.keys(state.days).length > 0;
		var openView = null;
		try { openView = JSON.parse(localStorage.getItem('catmandu.view')); } catch(e) {}
		var wasOnTile = !!(openView && openView.mode === mode);
		if( started || saved || wasOnTile ) showResume();
		else showLanguage();
	}

	// Leaving the page (closing the tab, switching app, locking the phone): videos playing with sound
	// stop too (the music is stopped in sounds.js). Back on the page, the ending video loops again, silently.
	document.addEventListener('visibilitychange', function() {
		[].forEach.call(document.querySelectorAll('video'), function(v) {
			if( document.hidden ) { if( !v.muted && !v.paused ) v.pause(); }
			else if( v.classList.contains('final__video') && v.paused ) {
				v.muted = true; v.loop = true;
				var p = v.play(); if( p && p.catch ) p.catch(function() {});
			}
		});
	});

	applyLang();
	soundControls();

	window.Catmandu = {
		intro: intro,
		prepare: prepare,
		render: render,
		isOpen: isOpen,
		result: result,
		previewTitle: previewTitle,
		fillTile: fillTile,
		openAlbum: openAlbum,
		clearView: clearView,
		takeSavedView: takeSavedView
	};

})(window);
