// Elevator Pitch: Digital Edition
// Matthew Brandon Thompson
// Final Project for CART 253
// Dr Pippin Barr, FAll 2026

// Uses 'Corpora' for household object list https://github.com/dariusk/corpora/blob/master/data/objects/objects.json
// Memphis pattern by Xiao Mei on Behance: https://www.behance.net/gallery/55454113/Memphis-pattern
// Sounds taken from MARIO PAINT (c) 1992 Nintendo

// Draw the Canvas
// NOTE - It seems like the canvas needs to be drawn before q5 commands work, so I'm putting this at the very top, unlike in p5 where I would declare variables first.
// Using a 'laptop size' canvas
await Canvas(1536, 864);

// DECLARE Program Variables and settings

// These are the groups which will hold the variously shaped sprites
let splat = new Sprite(0, 0, 50, STATIC);
// It seems like using an image makes the sprite render beneath other sprites so I am just going to make it a white circle
splat.fill = 'white'
// splat.img = './assets/images/splat00.png';
splat.visible = false;
let triangles = new Group();
let gameCards = new Group();
let capsules = new Group();
let circles = new Group();
let twists = new Group();
let borders = new Group();
// Additional group to address only inner elements but not borders (useful in Gravity shenanigans)
let innerElements = new Group();
// Taking this out it messes with the gravity effect
// innerElements.add(splat);

// Declarations for the assets
let fallLeaf = new Visuals();
fallLeaf.addAni('./assets/images/ELR_FallLeaf.png', 5);
let springLeaf = new Visuals();
springLeaf.addAni('./assets/images/ELR_SpringLeaf.png', 5);
let blueFairy = new Visuals();
blueFairy.addAni('./assets/images/Fairy1.png', 8);
let bgImage = loadImage('./assets/images/memphisBG.webp');

// Declarations for the sounds
let explosionSound = await loadSound('./assets/sounds/mario-paint-soundpack-explode.mp3');
let stackingSound = await loadSound('./assets/sounds/mario-paint-stacking.mp3');
let chimeSound = await loadSound('./assets/sounds/mario-paint-soundpack-switch.mp3');
let huhSound = await loadSound('./assets/sounds/mario-paint-soundpack-huh.mp3');
let hornSound = await loadSound('./assets/sounds/mario-paint-soundpack-horn.mp3');
let magnetSound = await loadSound('./assets/sounds/mario-paint-soundpack-magnet.mp3');
let downSound = await loadSound('./assets/sounds/mario-paint-fall.mp3');
let upSound = await loadSound('./assets/sounds/mario-paint-comeback.mp3');

// Declarations for generic variables
let grabber = undefined;
let layerCounter = 1000;

// Load Card Names from JSON files
let gameCardText = await loadJSON("./assets/data/gameNames.json");
let householdObjectText = await loadJSON("./assets/data/objects.json");
let playPrompts = await loadJSON("./assets/data/playPrompts.json");
let followUps = await loadJSON("./assets/data/followUps.json");

