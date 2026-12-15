/**
 * Jingle Paws - "Which cat are you today?" (Christmas edition)
 *
 * Every box (Dec 1-31) asks 3 questions. Each answer belongs to one cat.
 * The cat you picked most that day is "your cat today" (if all three answers
 * are different, the last question decides). On Dec 31 all your answers
 * together decide which cat you are for the whole month.
 *
 * Edit freely:
 *  - CATMAS_CATS: the personas. Photos go in img/cats/ (tuco.jpg, tertel.jpg, ...).
 *    Until a photo exists the cat's initial is shown instead.
 *    Optional face: { x, y, zoom } centres the round avatar on the cat's face
 *    (x/y = where the face is, 0-1 across/down the photo; zoom 1 = whole photo).
 *  - CATMAS_DAYS: one entry per day. Each question is
 *      ["Question text", { catKey: "answer", catKey: "answer", ... }]
 *    Answers are shown in the order written. Use 2-5 answers per question.
 */
var CATMAS_ORDER = ['tuco', 'tertel', 'pritsos', 'zifio', 'gkri', 'fwkia'];

var CATMAS_CATS = {
	tuco: {
		name: 'Tuco', title: 'The Fluffy Fury', photo: 'img/cats/tuco.png',
		face: { x: 0.23, y: 0.56, zoom: 2.2 }, // avatar crop: face centre (0-1 across/down the photo) and zoom
		about: "Ferocious, grumpy and furious about almost everything, while being ridiculously fluffy. Makes noises nobody can explain.",
		lines: ["Grrrmrrrowww. (That means no.)", "Don't let the fluff fool you.", "I'm not angry. Okay, I'm a little angry. Always."]
	},
	tertel: {
		name: 'Tertel', title: 'The Non-Stop Meower', photo: 'img/cats/tertel.png',
		// optional: a little ▶ next to the title on "Meet the cats" opens this video, with sound
		video: 'img/cats/babytertel-web.mp4', videoLabel: 'Watch baby Tertel',
		face: { x: 0.73, y: 0.39, zoom: 2.2 },
		about: "Mews all day for no reason at all, and if you squeeze her she mews even louder. Not the brightest star on the tree, but always up to something naughty.",
		lines: ["Mew. Mew. Mew. Mew. (No reason.)", "Squeeze me and find out. MEEEEW.", "I didn't do it. (I did it.)"]
	},
	pritsos: {
		name: 'Pritsos', title: 'The Toothless Hunter', photo: 'img/cats/pritsos.png',
		face: { x: 0.29, y: 0.31, zoom: 2.3 },
		about: "Pritsos, also known as Pipis, is the smartest cat in the neighbourhood. He lost his teeth but not his skills: he hunts every creature he can find and never, ever calms down.",
		lines: ["No teeth, no problem.", "I've already worked out the answer. Keep up.", "Rest? Later. There's a fly."]
	},
	zifio: {
		name: 'Zifio', title: 'The Homemade Snowball', photo: 'img/cats/zifio.png',
		face: { x: 0.44, y: 0.29, zoom: 2.2 },
		about: "The prettiest, sweetest, fluffiest cat, who has no idea how to look after herself. Runny nose and all, everyone loves her, and she'll cuddle anyone, even strangers.",
		lines: ["Hello, new friend! Cuddles?", "Who needs to be tidy when you're this cute?", "Sniff. I love you. Sniff."]
	},
	gkri: {
		name: 'Gkri', title: 'The Fireside Foodie', photo: 'img/cats/gkri.png',
		face: { x: 0.28, y: 0.58, zoom: 1.85 },
		about: "Chubby, cuddly and always thinking about food (sugar-free, doctor's orders). The perfect day: a spot by the fire, a cuddle and a very long nap.",
		lines: ["Is it dinner yet? What about now?", "Warm fire, full belly, perfect day.", "Cuddle, nap, snack. Repeat."]
	},
	fwkia: {
		name: 'Mum', title: 'The House Ghost', photo: 'img/cats/mamafwkia.png',
		face: { x: 0.52, y: 0.54, zoom: 2.4 },
		about: "Looks like a seal and likes absolutely nobody, not even her own kids. Always hiding, and so rarely seen that there are almost no photos of her.",
		lines: ["Go away.", "No photos. No visitors. No.", "Even my own kids get on my nerves."]
	}
};

/**
 * Photo album: finishing a day in the advent calendar, or answering a question in the quick game,
 * unlocks one of these photos at random (each game has its own album).
 * To add a photo: put the file in img/album/ (or img/cats/), then add a line below with a new id,
 * the cat it shows, and a caption. Add the Greek caption with the same id in catmas-data-el.js (photos).
 * Optional focus: { x, y } (0-1) keeps that point of the photo in view in the square thumbnails.
 */
