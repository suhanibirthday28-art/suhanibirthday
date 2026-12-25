// Realistic handcrafted 3D Music Box (Three.js) with PMREM RoomEnvironment,
// physical walnut/velvet/brass/porcelain materials, bevelled edges, corner filigree,
// lid stay arm, pinned cylinder, 22 graduated steel tines, bokeh sparkles,
// damped OrbitControls, crank-to-play, 3 real MP3s + Spotify embed tab.
import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'https://esm.sh/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';

// Default Spotify playlist embed URL (can also be changed live inside the Spotify tab!)
export const SPOTIFY_EMBED_URL = 'https://open.spotify.com/embed/playlist/37i9dQZF1DX4WYpdgoIcn6?utm_source=generator&theme=0';

function toSpotifyEmbedUrl(raw) {
  const s = (raw || '').trim();
  if (!s) return SPOTIFY_EMBED_URL;
  if (s.includes('/embed/')) return s;
  const m = s.match(/open\.spotify\.com\/(playlist|track|album|artist)\/([a-zA-Z0-9]+)/);
  if (m) return `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0`;
  return null;
}

export const SONGS = [
  { id: 'hp', title: 'Harry Potter', sub: "Hedwig's Theme", src: 'asset/music/harrypottersthemesong.mp3' },
  { id: 'jjk', title: 'Jujutsu Kaisen', sub: 'Main Theme', src: 'asset/music/jujutsukaisenthemesong.mp3' },
  { id: 'spy', title: 'Spy x Family', sub: 'Theme Song', src: 'asset/music/spyxfamilythemesong.mp3' }
];

function makeWoodMaps(base = '#6b381f', streak = '#441f0f', hi = '#8c5130') {
  const colC = document.createElement('canvas');
  const bumpC = document.createElement('canvas');
  const roughC = document.createElement('canvas');
  colC.width = bumpC.width = roughC.width = 512;
  colC.height = bumpC.height = roughC.height = 512;

  const cCtx = colC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');

  cCtx.fillStyle = base;
  cCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);
  rCtx.fillStyle = '#626262';
  rCtx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.035) * 8 + Math.sin(y * 0.11) * 3;
    const isHi = Math.sin(y * 0.08 + wave * 0.09) > 0.15;
    const h = 1.5 + Math.random() * 2.5;
    cCtx.fillStyle = isHi ? hi : streak;
    cCtx.globalAlpha = 0.09 + Math.random() * 0.14;
    cCtx.fillRect(0, y, 512, h);

    bCtx.fillStyle = isHi ? '#9e9e9e' : '#585858';
    bCtx.globalAlpha = 0.18;
    bCtx.fillRect(0, y, 512, h);

    rCtx.fillStyle = isHi ? '#505050' : '#787878';
    rCtx.globalAlpha = 0.22;
    rCtx.fillRect(0, y, 512, h);
  }
  cCtx.globalAlpha = bCtx.globalAlpha = rCtx.globalAlpha = 1;

  // Fine wood pores
  for (let i = 0; i < 600; i++) {
    const x = Math.random() * 512, y = Math.random() * 512, w = 8 + Math.random() * 22;
    cCtx.fillStyle = streak;
    cCtx.globalAlpha = 0.14;
    cCtx.fillRect(x, y, w, 1);
    bCtx.fillStyle = '#383838';
    bCtx.globalAlpha = 0.25;
    bCtx.fillRect(x, y, w, 1);
  }

  const map = new THREE.CanvasTexture(colC);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpC);
  const roughnessMap = new THREE.CanvasTexture(roughC);
  [map, bumpMap, roughnessMap].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; });
  return { map, bumpMap, roughnessMap };
}

function makeBrushedBrassRoughness() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#484848';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 54 + Math.floor(Math.random() * 44);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeVelvetMaps() {
  const colC = document.createElement('canvas');
  const bumpC = document.createElement('canvas');
  colC.width = bumpC.width = 256;
  colC.height = bumpC.height = 256;
  const cCtx = colC.getContext('2d');
  const bCtx = bumpC.getContext('2d');

  cCtx.fillStyle = '#751522';
  cCtx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    const bright = Math.random() > 0.5;
    cCtx.fillStyle = bright ? '#982032' : '#4e0a14';
    cCtx.globalAlpha = 0.24;
    cCtx.fillRect(x, y, 1.5, 1.5);
    bCtx.fillStyle = bright ? '#b8b8b8' : '#484848';
    bCtx.globalAlpha = 0.32;
    bCtx.fillRect(x, y, 1.5, 1.5);
  }
  const map = new THREE.CanvasTexture(colC);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpC);
  map.wrapS = map.wrapT = bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

function makeNameplateTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 128);
  g.addColorStop(0, '#c89b3c');
  g.addColorStop(0.5, '#f4de97');
  g.addColorStop(1, '#b58429');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 128);
  // Brushed lines
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let y = 0; y < 128; y += 3) ctx.fillRect(0, y, 512, 1);
  // Engraved border & corner rivets
  ctx.strokeStyle = '#6f4b10';
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, 492, 108);
  ctx.strokeStyle = 'rgba(255,244,210,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 480, 96);
  for (const [rx, ry] of [[24, 24], [488, 24], [24, 104], [488, 104]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#825a18'; ctx.fill();
  }
  ctx.fillStyle = '#3f2606';
  ctx.font = 'italic 600 48px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('For Suhani', 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBokehTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,248,214,1)');
  g.addColorStop(0.35, 'rgba(247,214,122,0.75)');
  g.addColorStop(0.75, 'rgba(243,181,198,0.22)');
  g.addColorStop(1, 'rgba(247,214,122,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initMusicBox(onMuteChange) {
  const modal = document.getElementById('mboxModal');
  const openBtn = document.getElementById('musicBtn');
  const closeBtn = document.getElementById('mboxClose');
  const playBtn = document.getElementById('mboxPlay');
  const muteBtn = document.getElementById('mboxMute');
  const seekEl = document.getElementById('mboxSeek');
  const seekFill = document.getElementById('mboxSeekFill');
  const timeEl = document.getElementById('mboxTime');
  const canvasWrap = document.getElementById('mboxCanvasWrap');
  const cards = [...document.querySelectorAll('.song-card')];
  const mboxTabs = [...document.querySelectorAll('.mbox-tab')];
  const mp3Pane = document.getElementById('mboxMp3Pane');
  const spotifyPane = document.getElementById('mboxSpotifyPane');
  const spotifySlot = document.getElementById('mboxSpotifySlot');

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  const audio = new Audio();
  audio.preload = 'metadata';
  audio.src = SONGS[0].src;

  let actx = null, analyser = null, freqData = null, sourceNode = null;
  let threeReady = false;
  let isModalOpen = false;
  let activeTab = 'mp3';
  let rafId = null;
  let scene, camera, renderer, controls, lidPivot, stayArm, cylinderGroup, ballerina, crankGroup;
  let tines = [], sparkles = [];
  let crankAngle = 0;

  // Populate Spotify tab with working embed + live paste-any-link bar
  let currentSpotifyUrl = localStorage.getItem('suhani_spotify_url') || SPOTIFY_EMBED_URL;
  function renderSpotifySlot() {
    if (!spotifySlot) return;
    spotifySlot.innerHTML = `
      <div class="spotify-bar">
        <input id="spotifyUrlInput" type="text" placeholder="Paste any Spotify playlist or song link..." value="${currentSpotifyUrl === SPOTIFY_EMBED_URL ? '' : currentSpotifyUrl}">
        <button id="spotifyLoadBtn" type="button" class="btn-main small">Load</button>
      </div>
      <iframe id="spotifyFrame" style="border-radius:12px" src="${currentSpotifyUrl}" width="100%" height="152" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>
    `;
    const inp = spotifySlot.querySelector('#spotifyUrlInput');
    const btn = spotifySlot.querySelector('#spotifyLoadBtn');
    const applyUrl = () => {
      const parsed = toSpotifyEmbedUrl(inp.value);
      if (!parsed) { inp.placeholder = 'Invalid Spotify link — try a playlist or song URL'; inp.value = ''; return; }
      currentSpotifyUrl = parsed;
      localStorage.setItem('suhani_spotify_url', parsed);
      const fr = spotifySlot.querySelector('#spotifyFrame');
      if (fr) fr.src = parsed;
    };
    btn.addEventListener('click', applyUrl);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyUrl(); });
  }
  renderSpotifySlot();

  mboxTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      activeTab = tab.dataset.mboxtab;
      mboxTabs.forEach(t => t.classList.toggle('active', t === tab));
      if (mp3Pane) mp3Pane.classList.toggle('hidden', activeTab !== 'mp3');
      if (spotifyPane) spotifyPane.classList.toggle('hidden', activeTab !== 'spotify');
      if (activeTab === 'spotify' && !audio.paused) togglePlay(false);
    });
  });

  function ensureAnalyser() {
    if (actx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    actx = new Ctx();
    analyser = actx.createAnalyser();
    analyser.fftSize = 64;
    freqData = new Uint8Array(analyser.frequencyBinCount);
    sourceNode = actx.createMediaElementSource(audio);
    sourceNode.connect(analyser);
    analyser.connect(actx.destination);
  }

  function setupThree() {
    if (threeReady) {
      handleResize();
      startLoop();
      return;
    }
    threeReady = true;
    const w = canvasWrap.clientWidth || 480;
    const h = canvasWrap.clientHeight || 300;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(33, w / h, 0.1, 100);
    camera.position.set(2.35, 3.05, 6.2);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    canvasWrap.appendChild(renderer.domElement);

    // Procedural studio environment map for real brass, steel & porcelain reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.72;
    pmrem.dispose();

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 3.4;
    controls.maxDistance = 8.6;
    controls.minPolarAngle = Math.PI * 0.12;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.target.set(0.08, 0.42, 0);

    // Warm key + subtle cool fill + golden rim + interior glow
    scene.add(new THREE.HemisphereLight(0xfff6e8, 0x6f5745, 0.65));
    const key = new THREE.DirectionalLight(0xffedd2, 1.85);
    key.position.set(3.4, 5.6, 3.8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0005;
    scene.add(key);

    const coolFill = new THREE.DirectionalLight(0xdbe8ff, 0.45);
    coolFill.position.set(-4.2, 2.2, 2.5);
    scene.add(coolFill);

    const goldRim = new THREE.DirectionalLight(0xffd79b, 0.85);
    goldRim.position.set(-2.8, 3.4, -3.6);
    scene.add(goldRim);

    const warmInside = new THREE.PointLight(0xffd599, 0.8, 4.5);
    warmInside.position.set(0, 1.1, 0.15);
    scene.add(warmInside);

    // Physical materials
    const wood = makeWoodMaps('#6b381f', '#411e0e', '#8e5130');
    const darkWood = makeWoodMaps('#492312', '#2d1409', '#613019');
    const velvet = makeVelvetMaps();
    const brassRough = makeBrushedBrassRoughness();

    const woodMat = new THREE.MeshPhysicalMaterial({
      map: wood.map, bumpMap: wood.bumpMap, bumpScale: 0.015,
      roughnessMap: wood.roughnessMap, roughness: 0.42, metalness: 0.04,
      clearcoat: 0.45, clearcoatRoughness: 0.26
    });
    const darkWoodMat = new THREE.MeshPhysicalMaterial({
      map: darkWood.map, bumpMap: darkWood.bumpMap, bumpScale: 0.014,
      roughnessMap: darkWood.roughnessMap, roughness: 0.46, metalness: 0.04,
      clearcoat: 0.35, clearcoatRoughness: 0.3
    });
    const velvetMat = new THREE.MeshPhysicalMaterial({
      map: velvet.map, bumpMap: velvet.bumpMap, bumpScale: 0.02,
      roughness: 0.96, metalness: 0,
      sheen: 0.85, sheenRoughness: 0.72, sheenColor: new THREE.Color('#c83b4e')
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xe3bf62, roughnessMap: brassRough, roughness: 0.28, metalness: 0.94
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xe6eaf0, roughness: 0.14, metalness: 0.98
    });
    const porcelainWhite = new THREE.MeshPhysicalMaterial({
      color: 0xfffaf6, roughness: 0.16, metalness: 0.02,
      clearcoat: 0.9, clearcoatRoughness: 0.08
    });
    const porcelainPink = new THREE.MeshPhysicalMaterial({
      color: 0xf4a8bc, roughness: 0.24, metalness: 0.02,
      clearcoat: 0.65, clearcoatRoughness: 0.16
    });

    // Grounded soft contact shadow plane
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3.6, 48),
      new THREE.ShadowMaterial({ opacity: 0.18 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.52;
    floor.receiveShadow = true;
    scene.add(floor);

    const box = new THREE.Group();
    scene.add(box);

    // 4 turned brass ball-feet
    for (const fx of [-1.06, 1.06]) {
      for (const fz of [-0.72, 0.72]) {
        const foot = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), brassMat);
        foot.scale.set(1.15, 0.72, 1.15);
        foot.position.set(fx, -0.455, fz);
        foot.castShadow = true;
        box.add(foot);
      }
    }

    // Bevelled base plinth + hollow walnut walls
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.9), darkWoodMat);
    plinth.position.y = -0.37;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    box.add(plinth);

    const bottom = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.22, 1.8), darkWoodMat);
    bottom.position.y = -0.25;
    bottom.castShadow = true;
    box.add(bottom);

    const wallF = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.88, 0.14), woodMat);
    wallF.position.set(0, 0.24, 0.83);
    wallF.castShadow = true;
    const wallB = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.88, 0.14), woodMat);
    wallB.position.set(0, 0.24, -0.83);
    wallB.castShadow = true;
    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 1.54), woodMat);
    wallL.position.set(-1.18, 0.24, 0);
    wallL.castShadow = true;
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 1.54), woodMat);
    wallR.position.set(1.18, 0.24, 0);
    wallR.castShadow = true;
    box.add(wallF, wallB, wallL, wallR);

    // Brass moulding trims + 4 brass corner brackets/filigree
    const trimBand = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.04, 1.85), brassMat);
    trimBand.position.y = -0.18;
    const lipTrim = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.032, 1.84), brassMat);
    lipTrim.position.y = 0.67;
    box.add(trimBand, lipTrim);

    for (const cx of [-1.23, 1.23]) {
      for (const cz of [-0.88, 0.88]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), brassMat);
        post.position.set(cx, 0.24, cz);
        box.add(post);
      }
    }

    // Engraved brass nameplate ("For Suhani")
    const nameplateTex = makeNameplateTexture();
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(1.14, 0.29),
      new THREE.MeshStandardMaterial({ map: nameplateTex, roughnessMap: brassRough, roughness: 0.3, metalness: 0.78 })
    );
    plate.position.set(0, 0.22, 0.906);
    box.add(plate);

    // Front brass clasp + keyhole escutcheon
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.055), brassMat);
    clasp.position.set(0, 0.58, 0.91);
    const claspPin = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 10), brassMat);
    claspPin.rotation.x = Math.PI / 2;
    claspPin.position.set(0, 0.58, 0.93);
    box.add(clasp, claspPin);

    // Brass back hinges
    for (const hx of [-0.72, 0.72]) {
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.28, 12), brassMat);
      hinge.rotation.z = Math.PI / 2;
      hinge.position.set(hx, 0.68, -0.905);
      box.add(hinge);
    }

    // Plush crimson velvet interior deck (raised high so the whole mechanism is clearly visible!)
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.56, 1.54), velvetMat);
    bed.position.y = 0.24;
    bed.receiveShadow = true;
    box.add(bed);

    // Subtle brass divider rim inside the velvet cavity
    const innerDivider = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.06, 1.44), brassMat);
    innerDivider.position.set(0.26, 0.53, 0);
    box.add(innerDivider);

    // Hinged bevelled domed lid (hollow interior height allows ballerina to tuck cleanly when closed)
    lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.69, -0.9);
    const lidMain = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.16, 1.82), woodMat);
    lidMain.position.set(0, 0.08, 0.9);
    lidMain.castShadow = true;
    const lidCrown = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.08, 1.64), darkWoodMat);
    lidCrown.position.set(0, 0.2, 0.9);
    const lidTopTrim = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.02, 1.48), brassMat);
    lidTopTrim.position.set(0, 0.242, 0.9);
    const lidInlay = new THREE.Mesh(
      new THREE.PlaneGeometry(2.04, 1.34),
      new THREE.MeshStandardMaterial({ map: nameplateTex, roughnessMap: brassRough, roughness: 0.3, metalness: 0.68 })
    );
    lidInlay.rotation.x = -Math.PI / 2;
    lidInlay.position.set(0, 0.254, 0.9);
    const lidVelvet = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 1.52), velvetMat);
    lidVelvet.rotation.x = Math.PI / 2;
    lidVelvet.position.set(0, -0.002, 0.9);
    lidPivot.add(lidMain, lidCrown, lidTopTrim, lidInlay, lidVelvet);
    box.add(lidPivot);

    // Delicate inner brass lid-stay arm (left inner wall)
    stayArm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.68, 0.03), brassMat);
    stayArm.position.set(-1.08, 0.64, -0.58);
    stayArm.rotation.x = -0.35;
    box.add(stayArm);

    // Mechanism plate + rotating pinned brass cylinder (clearly visible right below rim)
    const mechPlate = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.05, 1.12), brassMat);
    mechPlate.position.set(-0.44, 0.54, 0.02);
    box.add(mechPlate);

    cylinderGroup = new THREE.Group();
    cylinderGroup.position.set(-0.44, 0.68, 0.16);
    const cylMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.96, 28), brassMat);
    cylMesh.rotation.z = Math.PI / 2;
    cylMesh.castShadow = true;
    cylinderGroup.add(cylMesh);
    for (const gx of [-0.5, 0.5]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.04, 20), brassMat);
      cap.rotation.z = Math.PI / 2;
      cap.position.x = gx;
      cylinderGroup.add(cap);
    }
    const pinGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.044, 6);
    for (let i = 0; i < 60; i++) {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const px = -0.43 + (i / 59) * 0.86;
      const pin = new THREE.Mesh(pinGeo, steelMat);
      pin.position.set(px, Math.sin(angle) * 0.16, Math.cos(angle) * 0.16);
      pin.rotation.x = Math.PI / 2 - angle;
      cylinderGroup.add(pin);
    }
    box.add(cylinderGroup);

    // Graduated 22-tine steel comb with brass screws
    const combBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.07, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.35, metalness: 0.85 })
    );
    combBase.position.set(-0.44, 0.59, -0.4);
    box.add(combBase);
    for (const sx of [-0.84, -0.44, -0.04]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 12), brassMat);
      screw.position.set(sx, 0.635, -0.42);
      box.add(screw);
    }
    for (let i = 0; i < 22; i++) {
      const len = 0.44 - (i / 22) * 0.13;
      const mat = steelMat.clone();
      const tine = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.015, len), mat);
      tine.position.set(-0.91 + i * 0.0445, 0.632, -0.4 + len / 2);
      tine.userData = { baseY: 0.632 };
      box.add(tine);
      tines.push(tine);
    }

    // Subtle pearl-and-brass pedestal + glazed porcelain white-cat ballerina
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.055, 28), brassMat);
    pedestal.position.set(0.7, 0.54, 0.08);
    const pearlRing = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 24), porcelainWhite);
    pearlRing.position.set(0.7, 0.57, 0.08);
    box.add(pedestal, pearlRing);

    ballerina = new THREE.Group();
    ballerina.position.set(0.7, 0.58, 0.08);
    ballerina.scale.setScalar(0.56); // Rises gracefully when lid opens, tucks cleanly when lid closes!

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 10), brassMat);
    stem.position.y = 0.11;
    // Ruffled 2-tier pink tutu skirt
    const tutuLower = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.14, 24), porcelainPink);
    tutuLower.position.y = 0.24;
    tutuLower.castShadow = true;
    const tutuUpper = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.12, 20), porcelainWhite);
    tutuUpper.position.y = 0.29;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.085, 0.22, 16), porcelainPink);
    torso.position.y = 0.37;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 22, 18), porcelainWhite);
    head.position.y = 0.54;
    head.castShadow = true;
    const earGeo = new THREE.ConeGeometry(0.044, 0.09, 12);
    const earL = new THREE.Mesh(earGeo, porcelainWhite);
    earL.position.set(-0.078, 0.64, 0);
    earL.rotation.z = 0.28;
    const earR = new THREE.Mesh(earGeo, porcelainWhite);
    earR.position.set(0.078, 0.64, 0);
    earR.rotation.z = -0.28;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), new THREE.MeshStandardMaterial({ color: 0xe87c96, roughness: 0.3 }));
    nose.position.set(0, 0.53, 0.116);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x2a2220, roughness: 0.2 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), eyeMat);
    eyeL.position.set(-0.042, 0.555, 0.106);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), eyeMat);
    eyeR.position.set(0.042, 0.555, 0.106);
    const bow = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), new THREE.MeshStandardMaterial({ color: 0xc84231, roughness: 0.35 }));
    bow.position.set(0.065, 0.62, 0.045);

    ballerina.add(stem, tutuLower, tutuUpper, torso, head, earL, earR, nose, eyeL, eyeR, bow);
    box.add(ballerina);

    // Ornate brass crank on the right side
    crankGroup = new THREE.Group();
    crankGroup.position.set(1.26, 0.12, 0.1);
    const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 20), brassMat);
    rosette.rotation.z = Math.PI / 2;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.28, 14), brassMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 0.14;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.5, 0.065), brassMat);
    arm.position.set(0.28, 0.22, 0);
    const knobPin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12), brassMat);
    knobPin.rotation.z = Math.PI / 2;
    knobPin.position.set(0.39, 0.44, 0);
    const woodKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.24, 18), darkWoodMat);
    woodKnob.rotation.z = Math.PI / 2;
    woodKnob.position.set(0.49, 0.44, 0);
    crankGroup.add(rosette, shaft, arm, knobPin, woodKnob);
    box.add(crankGroup);

    // Soft radial-gradient golden bokeh sparkles (only drift upward while playing)
    const bokehTex = makeBokehTexture();
    for (let i = 0; i < 18; i++) {
      const spMat = new THREE.SpriteMaterial({
        map: bokehTex, transparent: true, opacity: 0.78, depthWrite: false, blending: THREE.AdditiveBlending
      });
      const sp = new THREE.Sprite(spMat);
      const sz = 0.09 + Math.random() * 0.1;
      sp.scale.set(sz, sz, 1);
      sp.position.set((Math.random() - 0.5) * 1.9, 0.65 + Math.random() * 1.1, (Math.random() - 0.5) * 1.2);
      sp.userData = { speed: 0.004 + Math.random() * 0.005, phase: Math.random() * 6.28 };
      sp.visible = false;
      sparkles.push(sp);
      box.add(sp);
    }

    // Dragging on the right edge cranks the brass handle & plays/winds
    let cranking = false, lastY = 0;
    renderer.domElement.addEventListener('pointerdown', (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (e.clientX - rect.left > rect.width * 0.66) {
        cranking = true;
        lastY = e.clientY;
        controls.enabled = false;
        if (activeTab === 'mp3' && audio.paused) togglePlay(true);
      }
    });
    window.addEventListener('pointermove', (e) => {
      if (!cranking) return;
      const dy = e.clientY - lastY;
      lastY = e.clientY;
      crankAngle += dy * 0.09;
      if (activeTab === 'mp3' && audio.paused) togglePlay(true);
    });
    window.addEventListener('pointerup', () => {
      if (cranking) { cranking = false; controls.enabled = true; }
    });

    window.addEventListener('resize', handleResize);
    startLoop();
  }

  function animate(t = 0) {
    if (!isModalOpen) { rafId = null; return; }
    rafId = requestAnimationFrame(animate);

    const isSpotifyPlaying = activeTab === 'spotify' && !!currentSpotifyUrl;
    const playing = !audio.paused || isSpotifyPlaying;
    const targetLid = playing ? -1.46 : -0.015;
    lidPivot.rotation.x += (targetLid - lidPivot.rotation.x) * (reducedMotion ? 0.25 : 0.075);

    // Stay arm + ballerina rise gracefully as the lid opens (so ballerina NEVER pokes through closed lid!)
    const openRatio = Math.min(1, Math.max(0, -lidPivot.rotation.x / 1.46));
    stayArm.scale.y = 0.25 + openRatio * 0.85;
    stayArm.visible = openRatio > 0.12;
    ballerina.position.y = 0.34 + openRatio * 0.24;
    ballerina.visible = openRatio > 0.06;

    if (playing && !reducedMotion) {
      cylinderGroup.rotation.x += 0.022;
      ballerina.rotation.y += 0.026;
      crankAngle += 0.032;
    }
    crankGroup.rotation.x = crankAngle;

    if (analyser && !audio.paused) {
      analyser.getByteFrequencyData(freqData);
      tines.forEach((tn, idx) => {
        const v = (freqData[idx % freqData.length] || 0) / 255;
        tn.material.emissive.setRGB(v * 0.85, v * 0.62, v * 0.22);
        tn.position.y = tn.userData.baseY + v * 0.018;
      });
    } else if (isSpotifyPlaying && !reducedMotion) {
      // Rhythmic fallback pluck animation when using Spotify iframe
      tines.forEach((tn, idx) => {
        const wave = Math.max(0, Math.sin(t * 0.006 + idx * 0.65) - 0.65) * 2.5;
        tn.material.emissive.setRGB(wave * 0.7, wave * 0.5, wave * 0.18);
        tn.position.y = tn.userData.baseY + wave * 0.012;
      });
    } else {
      tines.forEach(tn => {
        tn.material.emissive.setRGB(0, 0, 0);
        tn.position.y = tn.userData.baseY;
      });
    }

    sparkles.forEach((sp) => {
      sp.visible = playing && !reducedMotion;
      if (!sp.visible) return;
      sp.position.y += sp.userData.speed;
      sp.position.x += Math.sin(t * 0.002 + sp.userData.phase) * 0.0022;
      sp.material.opacity = Math.max(0, 0.85 * (1 - (sp.position.y - 0.65) / 1.45));
      if (sp.position.y > 2.05) sp.position.y = 0.65;
    });

    controls.update();
    renderer.render(scene, camera);
  }

  function startLoop() {
    if (!rafId && isModalOpen && threeReady) rafId = requestAnimationFrame(animate);
  }

  function handleResize() {
    if (!renderer || !camera || !isModalOpen) return;
    const w = canvasWrap.clientWidth || 480;
    const h = canvasWrap.clientHeight || 300;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function selectSong(idx, autoPlay = true) {
    cards.forEach((c, i) => c.classList.toggle('active', i === idx));
    audio.src = SONGS[idx].src;
    seekEl.value = '0';
    if (seekFill) seekFill.style.width = '0%';
    timeEl.textContent = '0:00 / 0:00';
    if (autoPlay) togglePlay(true);
  }

  function togglePlay(forcePlay = null) {
    ensureAnalyser();
    if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
    const shouldPlay = forcePlay !== null ? forcePlay : audio.paused;
    if (shouldPlay) {
      audio.play().catch(() => {});
      playBtn.textContent = 'Pause';
    } else {
      audio.pause();
      playBtn.textContent = 'Play';
    }
  }

  cards.forEach((c, i) => c.addEventListener('click', () => selectSong(i, true)));
  playBtn.addEventListener('click', () => togglePlay());
  muteBtn.addEventListener('click', () => {
    audio.muted = !audio.muted;
    muteBtn.textContent = audio.muted ? 'Muted' : 'Sound';
    if (onMuteChange) onMuteChange(audio.muted);
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    seekEl.value = String(pct);
    if (seekFill) seekFill.style.width = pct + '%';
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    timeEl.textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`;
  });
  audio.addEventListener('ended', () => { playBtn.textContent = 'Play'; });
  seekEl.addEventListener('input', () => {
    const pct = Number(seekEl.value);
    if (seekFill) seekFill.style.width = pct + '%';
    if (audio.duration) audio.currentTime = (pct / 100) * audio.duration;
  });

  openBtn.addEventListener('click', () => {
    isModalOpen = true;
    modal.classList.remove('hidden');
    requestAnimationFrame(setupThree);
  });
  closeBtn.addEventListener('click', () => {
    isModalOpen = false;
    modal.classList.add('hidden');
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && !audio.paused) togglePlay(false);
  });
}
