// The 3D part, adapted from the three.js "css3d_periodictable" example.
import * as THREE from 'three';
import TWEEN from 'three/addons/libs/tween.module.js';
import { TrackballControls } from 'three/addons/controls/TrackballControls.js';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { netWorthBand } from './data.js';
import { tablePositions, spherePositions, doubleHelixPositions, gridPositions, tetrahedronPositions } from './layouts.js?v=2';

function el(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text; // textContent: sheet data is never run as HTML
  return node;
}

// One tile: country and age on top, then photo, name, interest.
function createTile(person) {
  const tile = el('div', `element ${netWorthBand(person.netWorth)}`);
  tile.title = `${person.name} - ${person.netWorthText}`;
  const photo = el('img', 'photo');
  photo.src = person.photo;
  photo.alt = person.name;
  photo.addEventListener('error', () => { photo.style.visibility = 'hidden'; });
  tile.append(
    el('div', 'country', person.country),
    el('div', 'age', person.age),
    photo,
    el('div', 'name', person.name),
    el('div', 'interest', person.interest),
  );
  return tile;
}

// Works out which way each tile should face in each layout.
function buildTargets(count) {
  const make = (positions, face) => positions.map((p) => {
    const target = new THREE.Object3D();
    target.position.set(p.x, p.y, p.z);
    if (face) target.lookAt(face(target.position));
    return target;
  });
  return {
    table: make(tablePositions(count)),
    sphere: make(spherePositions(count), (p) => p.clone().multiplyScalar(2)), // face outwards
    helix: make(doubleHelixPositions(count), (p) => new THREE.Vector3(p.x * 2, p.y, p.z * 2)),
    grid: make(gridPositions(count)),
    tetra: tetrahedronPositions(count).map((p) => {
      const target = new THREE.Object3D();
      target.position.set(p.x, p.y, p.z);
      target.up.set(p.ux, p.uy, p.uz);
      target.lookAt(p.x + p.nx, p.y + p.ny, p.z + p.nz);
      return target;
    }),
  };
}

// Where the camera sits for each layout: how far away, and how far swung to the side.
const VIEWS = {
  table: { distance: 3200, angle: 0 },
  sphere: { distance: 3200, angle: 0 },
  helix: { distance: 6400, angle: 0 }, // far enough to see both strands
  tetra: { distance: 5600, angle: 0.6, height: 900 },
  grid: { distance: 7000, angle: 0.7, height: 1100 }, // from one side and above, so 5, 4 and 10 are all visible (Image C)
};

export function createScene(container, people) {
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 1, 20000);
  const scene = new THREE.Scene();
  const renderer = new CSS3DRenderer();
  container.replaceChildren(renderer.domElement);

  const objects = people.map((person) => {
    const object = new CSS3DObject(createTile(person));
    // Random start so the first layout "flies in".
    object.position.set(Math.random() * 4000 - 2000, Math.random() * 4000 - 2000, Math.random() * 4000 - 2000);
    scene.add(object);
    return object;
  });
  const targets = buildTargets(objects.length);

  // Pull the camera back on narrow screens so the 20-column table still fits.
  const cameraFor = (layout) => {
    const { distance, angle, height = 0 } = VIEWS[layout];
    const d = distance * Math.max(1, 1.3125 / camera.aspect);
    return { x: d * Math.sin(angle), y: height, z: d * Math.cos(angle) };
  };
  camera.position.copy(cameraFor('table'));

  const controls = new TrackballControls(camera, renderer.domElement);
  controls.minDistance = 500;
  controls.maxDistance = 12000;

  const render = () => renderer.render(scene, camera);
  controls.addEventListener('change', render);

  function transform(layout, duration = 1500) {
    TWEEN.removeAll();
    const move = (from, to) => {
      const time = Math.random() * duration + duration;
      new TWEEN.Tween(from).to({ x: to.x, y: to.y, z: to.z }, time).easing(TWEEN.Easing.Exponential.InOut).start();
    };
    objects.forEach((object, i) => {
      move(object.position, targets[layout][i].position);
      move(object.rotation, targets[layout][i].rotation);
    });
    // Move the camera to this layout's viewpoint.
    move(camera.position, cameraFor(layout));
    move(camera.up, { x: 0, y: 1, z: 0 });
    move(controls.target, { x: 0, y: 0, z: 0 });
    new TWEEN.Tween({}).to({}, duration * 2).onUpdate(render).onComplete(render).start();
  }

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    render();
  }
  addEventListener('resize', resize);
  resize();

  let frame;
  (function animate() {
    frame = requestAnimationFrame(animate);
    TWEEN.update();
    controls.update();
  })();

  return {
    transform,
    destroy() {
      cancelAnimationFrame(frame);
      removeEventListener('resize', resize);
      TWEEN.removeAll();
      controls.dispose();
      container.replaceChildren();
    },
  };
}
