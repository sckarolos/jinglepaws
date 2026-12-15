/**
 * Jingle Paws sounds - all made in code with the Web Audio API (no sound files to download).
 *
 *   JPSound.play('tile' | 'nope' | 'pop' | 'chime' | 'shutter' | 'fanfare')
 *   JPSound.isOn() / JPSound.setOn(bool)            all sound on/off: effects + background music (on by default, remembered)
 *   JPSound.musicOn() / JPSound.setMusic(bool)       background music on/off (off by default):
 *                                                    sounds/bgmusic.mp3, or the music-box carol if that file can't play
 *
 * Browsers only allow sound after the player has tapped something; every sound here
 * is started by a tap, so that is never a problem.
 */
;(function(window) {
	'use strict';

	var SOUND_KEY = 'catmandu.sound';  // 'off' when the player muted the game
	var MUSIC_KEY = 'catmandu.music';  // 'on' when the player turned the music on

	// One switch for everything: sound effects and background music together. On by default.
	// Sound is ON by default. Only a mute the player chose with the 🔊 button is remembered.
	var on = true;
	try { on = localStorage.getItem(SOUND_KEY) !== 'off'; } catch(e) {}
	var music = on;

	var ctx = null, sfx = null, mus = null;
	function audio() {
		if( !ctx ) {
			var AC = window.AudioContext || window.webkitAudioContext;
			if( !AC ) return null;
			ctx = new AC();
			sfx = ctx.createGain(); sfx.gain.value = 0.5; sfx.connect(ctx.destination);
			mus = ctx.createGain(); mus.gain.value = 0.16; mus.connect(ctx.destination);
		}
		if( ctx.state === 'suspended' ) ctx.resume();
		return ctx;
	}

	// ---------- building blocks ----------
	// A bell: a sine tone plus a brighter overtone, fading out.
	function bell(freq, at, dur, vol, out) {
		var c = ctx, t = c.currentTime + (at || 0);
		[[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(function(p) {
			var o = c.createOscillator(), g = c.createGain();
			o.type = 'sine';
			o.frequency.value = freq * p[0];
			g.gain.setValueAtTime(0.0001, t);
			g.gain.exponentialRampToValueAtTime((vol || 0.3) * p[1], t + 0.01);
			g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.8) / (p[0] > 1 ? 1.8 : 1));
			o.connect(g); g.connect(out || sfx);
			o.start(t); o.stop(t + (dur || 0.8) + 0.05);
		});
	}
	// A tone that slides from one pitch to another.
	function slide(type, f1, f2, at, dur, vol) {
		var c = ctx, t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain();
		o.type = type;
		o.frequency.setValueAtTime(f1, t);
		o.frequency.exponentialRampToValueAtTime(f2, t + dur);
		g.gain.setValueAtTime(0.0001, t);
		g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
		g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
		o.connect(g); g.connect(sfx);
		o.start(t); o.stop(t + dur + 0.02);
	}
	// A short burst of noise (clicks, shutter, drum).
	var noiseBuf = null;
	function noise(at, dur, vol, filterType, filterFreq) {
		var c = ctx, t = c.currentTime + (at || 0);
		if( !noiseBuf ) {
			noiseBuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
			var d = noiseBuf.getChannelData(0);
			for( var i = 0; i < d.length; ++i ) d[i] = Math.random() * 2 - 1;
		}
		var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
		s.buffer = noiseBuf;
		f.type = filterType || 'highpass';
		f.frequency.value = filterFreq || 2000;
		g.gain.setValueAtTime(vol, t);
		g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
		s.connect(f); f.connect(g); g.connect(sfx);
		s.start(t); s.stop(t + dur + 0.02);
	}

	// ---------- the sounds ----------
	var SOUNDS = {
		// opening a tile: a little jingle bell
		tile: function() {
			bell(1568, 0, 0.5, 0.22);
			bell(2093, 0.07, 0.6, 0.18);
			noise(0, 0.12, 0.05, 'highpass', 6000);
			noise(0.07, 0.12, 0.04, 'highpass', 7000);
		},
		// tapping a day that isn't open yet: a soft "nope"
		nope: function() {
			slide('triangle', 180, 120, 0, 0.12, 0.25);
			slide('triangle', 150, 100, 0.13, 0.16, 0.22);
		},
		// choosing an answer: a gentle pop
		pop: function() {
			slide('sine', 720, 300, 0, 0.09, 0.3);
		},
		// a day's / round's result: a short rising chime
		chime: function() {
			bell(1047, 0, 0.7, 0.18);
			bell(1319, 0.09, 0.7, 0.16);
			bell(1568, 0.18, 0.9, 0.16);
		},
		// a new photo unlocked: a camera shutter
		shutter: function() {
			noise(0, 0.04, 0.35, 'highpass', 3000);
			slide('square', 2200, 900, 0, 0.03, 0.04);
			noise(0.09, 0.06, 0.25, 'bandpass', 2500);
		},
		// Show results: a drumroll, then a jingly fanfare
		fanfare: function() {
			var roll = 1.1;
			for( var t = 0; t < roll; t += 0.045 ) {
				noise(t, 0.05, 0.05 + 0.2 * (t / roll), 'bandpass', 1800);
			}
			noise(roll, 0.25, 0.4, 'lowpass', 900); // the final hit
			[523, 659, 784, 1047].forEach(function(f, i) { bell(f, roll + i * 0.11, 1.2, 0.2); });
			[1047, 1319, 1568, 2093].forEach(function(f) { bell(f, roll + 0.55, 1.6, 0.12); });
			for( var k = 0; k < 8; ++k ) bell(2093 + Math.random() * 2000, roll + 0.6 + k * 0.09, 0.4, 0.06); // sparkles
		}
	};

	function play(name) {
		if( !on || !SOUNDS[name] || !audio() ) return;
		try { SOUNDS[name](); } catch(e) {}
	}

	// ---------- music box: "Jingle Bells" (out of copyright), looping ----------
	// [note, beats]: C5=523 D5=587 E5=659 F5=698 G5=784 A5=880 B4=494 C6=1047; 0 = rest
	var N = { c: 523, d: 587, e: 659, f: 698, g: 784, a: 880, b: 494, C: 1047, r: 0 };
	var TUNE = (
		'e1 e1 e2 e1 e1 e2 e1 g1 c1.5 d.5 e4 ' +
		'f1 f1 f1.5 f.5 f1 e1 e1 e.5 e.5 e1 d1 d1 e1 d2 g2 ' +
		'e1 e1 e2 e1 e1 e2 e1 g1 c1.5 d.5 e4 ' +
		'f1 f1 f1.5 f.5 f1 e1 e1 e.5 e.5 g1 g1 f1 d1 c4 r2'
	).split(' ').map(function(s) { return [N[s.charAt(0)], parseFloat(s.slice(1))]; });
	var BEAT = 0.3, musicTimer = null;

	function playTune() {
		if( !music || !on || !audio() ) return;
		var t = 0;
		TUNE.forEach(function(n) {
			if( n[0] ) bell(n[0] * 2, t, Math.max(0.5, n[1] * BEAT * 1.6), 0.5, mus);
			t += n[1] * BEAT;
		});
		musicTimer = setTimeout(playTune, t * 1000);
	}
	function stopTune() {
		clearTimeout(musicTimer);
		musicTimer = null;
		if( mus && ctx ) { // fade out what is already scheduled
			mus.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
			var old = mus;
			setTimeout(function() { old.disconnect(); }, 800);
			mus = ctx.createGain(); mus.gain.value = 0.16; mus.connect(ctx.destination);
		}
	}

	// ---------- background music: the track in sounds/ (the music box above is the backup) ----------
	var MUSIC_FILE = 'sounds/bgmusic.mp3';  // 7-minute cut (06:50-13:58 of the original), fades at both ends
	var MUSIC_VOLUME = 0.35;
	var POS_KEY = 'catmandu.musicPos2';   // where the track was, so it carries on after a reload
	var track = null, trackFailed = false, fadeTimer = null;

	// Fade the track's volume. iPhones/iPads ignore volume changes from websites (it always stays 1),
	// so if the volume doesn't move, finish straight away instead of waiting for it forever.
	function fadeTo(target, done) {
		clearInterval(fadeTimer);
		var tr = track;
		if( !tr ) { if( done ) done(); return; }
		var finished = false;
		function finish() {
			if( finished ) return;
			finished = true;
			clearInterval(fadeTimer);
			try { tr.volume = target; } catch(e) {}
			if( done ) done();
		}
		fadeTimer = setInterval(function() {
			if( Math.abs(target - tr.volume) <= 0.03 ) return finish();
			var before = tr.volume;
			tr.volume = Math.max(0, Math.min(1, before + (target > before ? 0.03 : -0.03)));
			if( tr.volume === before ) finish();  // volume is locked (iOS): don't wait
		}, 40);
		setTimeout(finish, 1500);  // never take longer than this
	}
	function getTrack() {
		if( !track && !trackFailed ) {
			track = new Audio(MUSIC_FILE);
			track.loop = true;
			track.preload = 'none';
			track.volume = 0;
			// carry on where it was last time, once the browser knows the track's length
			track.addEventListener('loadedmetadata', function() {
				try { var pos = parseFloat(localStorage.getItem(POS_KEY)); if( pos > 0 && pos < track.duration ) track.currentTime = pos; } catch(e) {}
			}, { once: true });
			track.addEventListener('error', function() { trackFailed = true; track = null; startMusic(); });
			// Phones (iPhone especially) pause the music when a video plays its own sound. The track keeps
			// its place, so carry on from there: right after the video (see hold), or on the next tap.
			track.addEventListener('pause', function() {
				if( on && music && !held && !away ) waitForTap();
			});
		}
		return track;
	}

	// Used by the loading screen: download the music before the game starts.
	// Resolves when it can play, fails, or the browser stops loading (iPhones only load after a tap).
	function preloadMusic() {
		return new Promise(function(resolve) {
			var tr = getTrack();
			if( !tr || tr.readyState >= 4 ) return resolve();
			['canplaythrough', 'error', 'suspend', 'stalled'].forEach(function(ev) { tr.addEventListener(ev, function() { resolve(); }, { once: true }); });
			tr.preload = 'auto';
			tr.load();
		});
	}

	function startMusic() {
		if( !music || !on || away ) return;
		if( trackFailed ) { if( !musicTimer ) playTune(); return; }
		getTrack();
		var p = track.play();
		if( p && p.then ) {
			// playing: no need to wait for a tap any more. Blocked: the next tap/click/key starts it.
			p.then(function() { stopWaitingForTap(); }, function() {});
		}
		fadeTo(MUSIC_VOLUME);
	}
	function stopMusic() {
		stopTune();
		if( track ) {
			var tr = track;
			if( /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ) {
				tr.pause(); savePos();  // iOS: no fading possible, so stop right away
			}
			else fadeTo(0, function() { tr.pause(); savePos(); });
		}
	}
	function savePos() {
		if( track ) { try { localStorage.setItem(POS_KEY, String(Math.floor(track.currentTime))); } catch(e) {} }
	}
	window.addEventListener('pagehide', savePos);

	// Leaving the page (closing the tab, switching tab or app, locking the phone): stop the music
	// straight away. iPhones otherwise keep playing it in the background. Coming back carries on
	// from the same place (or on the first tap, if the phone wants one first).
	var away = false;
	function goAway() {
		if( away ) return;
		away = true;
		stopTune();
		if( track && !track.paused ) { savePos(); track.pause(); }
		if( ctx && ctx.state === 'running' && ctx.suspend ) ctx.suspend();
	}
	function comeBack() {
		if( !away ) return;
		away = false;
		if( ctx && ctx.state === 'suspended' && ctx.resume ) ctx.resume();
		if( on && music && !held ) { waitForTap(); startMusic(); }
	}
	document.addEventListener('visibilitychange', function() { if( document.hidden ) goAway(); else comeBack(); });
	window.addEventListener('pagehide', goAway);
	window.addEventListener('blur', function() { if( document.hidden ) goAway(); });
	window.addEventListener('pageshow', function() { if( !document.hidden ) comeBack(); });
	setInterval(function() { if( track && !track.paused ) savePos(); }, 10000);

	function musicPlaying() { return (track && !track.paused) || !!musicTimer; }

	function setOn(v) {
		on = music = !!v;
		try { if( on ) localStorage.removeItem(SOUND_KEY); else localStorage.setItem(SOUND_KEY, 'off'); } catch(e) {}
		if( !on ) stopMusic();
		else if( !musicPlaying() ) startMusic();
		listeners.forEach(function(fn) { try { fn(on); } catch(e) {} });
	}
	// Other parts of the game (the ending video) are told when the 🔊/🔇 button changes.
	var listeners = [];
	function onChange(fn) { listeners.push(fn); }
	// Make sure the music is playing (some phones pause it while a video plays its own sound).
	function resumeMusic() { if( music && on && !musicPlaying() ) { waitForTap(); startMusic(); } }
	// While a video plays its own sound: hold(true). Afterwards hold(false) brings the music back,
	// from where it was, if the phone paused it.
	var held = false;
	function hold(v) {
		held = !!v;
		if( !held ) resumeMusic();
	}
	function setMusic(v) {
		music = !!v;
		try { localStorage.setItem(MUSIC_KEY, music ? 'on' : 'off'); } catch(e) {}
		if( music ) startMusic();
		else stopMusic();
	}

	// Browsers only allow sound after the player interacts with the page. Try to start the music
	// right away (some browsers allow it), and otherwise on the very first tap, click or key press.
	// Phones only count the END of a tap (touchend / pointerup / click) as permission, so listen to all of them.
	var TAP_EVENTS = ['pointerdown', 'pointerup', 'touchend', 'mousedown', 'click', 'keydown'];
	function onTap() {
		if( !music || !on ) { stopWaitingForTap(); return; }
		if( held ) return;  // a video with sound is playing: taps on it must not bring the music back over it
		if( audio() && ctx.state === 'suspended' ) ctx.resume();
		// Ask on EVERY event of the tap (down, up, click...). An earlier event may not count as
		// permission and gets refused a moment later; while that refusal is still pending the track
		// looks "playing", so checking first would skip the very event that is allowed to start it.
		// Asking again while it is pending or already playing is harmless.
		startMusic();
	}
	function waitForTap() {
		TAP_EVENTS.forEach(function(ev) { document.addEventListener(ev, onTap, true); });
	}
	function stopWaitingForTap() {
		TAP_EVENTS.forEach(function(ev) { document.removeEventListener(ev, onTap, true); });
	}
	waitForTap();
	// first try as soon as the page has loaded (works where the browser already allows sound)
	// Resolves true if the music is playing (or the player muted the game, so none is needed),
	// false if the browser is still waiting for a tap before it allows sound.
	function tryStart() {
		return new Promise(function(resolve) {
			if( !music || !on ) return resolve(true);
			if( trackFailed ) { startMusic(); return resolve(true); }
			getTrack();
			var p = track.play();
			if( !p || !p.then ) return resolve(!track.paused);
			p.then(function() { stopWaitingForTap(); fadeTo(MUSIC_VOLUME); resolve(true); },
			       function() { resolve(false); });
		});
	}

	window.JPSound = {
		play: play,
		isOn: function() { return on; },
		setOn: setOn,
		onChange: onChange,
		resumeMusic: resumeMusic,
		hold: hold,
		musicOn: function() { return music; },
		preloadMusic: preloadMusic,
		tryStart: tryStart,
		musicPlaying: function() { return musicPlaying(); },
		setMusic: setMusic
	};

})(window);