var CATMAS_PHOTOS = [
	{ id: 'tuco-1',    cat: 'tuco',    src: 'img/cats/tuco.png',      focus: { x: 0.3, y: 0.45 }, caption: "Tuco on patrol. The garden is his, and he wants you to know it." },
	{ id: 'tertel-1',  cat: 'tertel',  src: 'img/cats/tertel.png',    focus: { x: 0.7, y: 0.4 },  caption: "Tertel, caught mid-mew. She was saying something very important. Nobody knows what." },
	{ id: 'pritsos-1', cat: 'pritsos', src: 'img/cats/pritsos.png',   focus: { x: 0.35, y: 0.4 }, caption: "Pritsos has spotted something. It doesn't know yet that it's already caught." },
	{ id: 'zifio-1',   cat: 'zifio',   src: 'img/cats/zifio.png',     focus: { x: 0.45, y: 0.35 }, caption: "Zifio posing like a Christmas card. Runny nose not included." },
	{ id: 'gkri-1',    cat: 'gkri',    src: 'img/cats/gkri.png',      focus: { x: 0.35, y: 0.6 }, caption: "Gkri in loaf mode, guarding the warmest mat in the house." },
	{ id: 'mum-1',     cat: 'fwkia',   src: 'img/cats/mamafwkia.png', focus: { x: 0.5, y: 0.5 },  caption: "A rare sighting! Mum, photographed before she could hide. Don't tell her." },
	{ id: 'gkri-01', cat: 'gkri', src: 'img/album/gkri-01.jpg', caption: "Young Gkri on a lap, stretching up to the ceiling. Already training for a lifetime of cuddles." },
	{ id: 'gkri-02', cat: 'gkri', src: 'img/album/gkri-02.jpg', caption: "Gkri on the favourite mat, keeping it warm. Nobody asked. Nobody had to." },
	{ id: 'gkri-03', cat: 'gkri', src: 'img/album/gkri-03.jpg', caption: "Gkri on the bed, listening very carefully for the fridge door." },
	{ id: 'gkri-04', cat: 'gkri', src: 'img/album/gkri-04.jpg', focus: { x: 0.45, y: 0.45 }, caption: "Gkri by the fireplace, asking (loudly) if it's dinner time yet." },
	{ id: 'gkri-05', cat: 'gkri', src: 'img/album/gkri-05.jpg', caption: "Head scratches: accepted. Snacks: also accepted." },
	{ id: 'gkri-06', cat: 'gkri', src: 'img/album/gkri-06.jpg', caption: "Gkri sitting like a person after a very big Christmas dinner." },
	{ id: 'group-01', cat: 'group', src: 'img/album/group-01.jpg', caption: "Two kittens, one blanket, zero worries." },
	{ id: 'group-02', cat: 'group', src: 'img/album/group-02.jpg', caption: "A black cat on patrol, and two kittens who couldn't care less." },
	{ id: 'group-03', cat: 'group', src: 'img/album/group-03.jpg', focus: { x: 0.5, y: 0.6 }, caption: "Tuco poses for the photo. Someone else had better things to do." },
	{ id: 'group-04', cat: 'group', src: 'img/album/group-04.jpg', caption: "Garden yoga class. Attendance: two." },
	{ id: 'group-05', cat: 'group', src: 'img/album/group-05.jpg', caption: "Two very serious cats, guarding the air conditioner." },
	{ id: 'mavro-01', cat: 'mavro', src: 'img/album/mavro-01.jpg', focus: { x: 0.6, y: 0.45 }, caption: "Mavro, Gkri's sister and Mum's daughter, keeping the firewood company." },
	{ id: 'pritsos-01', cat: 'pritsos', src: 'img/album/pritsos-01.jpg', caption: "Pritsos, upside down, plotting something." },
	{ id: 'pritsos-02', cat: 'pritsos', src: 'img/album/pritsos-02.jpg', focus: { x: 0.5, y: 0.7 }, caption: "The armchair belongs to Pritsos now. It always did." },
	{ id: 'pritsos-03', cat: 'pritsos', src: 'img/album/pritsos-03.jpg', focus: { x: 0.5, y: 0.4 }, caption: "Pritsos on the shiny floor, watching anything that moves." },
	{ id: 'pritsos-04', cat: 'pritsos', src: 'img/album/pritsos-04.jpg', focus: { x: 0.2, y: 0.6 }, caption: "Pritsos and his human. Guess who's the boss." },
	{ id: 'pritsos-05', cat: 'pritsos', src: 'img/album/pritsos-05.jpg', caption: "A sunbath after a long morning of hunting." },
	{ id: 'pritsos-06', cat: 'pritsos', src: 'img/album/pritsos-06.jpg', focus: { x: 0.45, y: 0.55 }, caption: "Pritsos found a bowl. The bowl is his now." },
	{ id: 'pritsos-07', cat: 'pritsos', src: 'img/album/pritsos-07.jpg', caption: "On the hunt. The grasshoppers have been warned." },
	{ id: 'pritsos-09', cat: 'pritsos', src: 'img/album/pritsos-09.jpg', focus: { x: 0.5, y: 0.6 }, caption: "A round black cushion with eyes. Also known as Pritsos." },
	{ id: 'pritsos-10', cat: 'pritsos', src: 'img/album/pritsos-10.jpg', focus: { x: 0.45, y: 0.5 }, caption: "Stretched out on the rug, longer than you'd think possible." },
	{ id: 'pritsos-11', cat: 'pritsos', src: 'img/album/pritsos-11.jpg', caption: "Pritsos on the softest blanket in the house. Of course." },
	{ id: 'pritsos-12', cat: 'pritsos', src: 'img/album/pritsos-12.jpg', focus: { x: 0.3, y: 0.3 }, caption: "Somebody turned the bedroom upside down. Pritsos says it wasn't him." },
	{ id: 'pritsos-13', cat: 'pritsos', src: 'img/album/pritsos-13.jpg', caption: "Belly up on the rug. Touch it at your own risk." },
	{ id: 'tertel-01', cat: 'tertel', src: 'img/album/tertel-01.jpg', caption: "Baby Tertel versus a piece of string. The string lost." },
	{ id: 'tertel-02', cat: 'tertel', src: 'img/album/tertel-02.jpg', caption: "Tertel at dinner. For once: silence." },
	{ id: 'tertel-03', cat: 'tertel', src: 'img/album/tertel-03.jpg', focus: { x: 0.5, y: 0.6 }, caption: "Tertel on her way to tell you something. It will take a while." },
	{ id: 'tertel-04', cat: 'tertel', src: 'img/album/tertel-04.jpg', caption: "Tertel fits in the bowl. Mostly." },
	{ id: 'tertel-05', cat: 'tertel', src: 'img/album/tertel-05.jpg', focus: { x: 0.5, y: 0.25 }, caption: "Tertel being squeezed. Listen closely: MEEEEW." },
	{ id: 'tertel-06', cat: 'tertel', src: 'img/album/tertel-06.jpg', caption: "Tertel exploring the garden, looking for trouble." },
	{ id: 'tertel-07', cat: 'tertel', src: 'img/album/tertel-07.jpg', focus: { x: 0.35, y: 0.4 }, caption: "Caught in the middle of some mischief. She regrets nothing." },
	{ id: 'tertel-08', cat: 'tertel', src: 'img/album/tertel-08.jpg', caption: "Little Tertel, staring at the wall. Something was there. Probably." },
	{ id: 'tuco-01', cat: 'tuco', src: 'img/album/tuco-01.jpg', focus: { x: 0.5, y: 0.55 }, caption: "Tail up, Tuco inspects his kingdom." },
	{ id: 'tuco-02', cat: 'tuco', src: 'img/album/tuco-02.jpg', caption: "Tuco, not impressed by your camera." },
	{ id: 'tuco-03', cat: 'tuco', src: 'img/album/tuco-03.jpg', caption: "Tuco in the garden, waiting for someone to annoy him." },
	{ id: 'tuco-04', cat: 'tuco', src: 'img/album/tuco-04.jpg', focus: { x: 0.45, y: 0.6 }, caption: "A small fluffy guard under a big tree." },
	{ id: 'tuco-05', cat: 'tuco', src: 'img/album/tuco-05.jpg', caption: "That tail is half of Tuco. The other half is attitude." },
	{ id: 'tuco-06', cat: 'tuco', src: 'img/album/tuco-06.jpg', caption: "Tuco has taken the box. Any questions?" },
	{ id: 'tuco-07', cat: 'tuco', src: 'img/album/tuco-07.jpg', caption: "The Fluffy Fury, up close. Step back slowly." },
	{ id: 'tuco-08', cat: 'tuco', src: 'img/album/tuco-08.jpg', focus: { x: 0.5, y: 0.45 }, caption: "Tuco on top of the boxes. Watching. Judging." },
	{ id: 'tuco-09', cat: 'tuco', src: 'img/album/tuco-09.jpg', caption: "Tuco in the tall grass. Good luck sneaking up on him." },
	{ id: 'tuco-10', cat: 'tuco', src: 'img/album/tuco-10.jpg', focus: { x: 0.5, y: 0.6 }, caption: "Tuco heading home. Grumpily, of course." },
	{ id: 'tuco-11', cat: 'tuco', src: 'img/album/tuco-11.jpg', caption: "A morning stretch next to the hose. Even this looks angry." },
	{ id: 'tuco-12', cat: 'tuco', src: 'img/album/tuco-12.jpg', focus: { x: 0.5, y: 0.45 }, caption: "Tuco in the workshop, supervising. Badly." },
	{ id: 'zifio-01', cat: 'zifio', src: 'img/album/zifio-01.jpg', caption: "Zifio, tongue out, totally relaxed." },
	{ id: 'zifio-02', cat: 'zifio', src: 'img/album/zifio-02.jpg', focus: { x: 0.7, y: 0.8 }, caption: "Zifio and the Christmas wreath. Guess which one is cuter." },
	{ id: 'zifio-03', cat: 'zifio', src: 'img/album/zifio-03.jpg', focus: { x: 0.55, y: 0.6 }, caption: "Zifio by the fireplace, waiting for someone to cuddle." },
	{ id: 'zifio-04', cat: 'zifio', src: 'img/album/zifio-04.jpg', caption: "Zifio on the rug, ready to make a new friend." },
	{ id: 'zifio-05', cat: 'zifio', src: 'img/album/zifio-05.jpg', caption: "One basket of fluff, delivered with love." },
	{ id: 'zifio-06', cat: 'zifio', src: 'img/album/zifio-06.jpg', focus: { x: 0.5, y: 0.6 }, caption: "Zifio on the sofa, the softest cushion in the room." },
	{ id: 'zifio-07', cat: 'zifio', src: 'img/album/zifio-07.jpg', caption: "Zifio sunbathing. Do not disturb. Actually, do: she loves it." },
	{ id: 'zifio-08', cat: 'zifio', src: 'img/album/zifio-08.jpg', caption: "Upside down and still adorable." },
	{ id: 'zifio-09', cat: 'zifio', src: 'img/album/zifio-09.jpg', focus: { x: 0.4, y: 0.6 }, caption: "Zifio posing on the white sofa. She knows." },
	{ id: 'zifio-10', cat: 'zifio', src: 'img/album/zifio-10.jpg', caption: "Belly rubs? Belly rubs." },
	{ id: 'zifio-11', cat: 'zifio', src: 'img/album/zifio-11.jpg', caption: "Zifio has melted into the sofa." },
	{ id: 'zifio-12', cat: 'zifio', src: 'img/album/zifio-12.jpg', focus: { x: 0.4, y: 0.6 }, caption: "Zifio guarding the car. Nobody is driving anywhere." },
	{ id: 'zifio-13', cat: 'zifio', src: 'img/album/zifio-13.jpg', caption: "Zifio, tongue out, falling asleep in the middle of a cuddle." },
	{ id: 'zifio-14', cat: 'zifio', src: 'img/album/zifio-14.jpg', focus: { x: 0.45, y: 0.65 }, caption: "Peekaboo! Zifio under the duvet." },
	{ id: 'zifio-15', cat: 'zifio', src: 'img/album/zifio-15.jpg', focus: { x: 0.55, y: 0.55 }, caption: "A blanket fort with one very cosy resident." }
];

