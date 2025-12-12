let globeTexture;
let stars = [];

// 0 = space, 1 = on planet
let scene = 0;

// Camera distance (zoom) for each scene
let camDist0 = 800;              // space
let camDist1 = 800;              // planet
const minCamDist = 300;
const maxCamDist = 3000;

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

  // set camera based on camDist0
  camera(0, 0, camDist0,   // camera position
         0, 0, 0,          // look at origin
         0, 1, 0);         // up vector

  // orbit: rotate with drag, but zoom we handle ourselves
  orbitControl(1, 1, 0);

  lights();

  drawStars();
  drawSpacePlanet();

  // HUD text
  resetMatrix();
  translate(-width / 2, -height / 2);
  noStroke();
  fill(255);
  textSize(20);
  text("SPACE VIEW", 20, 30);
  textSize(14);
  text("Press 2 to go down to the planet", 20, 55);
}

// planet viewed from space
function drawSpacePlanet() {
  if (!globeTexture) return;

  push();
  noStroke();
  texture(globeTexture);

  const radius = min(width, height) * 0.25;

  // put planet slightly below center
  translate(0, radius * 0.2, 0);

  sphere(radius, 50, 50);
  pop();
}

// stars in the space scene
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

/* ----------------------
   SCENE 1: ON PLANET (ORBIT + FAST ZOOM)
---------------------- */

function drawOnPlanetScene() {
  background(10, 5, 25); // dark sky

  // reset camera to a simple orbit view centered at origin
  camera(0, 0, camDist1,   // camera distance for scene 1
         0, 0, 0,
         0, 1, 0);

  // orbitControl: rotate with drag, zoom we handle ourselves
  orbitControl(1, 1, 0);

  ambientLight(80);
  directionalLight(255, 255, 255, 0.3, -1, -0.2);

  push();

  // big textured rectangular ground under you
  push();
  noStroke();
  texture(globeTexture);

  let groundSize = 8000;     // big so edges are far away
  translate(0, 400, 0);      // +Y is down → ground below center
  rotateX(HALF_PI);          // make plane horizontal

  plane(groundSize, groundSize);
  pop();

  // moon in the sky above horizon
  push();
  translate(0, -600, -2000); // -Y up, -Z in front
  noStroke();
  fill(240, 240, 255);
  sphere(120, 24, 24);
  pop();

  pop();

  // HUD
  resetMatrix();
  translate(-width / 2, -height / 2);

  noStroke();
  fill(255);
  textSize(24);
  text("ON THE PLANET", 20, 40);
  textSize(16);
  text("Drag to orbit, scroll to zoom", 20, 70);
  text("Press 1 to go back to space", 20, 95);
}

/* ----------------------
   INPUT: SCENE SWITCH + ZOOM
---------------------- */

function keyPressed() {
  if (key === '1') {
    scene = 0; // space
  } else if (key === '2') {
    scene = 1; // planet
  }
}

// fast, limited zoom in BOTH scenes
function mouseWheel(event) {
  const zoomSpeed = 3; // increase this for even faster zoom

  if (scene === 0) {
    camDist0 += event.delta * zoomSpeed;
    camDist0 = constrain(camDist0, minCamDist, maxCamDist);
  } else if (scene === 1) {
    camDist1 += event.delta * zoomSpeed;
    camDist1 = constrain(camDist1, minCamDist, maxCamDist);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
