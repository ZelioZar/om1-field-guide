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
  power: { code: 'F13', name: 'ON/OFF lever', text: 'Power lever around the left-shoulder buttons. The Fn lever can also be set up as a power switch for your right thumb, which helps with gloves on.', learn: 'Fn lever' },
  driveBtn: { code: 'F14', name: 'Drive / self-timer / flash button', text: 'Front half of the left-shoulder button. Press it and turn the rear dial for single, sequential, the 2-s self-timer, or flash mode.', learn: 'drive' },
  afBtn: { code: 'F14', name: 'AF / metering button', text: 'Rear half of the left-shoulder button. Press it, then the rear dial sets the AF mode (S-AF, C-AF, MF, Starry Sky AF) and the front dial sets metering.', learn: 'AF mode' },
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
  l12IS: { code: '12-100', name: 'IS switch (ON/OFF)', text: 'Turns the lens\'s own stabilizer on or off. Leave it ON handheld for Sync IS. On a tripod, turn it OFF along with S-IS Off in the camera.', learn: 'IS switch' },
  l12Hood: { code: '12-100', name: 'LH-76B petal hood', text: 'Blocks stray light and protects the front element. It reverses onto the lens for storage. With the 72mm CPL on, use the rubber hood screwed into the CPL instead.', learn: 'hood' },
  l12Fn: { code: '12-100', name: 'L-Fn button', text: 'Lens function button. AF Stop by default: holds focus while you recompose.', learn: 'L-Fn' },
  l12Front: { code: '12-100', name: 'Front element + 72mm thread', text: '72mm filter thread for the 72mm CPL. Screw the rubber hood into the CPL, or use the LH-76B hood. IP53 sealed with Sync IS.', learn: 'CPL' },
  l8Hood: { code: '8mm', name: 'Built-in hood', text: 'Fixed round hood around the front element. It can\'t be removed, and the 8mm takes no filters.', learn: 'fisheye' },
  l8Front: { code: '8mm', name: 'Fisheye front element', text: '180° f/1.8 fisheye. The bulging glass is exposed: blower first, then cloth. Watch for dew at night. Keep the horizon through the centre.', learn: 'fisheye' },
  l8Focus: { code: '8mm', name: 'Focus ring', text: 'Focuses as close as 12 cm. At night, use Starry Sky AF or focus on a bright star with magnification.', learn: 'Starry Sky AF' },
  l14Zoom: { code: '14-150', name: 'Zoom ring', text: '14–150mm (28–300mm equiv), f/4–5.6. The reach lens: wildlife, the moon, distant ridges.', learn: '14-150' },
  l14Focus: { code: '14-150', name: 'Focus ring', text: 'Manual focus fine-tuning. No MF clutch on this lens.', learn: 'manual focus' },
  l14Front: { code: '14-150', name: 'Front element + 58mm thread', text: '58mm thread: the 62mm CPL fits with the step-up ring. No IP rating, so shield it in heavy rain.', learn: '14-150' },
};

