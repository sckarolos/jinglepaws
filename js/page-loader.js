/**
 * Jingle Paws loading screen.
 * The cat-box loader (index.html, #jp-page-loader) stays over the page until the background,
 * fonts, cat photos, intro video and background music have loaded; then it fades out and
 * the language screen (or "Welcome back") underneath is shown.
 * It never waits longer than MAX_WAIT, so a slow or blocked file can't keep players out.
 */
;(function(window) {
	'use strict';

	var MIN_SHOW = 700;    // ms: show the loader at least this long, so it doesn't just flash
	var MAX_WAIT = 15000;  // ms: give up waiting after this

	var screen = document.getElementById('jp-page-loader');
	if( !screen ) return;
	var started = Date.now();

	function image(src) {
		return new Promise(function(resolve) {
			var img = new Image();
			img.onload = img.onerror = function() { resolve(); };
			img.src = src;
		});
	}
	function media(el) {
		return new Promise(function(resolve) {
			if( !el || el.readyState >= 3 ) return resolve();
			['canplay', 'canplaythrough', 'error', 'suspend'].forEach(function(ev) {
				el.addEventListener(ev, function() { resolve(); }, { once: true });
			});
		});
	}

	var tasks = [];
	// the page itself, with the background photo and logo
	tasks.push(new Promise(function(resolve) {
		if( document.readyState === 'complete' ) resolve();
		else window.addEventListener('load', function() { resolve(); }, { once: true });
	}));
	// the fonts (Lilita One etc.)
	if( document.fonts && document.fonts.ready ) tasks.push(document.fonts.ready);
	// the cat avatars (album photos are many, so they load only when one is unlocked or shown)
	var seen = {};
	function addImage(src) { if( src && !seen[src] ) { seen[src] = true; tasks.push(image(src)); } }
	addImage('img/logo3.png');
	if( window.CATMAS_CATS ) Object.keys(CATMAS_CATS).forEach(function(k) { addImage(CATMAS_CATS[k].photo); });
	// the intro video on the first screen
	tasks.push(media(document.querySelector('video.intro__hero')));
	// the background music
	if( window.JPSound && JPSound.preloadMusic ) tasks.push(JPSound.preloadMusic());

	var finished = false;
	function reveal() {
		if( finished ) return;
		finished = true;
		var wait = Math.max(0, MIN_SHOW - (Date.now() - started));
		setTimeout(function() {
			// Start the music now. If the browser allows it, just open the game.
			// If it wants a tap first (browsers block sound until the visitor interacts),
			// show "Tap to start": that one tap starts the music and opens the game together.
			if( !window.JPSound || !JPSound.tryStart ) return hide();
			JPSound.tryStart().then(function(playing) {
				if( playing ) hide();
				else askForTap();
			}, hide);
		}, wait);
	}

	function hide() {
		screen.classList.add('is-done');
		screen.setAttribute('aria-hidden', 'true');
		setTimeout(function() { if( screen.parentNode ) screen.parentNode.removeChild(screen); }, 700);
	}

	function askForTap() {
		var spinner = screen.querySelector('.jp-loader');
		if( spinner ) spinner.style.display = 'none';
		var btn = document.createElement('button');  // a drawn triangle: iPhones turn the ▶ character into an emoji
		btn.type = 'button';
		btn.className = 'jp-start-btn';
		btn.innerHTML = '<span class="jp-start-btn__icon" aria-hidden="true"><svg viewBox="0 0 10 10" width="0.9em" height="0.9em" focusable="false" style="display:block"><path d="M2.5 1.2 L8.8 5 L2.5 8.8 Z" fill="currentColor"/></svg></span>' +
			'<span class="jp-start-btn__text"><span lang="en">Tap to start</span><span lang="el">Πάτα για να ξεκινήσεις</span></span>';
		btn.addEventListener('click', function() {
			if( window.JPSound && JPSound.setOn ) JPSound.setOn(true); // a click is always allowed to start sound
			hide();
		});
		screen.appendChild(btn);
		btn.focus();
	}

	Promise.all(tasks).then(reveal, reveal);
	setTimeout(reveal, MAX_WAIT);

})(window);
