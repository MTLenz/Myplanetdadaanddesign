let globeTexture;
let stars = [];

// shooting stars
let shootingStars = [];
const MAX_SHOOTING_STARS = 5;

// 0 = space view, 1 = on planet
let scene = 0;

// for click detection
let planetRadius = 0;
let planetScreenPos = null; // { x, y } in CANVAS coordinates

function preload() {
  globeTexture = loadImage('assets/pastelplanet.jpg'); // your texture
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);

  textureMode(NORMAL);           // NOTE: NORMAL must be uppercase
  textureWrap(REPEAT, REPEAT);

  // create 3D stars
  const starCount = 500;
  for (let i = 0; i < starCount; i++) {
    stars.push({
      x: random(-3000, 3000),
      y: random(-3000, 3000),
      z: random(-3000, 3000)
    });
  }
}

function draw() {
  if (scene === 0) {
    drawSpaceScene();
  } else if (scene === 1) {
    drawPlanetScene();
  }
}

/* ----------------------
   SCENE 0: SPACE VIEW
---------------------- */

function drawSpaceScene() {
  background(0);
  orbitControl();
  lights();

  drawStars();

  spawnShootingStar();
  updateAndDrawShootingStars();

  drawTexturedSphere(); // also updates planetScreenPos
}

function drawTexturedSphere() {
  if (!globeTexture) return;

  push();
  noStroke();
  texture(globeTexture);

  // planet size
  planetRadius = min(width, height) * 0.25;

  // move the planet down a bit
  const planetY = planetRadius * 0.2;
  translate(0, planetY, 0);

  // get 2D screen position of planet center
  let sp = screenPosition(0, 0, 0);

  // IMPORTANT: screenPosition is center-based in WEBGL,
  // but mouseX/mouseY are top-left based,
  // so we convert to canvas coordinates:
  planetScreenPos = {
    x: sp.x + width / 2,
    y: sp.y + height / 2
  };

  sphere(planetRadius, 50, 50);
  pop();
}

// background stars
function drawStars() {
  push();
  strokeWeight(2);

  for (let s of stars) {
    const brightness = random(180, 255);
    stroke(brightness);
    point(s.x, s.y, s.z);
  }

  pop();
}

/* -------------------------
   SHOOTING STARS (SPACE)
------------------------- */

function spawnShootingStar() {
  if (shootingStars.length >= MAX_SHOOTING_STARS) return;
  if (random() > 0.02) return; // ~2% chance per frame

  shootingStars.push({
    x: random(-800, 800),
    y: random(-600, -200),
    z: random(-800, 0),

    vx: random(-10, -5),
    vy: random(4, 8),
    vz: random(0, 2),

    life: 0,
    maxLife: int(random(40, 80))
  });
}

function updateAndDrawShootingStars() {
  push();
  strokeWeight(3);

  for (let i = shootingStars.length - 1; i >= 0; i--) {
    let s = shootingStars[i];

    s.x += s.vx;
    s.y += s.vy;
    s.z += s.vz;
    s.life++;

    const alpha = map(s.life, 0, s.maxLife, 255, 0);
    stroke(255, 255, 255, alpha);

    line(
      s.x, s.y, s.z,
      s.x - s.vx * 3,
      s.y - s.vy * 3,
      s.z - s.vz * 3
    );

    if (s.life > s.maxLife) {
      shootingStars.splice(i, 1);
    }
  }

  pop();
}

/* ----------------------
   SCENE 1: ON PLANET
---------------------- */

function drawPlanetScene() {
  background(20, 20, 50);

  orbitControl();
  lights();

  // ground disc
  push();
  noStroke();
  push();
  translate(0, 300, 0);
  rotateX(HALF_PI);
  fill(180, 150, 220);
  ellipse(0, 0, 1200, 1200);
  pop();

  // sky stars above
  push();
  strokeWeight(3);
  for (let i = 0; i < 200; i++) {
    let x = random(-800, 800);
    let y = random(-600, -200);
    let z = random(-800, 800);
    stroke(random(200, 255));
    point(x, y, z);
  }
  pop();

  // little moon
  push();
  translate(300, -200, -500);
  noStroke();
  fill(240, 240, 255);
  sphere(60, 20, 20);
  pop();

  pop();

  // HUD text
  push();
  resetMatrix(); // reset transforms so text is drawn in screen space
  translate(-width / 2, -height / 2);

  noStroke();
  fill(255);
  textSize(24);
  text("You are on the planet ✨", 20, 40);
  textSize(16);
  text("Press 'B' to go back to space", 20, 70);
  pop();
}

/* ----------------------
   INPUT HANDLING
---------------------- */

function mousePressed() {
  if (scene === 0 && planetScreenPos) {
    const d = dist(mouseX, mouseY, planetScreenPos.x, planetScreenPos.y);

    // click within approx planet circle
    if (d < planetRadius * 0.9) {
      scene = 1; // go to planet view
    }
  }
}

function keyPressed() {
  if (scene === 1 && (key === 'b' || key === 'B')) {
    scene = 0; // back to space
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