// ---------- scene ----------
export function mountModel(container, { onPick, ortho = false }) {
  const W = () => container.clientWidth, H = () => container.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W(), H());
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = ortho ? new THREE.OrthographicCamera(-80 * W() / H(), 80 * W() / H(), 80, -80, 1, 5000)
                    : new THREE.PerspectiveCamera(35, W() / H(), 1, 5000);
  cam.position.set(-300, 170, 430);
  const controls = new OrbitControls(cam, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false;
  controls.minDistance = 160; controls.maxDistance = 700;
  controls.target.set(6, 0, 40);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445046, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-200, 300, 400); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.0); rim.position.set(300, 100, -400); scene.add(rim);
  const under = new THREE.DirectionalLight(0xffffff, 0.9); under.position.set(-100, -400, 150); scene.add(under);

  const M = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0.12, ...extra });
  const BODY = M(0x2e3033), DARK = M(0x17181a), BTN = M(0x4a4e54), METAL = M(0x7d8288, { metalness: 0.7, roughness: 0.4 });
  const GLASS = M(0x0d1a26, { roughness: 0.08, metalness: 0.4 }), RED = M(0xc8302a), RUBBER = M(0x1c1d1f, { roughness: 0.95 });
  const pickables = [];
  const root = new THREE.Group(); root.scale.x = -1; scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const lensGroup = new THREE.Group(); root.add(lensGroup);

  function rbox(x0, x1, y0, y1, z0, z1, r, mat) {
    const bev = Math.min(2.5, (z1 - z0) / 4, (x1 - x0) / 4, (y1 - y0) / 4);   // bevel grows the outline, so shrink by it
    const w = x1 - x0 - 2 * bev, h = y1 - y0 - 2 * bev, d = z1 - z0; r = Math.max(0.2, Math.min(r - bev, w / 2 - 0.1, h / 2 - 0.1));
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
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
  // printed labels: canvas textures, flipped horizontally because the whole model is mirrored
  function labelMesh(draw, w, h, px = 16) {
    const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px);
    const g = c.getContext('2d'); g.scale(px, px); draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  }
  const text = (str, size, color = '#eef1f0', weight = 700) => (g, w, h) => {
    g.fillStyle = color; g.font = `${weight} ${size}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, w / 2, h / 2 + size * 0.04); };
  function backLabel(part, str, x, y, z, size = 2.2, w = 9, h = 5, color) {   // on a back-facing button
    const m = labelMesh(text(str, size, color), w, h); m.position.set(x, y, z); m.rotation.y = Math.PI; return add(body, m, part); }
  function topLabel(part, draw, x, y, z, w, h) {                               // on a top-facing surface, read from behind
    const m = labelMesh(draw, w, h); m.position.set(x, y, z); m.rotation.set(-Math.PI / 2, 0, Math.PI); return add(body, m, part); }

  // ---- Measured from the owner's photos (reference-photos/): body 134.8 mm wide, scale taken from that.
  // Model frame: x = grip side positive, y = up (bottom -40), z = front positive. Body front face z = 12, back face z = -21.
  const MX = -16, MY = -2, FRONT = 12, BACK = -21;          // lens axis and body faces
  // body shell
  add(body, rbox(-67, 67, -40, 30, BACK, FRONT, 6, BODY));
  add(body, rbox(26, 67, -40, 31, 4, 39, 12, RUBBER));          // grip
  add(body, rbox(30, 67, 22, 34, -21, 30, 6, BODY));            // raised top plate on the grip side
  add(body, rbox(-67, -38, 22, 33, -21, 10, 5, BODY));          // left shoulder
  add(body, rbox(-36, 2, 26, 50, -21, 10, 7, BODY));            // EVF hump
  add(body, rbox(-40, 2, 20, 52, -34, -20, 6, RUBBER), 'eyecup');
  add(body, rbox(-28, -10, 31, 46, -34.6, -33.5, 2, GLASS), 'evf');
  add(body, rbox(-21, -16, 23, 27, -34.4, -33.6, 1, GLASS), 'eyeSensor');
  add(body, cyl(5.5, 3.5, BTN, 'x'), 'diopter', 4, 40, -27);
  add(body, rbox(-59, 20, -39.5, 18, -24, -20.5, 3, DARK), 'monitor');
  add(body, rbox(-57, 18, -37.5, 16, -24.5, -23.9, 1, GLASS), 'monitor');
  add(body, rbox(-67, -59, -38, 18, -24, -19, 2, DARK), 'monitor');   // vari-angle hinge
  add(body, rbox(-29, -7.5, 50, 53, -27, -7, 1, METAL), 'hotShoe');
  // top plate
  add(body, cyl(12.5, 8, BTN, 'y'), 'modeDial', 19, 37, -4);
  add(body, cyl(3.5, 3, DARK, 'y'), 'modeDialLock', 19, 42.5, -4);
  btn('expComp', 42.5, 35, 18.5, 4, 'y', 2.5);
  btn('rButton', 55, 35, 16, 4, 'y', 2.5, RED);
  add(body, cyl(5.5, 4, BTN, 'y'), 'shutter', 46, 33, 31);
  add(body, cyl(7.5, 4.5, BTN, 'y'), 'frontDial', 47, 27, 37);
  add(body, cyl(8, 5, BTN, 'y'), 'rearDial', 39, 32.5, -17);
  add(body, cyl(10.5, 3, DARK, 'y'), 'power', -52, 33.5, -2);          // ON/OFF lever ring
  add(body, rbox(-42, -37, 32.5, 35, -6, 2, 1.5, DARK), 'power');      // lever tab
  add(body, cyl(8.5, 4, BTN, 'y'), 'driveBtn', -52, 36.5, -2);
  add(body, rbox(-60, -44, 38.4, 39.2, -2.5, -1.5, 0.3, DARK));        // split between the two buttons
  const afHalf = add(body, new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.6, 4.1, 32, 1, false, Math.PI / 2, Math.PI), BTN.clone()), 'afBtn', -52, 36.55, -2);
  btn('flashSync', -47, 27, FRONT + 1.5, 3, 'z', 3, METAL);
  btn('mic', -24, 47, 9.5, 1.2, 'z', 1, DARK); btn('mic', 21, 30.5, 8, 1.2, 'y', 1, DARK);
  // back controls
  btn('menu', -59.6, 25, BACK - 0.8); btn('lv', -48, 25, BACK - 0.8);
  btn('ael', 9.4, 26.7, BACK - 0.8, 4.4);
  add(body, new THREE.Mesh(new THREE.TorusGeometry(6.8, 1.3, 10, 30), BTN), 'fnLever', 9.4, 26.7, BACK - 0.6);
  add(body, rbox(0, 4, 28, 32, BACK - 2, BACK + 0.5, 1, BTN), 'fnLever');
  btn('afOn', 25.8, 29, BACK - 0.8, 4.2); btn('iso', 55.4, 33, BACK - 0.8, 3.8);
  add(body, cyl(4.5, 2, DARK, 'z'), 'joystick', 27, 17.7, BACK - 1.2);
  add(body, new THREE.Mesh(new THREE.TorusGeometry(7.5, 2.4, 10, 36), BTN), 'arrowPad', 37, -1.6, BACK - 0.6);
  btn('ok', 37, -1.6, BACK - 1, 4.2);
  btn('info', 44.7, -18, BACK - 0.8); btn('play', 44.7, -30, BACK - 0.8, 4.2, 'z', 3, M(0x2c4a63)); btn('erase', 31.5, -30, BACK - 0.8, 4.2, 'z', 3, M(0x6b3d1f));
  for (let i = 0; i < 3; i++) add(body, rbox(29, 36.5, -21.5 + i * 2.4, -20.4 + i * 2.4, BACK - 0.5, BACK + 0.2, 0.3, DARK), 'speaker');
  btn('chargeLamp', 26, -36, BACK - 0.4, 1.2, 'z', 1, M(0xd48a1e));
  // labels on the back
  backLabel('menu', 'MENU', -59.6, 25, BACK - 2.35, 1.9);
  backLabel('lv', '|O|', -48, 25, BACK - 2.35, 2.2);
  backLabel('ael', 'AEL', 9.4, 26.7, BACK - 2.35, 2.4);
  backLabel('afOn', 'AF-ON', 25.8, 29, BACK - 2.35, 2.0);
  backLabel('iso', 'ISO', 55.4, 33, BACK - 2.35, 2.3);
  backLabel('ok', 'OK', 37, -1.6, BACK - 2.55, 3.0);
  backLabel('info', 'INFO', 44.7, -18, BACK - 2.35, 2.0);
  backLabel('play', '▶', 44.7, -30, BACK - 2.35, 3.6, 9, 5, '#8fc3ea');
  backLabel('erase', '✖', 31.5, -30, BACK - 2.35, 3.2, 9, 5, '#f0a060');
  backLabel('fnLever', '1 / 2', 1.5, 32.5, BACK - 2.1, 1.6, 8, 3);
  // labels on top
  topLabel('modeDial', (g, w, h) => {
    const items = ['P', 'A', 'S', 'M', 'B', 'C1', 'C2', 'C3', 'C4', '▶︎'];
    g.fillStyle = '#eef1f0'; g.textAlign = 'center'; g.textBaseline = 'middle';
    items.forEach((t, i) => { const a = Math.PI * (0.95 + i * 0.205); g.font = `700 ${t.length > 1 ? 2.6 : 3.3}px Arial`;
      g.fillText(t === '▶︎' ? '🎥' : t, w / 2 + 9 * Math.cos(a), h / 2 + 9 * Math.sin(a)); });
  }, 19, 41.15, -4, 25, 25);
  topLabel('expComp', text('±', 4.2), 42.5, 36.35, 18.5, 7, 7);
  topLabel('rButton', (g, w, h) => { g.fillStyle = '#e8352d'; g.beginPath(); g.arc(w / 2, h / 2, 1.6, 0, 7); g.fill(); }, 55, 36.35, 16, 6, 6);
  topLabel('driveBtn', text('▭ ⏱ ⚡', 2.3), -52, 38.65, 2.2, 14, 5);
  topLabel('afBtn', text('AF ▣', 2.6), -52, 38.65, -6.2, 14, 5);
  topLabel('power', text('ON', 2.2), -41, 35.2, 8.5, 7, 4);
  // front
  btn('afLamp', 24, 23, FRONT + 0.4, 1.8, 'z', 1.5, M(0xbfa77a));
  btn('wbButton', 20, -6, FRONT + 0.8, 3.6); btn('preview', 19, -20, FRONT + 0.8, 3.6);
  add(body, new THREE.Mesh(new THREE.TorusGeometry(26, 2.2, 12, 64), METAL), 'mount', MX, MY, FRONT + 0.4);
  add(body, cyl(24, 1, DARK, 'z'), 'mount', MX, MY, FRONT - 0.2);
  btn('mountMark', MX, MY + 29.5, FRONT + 0.6, 1.3, 'z', 1, RED);
  add(body, rbox(-53, -47, -3.5, 4.5, FRONT, FRONT + 3, 1.2, BTN), 'lensRelease');
  // sides
  add(body, rbox(-67.8, -66.6, 6, 21, 1.5, 10, 1.5, RUBBER), 'ports');      // mic
  add(body, rbox(-67.8, -66.6, 6, 21, -6, 1, 1.5, RUBBER), 'ports');        // headphones
  add(body, rbox(-67.8, -66.6, 6, 21, -20, -6.5, 1.5, RUBBER), 'ports');    // HDMI + USB-C
  add(body, new THREE.Mesh(new THREE.TorusGeometry(3.5, 1.1, 8, 20), METAL).rotateY(Math.PI / 2), 'strap', -68.8, 20, 6);
  add(body, new THREE.Mesh(new THREE.TorusGeometry(3.5, 1.1, 8, 20), METAL).rotateY(Math.PI / 2), 'strap', 68.8, 24, -4);
  add(body, rbox(66.6, 67.8, -34, 10, -19, 26, 4, BODY), 'cards');
  add(body, rbox(66.8, 68.0, 0, 9, 16, 25, 2, RUBBER), 'remote');
  // bottom
  add(body, cyl(4.5, 1.2, METAL, 'y'), 'tripod', MX, -40.5, -4);
  add(body, rbox(32, 62, -41, -40, -12, 32, 3, DARK), 'battery');
  add(body, rbox(4, 22, -41, -40, -14, 2, 2, DARK), 'powerCover');

  // ---------- lenses ----------
  function ring(r, z0, z1, mat, part, ribs = 0) {
    const m = add(lensGroup, cyl(r, z1 - z0, mat, 'z', 64), part, MX, MY, (z0 + z1) / 2);
    if (ribs) for (let i = 0; i < ribs; i++) {
      const a = (i / ribs) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, (z1 - z0) * 0.9), mat);
      rib.position.set(MX + (r + 0.4) * Math.cos(a), MY + (r + 0.4) * Math.sin(a), (z0 + z1) / 2); rib.rotation.z = a;
      rib.userData.part = part; rib.material = m.material; pickables.push(rib); lensGroup.add(rib);
    }
    return m;
  }
  function onBarrel(mesh, part, r, angleDeg, z) {          // place a control on the barrel surface
    const a = angleDeg * Math.PI / 180;
    mesh.position.set(MX + r * Math.cos(a), MY + r * Math.sin(a), z); mesh.rotation.z = a;
    return add(lensGroup, mesh, part);
  }
  function frontGlass(rim, zRim, part, bulge) {
    const R = (rim * rim + bulge * bulge) / (2 * bulge), theta = Math.asin(Math.min(1, rim / R));
    const g = new THREE.SphereGeometry(R, 48, 24, 0, Math.PI * 2, 0, theta);
    g.rotateX(Math.PI / 2);
    return add(lensGroup, new THREE.Mesh(g, GLASS), part, MX, MY, zRim + bulge - R);
  }
  function hood(r0, r1, z0, z1, part, petals) {
    const g = new THREE.CylinderGeometry(r1, r0, z1 - z0, 64, 1, true); g.rotateX(Math.PI / 2);
    const m = add(lensGroup, new THREE.Mesh(g, M(0x232427, { side: THREE.DoubleSide })), part, MX, MY, (z0 + z1) / 2);
    if (petals) {   // cut-outs suggested by darker side panels on the petal hood
      for (const a of [0, Math.PI]) { const s = new THREE.Mesh(new THREE.BoxGeometry(2, 30, (z1 - z0) * 0.45), DARK);
        s.position.set(MX + (r1 - 1) * Math.cos(a), MY, z1 - (z1 - z0) * 0.22); lensGroup.add(s); }
    }
    return m;
  }
  const F = FRONT;
  const LENSES = {
    '12-100': () => {   // 116.5 mm long, 77.5 mm max diameter
      ring(31, F, F + 22, BODY);
      onBarrel(new THREE.Mesh(new THREE.BoxGeometry(2.5, 8, 12), BTN), 'l12IS', 31.5, 185, F + 11);
      onBarrel(new THREE.Mesh(new THREE.BoxGeometry(2.5, 6, 7), BTN), 'l12Fn', 31.5, 150, F + 11);
      ring(33.5, F + 22, F + 25, METAL, 'l12Zoom');
      ring(38.5, F + 25, F + 58, RUBBER, 'l12Zoom', 70);
      ring(36.5, F + 58, F + 78, BODY);
      ring(38.5, F + 78, F + 96, RUBBER, 'l12Focus', 70);
      ring(38.8, F + 96, F + 116, BODY, 'l12Front');
      add(lensGroup, new THREE.Mesh(new THREE.TorusGeometry(36.5, 1.4, 10, 64), METAL), 'l12Front', MX, MY, F + 116);
      frontGlass(34, F + 114, 'l12Front', 4);
      hood(41, 45, F + 100, F + 140, 'l12Hood');
    },
    '8mm': () => {      // 80 mm long, 62 mm diameter, built-in round hood
      ring(29, F, F + 16, BODY);
      ring(30.5, F + 16, F + 40, RUBBER, 'l8Focus', 60);
      ring(30.5, F + 40, F + 58, BODY);
      hood(31, 31, F + 58, F + 80, 'l8Hood');
      add(lensGroup, new THREE.Mesh(new THREE.TorusGeometry(31, 1.4, 10, 64), BODY), 'l8Hood', MX, MY, F + 80);
      frontGlass(25, F + 62, 'l8Front', 13);
    },
    '14-150': () => {   // 83 mm long, 63.5 mm diameter
      ring(29, F, F + 10, BODY);
      ring(31.7, F + 10, F + 44, RUBBER, 'l14Zoom', 56);
      ring(31.7, F + 44, F + 52, BODY);
      ring(31, F + 52, F + 68, RUBBER, 'l14Focus', 50);
      ring(31.5, F + 68, F + 83, BODY, 'l14Front');
      add(lensGroup, new THREE.Mesh(new THREE.TorusGeometry(29.5, 1.2, 10, 64), METAL), 'l14Front', MX, MY, F + 83);
      frontGlass(27, F + 82, 'l14Front', 3);
    },
  };
  function setLens(name) {
    for (let i = pickables.length - 1; i >= 0; i--) if (pickables[i].parent === lensGroup) pickables.splice(i, 1);
    lensGroup.clear();
    if (LENSES[name]) LENSES[name]();
    controls.target.set(6, 2, name === 'none' ? 0 : name === '12-100' ? 55 : 35);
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

  const VIEWS = { front: [-40, 30, 440], back: [-30, 40, -420], top: [0, 420, 60], grip: [-400, 60, 80], side: [420, 60, 40], low: [-150, -320, 160] };
  function view(name) {
    const p = VIEWS[name]; if (!p) return; const from = cam.position.clone(), to = new THREE.Vector3(...p).add(controls.target);
    const t0 = performance.now();
    (function step(t) { const k = Math.min(1, (t - t0) / 450), e = k * k * (3 - 2 * k);
      cam.position.lerpVectors(from, to, e); if (k < 1) requestAnimationFrame(step); })(t0);
  }

  let alive = true;
  function frame() { if (!alive) return; controls.update(); renderer.render(scene, cam); requestAnimationFrame(frame); }
  const ro = new ResizeObserver(() => { renderer.setSize(W(), H()); if (!ortho) { cam.aspect = W() / H(); cam.updateProjectionMatrix(); } });
  ro.observe(container);
  setLens('12-100'); frame();
  return {
    setLens, view, cam, controls, render: () => renderer.render(scene, cam), select(part) { selected = part; highlight(part); },
    dispose() { alive = false; ro.disconnect(); controls.dispose(); renderer.dispose(); renderer.domElement.remove(); },
  };
}