// Constants for all the game settings
const settings = {
	general: {
		bgColor: 'white',
		textSize: 26,
		startTextColor: 'black',
		gridSpacing: 25,
		borderWidth: 25,
		borderColor: 'white',
		helperBoxSize: 100,
		magnetPower: 30,
		promptTextSize: 24,
		promptString: "Press P to generate a Play Prompt",
		splatScaleStart: .01,
		splatScaleEnd: .25,
	},
	// Options for the game card/tiles
	gCard: {
		amount: 25,
		h: 100,
		w: 120,
		textSize: 16,
		drag: 5,
		rotationDrag: 5,
		// TODO -- Add more colors
		colors: ['#93DFB8', '#FFC8BA', '#E3AAD6', '#B5D8EB', '#FFBDD8'],
		stackOffset: 5,
		stackingSpeed: 50,
	},
	objCard: {
		h: 65,
		w: 130,
		textSize: 12,
		drag: 5,
		rotationDrag: 5,
		colors: ['#93DFB8', '#FFEFD3', '#FFFEE4', '#D0ECEA', '#9FD6D2'],
	},
	triangles: {
		amount: 50,
		pointA: [0, 0],
		pointB: [0, -100],
		pointC: [60, 0],
		// TODO -- Set triangle Colors
		colors: ['black'],
		stackingSpeed: 10,
	},
	capsules: {
		amount: 30,
		pointA: [-100, 0],
		pointB: [0, 0],
		rounding: 15,
		variance: 25,
	},
	leafBlower: {
		amount: 60,
		wind: 20,
		direction: -90,
		variance: 10,
	},
	gravity: {
		amount: 45,
	},
	circles: {
		amount: 10,
		size: 100,
		colors: ['yellow'],
		variance: 20,
		drag: 5,
		rotationDrag: 5,
		textSize: 16,
		textColor: 'white',
		strings: ["MEETS", "MIXED\nWITH", "VS.", "BUT\nIT'S", "STAR-\nRING"],
	},
	helpText: "(P)rompt | (S)tack | (J)oin at cursor | (F)ollow-up | e(X)plode | (G)(R)avity | Random (O)bject | (L)eaf Blower | (M)agnet",
}



// Draw "Table" Borders so Cards stay on screen
drawBorders(settings.general.borderWidth);

// Draw Triangles
// Make triangles start underneath other shapes
// triangles.layer = -1;
triangles.drag = 7;
triangles.rotationDrag = 5;
triangles.strokeWeight = 0;
// Draw them all
while (triangles.length < settings.triangles.amount) {
	let _triangle = new triangles.Sprite([settings.triangles.pointA, settings.triangles.pointB, settings.triangles.pointC, settings.triangles.pointA]);
	_triangle.x = random(-canvas.hw, canvas.hw);
	_triangle.y = random(-canvas.hh, canvas.hh);
	_triangle.rotation = random(0, 360);
	innerElements.add(_triangle);
}

// Draw Game Cards
gameCards.strokeWeight = 0;
gameCards.textSize = settings.gCard.textSize;
gameCards.drag = settings.gCard.drag;
gameCards.rotationDrag = settings.gCard.rotationDrag;
while (gameCards.length < settings.gCard.amount) {
	let _gameCard = new gameCards.Sprite(0, 0, [settings.gCard.w, 100, settings.gCard.h, 80, settings.gCard.w, 100, settings.gCard.h, 80]);
	_gameCard.fill = random(settings.gCard.colors);
	_gameCard.x = -(width / 3) + (gameCards.length * settings.gCard.stackOffset);
	_gameCard.y = -(height / 4) + (2 * (gameCards.length * settings.gCard.stackOffset));
	innerElements.add(_gameCard);
}

// Draw Circles
circles.color = random(settings.circles.colors);
circles.textColor = settings.circles.textColor;
circles.drag = settings.circles.drag;
circles.rotationDrag = settings.circles.rotationDrag;
circles.strokeWeight = 0;
while (circles.length < settings.circles.amount) {
	let _circle = new circles.Sprite(0, 0, settings.circles.size);
	_circle.x = random(-canvas.hw, canvas.hw);
	_circle.y = random(-canvas.hh, canvas.hh);
	_circle.textColor = 'white';
	innerElements.add(_circle);
}

// Draw invisible boxes so that the text stays visible
let helperBox = new Sprite(0, canvas.hh, width, settings.general.helperBoxSize, KINEMATIC);
helperBox.visible = false;
let helperBoxTop = new Sprite(0, -canvas.hh, width, settings.general.helperBoxSize, KINEMATIC);
helperBoxTop.visible = false;

// Draw the welcome screen, make it dissapear when the mouse is clicked
let welcomeScreen = new Sprite(0, 0, 1600, 900, STATIC);
welcomeScreen.img = './assets/images/welcomeScreen.png';
welcomeScreen.scale = 2;
welcomeScreen.overlaps(innerElements);

// Put the splat in last so it shows on top of everything else
innerElements.add(splat);

// Hide all of the inner elements until the first mouse click
innerElements.visible = false;

// Make Inner elements pass each other
innerElements.passes(innerElements);

