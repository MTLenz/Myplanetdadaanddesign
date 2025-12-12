let globeTexture;
let stars = [];

// 0 = space, 1 = on planet
let scene = 0;

// for clicking the planet in scene 0
let planetRadius = 0;
let planetScreenPos = null;

// camera state for scene 1
let playerX = 0;
let playerZ = 0;
// const camY = 400;
const moveSpeed = 10;

function preload() {
  globeTexture = loadImage('assets/pastelplanet.jpg'); // your texture
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);

  textureMode(NORMAL);          // must be uppercase
  textureWrap(REPEAT, REPEAT);

  // create 3D stars for the space scene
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
    drawOnPlanetScene();
  }
}

/* ----------------------
   SCENE 0: SPACE VIEW
---------------------- */

function drawSpaceScene() {
  background(0);
  // you can turn this back on once you're happy:
  orbitControl();
  lights();

  // draw starfield first
  drawStars();

  drawTexturedSphere();
}

function drawTexturedSphere() {
  if (!globeTexture) return;

  push();
  noStroke();
  texture(globeTexture);

  // planet size 
  const radius = min(width, height) * 0.25;

  // Move the planet down so it feels like you're standing on it. 
  translate(0, radius * 0.2, 0);

  sphere(radius, 50, 50);
  pop();
}

// stars in the space scene
function drawStars() {
  push();

  stroke(255);      // white stars
  strokeWeight(2);  // star size

  for (let s of stars) {
    const brightness = random(180, 255); // twinkle
    stroke(brightness);
    point(s.x, s.y, s.z);
  }

  pop();
}

/* ----------------------
   SCENE 1: ON PLANET
---------------------- */
function drawOnPlanetScene() {
  background(10, 5, 25); // dark sky

  // -------- CAMERA ORIENTATION (look left/right with mouse) --------
  // yaw: how much you're turning left/right
  let yaw = map(mouseX, 0, width, -PI / 2, PI / 2); // -90° to +90°

  // -------- MOVEMENT (update player position) --------
  // Forward/back along the direction you're looking
  if (keyIsDown(87) || keyIsDown(UP_ARROW)) { // 'W' or UP
    playerX += moveSpeed * sin(yaw);
    playerZ += -moveSpeed * cos(yaw); // forward is -Z
  }
  if (keyIsDown(83) || keyIsDown(DOWN_ARROW)) { // 'S' or DOWN
    playerX -= moveSpeed * sin(yaw);
    playerZ -= -moveSpeed * cos(yaw);
  }

  // Strafe left/right (A/D or LEFT/RIGHT)
  if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) { // 'A' or LEFT
    playerX += moveSpeed * cos(yaw);
    playerZ += moveSpeed * sin(yaw);
  }
  if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) { // 'D' or RIGHT
    playerX -= moveSpeed * cos(yaw);
    playerZ -= moveSpeed * sin(yaw);
  }

  // -------- SET CAMERA --------
  // Camera position is at (playerX, camY, playerZ)
  let camX = playerX;
  let camZ = playerZ;

  // Camera looks in the direction you're facing
  let targetX = playerX + sin(yaw);
  let targetZ = playerZ - cos(yaw);

  // Set the camera (position, target, up vector)
  camera(camX, camY, camZ,  targetX, camY, targetZ,  0, 1, 0);

  // -------- LIGHTING --------
  ambientLight(80);
  directionalLight(255, 255, 255, 0.3, -1, -0.2);

  // -------- WORLD GEOMETRY --------

  // Big textured ground plane
  push();
  noStroke();
  texture(globeTexture);

  let groundSize = 10000; // huge so you don't see the edges
  // ground is at y = 0; camera is at camY above it
  translate(0, 0, 0);
  rotateX(HALF_PI); // lay the plane flat in XZ

  plane(groundSize, groundSize);
  pop();

  // A simple moon in the sky, in front of you
  push();
  translate(0, 800, -2000); // up and forward
  noStroke();
  fill(240, 240, 255);
  sphere(120, 24, 24);
  pop();

  // -------- HUD TEXT (2D overlay) --------
  resetMatrix();                 // reset camera & transforms for 2D
  translate(-width / 2, -height / 2); // make (0,0) top-left

  noStroke();
  fill(255);
  textSize(24);
  text("You are on the planet ✨", 20, 40);
  textSize(16);
  text("Move mouse left/right to look", 20, 70);
  text("W/S or ↑/↓ to walk, A/D or ←/→ to strafe", 20, 95);
  text("Press 'B' to go back to space", 20, 120);
}

/* ----------------------
   INPUT
---------------------- */

function mousePressed() {
  if (scene === 0) {
    // We assume the planet is roughly in the center horizontally,
    // and a bit down vertically, same as in drawTexturedSphere().
    const radius = min(width, height) * 0.25;
    const planetX = width / 2;
    const planetY = height / 2 + radius * 0.2;

    const d = dist(mouseX, mouseY, planetX, planetY);

    if (d < radius) {
      // Clicked close enough to the planet -> go to scene 1
      scene = 1;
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
