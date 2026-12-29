// Interactive OM-1 Mark II + lens model for the field guide app.
// Stylised (not a scan): proportions from OM's published dimensions, control layout from the manual's parts diagrams.
// Units are millimetres. Modelled with the camera front facing +Z and the grip at +X, then mirrored (root.scale.x = -1)
// so the grip sits on the right as seen from behind, as on the real camera. +Y is up.
import * as THREE from './three.module.min.js';
import { OrbitControls } from './OrbitControls.js';

// ---------- part explanations (code = manual's parts-diagram index) ----------
export const PARTS = {
  modeDialLock: { code: 'F1', name: 'Mode dial lock', text: 'Press it to lock or unlock the mode dial. Leave it locked so the dial can\'t get bumped in the pack.', learn: 'mode dial' },
  modeDial: { code: 'F2', name: 'Mode dial', text: 'P, A, S, M, B, C1–C4 and Movie. A is home. C1 = landscape, C2 = people, C3 = night sky. B holds Live Composite for star trails.', learn: 'custom mode' },
  expComp: { code: 'F3', name: '+/− button', text: 'Exposure compensation: press it and turn a dial. Hold OK to reset it to 0. Snow wants about +1.', learn: 'exposure compensation' },
  rButton: { code: 'F4', name: 'R button', text: 'High Res Shot on/off in stills (50 MP handheld, 80 MP on a tripod). Starts recording in Movie mode. If files suddenly get huge, check you didn\'t bump it.', learn: 'high res' },
  shutter: { code: 'F5', name: 'Shutter button', text: 'Takes the picture. In S-AF it doesn\'t focus (back-button focus is set up), so focus with AF-ON first. In C-AF a half-press still focuses.', learn: 'back-button' },
  frontDial: { code: 'F6', name: 'Front dial', text: 'In A mode it sets exposure compensation. In M mode it sets the aperture.', learn: 'front dial' },
  afLamp: { code: 'F7', name: 'Self-timer lamp / AF illuminator', text: 'Blinks during the self-timer and lights up to help focus in the dark. It\'s turned off in C3 so it doesn\'t flash at night.', learn: 'AF Illuminator' },
  wbButton: { code: 'F8', name: 'One-touch WB button', text: 'Measures white balance off something white by default. It\'s the easiest button to give up, which is why C1 puts Live GND on it.', learn: 'Live GND' },
  preview: { code: 'F9', name: 'Preview button', text: 'Depth-of-field preview: stops the lens down so you can see what will be sharp at the chosen aperture.', learn: 'depth of field' },
  mountMark: { code: 'F10', name: 'Lens attachment mark', text: 'Line the lens\'s mark up with this dot, then turn the lens until it clicks.', learn: 'mount' },
  mount: { code: 'F11', name: 'Lens mount', text: 'Micro Four Thirds mount. Change lenses with the camera pointing down, out of the wind and rain, and never leave it open.', learn: 'M4/3' },
  mic: { code: 'F12', name: 'Stereo microphone', text: 'Built-in microphones for video.', learn: 'microphone' },
  power: { code: 'F13', name: 'ON/OFF lever', text: 'Power switch on the left shoulder. The Fn lever can also be set up as a power switch for your right thumb, which helps with gloves on.', learn: 'Fn lever' },
  shoulder: { code: 'F14', name: 'Left-shoulder buttons', text: 'Drive / self-timer / flash, and AF mode / metering. Press one and turn the rear dial. The 2-s self-timer lives here.', learn: 'drive' },
  flashSync: { code: 'F15', name: 'Flash sync terminal', text: 'Cable socket for studio flash. Not needed with the Godox, which goes on the hot shoe.', learn: 'flash' },
  ports: { code: 'F16–18', name: 'Port covers', text: 'Microphone and headphone jacks, HDMI and USB-C. USB-C charges the battery in the camera (about 2.5 h) and a 27 W+ USB-PD power bank can run it. Keep the covers shut in wet weather.', learn: 'USB-C' },
  strap: { code: 'F19', name: 'Strap eyelet', text: 'Strap attachment point, one on each side.', learn: 'strap' },
  lensRelease: { code: 'F20', name: 'Lens release button', text: 'Hold it in and turn the lens to remove it.', learn: 'lens' },
  diopter: { code: 'B1', name: 'Diopter adjustment dial', text: 'Set it first: look at the on-screen text in the viewfinder and turn until it\'s crisp. If everything looks a bit soft, check this before blaming the lens.', learn: 'diopter' },
  menu: { code: 'B2', name: 'MENU button', text: 'Opens the main menus. Most days the Super Control Panel (OK) is quicker.', learn: 'menu' },
  lv: { code: 'B3', name: 'LV button', text: 'Switches between the monitor and the viewfinder.', learn: 'LV' },
  monitor: { code: 'B4', name: 'Monitor (touch screen)', text: 'Live view, playback and menus. Press INFO to cycle in the histogram, level gauge and Highlight&Shadow warning.', learn: 'histogram' },
  evf: { code: 'B5', name: 'Viewfinder (EVF)', text: '5.76M-dot electronic viewfinder showing the real exposure. It has its own info settings, separate from the monitor.', learn: 'EVF' },
  eyeSensor: { code: 'B6', name: 'Eye sensor', text: 'Switches to the viewfinder when your eye comes close.', learn: 'eye sensor' },
  eyecup: { code: 'B7', name: 'Eyecup', text: 'Blocks stray light from the viewfinder.', learn: 'viewfinder' },
  erase: { code: 'B8', name: 'Erase button', text: 'Deletes the picture shown in playback.', learn: 'erase' },
  hotShoe: { code: 'B9', name: 'Hot shoe', text: 'Mount for the Godox TT350O flash. Indoors, bounce it off the ceiling.', learn: 'flash' },
  ael: { code: 'B10', name: 'AEL button', text: 'Locks the exposure. Protects a picture in playback.', learn: 'AE lock' },
  fnLever: { code: 'B11', name: 'Fn lever', text: 'Flips between two saved AF setups (factory mode2). It can also become a power switch.', learn: 'Fn lever' },
  afOn: { code: 'B12', name: 'AF-ON button', text: 'Focuses without the shutter button. In S-AF (C1) press it once with your thumb and focus stays put. Starry Sky AF runs from here too.', learn: 'AF-ON' },
  rearDial: { code: 'B13', name: 'Rear dial', text: 'In A mode it sets the aperture. In M mode it sets the shutter speed. Press a button (ISO, drive, AF) and turn it to change that setting.', learn: 'rear dial' },
  iso: { code: 'B14', name: 'ISO button', text: 'Press it and turn the rear dial. Base ISO is 200; 3200 is usable; 6400 is a rescue.', learn: 'ISO' },
  joystick: { code: 'B15', name: 'Joystick (multi selector)', text: 'Moves the AF point. Put it on the subject, or a third into the scene for landscapes.', learn: 'joystick' },
  arrowPad: { code: 'B16', name: 'Arrow pad', text: 'Moves through menus and playback.', learn: 'arrow pad' },
  ok: { code: 'B17', name: 'OK button', text: 'Opens the Super Control Panel, where most daily settings live. Hold it to reset exposure compensation. On a greyed-out menu item, it tells you why.', learn: 'Super Control Panel' },
  info: { code: 'B18', name: 'INFO button', text: 'Cycles the shooting displays (histogram, level gauge). In menus, it describes the highlighted item.', learn: 'INFO' },
  play: { code: 'B19', name: 'Playback button', text: 'Shows your pictures. Turn the rear dial to zoom in and check focus.', learn: 'playback' },
  speaker: { code: 'B20', name: 'Speaker', text: 'Plays back movie sound.', learn: 'speaker' },
  tripod: { code: 'B22', name: 'Tripod socket', text: '1/4"-20 thread for the tripod plate or the Capture clip plate. On the tripod, set S-IS Off.', learn: 'tripod' },
  battery: { code: 'B23–24', name: 'Battery compartment', text: 'BLX-1 battery, about 520 shots (fewer in the cold). Keep a spare in an inner pocket to stay warm.', learn: 'battery' },
  powerCover: { code: 'B21', name: 'Power battery holder cover', text: 'Contacts cover for the optional battery grip.', learn: 'battery' },
  chargeLamp: { code: 'B25', name: 'Battery charge lamp', text: 'On while charging over USB-C, off when full, blinking on a fault.', learn: 'charging' },
  cards: { code: 'B26–28', name: 'Card compartment', text: 'Two UHS-II SD slots. With two cards, Dual Same writes every shot to both as a backup. Format cards in the camera.', learn: 'card' },
  remote: { code: 'B29', name: 'Remote cable terminal', text: '2.5 mm socket for a wired remote (on the shopping list). Until then, use the 2-s self-timer.', learn: 'remote' },
  // lenses
  l12Zoom: { code: '12-100', name: 'Zoom ring', text: '12–100mm (24–200mm equiv), f/4 at every length. Zoom to 100mm and get close for near-macro.', learn: '12-100' },
  l12Focus: { code: '12-100', name: 'Focus ring + MF clutch', text: 'Pull the ring back toward the camera for instant manual focus with a distance scale. Set the hyperfocal distance and leave it.', learn: 'MF clutch' },
  l12Fn: { code: '12-100', name: 'L-Fn button', text: 'Lens function button. AF Stop by default: holds focus while you recompose.', learn: 'L-Fn' },
  l12Front: { code: '12-100', name: 'Front element + 72mm thread', text: '72mm filter thread for the 72mm CPL. Screw the rubber hood into the CPL, or use the LH-76B hood. IP53 sealed with Sync IS.', learn: 'CPL' },
  l8Hood: { code: '8mm', name: 'Built-in hood', text: 'Fixed petal hood. The 8mm takes no filters.', learn: 'fisheye' },
  l8Front: { code: '8mm', name: 'Fisheye front element', text: '180° f/1.8 fisheye. The bulging glass is exposed: blower first, then cloth. Watch for dew at night. Keep the horizon through the centre.', learn: 'fisheye' },
  l8Focus: { code: '8mm', name: 'Focus ring', text: 'Focuses as close as 12 cm. At night, use Starry Sky AF or focus on a bright star with magnification.', learn: 'Starry Sky AF' },
  l14Zoom: { code: '14-150', name: 'Zoom ring', text: '14–150mm (28–300mm equiv), f/4–5.6. The reach lens: wildlife, the moon, distant ridges.', learn: '14-150' },
  l14Focus: { code: '14-150', name: 'Focus ring', text: 'Manual focus fine-tuning. No MF clutch on this lens.', learn: 'manual focus' },
  l14Front: { code: '14-150', name: 'Front element + 58mm thread', text: '58mm thread: the 62mm CPL fits with the step-up ring. No IP rating, so shield it in heavy rain.', learn: '14-150' },
};