// UPDATE FUNCTION
// Like the p5 Draw, runs every frame
// -------------------------------

q5.update = function () {
	// Draw the Background image
	background(bgImage);

	splat.scale += 0.01;
	if (splat.scale > settings.general.splatScaleEnd) {
		splat.visible = false;
	}
	if (splat.scale > settings.general.splatScaleEnd) {
		splat.scale = settings.general.splatScaleStart;
	}

	// Draw starting text
	fill(settings.general.startTextColor);
	textSize(settings.general.promptTextSize);
	// Prompt Text
	text(settings.general.promptString, -canvas.hw + settings.general.borderWidth, -canvas.hh + settings.general.borderWidth * 1.7);
	// Helper Text
	text(settings.helpText, (-canvas.hw + settings.general.borderWidth), (canvas.hh - settings.general.borderWidth));

	// Set what happens when a sprite gets clicked
	if (mouse.presses()) {

		// If the welcome text is visible, hide it and show the inner elements
		if (innerElements.visible == false) {
			welcomeScreen.delete();
			innerElements.visible = true;
		}

		// TODO - Refactor the click behavior into a function
		let _clickedSprite = world.getSpriteAt(mouse);
		if (_clickedSprite) {
			// Show a border while clicked
			_clickedSprite.strokeWeight = 2;
			// TODO - Add a pulsing effect to border when mouse is being held

			// Add some text to the sprite 
			// Check and see if there is any text first so that it doesn't change each time you click
			// Will need to check and see if it is a gamecard... (Or make other shapes have text)
			if (_clickedSprite.text == undefined && _clickedSprite.groups.includes(gameCards)) {
				_clickedSprite.text = random(gameCardText.gameCardText);
			}
			else if (_clickedSprite.text == undefined && _clickedSprite.groups.includes(circles)) {
				_clickedSprite.text = random(settings.circles.strings);
			}

			// Make a new Grabber to pull the card around
			grabber = new GrabberJoint(mouse, _clickedSprite);

			// Add one to the layer counter and then set it so the card ends up on top
			layerCounter++;
			_clickedSprite.layer = layerCounter;
			// Testing layering
			console.log(_clickedSprite.name + " Layer is: " + _clickedSprite.layer);

			// Put in the array at the top
			if (_clickedSprite.groups.includes(gameCards)) {
				gameCards.remove(_clickedSprite);
				gameCards.add(_clickedSprite);
			}
			else if (_clickedSprite.groups.includes(triangles)) {
				triangles.remove(_clickedSprite);
				triangles.add(_clickedSprite);
			}
		}
	}
	if (grabber) {
		// If the grabber exists, the target is the mouse location
		grabber.target = mouse;
	}
	if (mouse.released() && grabber) {
		// What to do when you let go
		// Get rid of the frame and delete grabber
		grabber.sprite.strokeWeight = 0;
		grabber.delete();
		grabber = null;
	}

	// Explosion Effect
	if (kb.pressing('X')) {
		explosionStart();
		// TODO - Set timeout for explosion end, call reset after some time?
	}

	// TODO - Make function called physicsReset()??
	gameCards.drag = settings.gCard.drag;
	gameCards.rotationDrag = settings.gCard.rotationDrag;

	// Leafblower Effect
	if (kb.pressing('L')) {
		leafBlower();
	}

	// Spawn Fairies
	if (kb.pressing('8')) {
		spawnFairies();
	}

	// Gravity Effect
	if (kb.pressing('G')) {
		gravityOn(settings.gravity.amount);
		// Move the invisible splat away so that it doesn't interfere with the gravity effect
		splat.scale = .01;
		splat.x = -5000;
		splat.y = -5000;
		// TEST what is messing with us here
		// allSprites.visible = true;
	}
	if (kb.released('G') || kb.released('R')) {
		gravityOff();
	}
	if (kb.pressing('R')) {
		// Set gravity to the negative amount for reverse
		gravityOn(-settings.gravity.amount);
		splat.scale = .01;
		splat.x = -5000;
		splat.y = -5000;
	}

	//Add a new card with a Twist/Object
	if (kb.presses('O')) {
		addTwistCard();
		hornSound.play();
	}

	//Stacking effect
	if (kb.pressing('S')) {
		stackCards();
		stackingSound.loop = true;
		// Make sure the sound is not already playing and play it while they is being held
		if (!stackingSound.isPlaying()) {
			stackingSound.play();
		}
	}
	// Stop the sound when the key is released
	if (kb.released('S')) {
		stackingSound.stop();
	}

	// Magnetize effect
	if (kb.pressing('M')) {
		magnetize();
		magnetSound.loop = true;
		if (!magnetSound.isPlaying()) {
			magnetSound.play();
		}
	}
	if (kb.released('M')) {
		magnetSound.stop();
		// Make the cursor reappear
		mouse.visible = true;
	}

	// Accidentally found an effect that I liked while experimenting so I implemented it on right click
	if (mouseIsPressed && mouseButton == 'right') {
		console.log("right click");
		// Move everything around with the mouse
		innerElements.moveTowards(mouse);
	}

	if (kb.presses('J')) {
		// Check which sprites are under the mouse and then join them together
		let cards = world.getSpritesAt(mouse);
		// Checking to see how many sprites the keypress is seeing
		console.log(cards.length);
		for (let i = 1; i < cards.length; i++) {
			let glue = new GlueJoint(cards[0], cards[i]);
			glue.forceThreshold = 5000;
			glue.torqueThreshold = 5000;
		}
		huhSound.play();
		// TODO Add particle effect, Can't scale particles so trying with a sprite instead
		makeSplat();
	}

	if (kb.pressed('P')) {
		// Generate a random play prompt
		settings.general.promptString = random(playPrompts.CardText);
		chimeSound.play();
	}

	if (kb.pressed('F')) {
		// Generate a follow up prompt
		settings.general.promptString = random(followUps.CardText);
		chimeSound.play();
	}

	// Check if a sprite has joints and then make the outline white
	for (let _gluedSprites of innerElements){
		if (_gluedSprites.joints.length > 0){
			_gluedSprites.strokeWeight = 2;
			_gluedSprites.stroke = 'white';
		}
	}

	// CLEANUPS (After doing effects)
	fallLeaf.cull(8);
	fallLeaf.draw();
	blueFairy.cull(8);
	blueFairy.draw();
	// Make the splat grow and then disappear

};