/**
 * Album photos can also show a cat who isn't in the quiz (Mavro) or several cats at once (group).
 * This is the name and title shown under those photos (Greek in catmas-data-el.js, photoWho).
 */
var CATMAS_PHOTO_WHO = {
	mavro: { name: 'Mavro', title: "Gkri's sister, Mum's daughter" },
	group: { name: 'The gang', title: 'Family photo' }
};

var CATMAS_DAYS = [
	{ title: "Advent Begins", q: [
		["The advent calendar arrives. What do you do?", { pritsos: "Work out which door hides the best chocolate", gkri: "Eat a few chocolates ahead of schedule", fwkia: "Let everyone else get excited first", tertel: "Open them all and pretend it wasn't me" }],
		["Your December plans are...", { gkri: "Blanket, sofa, something tasty. Repeat.", zifio: "Seeing everyone I know, as often as possible", tuco: "Honestly? Getting through it." }],
		["Pick a Christmas smell:", { gkri: "Something roasting in the oven", zifio: "Fresh flowers and perfume", pritsos: "Pine needles after a long walk", fwkia: "Clean air and no crowds" }]
	]},
	{ title: "Deck the Halls", q: [
		["Time to decorate. Your job?", { tertel: "Making a mess and telling everyone about it", pritsos: "Planning where every ornament goes", tuco: "Complaining about the tangled lights" }],
		["Your favourite decoration:", { zifio: "A pretty bow", gkri: "Anything that smells of cinnamon", fwkia: "A single candle in a quiet corner", tertel: "The one that plays a song when you press it" }],
		["Someone hangs an ornament crooked. You...", { pritsos: "Notice instantly. Obviously.", tuco: "Say something about it. Loudly.", zifio: "Didn't notice, I was chatting" }]
	]},
	{ title: "Cosy Socks", q: [
		["Pick your winter socks:", { zifio: "Fluffy pink ones with pom-poms", tuco: "Black. No patterns, no fuss.", gkri: "The thickest, warmest pair I own" }],
		["Cold morning. Getting out of bed is...", { gkri: "Only possible if breakfast is involved", pritsos: "Already done. I've had a busy morning.", tertel: "Done with lots of complaining, so everyone knows", fwkia: "Not happening until the house is quiet" }],
		["Best place to warm up:", { gkri: "Right by the radiator with a hot drink", zifio: "Snuggled up with friends", fwkia: "Somewhere nobody will bother me", tuco: "Anywhere, as long as nobody touches me" }]
	]},
	{ title: "Gift Wrapping", q: [
		["Your wrapping style:", { tertel: "Messy, and I show everyone the result", pritsos: "Perfect folds. Measured twice.", tuco: "I fight the tape. The tape wins.", zifio: "I ask someone to help me" }],
		["The ribbon is...", { pritsos: "Curled with scissors, like a pro", zifio: "The best part. The prettier the better.", gkri: "Is it tied around a box of chocolates?" }],
		["You find your own present hidden in a cupboard. You...", { tertel: "Tell the whole house", fwkia: "Close the cupboard and keep it to myself", gkri: "Shake it to see if it's something to eat" }]
	]},
	{ title: "Letters to Santa", q: [
		["Your letter to Santa is...", { gkri: "Mostly a list of snacks", tuco: "Short. One line. No small talk.", zifio: "Covered in hearts", pritsos: "Long, organised, with bullet points" }],
		["Have you been good this year?", { tertel: "Not even a little bit", zifio: "Everyone says I'm lovely", tuco: "Define 'good'. Then we'll talk." }],
		["What will you ask Santa for?", { gkri: "A bigger sofa", pritsos: "A puzzle nobody can solve", fwkia: "To be left alone", zifio: "Someone to do my hair" }]
	]},
	{ title: "Snow Day", q: [
		["It snowed overnight! First thing you do:", { pritsos: "Out first, footprints everywhere", gkri: "Make a hot chocolate and watch", tertel: "Wake everyone up to tell them", fwkia: "Enjoy it from the window. Alone." }],
		["Snowball fight. Your role:", { tuco: "Grumpy, but I never miss", zifio: "The one everyone protects", gkri: "In charge of the hot drinks" }],
		["You build a snowman. It has...", { zifio: "A pretty scarf and a big smile", tuco: "A frown. Very realistic.", pritsos: "Perfect proportions", fwkia: "Nobody saw me build it" }]
	]},
	{ title: "Christmas Lights", q: [
		["Pick the lights:", { zifio: "Pink and sparkly", tertel: "Flashing, the brighter the better", fwkia: "Dim, soft and calm" }],
		["Driving around to see light displays. You are...", { tertel: "Talking the entire trip", tuco: "Asking how long this will take", fwkia: "Staying home, thanks", gkri: "Asleep in the back seat" }],
		["One bulb is out and the whole string is dead. You...", { pritsos: "Find the broken one in seconds", tertel: "Fiddle with the plug (bad idea)", zifio: "Look sad until someone fixes it" }]
	]},
	{ title: "The Tree", q: [
		["Real tree or fake tree?", { pritsos: "Real. I'll go and choose it myself.", tuco: "Neither. Too much fuss.", zifio: "Whichever looks best in photos", fwkia: "A tiny one, in my own room" }],
		["Your spot near the tree:", { gkri: "Between the tree and the snacks", tertel: "Right in the middle, where everyone sees me", zifio: "Next to whoever is handing out presents" }],
		["The tree falls over. Who did it?", { tertel: "Me. And I'll tell you all about it.", pritsos: "I was testing something. It was worth it.", tuco: "The tree started it" }]
	]},
	{ title: "Hot Chocolate", q: [
		["Your hot chocolate needs...", { gkri: "Extra everything", zifio: "Whipped cream and sprinkles on top", tuco: "To stop being so hot" }],
		["You spill some. You...", { tertel: "Somehow spill the rest", pritsos: "Clean it before anyone notices", zifio: "Look cute until someone helps", fwkia: "Leave the room before anyone asks" }],
		["Best mug:", { fwkia: "My own. Nobody else uses it.", zifio: "The prettiest one", tuco: "The one with a grumpy face" }]
	]},
	{ title: "Movie Night", q: [
		["Christmas movie night. You pick...", { zifio: "A romantic Christmas comedy", pritsos: "A clever mystery", tuco: "Anything with a car chase", fwkia: "Something I watch alone, later" }],
		["During the movie you...", { gkri: "Fall asleep within ten minutes", tertel: "Comment on every scene", pritsos: "Guess the ending in the first five minutes" }],
		["Your favourite kind of character:", { tuco: "The grumpy one", zifio: "The one everyone adores", tertel: "The troublemaker" }]
	]},
	{ title: "Baking Day", q: [
		["In the kitchen you are...", { gkri: "The official taste tester", tertel: "Asking 'is it ready yet?' every minute", zifio: "Covered in flour, still smiling", pritsos: "Following the recipe to the gram" }],
		["What are you baking?", { gkri: "Anything with butter", pritsos: "A complicated recipe, perfectly", tuco: "Nothing. The oven and I don't get along.", fwkia: "Nothing. Too many people in the kitchen." }],
		["The cookies burned. You...", { tuco: "Glare at the oven", tertel: "Eat them anyway and complain", zifio: "Wait for someone to bake new ones" }]
	]},
	{ title: "The Christmas Party", q: [
		["At the Christmas party you are...", { zifio: "Talking to every guest", gkri: "At the buffet", fwkia: "Not there" }],
		["Party outfit:", { zifio: "A sparkly bow", tuco: "Whatever I was already wearing", tertel: "Something nobody can miss", pritsos: "Something practical I can move in" }],
		["When do you leave?", { gkri: "When the food runs out", fwkia: "I never arrived", pritsos: "Never. I don't get tired.", tuco: "After the first annoying conversation" }]
	]},
	{ title: "Christmas Shopping", q: [
		["Your shopping style:", { pritsos: "Research everything, buy the best", tertel: "Point at things until someone buys them", zifio: "Get lost and ask someone friendly for help" }],
		["In a busy shop you...", { zifio: "Make ten new friends", tuco: "Sigh loudly at the queue", fwkia: "I would never go to a busy shop" }],
		["Best gift to give:", { gkri: "A cosy blanket", pritsos: "A tricky puzzle", fwkia: "I don't do gifts. Or doorbells.", zifio: "A big hug" }]
	]},
	{ title: "Carol Singers", q: [
		["Carol singers knock on the door. You...", { tertel: "Join in, louder than them", fwkia: "Pretend nobody's home", zifio: "Invite them all in", tuco: "Close the curtains" }],
		["Your singing voice:", { tertel: "Loud, constant, slightly off-key", tuco: "Nobody has asked twice", zifio: "Sweet, if a bit sniffly" }],
		["Best time for a carol:", { tertel: "4 a.m., in the hallway", gkri: "After a big dinner", pritsos: "Never. It's distracting.", fwkia: "Never. Carols bring people." }]
	]},
	{ title: "Christmas Jumpers", q: [
		["Your Christmas jumper has...", { zifio: "A cute kitten in a Santa hat", tuco: "No reindeer. Ideally, no jumper.", fwkia: "Nothing on it. Plain grey." }],
		["Someone is wearing the same jumper. You...", { tuco: "Go and change. Annoyed.", zifio: "Hug them, we're twins now", pritsos: "Point out that mine fits better", fwkia: "Leave. Too much attention." }],
		["The jumper is itchy. You...", { tertel: "Complain about it all day", gkri: "Keep it on, it's warm", tuco: "Take it off and never wear it again", zifio: "Let someone help me take it off" }]
	]},
	{ title: "Gingerbread House", q: [
		["Building a gingerbread house. You...", { pritsos: "Design it perfectly, with a floor plan", gkri: "Eat the walls before they're built", tertel: "Break it. Oops.", zifio: "Decorate it with pretty icing" }],
		["It collapses. You...", { tuco: "Say 'I knew it'", tertel: "Blame someone else, loudly", fwkia: "Quietly leave the room" }],
		["Best decoration:", { gkri: "Gumdrops. Many gumdrops.", fwkia: "A 'Do Not Disturb' sign", pritsos: "A little door that actually opens" }]
	]},
	{ title: "Secret Santa", q: [
		["Secret Santa: who did you get?", { pritsos: "I worked it out before the draw", tertel: "I told everyone immediately", fwkia: "I didn't take part" }],
		["Your Secret Santa gift:", { gkri: "A tin of biscuits", zifio: "A hairbrush, please", tuco: "A gift card. No effort, no fuss.", pritsos: "A puzzle box" }],
		["You get a terrible gift. You...", { tuco: "Say exactly what I think", zifio: "Love it anyway, and hug them", tertel: "'Accidentally' drop it" }]
	]},
	{ title: "Ice Skating", q: [
		["On the ice you are...", { pritsos: "Fast and never stopping", zifio: "Holding hands with whoever is closest", gkri: "At the café with a hot drink", fwkia: "Not there" }],
		["You fall over. You...", { zifio: "Stay down until someone helps", tuco: "Blame the ice", tertel: "Make sure everyone saw" }],
		["Best part of the ice rink:", { gkri: "The heated bench", pritsos: "Racing the fastest skater", tuco: "The exit" }]
	]},
	{ title: "Mistletoe", q: [
		["You find yourself under the mistletoe. You...", { zifio: "Wait there, smiling", fwkia: "Step away before anyone notices", tertel: "Announce it to the room" }],
		["Your love language:", { gkri: "Sharing my favourite snack (sometimes)", fwkia: "Giving people space", pritsos: "Bringing you something I found", tuco: "Not complaining. That's love." }],
		["Winter date idea:", { gkri: "A long dinner by the window", fwkia: "No date. A book, alone.", pritsos: "A midnight adventure", tertel: "A long chat (mostly me talking)" }]
	]},
	{ title: "Christmas Market", q: [
		["First stop at the Christmas market:", { gkri: "The food stalls", zifio: "Saying hi to everyone", tuco: "The exit, after five minutes", pritsos: "The stall with clever wooden toys" }],
		["You buy...", { fwkia: "Nothing. I didn't go.", tertel: "Whatever I pointed at first", gkri: "One of every pastry" }],
		["The market is too crowded. You...", { fwkia: "I'm already home", tuco: "Push through, muttering", zifio: "Great! More people to meet" }]
	]},
	{ title: "The Longest Night", q: [
		["It's the longest night of the year. You...", { gkri: "Sleep through all of it", pritsos: "Stay up exploring", tertel: "Keep everyone awake" }],
		["Night-time activity:", { pritsos: "Running around the house at 3 a.m.", tuco: "Lying awake, annoyed at every sound", fwkia: "Finally having the house to myself" }],
		["Pick a light in the dark:", { gkri: "A crackling fireplace", zifio: "Pretty fairy lights", pritsos: "A torch, to go exploring" }]
	]},
	{ title: "Going Home", q: [
		["Travelling for Christmas. You pack...", { pritsos: "Exactly what I need, nothing more", zifio: "Nothing. Someone packs for me.", gkri: "Mostly snacks", fwkia: "I'm not going" }],
		["On the way you...", { tertel: "Ask 'are we there yet?' every five minutes", tuco: "Complain about the traffic", gkri: "Sleep the whole time" }],
		["You arrive. First thing:", { gkri: "Find the kitchen", zifio: "Hug everyone, even the neighbours", pritsos: "Explore every room", fwkia: "Find the quietest corner" }]
	]},
	{ title: "Last-Minute Panic", q: [
		["It's the 23rd and you forgot a gift. You...", { pritsos: "Impossible. I planned everything.", tertel: "Panic out loud", zifio: "Give a big hug instead" }],
		["The house is a mess and guests are coming. You...", { fwkia: "Guests? I'm gone.", tertel: "Somehow make it messier", tuco: "Grumble while I tidy", gkri: "Nap until it's over" }],
		["Stress snack:", { gkri: "Whatever is in the fridge", pritsos: "No time for snacks, I'm busy", tuco: "No snack. Just a bad mood." }]
	]},
	{ title: "Christmas Eve", q: [
		["Your Christmas Eve tradition:", { gkri: "Dinner, then sofa, then sleep", zifio: "Visiting everyone I love", fwkia: "A quiet evening on my own" }],
		["What do you leave out for Santa?", { gkri: "Nothing, I ate it", pritsos: "A test to see if he's real", tuco: "A note: 'Don't wake me.'", tertel: "A very loud welcome" }],
		["Can you sleep tonight?", { fwkia: "Yes, far away from all of you", tertel: "No, and neither will anyone else", pritsos: "Sleep? There's too much to figure out." }]
	]},
	{ title: "Merry Catmas!", q: [
		["Christmas morning, you wake up...", { tertel: "At 5 a.m., and I wake everyone", gkri: "At noon", zifio: "When someone brings breakfast in bed", fwkia: "Before everyone, to enjoy the quiet" }],
		["Opening presents, you...", { tuco: "Rip the paper off, no ceremony", pritsos: "Guess what's inside before opening it", zifio: "Wait for someone to open them for me" }],
		["Christmas dinner. Your plate is...", { gkri: "Full. Then full again.", tertel: "Someone else's", fwkia: "Taken to another room" }]
	]},
	{ title: "Boxing Day", q: [
		["Boxing Day plan:", { gkri: "Do not leave the sofa", pritsos: "Sales! I've planned my route.", zifio: "Visit everyone again", tuco: "Recover from yesterday" }],
		["What happens to all the boxes?", { tuco: "Flattened, with a sigh", tertel: "I build a fort and show everyone", fwkia: "I keep the biggest one. For me." }],
		["Relatives are visiting. You are...", { zifio: "Everyone's favourite", fwkia: "Out. Very out.", tuco: "Arguing with an uncle", gkri: "Wherever the leftovers are" }]
	]},
	{ title: "Leftovers", q: [
		["Leftovers for breakfast?", { gkri: "Leftovers for every meal", pritsos: "No, I'd rather make something new", tertel: "Yes, and I'll keep asking until I get some", fwkia: "Later, when everyone's gone" }],
		["The last slice of cake. You...", { tertel: "Drop it on the floor", tuco: "Guard it with a stare", gkri: "Already gone" }],
		["The fridge is empty. You...", { gkri: "Stare into it, hoping", pritsos: "Make something out of nothing", zifio: "Look sad until someone orders food", fwkia: "Didn't notice. I wasn't there." }]
	]},
	{ title: "The Big Nap", q: [
		["Your nap position:", { gkri: "Curled up on the sofa", fwkia: "Flat on my front, door closed", zifio: "Leaning on someone's shoulder" }],
		["How long is a proper nap?", { gkri: "Fourteen hours", pritsos: "Naps are for people with nothing to do", tertel: "Five minutes, then I need attention", tuco: "As long as nobody wakes me. Or else." }],
		["Someone wakes you up. You...", { tuco: "Make sure they regret it", tertel: "Start talking immediately", zifio: "Ask for a hug" }]
	]},
	{ title: "Board Games", q: [
		["Family board game. You...", { pritsos: "Win. Every time.", tuco: "Flip the board", fwkia: "Don't play. Don't watch.", zifio: "Play for fun and cheer for everyone" }],
		["Your favourite game piece:", { fwkia: "The one nobody takes out of the box", pritsos: "The one with the best strategy", tertel: "The one that makes a noise" }],
		["You're losing. You...", { tuco: "Sulk, very visibly", zifio: "Ask someone to help me", tertel: "Distract everyone until the game ends", pritsos: "Losing? I don't lose." }]
	]},
	{ title: "Resolutions", q: [
		["Your New Year's resolution:", { gkri: "Eat healthier (maybe)", pritsos: "Learn something new every week", zifio: "Learn to look after myself", fwkia: "See even fewer people" }],
		["How long will it last?", { tertel: "I already forgot it", pritsos: "All year. I'm disciplined.", tuco: "Don't ask me that." }],
		["What will you never change?", { zifio: "Being lovely", tuco: "Being honest. Brutally.", tertel: "Being the centre of attention" }]
	]},
	{ title: "New Year's Eve", q: [
		["New Year's Eve plan:", { zifio: "Party with everyone!", gkri: "Asleep by 10", fwkia: "Somewhere quiet, far away", pritsos: "Up till sunrise, doing something" }],
		["At midnight you...", { fwkia: "Already asleep, door locked", gkri: "Eat 12 grapes, then 12 more", tertel: "Count down louder than anyone" }],
		["Fireworks are...", { tuco: "Too loud. An outrage.", fwkia: "Another reason to stay inside", pritsos: "Fascinating. How do they work?", zifio: "So pretty!" }]
	]}
];

