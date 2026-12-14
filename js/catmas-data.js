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
var CATMAS_ORDER = ['tuco', 'tertel', 'pritsos', 'zifio', 'gkri', 'mavro', 'fwkia'];

var CATMAS_CATS = {
	tuco: {
		name: 'Tuco', title: 'The Fluffy Fury', photo: 'img/cats/tuco.png',
		face: { x: 0.23, y: 0.56, zoom: 2.2 }, // avatar crop: face centre (0-1 across/down the photo) and zoom
		about: "Ferocious, grumpy and furious about almost everything, while being ridiculously fluffy. Makes noises nobody can explain.",
		lines: ["Grrrmrrrowww. (That means no.)", "Don't let the fluff fool you.", "I'm not angry. Okay, I'm a little angry. Always."]
	},
	tertel: {
		name: 'Tertel', title: 'The Non-Stop Meower', photo: 'img/cats/tertel.png',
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
		name: 'Zifio', title: 'The Sweetheart', photo: 'img/cats/zifio.png',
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
	mavro: {
		name: 'Mavro', title: 'The Little Shadow', photo: 'img/cats/mavro.jpg',
		about: "The smallest cat and the best at disappearing. She knows everything that happens in this house without anyone noticing, and nobody, family or stranger, is allowed to touch her.",
		lines: ["You didn't see me. Nobody ever does.", "Look, don't touch.", "I know what you did. I was there."]
	},
	fwkia: {
		name: 'Mum', title: 'The House Ghost', photo: 'img/cats/mamafwkia.png',
		face: { x: 0.52, y: 0.54, zoom: 2.4 },
		about: "Looks like a seal and likes absolutely nobody, not even her own kids, Gkri and Mavro. Always hiding, and so rarely seen that there are almost no photos of her.",
		lines: ["Go away.", "No photos. No visitors. No.", "Even my own kids get on my nerves."]
	}
};

var CATMAS_DAYS = [
	{ title: "Advent Begins", q: [
		["The advent calendar arrives. What do you do?", { pritsos: "Work out which door hides the best chocolate", gkri: "Eat all the chocolates at once", fwkia: "Hide until the excitement is over", tertel: "Mew at it loudly for no reason" }],
		["Your December plans are...", { gkri: "Fire, snacks, nap. Repeat.", zifio: "Cuddles with everyone I meet", mavro: "Watching everyone's plans from the shadows", tuco: "Being furious about all of it" }],
		["Pick a Christmas smell:", { gkri: "Roast dinner", zifio: "Fresh shampoo (someone else had to do it)", pritsos: "A mouse, somewhere behind the tree", fwkia: "Nothing. Nobody. Peace." }]
	]},
	{ title: "Deck the Halls", q: [
		["Time to decorate. Your job?", { tertel: "Knocking ornaments off and mewing about it", pritsos: "Hunting the tinsel", mavro: "Watching silently from under the sofa", tuco: "Growling at the box of decorations" }],
		["Your favourite decoration:", { zifio: "A pretty bow, worn on my head", gkri: "Anything next to the fireplace", fwkia: "None. I'm under the bed.", tertel: "The one I just broke" }],
		["Someone hangs an ornament crooked. You...", { pritsos: "Notice instantly. Obviously.", tuco: "Make a strange angry noise at it", zifio: "Didn't notice, too busy getting cuddles", mavro: "Noticed. Said nothing. Remember everything." }]
	]},
	{ title: "Cosy Socks", q: [
		["Pick your winter socks:", { zifio: "Fluffy pink ones with pom-poms", tuco: "Socks? I attack socks.", gkri: "Thick warm ones, near the fire", mavro: "Tiny black ones, almost invisible" }],
		["Cold morning. Getting out of bed is...", { gkri: "Only possible if breakfast is involved", pritsos: "Already done. I've been hunting since 5 a.m.", tertel: "Done while mewing loudly to wake everyone", fwkia: "Not happening. Nobody can find my bed anyway." }],
		["Best place to warm up:", { gkri: "Right next to the fire", zifio: "On a stranger's lap", fwkia: "Somewhere nobody will ever look", tuco: "Anywhere, as long as nobody touches me" }]
	]},
	{ title: "Gift Wrapping", q: [
		["Your wrapping style:", { tertel: "Sit on the paper and mew until someone notices", pritsos: "Perfect folds. I'm the smart one.", tuco: "Fight the tape. The tape wins.", zifio: "Get tangled in the ribbon and wait to be rescued" }],
		["The ribbon is...", { pritsos: "Prey", zifio: "A pretty accessory", gkri: "Is it edible?", mavro: "Already stolen. Nobody saw." }],
		["You find your own present hidden in a cupboard. You...", { mavro: "Say nothing. Ever.", tertel: "Tell the whole house, loudly", fwkia: "Stay in the cupboard. Great hiding spot.", gkri: "Check if it's food" }]
	]},
	{ title: "Letters to Santa", q: [
		["Your letter to Santa is...", { gkri: "A shopping list of snacks", tuco: "One furious paragraph", zifio: "Covered in hearts", pritsos: "Long, clever and full of demands" }],
		["Have you been good this year?", { tertel: "Not even a little bit", zifio: "Everyone says I'm perfect", mavro: "Nobody can prove otherwise", tuco: "Define good. Then fight me." }],
		["What will you ask Santa for?", { gkri: "A bigger fireplace", pritsos: "Something that moves, so I can hunt it", fwkia: "To be left alone", zifio: "Someone to brush my fur" }]
	]},
	{ title: "Snow Day", q: [
		["It snowed overnight! First thing you do:", { pritsos: "Hunt snowflakes", gkri: "Move closer to the fire", tertel: "Mew at the window for an hour", fwkia: "Hide. Snow means visitors." }],
		["Snowball fight. Your role:", { tuco: "Furious, and hitting everyone", mavro: "Hidden sniper. Never seen.", zifio: "Cute bystander everyone protects", gkri: "In charge of the hot snacks" }],
		["You build a snowman. It has...", { zifio: "A pretty scarf and a big smile", tuco: "An angry face", pritsos: "A clever trap inside", fwkia: "A sign that says GO AWAY" }]
	]},
	{ title: "Christmas Lights", q: [
		["Pick the lights:", { zifio: "Pink and sparkly, like me", tertel: "Flashing ones, to mew at", mavro: "Dim ones, good for hiding", fwkia: "Lights? I'm under the bed, in the dark." }],
		["Driving around to see light displays. You are...", { tertel: "Mewing the entire journey", tuco: "Growling at every light", fwkia: "Staying at home, obviously", gkri: "Asleep and warm in the back seat" }],
		["One bulb is out and the whole string is dead. You...", { pritsos: "Find the broken one in seconds", tertel: "Chew the wire (naughty)", zifio: "Look sad until someone fixes it", mavro: "Prefer it dark anyway" }]
	]},
	{ title: "The Tree", q: [
		["Real tree or fake tree?", { pritsos: "Real. It has bugs to hunt.", tuco: "Neither. I hate the tree.", zifio: "Whichever I look prettiest next to", fwkia: "I won't be in the room either way" }],
		["Your spot near the tree:", { gkri: "Between the tree and the fire", mavro: "Behind it, invisible", tertel: "Inside it, mewing", zifio: "Under it, waiting for cuddles" }],
		["The tree falls over. Who did it?", { tertel: "Me. And I'll mew about it.", pritsos: "I was hunting. It was worth it.", tuco: "The tree started it", mavro: "Nobody saw anything" }]
	]},
	{ title: "Hot Chocolate", q: [
		["Your hot chocolate needs...", { gkri: "To be sugar-free. Doctor's orders. Sigh.", zifio: "Whipped cream on my nose", tuco: "To stay away from me", mavro: "Nothing. Small and simple." }],
		["You spill some. You...", { tertel: "Knock the rest over too", pritsos: "Calculate the exact spill radius", zifio: "Look cute until it's cleaned up", fwkia: "Leave the room before anyone asks" }],
		["Best mug:", { fwkia: "Whichever one I can hide behind", zifio: "The prettiest one", tuco: "The one with an angry face", mavro: "The smallest one" }]
	]},
	{ title: "Movie Night", q: [
		["Christmas movie night. You pick...", { zifio: "A romantic Christmas comedy", pritsos: "A clever mystery", tuco: "Anything with a fight in it", fwkia: "I watch nothing with anyone" }],
		["During the movie you...", { gkri: "Fall asleep by the fire in ten minutes", tertel: "Mew through every quiet scene", pritsos: "Chase the people on the screen", mavro: "Watch the people instead" }],
		["Your favourite kind of character:", { tuco: "The grumpy one", zifio: "The princess everyone loves", mavro: "The spy nobody notices", tertel: "The silly one who causes trouble" }]
	]},
	{ title: "Baking Day", q: [
		["In the kitchen you are...", { gkri: "The official taste tester", tertel: "Mewing for scraps, non-stop", zifio: "Covered in flour, still adorable", pritsos: "Hunting the kitchen mouse" }],
		["What are you baking?", { gkri: "Anything sugar-free that still tastes good", pritsos: "A complicated recipe, perfectly", tuco: "Nothing. The oven made a noise at me.", fwkia: "Nothing. Too many people in the kitchen." }],
		["The cookies burned. You...", { tuco: "Hiss at the oven", tertel: "Eat them anyway", mavro: "Was never in the kitchen", zifio: "Wait for someone to bake new ones" }]
	]},
	{ title: "The Christmas Party", q: [
		["At the Christmas party you are...", { zifio: "Cuddling every guest", mavro: "Invisible, but hearing everything", gkri: "At the buffet", fwkia: "Not there" }],
		["Party outfit:", { zifio: "A sparkly bow", tuco: "Maximum fluff, maximum attitude", tertel: "Anything, as long as people hear me", pritsos: "Something practical for hunting" }],
		["When do you leave?", { gkri: "When the food is gone", fwkia: "I never arrived", pritsos: "Never. I don't get tired.", tuco: "After a fight with someone's handbag" }]
	]},
	{ title: "Christmas Shopping", q: [
		["Your shopping style:", { pritsos: "Research everything, buy the best", tertel: "Mew until someone buys it for me", mavro: "Online, at 2 a.m.", zifio: "Get lost and let a stranger help" }],
		["In a busy shop you...", { mavro: "Become invisible and escape", zifio: "Make ten new friends", tuco: "Growl at anyone who gets too close", fwkia: "I would never go to a busy shop" }],
		["Best gift to give:", { gkri: "A heated blanket", pritsos: "A puzzle toy", fwkia: "I don't give gifts. Or open the door.", zifio: "A big hug" }]
	]},
	{ title: "Carol Singers", q: [
		["Carol singers knock on the door. You...", { tertel: "Mew louder than them", fwkia: "Hide until they leave", zifio: "Go out and cuddle them all", tuco: "Growl at the door" }],
		["Your singing voice:", { tertel: "Loud, non-stop, out of tune", tuco: "Strange noises nobody can explain", mavro: "Nobody has ever heard it", zifio: "Sweet, with a little sniffle" }],
		["Best time for a carol:", { tertel: "4 a.m., in the hallway", gkri: "By the fire after dinner", pritsos: "Never. Carols scare the mice away.", fwkia: "Never. Carols bring people." }]
	]},
	{ title: "Christmas Jumpers", q: [
		["Your Christmas jumper has...", { zifio: "A cute kitten in a Santa hat", tuco: "An angry reindeer on it", fwkia: "A seal. Obviously.", mavro: "Nothing. All black, very small." }],
		["Someone is wearing the same jumper. You...", { tuco: "Hiss at them", zifio: "Hug them, we're twins now", pritsos: "Find a smarter jumper", fwkia: "Leave. Too much attention." }],
		["The jumper is itchy. You...", { tertel: "Mew about it all day", gkri: "Wear it anyway, it's warm", tuco: "Destroy it", zifio: "Let someone take it off for me" }]
	]},
	{ title: "Gingerbread House", q: [
		["Building a gingerbread house. You...", { pritsos: "Design it perfectly, then hunt the gingerbread man", gkri: "Eat the walls before they're built", tertel: "Sit on it. Oops.", zifio: "Decorate it with pretty icing" }],
		["It collapses. You...", { tuco: "Attack the pieces", mavro: "Leave the room silently", tertel: "Mew like it's someone else's fault", fwkia: "Use it as a hiding place" }],
		["Best decoration:", { gkri: "Gumdrops. Sugar-free ones.", fwkia: "A Do Not Disturb sign", pritsos: "A gingerbread mouse to catch", mavro: "A tiny door nobody notices" }]
	]},
	{ title: "Secret Santa", q: [
		["Secret Santa: who did you get?", { mavro: "I will never tell", pritsos: "I worked it out before the draw", tertel: "I told everyone immediately", fwkia: "I didn't take part" }],
		["Your Secret Santa gift:", { gkri: "A tin of (sugar-free) biscuits", zifio: "A hairbrush, please", tuco: "A box I can attack", pritsos: "A feather wand" }],
		["You get a terrible gift. You...", { tuco: "Make a furious noise", zifio: "Love it anyway, and hug them", mavro: "Stare at it in silence", tertel: "Knock it off the table" }]
	]},
	{ title: "Ice Skating", q: [
		["On the ice you are...", { pritsos: "Fast and never stopping", zifio: "Holding a stranger's hand", gkri: "At the café with a hot drink", fwkia: "Not there" }],
		["You fall over. You...", { zifio: "Lie there until someone helps", tuco: "Growl at the ice", mavro: "Pretend it never happened", tertel: "Mew loudly until everyone looks" }],
		["Best part of the ice rink:", { gkri: "The heated bench", pritsos: "Chasing the skaters", mavro: "Skating alone at night", tuco: "Hissing at the ice machine" }]
	]},
	{ title: "Mistletoe", q: [
		["You find yourself under the mistletoe. You...", { zifio: "Wait there for a kiss", mavro: "Leave before anyone notices", fwkia: "Hiss. Nobody touches me.", tertel: "Try to eat it" }],
		["Your love language:", { gkri: "Cuddles by the fire", fwkia: "Staying far away from you", pritsos: "Bringing you something I caught", tuco: "Not attacking you" }],
		["Winter date idea:", { gkri: "A fireplace and a big dinner", fwkia: "No date. No people.", pritsos: "A midnight hunt", tertel: "A long chat (mostly me mewing)" }]
	]},
	{ title: "Christmas Market", q: [
		["First stop at the Christmas market:", { gkri: "The food stalls", zifio: "Saying hi to every stranger", tuco: "Growling at the giant reindeer", pritsos: "The stall with the feather toys" }],
		["You buy...", { fwkia: "Nothing. I didn't go.", mavro: "Something tiny nobody saw me buy", tertel: "Whatever I mewed loudest about", gkri: "One of every pastry" }],
		["The market is too crowded. You...", { mavro: "Slip away down a side street", fwkia: "I'm already at home", tuco: "Push through, hissing", zifio: "Love it! More people to cuddle" }]
	]},
	{ title: "The Longest Night", q: [
		["It's the longest night of the year. You...", { mavro: "Love it. Perfect for disappearing.", gkri: "Sleep by the fire for all of it", pritsos: "Hunt all night", tertel: "Mew all night" }],
		["Night-time activity:", { pritsos: "Zoomies after imaginary mice", mavro: "Watching everyone sleep", tuco: "Making strange noises in the dark", fwkia: "Moving to a new hiding spot" }],
		["Pick a light in the dark:", { mavro: "None. Darkness is better.", gkri: "The fireplace glow", zifio: "Pretty fairy lights", pritsos: "A torch beam to chase" }]
	]},
	{ title: "Going Home", q: [
		["Travelling for Christmas. You pack...", { pritsos: "Exactly what I need, nothing more", zifio: "Nothing. Someone packs for me.", gkri: "Mostly snacks", fwkia: "I'm not going" }],
		["On the way you...", { tertel: "Mew the entire trip", tuco: "Growl from inside the carrier", gkri: "Sleep the whole time", mavro: "Make myself very small and silent" }],
		["You arrive. First thing:", { gkri: "Find the fireplace", zifio: "Cuddles with everyone, even the neighbours", pritsos: "Check every room for creatures", fwkia: "Find the best hiding spot" }]
	]},
	{ title: "Last-Minute Panic", q: [
		["It's the 23rd and you forgot a gift. You...", { pritsos: "Impossible. I planned everything.", tertel: "Mew about it loudly", mavro: "Say it's lost in the post", zifio: "Give a big hug instead" }],
		["The house is a mess and guests are coming. You...", { fwkia: "Guests? I'm gone.", tertel: "Make it messier", tuco: "Guard the door, growling", gkri: "Nap through it" }],
		["Stress snack:", { gkri: "Whatever is in the fridge (sugar-free)", pritsos: "Something I caught myself", mavro: "A tiny bite, alone", tuco: "No snack. Just rage." }]
	]},
	{ title: "Christmas Eve", q: [
		["Your Christmas Eve tradition:", { gkri: "Dinner, then the fire, then sleep", zifio: "Cuddles with all the visitors", fwkia: "Hiding from all the visitors", mavro: "Secretly watching everyone" }],
		["What do you leave out for Santa?", { gkri: "Nothing, I ate it", pritsos: "A mouse I caught", tuco: "A warning", tertel: "A very loud welcome" }],
		["Can you sleep tonight?", { fwkia: "Yes, far away from all of you", tertel: "No, and neither will anyone else", pritsos: "Sleep? There might be reindeer to hunt.", mavro: "I'll be awake, watching the roof" }]
	]},
	{ title: "Merry Catmas!", q: [
		["Christmas morning, you wake up...", { tertel: "At 5 a.m., mewing for everyone", gkri: "At noon, by the fire", zifio: "When someone comes to cuddle me", fwkia: "Somewhere nobody can find me" }],
		["Opening presents, you...", { tuco: "Attack the wrapping paper", pritsos: "Work out what's inside before opening it", zifio: "Wait for someone to open them for me", mavro: "Watch everyone else open theirs" }],
		["Christmas dinner. Your plate is...", { gkri: "Full. Then full again.", mavro: "Small, quietly finished", tertel: "Someone else's", fwkia: "Taken away to eat alone" }]
	]},
	{ title: "Boxing Day", q: [
		["Boxing Day plan:", { gkri: "Do not leave the fire", pritsos: "Hunt whatever moves", zifio: "Visit everyone for cuddles", tuco: "Destroy the leftover boxes" }],
		["What happens to all the boxes?", { tuco: "I fight them", tertel: "I sit in one and mew", mavro: "One small box in a dark corner is mine", fwkia: "I hide in the biggest one, forever" }],
		["Relatives are visiting. You are...", { zifio: "Everyone's favourite", fwkia: "Gone. Totally gone.", tuco: "Growling at the uncle", gkri: "Wherever the leftovers are" }]
	]},
	{ title: "Leftovers", q: [
		["Leftovers for breakfast?", { gkri: "Leftovers for every meal", pritsos: "I'd rather catch my own", tertel: "Yes, and I'll mew until I get some", fwkia: "Later, when everyone has gone" }],
		["The last slice of cake. You...", { tertel: "Knock it on the floor", mavro: "It vanishes. Nobody knows how.", tuco: "Guard it, growling", gkri: "It's already gone" }],
		["The fridge is empty. You...", { gkri: "Stare into it, hoping", pritsos: "Hunt for dinner instead", zifio: "Look sad until someone orders food", fwkia: "Didn't notice. I'm under the bed." }]
	]},
	{ title: "The Big Nap", q: [
		["Your nap position:", { gkri: "Curled up by the fire", fwkia: "Flat on my belly, like a seal", mavro: "Somewhere so small nobody finds me", zifio: "In a stranger's arms" }],
		["How long is a proper nap?", { gkri: "Fourteen hours", pritsos: "Naps are for cats who don't hunt", tertel: "Five minutes, then mew", tuco: "As long as nobody wakes me. Or else." }],
		["Someone wakes you up. You...", { tuco: "Explode in fluffy fury", tertel: "Mew. A lot.", zifio: "Ask for cuddles", mavro: "Disappear somewhere else" }]
	]},
	{ title: "Board Games", q: [
		["Family board game. You...", { pritsos: "Win. Every time.", tuco: "Flip the board in anger", fwkia: "Don't play. Don't watch.", zifio: "Sit on the board, cutely" }],
		["Your favourite game piece:", { fwkia: "The one nobody takes out of the box", pritsos: "The mouse", mavro: "The smallest piece", tertel: "The one I can knock off the table" }],
		["You're losing. You...", { tuco: "Make terrifying noises", zifio: "Get someone to help me", tertel: "Mew until the game ends", pritsos: "Losing? I don't lose." }]
	]},
	{ title: "Resolutions", q: [
		["Your New Year's resolution:", { gkri: "Eat healthier (maybe)", pritsos: "Catch even more creatures", zifio: "Learn to groom myself", fwkia: "Avoid even more people" }],
		["How long will it last?", { tertel: "I already forgot it", pritsos: "All year. I'm disciplined.", mavro: "Nobody will ever know", tuco: "Don't ask me that." }],
		["What will you never change?", { zifio: "Being adorable", mavro: "Being invisible", tuco: "Being furious", tertel: "Mewing" }]
	]},
	{ title: "New Year's Eve", q: [
		["New Year's Eve plan:", { zifio: "Party with everyone!", gkri: "Asleep by the fire by 10", fwkia: "Hidden far away", pritsos: "Hunting until sunrise" }],
		["At midnight you...", { fwkia: "Already asleep in a hiding spot", gkri: "Eat 12 grapes, then 12 more", tertel: "Mew loudly along with the countdown", mavro: "Make a secret wish" }],
		["Fireworks are...", { tuco: "An outrage. I'm furious.", fwkia: "Another reason to hide", pritsos: "Prey in the sky", zifio: "Pretty!" }]
	]}
];
