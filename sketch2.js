let globeTexture;
let stars = [];
let camDist = 800;
const minCamDist = 300;
const maxCamDist = 2000;

let yawAngle = 0;   // camera rotation controlled by keys in scene 1


// 0 = space, 1 = on planet
let scene = 0;

// Player / camera state for scene 1
let playerX = 0;
let playerZ = 0;
const moveSpeed = 10;

function preload() {
  globeTexture = loadImage('assets/pastelplanet.jpg'); // make sure this path/filename is correct
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  textureMode(NORMAL);
  textureWrap(REPEAT, REPEAT);

  // create 3D stars for the space scene
  const starCount = 500;
  for (let i = 0; i < starCount; i++) {
    stars.push({
      x: random(-2000, 2000),
      y: random(-2000, 2000),
      z: random(-2000, 2000)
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

  //move camera backward and forward using camDist
//   camera(0, 0, camDist, 0, 0, 0, 0, 1, 0);
  
  orbitControl(1, 1, 0);
  lights();

  // draw starfield first
  drawStars();

  // draw planet in the middle-ish of the screen
  drawSpacePlanet();

  // HUD text
  resetMatrix();
  translate(-width / 2, -height / 2);
  noStroke();
  fill(255);
  textSize(20);
  text("SPACE VIEW", 20, 30);
  textSize(14);
  text("Click the planet to go down to the surface", 20, 55);
}

function drawSpacePlanet() {
  if (!globeTexture) return;

  const radius = min(width, height) * 0.25;

  // ---- PLANET ----
  push();
  noStroke();
  texture(globeTexture);

  // put planet near the center-bottom of the canvas
  translate(0, radius * 0.2, 0);
  sphere(radius, 50, 50);
  pop();

  // ---- MOON (white sphere near planet) ----
  push();
  noStroke();
  // simple white material (works fine in WEBGL)
  ambientMaterial(240, 240, 255);

  // position moon a bit up and to the right of the planet
 translate(radius * 4.1, -radius * 1.9, -radius * 10);


  // smaller than the planet
  sphere(radius * 0.4, 24, 24);
  pop();
}


function drawStars() {
  push();
  strokeWeight(2);

  for (let s of stars) {
    // In scene 1 (on planet), only draw stars that are "in the sky"
    // +Y is down in WEBGL, so sky is y < 0
    if (scene === 1 && s.y > 0) {
      continue; // skip stars below the horizon
    }

    const brightness = random(180, 255);
    stroke(brightness);
    point(s.x, s.y, s.z);
  }

  pop();
}


/* ----------------------
   SCENE 1: ON PLANET (YOUR WORKING VERSION)
---------------------- */

function drawOnPlanetScene() {

//reste camera orbit
  camera();

  background(10, 5, 25); // dark sky

  // simple lighting
  ambientLight(150);
  directionalLight(255, 255, 255, 0.3, -1, -0.2);

 // ---- CAMERA YAW CONTROLLED BY Q / E KEYS ----

// Q rotates camera left
if (keyIsDown(81)) {   // 81 = 'Q'
  yawAngle -= 0.03;
}

// E rotates camera right
if (keyIsDown(69)) {   // 69 = 'E'
  yawAngle += 0.03;
}

let yaw = yawAngle;


  // ---- MOVEMENT: update player position ----
  // Forward/back (W/S or UP/DOWN)
  if (keyIsDown(87) || keyIsDown(UP_ARROW)) { // 'W' or UP
    playerX += moveSpeed * sin(yaw);
    playerZ -= moveSpeed * cos(yaw);
  }
  if (keyIsDown(83) || keyIsDown(DOWN_ARROW)) { // 'S' or DOWN
    playerX -= moveSpeed * sin(yaw);
    playerZ += moveSpeed * cos(yaw);
  }

  // Strafe (A/D or LEFT/RIGHT)
  if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) { // 'A' or LEFT
    playerX -= moveSpeed * cos(yaw);
    playerZ -= moveSpeed * sin(yaw);
  }
  if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) { // 'D' or RIGHT
    playerX += moveSpeed * cos(yaw);
    playerZ += moveSpeed * sin(yaw);
  }

  // ---- APPLY TRANSFORM (fake camera) ----
  push();

  // Rotate world based on where you're looking
  rotateY(yaw);

  // Move world opposite of player position
  translate(-playerX, 0, -playerZ);

  // stars
  drawStars();

  // ---- GROUND (rectangular plane under you) ----
  push();
  noStroke();
  texture(globeTexture);

  let groundSize = 8000;   // big so edges are far away
  translate(0, 400, 0);    // +Y is down → ground below center
  rotateX(HALF_PI);        // make plane horizontal

  plane(groundSize, groundSize);
  pop();

    // ---- YOUR DESK ----
  drawDesk();

  // ---- SIMPLE STRUCTURES ON THE PLANET ----
//   drawPlanetStructures();




  // ---- MOON IN THE SKY (above horizon) ----
  push();
  translate(0, -600, -2000); // -Y is up, -Z is "in front"
  noStroke();
  fill(240, 240, 255);
  sphere(120, 24, 24);
  pop();

  pop(); // end world

  // ---- HUD TEXT ----
  resetMatrix();
  translate(-width / 2, -height / 2);

  noStroke();
  fill(255);
  textSize(24);
  text("ON THE PLANET", 20, 40);
  textSize(16);
  text("Move mouse left/right to look", 20, 70);
  text("W/S or ↑/↓ to walk, A/D or ←/→ to strafe", 20, 95);
  text("Press 'B' to go back to space", 20, 120);
}

function drawDesk() {
  push();
  noStroke();
  ambientMaterial(220); // light gray desk

  // Match the ground Y (same 400 you used for the plane)
  const baseY = 400;

  // Desk size
  const deskWidth = 600;
  const deskDepth = 300;
  const deskThickness = 40;
  const legHeight = 200;
  const legThickness = 40;

  // Where the desk sits in your world (in front of you a bit)
  const deskX = 400;
  const deskZ = 100;

  // ---- DESK TOP ----
  // y-position of the center of the top box
  const topCenterY = baseY - legHeight - deskThickness / 2;

  push();
  translate(deskX, topCenterY, deskZ);
  box(deskWidth, deskThickness, deskDepth);
  pop();

  // ---- DESK LEGS ----
  const legY = baseY - legHeight / 2;
  const halfW = deskWidth / 2 - legThickness / 2;
  const halfD = deskDepth / 2 - legThickness / 2;

  function drawLeg(offsetX, offsetZ) {
    push();
    translate(deskX + offsetX, legY, deskZ + offsetZ);
    box(legThickness, legHeight, legThickness);
    pop();
  }

  // four legs
  drawLeg(-halfW, -halfD);
  drawLeg( halfW, -halfD);
  drawLeg(-halfW,  halfD);
  drawLeg( halfW,  halfD);

  // ---- SIMPLE LAPTOP ON DESK ----
  ambientMaterial(180, 200, 255); // soft blue laptop

  const laptopBaseWidth = 200;
  const laptopBaseDepth = 120;
  const laptopBaseThickness = 15;

  const laptopTopY = topCenterY - deskThickness / 2; // top surface
  const laptopX = deskX - deskWidth * 0.15;
  const laptopZ = deskZ - deskDepth * 0.1;

  // laptop base
  push();
  translate(laptopX, laptopTopY - laptopBaseThickness / 2, laptopZ);
  box(laptopBaseWidth, laptopBaseThickness, laptopBaseDepth);
  pop();

  // laptop screen
  const screenHeight = 140;
  const screenThickness = 10;

  push();
  translate(laptopX, laptopTopY - screenHeight / 2 - 20, laptopZ + laptopBaseDepth / 2 - 10);
  rotateX(-PI / 6); // tilt screen slightly back
  box(laptopBaseWidth, screenHeight, screenThickness);
  pop();

  pop(); // end desk
}


function drawPlanetStructures() {
  push();
  noStroke();
  // soft pastel-ish material to match your planet vibe
  ambientMaterial(210, 180, 255);

  const ringRadius = 800;      // distance from center
  const pillarHeight = 300;
  const pillarSize = 80;
  const baseY = 400;           // same Y level as ground plane

  // make a ring of 6 pillars
  for (let i = 0; i < 6; i++) {
    let angle = (TWO_PI / 6) * i;
    let x = cos(angle) * ringRadius;
    let z = sin(angle) * ringRadius;

    push();
    // place base on the ground: baseY - half height
    translate(x, baseY - pillarHeight / 2, z);
    box(pillarSize, pillarHeight, pillarSize);
    pop();
  }

  pop();
}

/* ----------------------
   INPUT: SWITCHING SCENES
---------------------- */

function mousePressed() {
  if (scene === 0) {
    // Approximate the planet position in screen space:
    const radius = min(width, height) * 0.25;
    const planetX = width / 2;
    const planetY = height / 2 + radius * 0.2;

    const d = dist(mouseX, mouseY, planetX, planetY);

    if (d < radius) {
      // Clicked near the planet → go to planet surface
      scene = 1;
    }
  }
}

function keyPressed() {
//   if (scene === 1 && (key === 'b' || key === 'B')) {
//     // Back to space
//     scene = 0;
//   }

if (key === '1') {
    scene = 0; // SPACE VIEW
  } else if (key === '2') {
    scene = 1; // ON PLANET VIEW
  } else if (scene === 1 && (key === 'b' || key === 'B')) {
    scene = 0; // also allow 'B' to go back from planet
  }

}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function mouseWheel(event) {
  if (scene === 0) {
    // Zoom in/out
    camDist += event.delta * 5;

    // Clamp values
    camDist = constrain(camDist, minCamDist, maxCamDist);
  }
}