/**
 * Extra questions (not tied to a day). All questions - the days' ones above and these - form one pool:
 * every new game deals random questions from it, and none repeats within a game.
 * Add more freely: same format as above, and add the Greek version in the same position in
 * catmas-data-el.js (extra), with the same cat behind each answer.
 */
var CATMAS_EXTRA = [
	["A snowman appears in the garden. You...", { tuco: "Ignore it. It's just snow.", pritsos: "Wonder how long it'll last", zifio: "Take a selfie with it", fwkia: "Watch it from the window" }],
	["Your ideal Christmas pyjamas:", { gkri: "Stretchy ones, for after dinner", zifio: "Pink with little hearts", tertel: "Ones nobody can miss", tuco: "Plain ones. No reindeer." }],
	["Someone plays Christmas music very loudly. You...", { tertel: "Sing along, louder", fwkia: "Find a quieter room. Or house.", pritsos: "Make a better playlist", gkri: "Sleep through it" }],
	["The doorbell rings on Christmas Day. You...", { zifio: "Run to greet whoever it is", fwkia: "Pretend I'm not here", tuco: "Ugh. Who now?", gkri: "Hope it's a food delivery" }],
	["Pick a Christmas treat:", { gkri: "Something rich and chocolatey", pritsos: "Something I made myself", tertel: "Whatever someone else is eating", zifio: "Anything, if someone shares it with me" }],
	["Wrapping paper is everywhere. You...", { tuco: "Clean it up, annoyed", tertel: "Throw it in the air", fwkia: "Avoid the room", pritsos: "Sort it: reuse, recycle" }],
	["A new toy mouse under the tree. You...", { pritsos: "Figure out how it works", zifio: "Thank everyone for it, twice", gkri: "Check if it came with chocolate", tuco: "Wonder why anyone bought it" }],
	["Your Christmas wish, in one word:", { fwkia: "Peace.", gkri: "Dinner.", zifio: "Hugs.", pritsos: "Adventure." }],
	["A guest wants a selfie with you. You...", { zifio: "Pose and smile", fwkia: "Politely decline", tuco: "Ruin it with a frown", tertel: "Pull a silly face" }],
	["The fire is lit. You...", { gkri: "Claim the best spot immediately", pritsos: "Check it was lit properly", tertel: "Sit too close and complain about the heat", fwkia: "Wait until everyone leaves, then sit there" }],
	["Someone is wearing a Santa hat. You...", { tertel: "Steal it", zifio: "Want one too", tuco: "Refuse to wear one", pritsos: "Find a better one" }],
	["Christmas morning, the house is quiet. You...", { tertel: "Fix that, loudly", gkri: "Go back to sleep", pritsos: "Get up and get things done", fwkia: "Enjoy it. Finally." }],
	["Pick a Christmas colour:", { zifio: "Pink, obviously", fwkia: "Grey", tuco: "Black", gkri: "Golden, like a roast" }],
	["Your role in the Christmas play:", { tertel: "The noisy donkey", pritsos: "The director", zifio: "The star everyone loves", fwkia: "Backstage. Far backstage." }],
	["Tinsel falls off the tree. You...", { pritsos: "Put it back, properly this time", tertel: "Wear it as a scarf", gkri: "Leave it. Later.", tuco: "Throw it away. Tinsel is pointless." }],
	["A cold wind blows in when the door opens. You...", { gkri: "Run back to the warmth", tuco: "Shut the door. Hard.", zifio: "Look for someone to snuggle up to", fwkia: "Already somewhere warm, alone" }],
	["Your favourite winter sound:", { tertel: "My own voice", gkri: "The fridge opening", fwkia: "No sound at all", pritsos: "Footsteps in fresh snow" }],
	["Someone gives you a bath before the party. You...", { tuco: "Grumble the whole time", zifio: "Love it, someone finally pampers me", tertel: "Act like it's the end of the world", fwkia: "They have to find me first" }],
	["Christmas cards arrive. You...", { pritsos: "Sort them by who sent them", tertel: "Read them all out loud", zifio: "Hang them up nicely", gkri: "Check if any came with treats" }],
	["The best gift box is...", { tuco: "One that opens without a fight", fwkia: "A big one, to keep for myself", gkri: "One that had food in it", zifio: "One with a pretty bow" }],
	["Someone shouts 'family photo!'. You...", { fwkia: "Gone. Nobody finds me for days.", tuco: "Fine. One photo. One.", pritsos: "Already planned where to stand", tertel: "Talk through the whole thing" }],
	["Snow on the window sill. You...", { pritsos: "Work out how much will fall", gkri: "Admire it from the warm sofa", zifio: "Press my nose on the cold glass", tuco: "Hope it stops soon" }],
	["Pick a holiday activity:", { zifio: "Visiting friends", pritsos: "A treasure hunt", gkri: "A long lunch", tertel: "A singing contest (I win)" }],
	["Someone sits in your favourite spot. You...", { tuco: "Stare until they move", tertel: "Keep talking until they move", fwkia: "Find a new spot nobody knows", zifio: "Sit next to them instead" }],
	["The Christmas lights go off at night. You...", { pritsos: "Finally, time to explore", fwkia: "Perfect. Darkness.", gkri: "Already asleep", tertel: "Complain until they're back on" }],
	["Your perfect breakfast after Christmas:", { gkri: "Leftovers, lots of them", tuco: "Whatever, as long as nobody talks to me", zifio: "Breakfast in bed", pritsos: "Up early, something quick" }],
	["A child wants to play with you. You...", { zifio: "Yes! Play all day!", fwkia: "Absolutely not", tertel: "Play, then cause trouble", tuco: "Five minutes. Maybe." }],
	["How do you open a present?", { pritsos: "Carefully, I've studied the knot", tuco: "Rip it open, no ceremony", tertel: "Shake it loudly first", gkri: "Sniff it first: is it edible?" }],
	["The year is almost over. You feel...", { fwkia: "Relieved. Fewer visitors soon.", zifio: "Grateful for all the hugs", pritsos: "Ready for new challenges", gkri: "Hungry" }],
	["Pick a New Year's party hat:", { tertel: "One with a noisy whistle", zifio: "A sparkly crown", tuco: "No hat. Ever.", fwkia: "One that makes me invisible" }]
];