// FUNCTION DEFINITIONS
// -------------------

function drawBorders(_width) {
	borders.physics = STATIC;
	borders.strokeWeight = 0;
	borders.color = settings.general.borderColor;
	new borders.Sprite(0, -canvas.hh, canvas.w, _width);
	new borders.Sprite(0, canvas.hh, canvas.w, _width);
	new borders.Sprite(-canvas.hw, 0, _width, canvas.h);
	new borders.Sprite(canvas.hw, 0, _width, canvas.h);
}

function explosionStart() {
	// TODO - ADD VISUAL
	gameCards.drag = 0;
	gameCards.rotationDrag = 0;
	world.explodeAt(pointer, 200, 100);
	explosionSound.play();
}

function leafBlower() {
	// Make a heckton of leaves
	// TODO - Pull settings out into declaration
	for (let i = 0; i < settings.leafBlower.amount; i++) {
		let fl = new fallLeaf.Visual();
		fl.x = pointer.x;
		fl.y = pointer.y;
		fl.layer = layerCounter + 1;
		fl.vx = pointer.delta.x * 0.1 + jit(.25);
		fl.vy = pointer.delta.y * 0.2 + random(0, -1);
	}
	let _blownSprite = world.getSpriteAt(mouse);
	if (_blownSprite) {
		// Apply wind - strength, angle
		_blownSprite.applyWind(settings.leafBlower.wind, settings.leafBlower.direction + jit(settings.leafBlower.variance));
	}
	// SPICY - use raycasting to blow in a line
}