// ---------- scene ----------
export function mountModel(container, { onPick }) {
  const W = () => container.clientWidth, H = () => container.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W(), H());
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, W() / H(), 1, 5000);
  cam.position.set(-240, 140, 340);
  const controls = new OrbitControls(cam, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false;
  controls.minDistance = 160; controls.maxDistance = 700;
  controls.target.set(6, 0, 40);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445046, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-200, 300, 400); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.0); rim.position.set(300, 100, -400); scene.add(rim);

  const M = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0.12, ...extra });
  const BODY = M(0x2a2c2e), DARK = M(0x17181a), BTN = M(0x3b3e42), METAL = M(0x9aa0a6, { metalness: 0.75, roughness: 0.35 });
  const GLASS = M(0x0d1a26, { roughness: 0.08, metalness: 0.4 }), RED = M(0xc8302a), RUBBER = M(0x1c1d1f, { roughness: 0.95 });
  const pickables = [];
  const root = new THREE.Group(); root.scale.x = -1; scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const lensGroup = new THREE.Group(); root.add(lensGroup);

  function rbox(x0, x1, y0, y1, z0, z1, r, mat) {
    const w = x1 - x0, h = y1 - y0, d = z1 - z0; r = Math.min(r, w / 2 - 0.1, h / 2 - 0.1);
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const bev = Math.min(2.5, d / 4);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 8 });
    g.translate(0, 0, -(d - 2 * bev) / 2);
    const m = new THREE.Mesh(g, mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return m;
  }
  function cyl(r, h, mat, axis = 'z', seg = 40) {
    const g = new THREE.CylinderGeometry(r, r, h, seg);
    if (axis === 'z') g.rotateX(Math.PI / 2); if (axis === 'x') g.rotateZ(Math.PI / 2);
    return new THREE.Mesh(g, mat);
  }
  function add(parent, mesh, part, x = null, y = null, z = null) {
    if (x !== null) mesh.position.set(x, y, z);
    if (part) { mesh.userData.part = part; mesh.material = mesh.material.clone(); pickables.push(mesh); }
    parent.add(mesh); return mesh;
  }
  const btn = (part, x, y, z, r = 4.2, axis = 'z', h = 3, mat = BTN) => add(body, cyl(r, h, mat, axis), part, x, y, z);

  // body shell
  add(body, rbox(-67, 67, -40, 32, -19, 19, 7, BODY));
  add(body, rbox(28, 67, -40, 27, 12, 45, 11, RUBBER));          // grip
  add(body, rbox(-30, 18, 26, 54, -18, 11, 7, BODY));            // EVF hump
  add(body, rbox(-24, 12, 27, 51, -32, -17, 6, RUBBER), 'eyecup');
  add(body, rbox(-15, 3, 33, 46, -32.6, -31.5, 2, GLASS), 'evf');
  btn('eyeSensor', -6, 30, -32.2, 1.6, 'z', 1, GLASS);
  add(body, cyl(5.5, 3.5, BTN, 'x'), 'diopter', 14.5, 42, -25);
  add(body, rbox(-63, 25, -37, 22, -22.5, -18.5, 3, DARK), 'monitor');
  add(body, rbox(-60, 22, -34, 19, -23, -22.4, 1, GLASS));
  // hot shoe
  add(body, rbox(-15, 3, 54, 57, -14, 6, 1, METAL), 'hotShoe');
  // top plate, grip side
  const md = add(body, cyl(11, 8, BTN, 'y'), 'modeDial', 26, 36, -1);
  add(body, cyl(4, 3, DARK, 'y'), 'modeDialLock', 26, 41.5, -1);
  btn('rButton', 47, 33.5, 9, 3.4, 'y', 2.5, RED);
  btn('expComp', 58, 33.5, 2, 3.4, 'y', 2.5);
  add(body, cyl(5.5, 4, METAL, 'y'), 'shutter', 51, 28.5, 31);
  add(body, cyl(8, 4.5, BTN, 'y'), 'frontDial', 51, 22, 40);
  add(body, cyl(9, 5, BTN, 'y'), 'rearDial', 47, 30, -15);
  // top plate, left shoulder
  add(body, cyl(10, 6, BTN, 'y'), 'shoulder', -47, 35, -3);
  const lever = add(body, rbox(-62, -50, 32.5, 35, 4, 12, 1.5, DARK), 'power');
  // back buttons
  btn('menu', -57, 26, -19.8); btn('lv', -45, 26, -19.8);
  btn('ael', 21, 17, -19.8); add(body, new THREE.Mesh(new THREE.TorusGeometry(6.5, 1.3, 10, 30), BTN), 'fnLever', 21, 17, -19.6);
  add(body, rbox(26, 33, 13, 16, -21.5, -19, 1, BTN), 'fnLever');
  btn('afOn', 36, 17, -19.8, 4.6); btn('iso', 58, 17, -19.8);
  add(body, cyl(2.2, 5, DARK, 'z'), 'joystick', 37, 4, -21);
  add(body, new THREE.Mesh(new THREE.TorusGeometry(7.2, 2.4, 10, 36), BTN), 'arrowPad', 43, -11, -19.5);
  btn('ok', 43, -11, -20, 4);
  btn('info', 57, -20, -19.8); btn('play', 57, -31, -19.8); btn('erase', 36, -31, -19.8);
  btn('chargeLamp', 47, -36, -19.4, 1.2, 'z', 1, M(0xd48a1e));
  for (let i = 0; i < 4; i++) add(body, rbox(24 + i * 2.6, 25.4 + i * 2.6, -37, -27, -19.6, -18.8, 0.4, DARK), 'speaker');
  // front
  btn('afLamp', 24, 22, 19.6, 2, 'z', 1.5, M(0xbfa77a));
  btn('wbButton', 23, -9, 19.8); btn('preview', 23, -22, 19.8);
  add(body, new THREE.Mesh(new THREE.TorusGeometry(24, 2.4, 12, 64), METAL), 'mount', -6, -6, 19.6);
  add(body, cyl(22, 1, DARK, 'z'), 'mount', -6, -6, 19.2);
  btn('mountMark', -6 + 27 * Math.cos(1.0), -6 + 27 * Math.sin(1.0), 19.8, 1.4, 'z', 1, RED);
  btn('lensRelease', -36, -18, 20, 4.2);
  btn('flashSync', -52, 15, 19.8, 3.2, 'z', 3, METAL);
  btn('mic', -24, 49, 9, 1.4, 'z', 1, DARK); btn('mic', 12, 49, 9, 1.4, 'z', 1, DARK);
  // sides
  add(body, rbox(-67.8, -66.5, -26, 18, -13, 13, 3, RUBBER), 'ports');
  add(body, new THREE.Mesh(new THREE.TorusGeometry(3.5, 1.1, 8, 20), METAL).rotateY(Math.PI / 2), 'strap', -68.5, 24, 0);
  add(body, new THREE.Mesh(new THREE.TorusGeometry(3.5, 1.1, 8, 20), METAL).rotateY(Math.PI / 2), 'strap', 68.5, 24, 0);
  add(body, rbox(66.5, 67.8, -24, 14, -14, 16, 3, BODY), 'cards');
  add(body, rbox(66.5, 67.8, -36, -27, 22, 38, 2, RUBBER), 'remote');
  // bottom
  add(body, cyl(4.5, 1.2, METAL, 'y'), 'tripod', -10, -40.4, 0);
  add(body, rbox(30, 60, -41, -40, 8, 40, 3, DARK), 'battery');
  add(body, rbox(2, 18, -41, -40, -12, 4, 2, DARK), 'powerCover');

  // ---------- lenses ----------
  function ring(r, z0, z1, mat, part, ribs = 0) {
    const m = add(lensGroup, cyl(r, z1 - z0, mat, 'z', 64), part, -6, -6, (z0 + z1) / 2);
    if (ribs) for (let i = 0; i < ribs; i++) {
      const a = (i / ribs) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, (z1 - z0) * 0.9), mat);
      rib.position.set(-6 + (r + 0.4) * Math.cos(a), -6 + (r + 0.4) * Math.sin(a), (z0 + z1) / 2); rib.rotation.z = a;
      rib.userData.part = part; rib.material = m.material; pickables.push(rib); lensGroup.add(rib);
    }
    return m;
  }
  function frontGlass(rim, zRim, part, bulge) {
    // spherical cap: rim radius `rim` at z = zRim, bulging forward by `bulge`
    const R = (rim * rim + bulge * bulge) / (2 * bulge), theta = Math.asin(Math.min(1, rim / R));
    const g = new THREE.SphereGeometry(R, 48, 24, 0, Math.PI * 2, 0, bulge > rim ? Math.PI - theta : theta);
    g.rotateX(Math.PI / 2);
    return add(lensGroup, new THREE.Mesh(g, GLASS), part, -6, -6, zRim + bulge - R);
  }
  const LENSES = {
    '12-100': () => {
      ring(31, 20, 32, BODY); ring(36.5, 32, 60, RUBBER, 'l12Zoom', 60); ring(38.5, 60, 72, BODY);
      ring(38, 72, 96, RUBBER, 'l12Focus', 72); ring(38.8, 96, 108, BODY, 'l12Front');
      add(lensGroup, rbox(-3, 5, 25, 31, 37, 45, 2, BTN), 'l12Fn', null);
      lensGroup.children[lensGroup.children.length - 1].position.set(-6 + 0, -6 + 32.5, 41);
      add(lensGroup, new THREE.Mesh(new THREE.TorusGeometry(36.5, 1.5, 10, 64), METAL), 'l12Front', -6, -6, 108);
      frontGlass(34, 106, 'l12Front', 4);
    },
    '8mm': () => {
      ring(30, 20, 34, BODY); ring(31, 34, 52, RUBBER, 'l8Focus', 56); ring(31, 52, 70, BODY);
      // petal hood: four petals around the front
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + Math.PI / 4, big = i % 2 === 0;
        const g = new THREE.CylinderGeometry(33, 33, big ? 16 : 9, 24, 1, true, a - 0.55, 1.1); g.rotateX(Math.PI / 2);
        add(lensGroup, new THREE.Mesh(g, M(0x222326, { side: THREE.DoubleSide })), 'l8Hood', -6, -6, 70 + (big ? 8 : 4.5));
      }
      add(lensGroup, new THREE.Mesh(new THREE.TorusGeometry(31.5, 1.6, 10, 64), BODY), 'l8Hood', -6, -6, 70);
      frontGlass(25, 68, 'l8Front', 15);
    },
    '14-150': () => {
      ring(29, 20, 30, BODY); ring(31.7, 30, 58, RUBBER, 'l14Zoom', 56); ring(31.7, 58, 66, BODY);
      ring(31, 66, 82, RUBBER, 'l14Focus', 50); ring(31.5, 82, 98, BODY, 'l14Front');
      add(lensGroup, new THREE.Mesh(new THREE.TorusGeometry(29.5, 1.2, 10, 64), METAL), 'l14Front', -6, -6, 98);
      frontGlass(27, 97, 'l14Front', 3);
    },
  };
  function setLens(name) {
    for (let i = pickables.length - 1; i >= 0; i--) if (pickables[i].parent === lensGroup) pickables.splice(i, 1);
    lensGroup.clear();
    if (LENSES[name]) LENSES[name]();
    controls.target.set(6, 0, name === 'none' ? 0 : name === '12-100' ? 45 : 35);
  }

  // ---------- picking ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let selected = null, down = null;
  function highlight(part) {
    pickables.forEach(m => { m.material.emissive?.setHex(m.userData.part === part ? 0x2e7d5b : 0x000000);
      m.material.emissiveIntensity = 0.9; });
  }
  renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(pickables, false)[0];
    selected = hit ? hit.object.userData.part : null;
    highlight(selected); onPick(selected);
  });

  const VIEWS = { front: [-110, 60, 420], back: [-90, 90, -380], top: [0, 420, 60], grip: [-400, 60, 80], side: [420, 60, 40], low: [-150, -320, 160] };
  function view(name) {
    const p = VIEWS[name]; if (!p) return; const from = cam.position.clone(), to = new THREE.Vector3(...p).add(controls.target);
    const t0 = performance.now();
    (function step(t) { const k = Math.min(1, (t - t0) / 450), e = k * k * (3 - 2 * k);
      cam.position.lerpVectors(from, to, e); if (k < 1) requestAnimationFrame(step); })(t0);
  }

  let alive = true;
  function frame() { if (!alive) return; controls.update(); renderer.render(scene, cam); requestAnimationFrame(frame); }
  const ro = new ResizeObserver(() => { renderer.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); });
  ro.observe(container);
  setLens('12-100'); frame();
  return {
    setLens, view, select(part) { selected = part; highlight(part); },
    dispose() { alive = false; ro.disconnect(); controls.dispose(); renderer.dispose(); renderer.domElement.remove(); },
  };
}
