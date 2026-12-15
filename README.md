# Jingle Paws 🐾

**Cat Family Game** · *Ένα παιχνίδι της γατίσιας οικογένειας*

A Christmas quiz in English and Greek, starring a real family of cats: *Which cat are you today?*
Answer a few questions, find out which cat you were, unlock a family photo, and at the end
discover which cat you really are.

▶ **Play it:** https://sckarolos.github.io/jinglepaws

---

## How the game works

When you open the game, you:

1. **Choose a language**: English or Ελληνικά.
2. **Choose a game:**
   - **📅 Advent calendar:** 31 tiles, one for each day of December. Each tile opens on its day and asks 3 questions. The final reveal comes after December 31.
   - **⚡ Quick game:** 10 rounds of 2 questions, which you can play in one sitting.
3. **Read the rules**, **meet the cats**, and press **Begin**.

Every answer belongs to one cat. The cat you picked most in a tile is **the cat you were** that day or round. Its photo then appears on the tile, and a random **family photo** is unlocked in your 📸 album.

When every tile is played, **Show results** opens the final page with:
- the ending video,
- your cat,
- your match percentage,
- a breakdown of every cat,
- a **Share** button.

### The cats

| Cat | Title |
|---|---|
| Tuco · Τούκος | The Fluffy Fury · Ο Χνουδωτός Σίφουνας |
| Tertel · Τέρτελ | The Non-Stop Meower · Η Ασταμάτητη Νιαουρίστρα |
| Pritsos · Πρίτσος | The Toothless Hunter · Ο Φαφούτης Κυνηγός |
| Zifio · Ζίφι | The Homemade Snowball · Η Σπιτική Χιονόμπαλα |
| Gkri · Γκρίζο | The Fireside Foodie · Το Λιχουδάκι του Τζακιού |
| Mum · Μαμά | The House Ghost · Το Φάντασμα του Σπιτιού |

Mavro (Το Μαύρο), Gkri's sister and Mum's daughter, isn't one of the cats you can get, but she appears in the photo album.

### Features

- **A different game every time:** questions are dealt at random from a pool of 123, and none repeats within a game.
- **Fair scoring:** every answer gives its cat 1 point, and the cat that wins a tile gets a bonus of 2 more. So the final cat is the one you were most consistently, not the one that turned up most often in scattered answers.
- **Photo album:** 65 family photos. Each played tile unlocks one at random, and a photo never comes back twice in the same game.
- **Picks up where you left off:** progress is saved in the browser. After a refresh, **Continue** brings you back to the exact page you left: a setup page, a tile, or the results page.
- **Sound:**
  - one 🔊/🔇 button for everything, on by default,
  - background music,
  - small sound effects made in code.
- **Videos:**
  - the intro and "Are you ready?" videos loop silently,
  - the ending video plays once with sound,
  - Tertel has a ▶ button on *Meet the cats* that plays her kitten video,
  - tap any video to see it full size.
- **Works on phones:** layouts are tuned for small screens.

---

## Running it locally

It's a plain static site: no build step and no dependencies to install.
Serve the folder with any local web server, for example:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

**Testing shortcuts** (add them to the address):

| Address | What it does |
|---|---|
| `index.html?day=31` | Pretends it's December 31, so every Advent tile is open |
| `index.html?reset` | Clears the saved game |

---

## Project layout

```
index.html              the page, including the loading screen
css/style3.css          all of the game's styling
js/catmas-data.js       English text: cats, questions, photo captions
js/catmas-data-el.js    Greek text (same structure and order as the English file)
js/catmandu.js          the game: intro, questions, scoring, album, results page
js/main3.js             the tiles and their animations
js/sounds.js            sound effects and background music
js/page-loader.js       the loading screen
img/cats/               cat portraits, videos, and the original full-size photos
img/album/              web-sized album photos (the ones the game uses)
sounds/bgmusic.mp3      background music
```

### Editing content

- **Questions and answers:** `CATMAS_DAYS` and `CATMAS_EXTRA` in `js/catmas-data.js`.
  - Each answer is keyed by the cat it belongs to.
  - The Greek file must keep the same cat behind each answer, in the same order.
  - Answers should describe a personality, without giving away which cat they belong to.
- **Cats:** `CATMAS_CATS` sets each cat's name, title, description and photo. Two fields are optional:
  - `face` crops the round avatar,
  - `video` / `videoLabel` add a ▶ button on *Meet the cats*.
- **Album photos:** `CATMAS_PHOTOS` lists the photos.
  - Add the web-sized image to `img/album/`.
  - Add a line with its `id`, `cat` and `caption`.
  - Add the Greek caption under the same id in `CATMAS_EL.photos`.
  - Photos of Mavro use `cat: 'mavro'`, and photos with several cats use `cat: 'group'`.
- **Scoring:** `WIN_BONUS` in `js/catmandu.js` sets how many extra points a tile's winning cat gets.

### Releasing a change

`index.html` loads the CSS and JS files with a version tag, for example `style3.css?v=20261215c`.
Change that tag whenever you change those files. Otherwise browsers may keep showing the old version.

### Saved data (localStorage)

| Key | Holds |
|---|---|
| `catmandu.v1` | Advent calendar progress and its questions |
| `catmandu.quick3` | Quick game progress and its questions |
| `catmandu.mode` / `catmandu.lang` | The chosen game and language |
| `catmandu.intro` / `catmandu.view` | The page the player was on (for Continue) |
| `catmandu.sound` / `catmandu.musicPos2` | Sound on/off and where the music was |

---

## Deploying

The game is published with **GitHub Pages** from this repository. Push to the published branch and the site updates within a minute or two.

The full-size originals in `img/cats/` (`tuco-01.jpg` and so on) and `sounds/bgmusic.m4a` aren't used by the game. Keep them out of the repository so it stays small; GitHub also rejects any file over 100 MB.

---

## Credits

- Built on [Cubes Advent Calendar](https://tympanus.net/Development/CubesAdventCalendar/) by [Codrops](https://tympanus.net/codrops/) ([licence](https://tympanus.net/codrops/licensing/)).
- [anime.js](https://animejs.com/) by Julian Garnier.
- [Charming.js](https://github.com/yuanqing/charming) by Yuan Qing.
- Loading-screen cat by [alexruix on Uiverse.io](https://uiverse.io/alexruix/white-cat-50).
- Fonts: [Lilita One](https://fonts.google.com/specimen/Lilita+One), [M PLUS Rounded 1c](https://fonts.google.com/specimen/M+PLUS+Rounded+1c) and [Roboto Condensed](https://fonts.google.com/specimen/Roboto+Condensed) (Google Fonts).
- Photos and videos: the cat family's own. 🐈