function spawnFairies() {
	for (let i = 0; i < 25; i++) {
		//Spawn Fairies in centre of screen
		let bf = new blueFairy.Visual();
		bf.x = 0;
		bf.y = 0;
		// TODO - Can I make them spawn in a circle instead?
		bf.vx = pointer.delta.x * 0.1 + jit(1);
		bf.vy = pointer.delta.y * 0.1 + jit(1);
		bf.layer = layerCounter;
		// TODO - Use Sin to make fairies flight paths more interesting
	}
}

function gravityOn(_strength) {
	world.gravity.y = _strength;
	innerElements.collides(innerElements);
	if (!downSound.isPlaying()){
		downSound.play();
	}
}

function gravityOff() {
	world.gravity.y = 0;
	innerElements.passes(innerElements);
}

// TODO - Get cards to move into neat stacks
function stackCards() {
	console.log("Stack the Cards");
	// Stack the Game Cards
	for (let i = 0; i < gameCards.length; i++) {
		gameCards[i].attractTo(-(width / 3) + (i * settings.gCard.stackOffset), -(height / 4) + (2 * (i * settings.gCard.stackOffset)), settings.gCard.stackingSpeed);
		// Rotation parameters are (angle, speed);
		// 1.5 speed seems really nice for cards roughly aligning as they arrive in the stack
		gameCards[i].rotateTo(0, 1.5);
		// NOTE - When cards are clicked they get added to the end of their arrays, so the clicked ones will always go to the top of the stack
	}
	// Stack the Triangles
	for (let i = 0; i < triangles.length; i++) {
		triangles[i].attractTo(0 + (i * settings.gCard.stackOffset), -(height / 4) + (2 * (i * settings.gCard.stackOffset)), settings.triangles.stackingSpeed);
		triangles[i].rotateTo(0, 1.5);
	}

	// Stack the Object Cards
	for (let i = 0; i < twists.length; i++) {
		twists[i].attractTo((width / 3) + (i * settings.gCard.stackOffset), -(height / 4) + (2 * (i * settings.gCard.stackOffset)), settings.gCard.stackingSpeed);
		twists[i].rotateTo(0, 1.5);
	}

	// Stack the Circles
	for (let i = 0; i < circles.length; i++) {
		circles[i].attractTo((-width / 3) + (i * 50), height / 3, settings.gCard.stackingSpeed);
	}
}

// TODO - Hide all the text on the screen to enjoy the shapes/graphics (OOOOR Make this cycle text to turn them all on or off)
function cycleText() {

}

function addTwistCard() {
	console.log("Add Card");
	// Draw the card
	let objectCard = new twists.Sprite(0, 0, settings.objCard.w, settings.objCard.h);
	// Set the location and parameters
	objectCard.fill = random(settings.objCard.colors);
	objectCard.textSize = settings.objCard.textSize;
	objectCard.text = random(householdObjectText.objects);
	objectCard.x = random(-canvas.hw, canvas.hw);
	objectCard.y = jit(100);
	objectCard.strokeWeight = 0;
	objectCard.drag = settings.objCard.drag;
	objectCard.rotationLock = true;
	// Put in the inner elements group
	innerElements.add(objectCard);
}

// Magnet/Follow/Flocking Effect
function magnetize() {
	innerElements.attractTo(mouseX, mouseY, settings.general.magnetPower);
}

function makeSplat() {
	layerCounter++;
	// Testing layering
	console.log("Splat Layer is: " + splat.layer);
	splat.x = mouse.x;
	splat.y = mouse.y;
	splat.rotation = random(0, 360);
	splat.scale = settings.general.splatScaleStart;
	splat.visible = true;
	splat.layer = layerCounter;
}

// TODO 1 - 
// Add sound effects and visuals to effects
// - GLUE visual effect
// - EXPLOSION visual (Boom)
// - LEAF BLOWER sound

// TODO 2 - Raycasting on the leaf blower
// Mixup/Shuffle/Tornado
// (B)urn a card to delete it
// (W)ind
// Clear options inspired by mario paint?
// Move settings into JSON
// Refactor all the kepresses into a different kind of function that takes in the pressed key?
// Update the Fairy behavior to be more interesting

// NOTE Move towards(mouse) made an interesting effect where everything moved the way the mouse moved, all as a single group, so I implemented this on right click!
