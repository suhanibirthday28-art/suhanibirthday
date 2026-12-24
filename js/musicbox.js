// Realistic handcrafted 3D Music Box (Three.js) with brass crank, pinned cylinder,
// graduated steel comb, wood-grain varnish, velvet bed, cat ballerina & 3 real MP3s.
import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';

export const SONGS = [
  { id: 'hp', title: 'Harry Potter', sub: "Hedwig's Theme", src: 'asset/music/harrypottersthemesong.mp3' },
  { id: 'jjk', title: 'Jujutsu Kaisen', sub: 'Main Theme', src: 'asset/music/jujutsukaisenthemesong.mp3' },
  { id: 'spy', title: 'Spy x Family', sub: 'Theme Song', src: 'asset/music/spyxfamilythemesong.mp3' }
];

function makeWoodTexture(base = '#6f3b22', streak = '#4f2614', hi = '#8a4c2c') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.04) * 6 + Math.sin(y * 0.13) * 2;
    ctx.fillStyle = (Math.sin(y * 0.09 + wave * 0.1) > 0.2) ? hi : streak;
    ctx.globalAlpha = 0.08 + Math.random() * 0.14;
    ctx.fillRect(0, y, 512, 2 + (Math.random() * 3));
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeNameplateTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 128);
  g.addColorStop(0, '#c89b3c');
  g.addColorStop(0.5, '#f2d98d');
  g.addColorStop(1, '#b6862a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#734f12';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 108);
  ctx.fillStyle = '#472d08';
  ctx.font = 'italic 600 44px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('For Suhani', 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeVelvetTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7c1926';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? '#9c2636' : '#570e18';
    ctx.globalAlpha = 0.25;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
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

  const audio = new Audio();
  audio.preload = 'metadata';
  audio.src = SONGS[0].src;

  let actx = null, analyser = null, freqData = null, sourceNode = null;
  let threeReady = false;
  let scene, camera, renderer, controls, lidPivot, cylinderGroup, ballerina, crankGroup;
  let tines = [], sparkles = [];
  let crankAngle = 0;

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
      return;
    }
    threeReady = true;
    const w = canvasWrap.clientWidth || 460;
    const h = canvasWrap.clientHeight || 300;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    camera.position.set(2.35, 3.05, 6.2);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    canvasWrap.appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 9.0;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0.08, 0.42, 0);

    // Warm studio lighting
    scene.add(new THREE.HemisphereLight(0xfff7ea, 0x80604a, 0.9));
    const key = new THREE.DirectionalLight(0xfff0d4, 1.9);
    key.position.set(3.2, 5.2, 3.8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffd6e0, 0.75);
    rim.position.set(-3.5, 2.5, -2.5);
    scene.add(rim);
    const warmInside = new THREE.PointLight(0xffd99c, 0.9, 5);
    warmInside.position.set(0, 1.2, 0.2);
    scene.add(warmInside);

    const woodTex = makeWoodTexture();
    const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.32, metalness: 0.08 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture('#4c2614', '#33170b', '#63321b'), roughness: 0.36, metalness: 0.08 });
    const velvetMat = new THREE.MeshStandardMaterial({ map: makeVelvetTexture(), roughness: 0.95, metalness: 0 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xdfba5b, roughness: 0.22, metalness: 0.92 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e6ec, roughness: 0.16, metalness: 0.95 });

    // Grounded shadow plane
    const floor = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.ShadowMaterial({ opacity: 0.16 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.52;
    floor.receiveShadow = true;
    scene.add(floor);

    const box = new THREE.Group();
    scene.add(box);

    // 4 tiny brass feet
    for (const fx of [-1.05, 1.05]) {
      for (const fz of [-0.7, 0.7]) {
        const foot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), brassMat);
        foot.scale.set(1.15, 0.75, 1.15);
        foot.position.set(fx, -0.46, fz);
        foot.castShadow = true;
        box.add(foot);
      }
    }

    // Main hollow-feel body (walls around velvet cavity)
    const bottom = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.24, 1.8), darkWoodMat);
    bottom.position.y = -0.32;
    bottom.castShadow = true;
    bottom.receiveShadow = true;
    box.add(bottom);

    const wallF = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.88, 0.14), woodMat);
    wallF.position.set(0, 0.24, 0.83);
    wallF.castShadow = true;
    box.add(wallF);

    const wallB = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.88, 0.14), woodMat);
    wallB.position.set(0, 0.24, -0.83);
    wallB.castShadow = true;
    box.add(wallB);

    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 1.54), woodMat);
    wallL.position.set(-1.18, 0.24, 0);
    wallL.castShadow = true;
    box.add(wallL);

    const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 1.54), woodMat);
    wallR.position.set(1.18, 0.24, 0);
    wallR.castShadow = true;
    box.add(wallR);

    // Decorative brass trim band around middle
    const trimBand = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.045, 1.84), brassMat);
    trimBand.position.y = -0.19;
    box.add(trimBand);
    const lipTrim = new THREE.Mesh(new THREE.BoxGeometry(2.53, 0.03, 1.83), brassMat);
    lipTrim.position.y = 0.67;
    box.add(lipTrim);

    // Engraved brass nameplate on front
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(1.12, 0.28),
      new THREE.MeshStandardMaterial({ map: makeNameplateTexture(), roughness: 0.28, metalness: 0.72 })
    );
    plate.position.set(0, 0.22, 0.905);
    box.add(plate);

    // Front brass clasp base
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.05), brassMat);
    clasp.position.set(0, 0.57, 0.91);
    box.add(clasp);

    // Brass back hinges
    for (const hx of [-0.7, 0.7]) {
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 12), brassMat);
      hinge.rotation.z = Math.PI / 2;
      hinge.position.set(hx, 0.68, -0.905);
      box.add(hinge);
    }

    // Velvet interior bed & inner walls
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.42, 1.54), velvetMat);
    bed.position.y = 0.02;
    bed.receiveShadow = true;
    box.add(bed);

    // Hinged domed lid (sits cleanly ABOVE ballerina head when closed!)
    lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.69, -0.9);
    const lidMain = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 1.8), woodMat);
    lidMain.position.set(0, 0.08, 0.9);
    lidMain.castShadow = true;
    const lidCrown = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.07, 1.6), darkWoodMat);
    lidCrown.position.set(0, 0.19, 0.9);
    const lidVeneer = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.015, 1.44), new THREE.MeshStandardMaterial({ map: makeNameplateTexture(), roughness: 0.3, metalness: 0.5 }));
    lidVeneer.position.set(0, 0.23, 0.9);
    const lidVelvet = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 1.52), velvetMat);
    lidVelvet.rotation.x = Math.PI / 2;
    lidVelvet.position.set(0, -0.002, 0.9);
    lidPivot.add(lidMain, lidCrown, lidVeneer, lidVelvet);
    box.add(lidPivot);

    // Mechanism plate (left side)
    const mechPlate = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.05, 1.12), new THREE.MeshStandardMaterial({ color: 0xb99652, roughness: 0.35, metalness: 0.78 }));
    mechPlate.position.set(-0.42, 0.25, 0.02);
    box.add(mechPlate);

    // Rotating pinned brass cylinder
    cylinderGroup = new THREE.Group();
    cylinderGroup.position.set(-0.42, 0.43, 0.16);
    const cylMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.98, 28), brassMat);
    cylMesh.rotation.z = Math.PI / 2;
    cylMesh.castShadow = true;
    cylinderGroup.add(cylMesh);
    // Side gears / end caps
    for (const gx of [-0.51, 0.51]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 18), brassMat);
      cap.rotation.z = Math.PI / 2;
      cap.position.x = gx;
      cylinderGroup.add(cap);
    }
    // 55 tiny real pins around the cylinder
    const pinGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.045, 6);
    for (let i = 0; i < 55; i++) {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const px = -0.44 + (i / 54) * 0.88;
      const pin = new THREE.Mesh(pinGeo, steelMat);
      pin.position.set(px, Math.sin(angle) * 0.175, Math.cos(angle) * 0.175);
      pin.rotation.x = Math.PI / 2 - angle;
      cylinderGroup.add(pin);
    }
    box.add(cylinderGroup);

    // Graduated 22-tine steel comb
    const combBase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.07, 0.18), new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.4, metalness: 0.8 }));
    combBase.position.set(-0.42, 0.31, -0.42);
    box.add(combBase);
    for (let i = 0; i < 22; i++) {
      const len = 0.46 - (i / 22) * 0.14;
      const mat = steelMat.clone();
      const tine = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.016, len), mat);
      tine.position.set(-0.89 + i * 0.0445, 0.35, -0.42 + len / 2);
      box.add(tine);
      tines.push(tine);
    }

    // Golden pedestal + porcelain white-cat ballerina (right side)
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.06, 28), brassMat);
    pedestal.position.set(0.66, 0.25, 0.08);
    box.add(pedestal);

    ballerina = new THREE.Group();
    ballerina.position.set(0.66, 0.28, 0.08);
    ballerina.scale.setScalar(0.56);
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf4a8bc, roughness: 0.4 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfffaf6, roughness: 0.3 });
    const tutu = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 20), pinkMat);
    tutu.position.y = 0.26;
    tutu.castShadow = true;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.26, 14), pinkMat);
    torso.position.y = 0.34;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 10), brassMat);
    stem.position.y = 0.11;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 18), whiteMat);
    head.position.y = 0.54;
    head.castShadow = true;
    const earGeo = new THREE.ConeGeometry(0.045, 0.09, 10);
    const earL = new THREE.Mesh(earGeo, whiteMat);
    earL.position.set(-0.075, 0.64, 0);
    earL.rotation.z = 0.28;
    const earR = new THREE.Mesh(earGeo, whiteMat);
    earR.position.set(0.075, 0.64, 0);
    earR.rotation.z = -0.28;
    const bow = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), new THREE.MeshStandardMaterial({ color: 0xc84231 }));
    bow.position.set(0.06, 0.62, 0.04);
    ballerina.add(stem, tutu, torso, head, earL, earR, bow);
    box.add(ballerina);

    // Ornate curved brass crank on the right side
    crankGroup = new THREE.Group();
    crankGroup.position.set(1.26, 0.05, 0.1);
    const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 18), brassMat);
    rosette.rotation.z = Math.PI / 2;
    crankGroup.add(rosette);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.28, 12), brassMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 0.14;
    crankGroup.add(shaft);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.065), brassMat);
    arm.position.set(0.28, 0.22, 0);
    crankGroup.add(arm);
    const knobPin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10), brassMat);
    knobPin.rotation.z = Math.PI / 2;
    knobPin.position.set(0.39, 0.44, 0);
    crankGroup.add(knobPin);
    const woodKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.24, 16), darkWoodMat);
    woodKnob.rotation.z = Math.PI / 2;
    woodKnob.position.set(0.49, 0.44, 0);
    crankGroup.add(woodKnob);
    box.add(crankGroup);

    // Subtle floating golden dust particles when playing
    const spGeo = new THREE.SphereGeometry(0.018, 6, 6);
    const spMat = new THREE.MeshBasicMaterial({ color: 0xf7d87c, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(spGeo, spMat.clone());
      m.position.set((Math.random() - 0.5) * 1.9, 0.5 + Math.random() * 1.1, (Math.random() - 0.5) * 1.2);
      m.userData = { speed: 0.004 + Math.random() * 0.006, phase: Math.random() * 6.28 };
      sparkles.push(m);
      box.add(m);
    }

    // Dragging on the right edge cranks the handle & plays music
    let cranking = false, lastY = 0;
    renderer.domElement.addEventListener('pointerdown', (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (e.clientX - rect.left > rect.width * 0.65) {
        cranking = true;
        lastY = e.clientY;
        controls.enabled = false;
        if (audio.paused) togglePlay(true);
      }
    });
    window.addEventListener('pointermove', (e) => {
      if (!cranking) return;
      const dy = e.clientY - lastY;
      lastY = e.clientY;
      crankAngle += dy * 0.09;
      if (audio.paused) togglePlay(true);
    });
    window.addEventListener('pointerup', () => {
      if (cranking) { cranking = false; controls.enabled = true; }
    });

    function animate(t = 0) {
      requestAnimationFrame(animate);
      const playing = !audio.paused;
      const targetLid = playing ? -1.48 : -0.02;
      lidPivot.rotation.x += (targetLid - lidPivot.rotation.x) * 0.07;

      if (playing) {
        cylinderGroup.rotation.x += 0.022;
        ballerina.rotation.y += 0.026;
        crankAngle += 0.032;
      }
      crankGroup.rotation.x = crankAngle;

      if (analyser && playing) {
        analyser.getByteFrequencyData(freqData);
        tines.forEach((tn, idx) => {
          const v = (freqData[idx % freqData.length] || 0) / 255;
          tn.material.emissive.setRGB(v * 0.85, v * 0.62, v * 0.22);
          tn.position.y = 0.35 + v * 0.018;
        });
      }

      sparkles.forEach((sp) => {
        sp.visible = playing;
        if (!playing) return;
        sp.position.y += sp.userData.speed;
        sp.position.x += Math.sin(t * 0.002 + sp.userData.phase) * 0.002;
        if (sp.position.y > 1.85) sp.position.y = 0.45;
      });

      controls.update();
      renderer.render(scene, camera);
    }
    animate();
    window.addEventListener('resize', handleResize);
  }

  function handleResize() {
    if (!renderer || !camera) return;
    const w = canvasWrap.clientWidth || 460;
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
    modal.classList.remove('hidden');
    requestAnimationFrame(setupThree);
  });
  closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && !audio.paused) togglePlay(false);
  });
}
