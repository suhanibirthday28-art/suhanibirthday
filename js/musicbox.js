// 3D Music Box (Three.js) playing the 3 real MP3s in asset/music/
import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';

export const SONGS = [
  { id: 'hp', title: "Harry Potter", sub: "Hedwig's Theme", src: 'asset/music/harrypottersthemesong.mp3' },
  { id: 'jjk', title: "Jujutsu Kaisen", sub: "Main Theme", src: 'asset/music/jujutsukaisenthemesong.mp3' },
  { id: 'spy', title: "Spy x Family", sub: "Theme Song", src: 'asset/music/spyxfamilythemesong.mp3' }
];

export function initMusicBox(onMuteChange) {
  const modal = document.getElementById('mboxModal');
  const openBtn = document.getElementById('musicBtn');
  const closeBtn = document.getElementById('mboxClose');
  const playBtn = document.getElementById('mboxPlay');
  const muteBtn = document.getElementById('mboxMute');
  const seekEl = document.getElementById('mboxSeek');
  const timeEl = document.getElementById('mboxTime');
  const canvasWrap = document.getElementById('mboxCanvasWrap');
  const cards = [...document.querySelectorAll('.song-card')];

  let currentIdx = 0;
  const audio = new Audio();
  audio.preload = 'metadata';
  audio.src = SONGS[0].src;

  let actx = null, analyser = null, freqData = null, sourceNode = null;
  let threeReady = false;
  let scene, camera, renderer, controls, lidPivot, cylinder, ballerina, crankGroup, tines = [];
  let isOpen = false;
  let crankAngle = 0;
  let crankActivity = 0; // > 0 while cranking or playing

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
    if (threeReady) return;
    threeReady = true;
    const w = canvasWrap.clientWidth || 320;
    const h = canvasWrap.clientHeight || 240;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.set(0, 2.8, 4.4);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    canvasWrap.appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 7;
    controls.maxPolarAngle = Math.PI * 0.48;

    scene.add(new THREE.AmbientLight(0xfff5e4, 0.9));
    const key = new THREE.DirectionalLight(0xffe7c2, 1.4);
    key.position.set(3, 5, 4);
    scene.add(key);

    const wood = new THREE.MeshStandardMaterial({ color: 0x7c3f23, roughness: 0.45, metalness: 0.1 });
    const velvet = new THREE.MeshStandardMaterial({ color: 0x9b1b1b, roughness: 0.9 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 0.85 });
    const steel = new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.2, metalness: 0.9 });

    // Base box
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 1.7), wood);
    scene.add(base);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, 1.45), velvet);
    bed.position.y = 0.38;
    scene.add(bed);

    // Hinged lid
    lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.4, -0.85);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 1.7), wood);
    lid.position.set(0, 0.09, 0.85);
    lidPivot.add(lid);
    scene.add(lidPivot);

    // Brass cylinder
    cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.1, 20), brass);
    cylinder.rotation.z = Math.PI / 2;
    cylinder.position.set(-0.35, 0.56, 0.1);
    scene.add(cylinder);

    // 24 Steel comb tines
    for (let i = 0; i < 24; i++) {
      const mat = steel.clone();
      const tine = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.02, 0.45), mat);
      tine.position.set(-0.85 + i * 0.044, 0.52, -0.32);
      scene.add(tine);
      tines.push(tine);
    }

    // Cat ballerina figurine
    ballerina = new THREE.Group();
    ballerina.position.set(0.65, 0.45, 0.1);
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 12), new THREE.MeshStandardMaterial({ color: 0xf3a6c0 }));
    body.position.y = 0.21;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    head.position.y = 0.48;
    ballerina.add(body, head);
    scene.add(ballerina);

    // Brass crank on the right side
    crankGroup = new THREE.Group();
    crankGroup.position.set(1.22, 0.05, 0);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.32, 12), brass);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 0.14;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.06), brass);
    arm.position.set(0.3, 0.2, 0);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), brass);
    knob.position.set(0.38, 0.42, 0);
    crankGroup.add(shaft, arm, knob);
    scene.add(crankGroup);

    // Dragging on the right side of the canvas cranks the music box
    let cranking = false, lastY = 0;
    renderer.domElement.addEventListener('pointerdown', (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (e.clientX - rect.left > rect.width * 0.62) {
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
      crankAngle += dy * 0.08;
      crankActivity = 25;
      if (audio.paused) togglePlay(true);
    });
    window.addEventListener('pointerup', () => {
      if (cranking) {
        cranking = false;
        controls.enabled = true;
      }
    });

    function animate() {
      requestAnimationFrame(animate);
      const playing = !audio.paused;
      const targetLid = playing ? -1.45 : -0.15;
      lidPivot.rotation.x += (targetLid - lidPivot.rotation.x) * 0.08;

      if (playing) {
        cylinder.rotation.x += 0.025;
        ballerina.rotation.y += 0.035;
        crankAngle += 0.04;
      } else if (crankActivity > 0) {
        crankActivity--;
      }
      crankGroup.rotation.x = crankAngle;

      if (analyser && playing) {
        analyser.getByteFrequencyData(freqData);
        tines.forEach((t, idx) => {
          const v = (freqData[idx % freqData.length] || 0) / 255;
          t.material.emissive.setRGB(v * 0.9, v * 0.65, v * 0.2);
          t.position.y = 0.52 + v * 0.025;
        });
      }
      controls.update();
      renderer.render(scene, camera);
    }
    animate();
  }

  function selectSong(idx, autoPlay = true) {
    currentIdx = idx;
    cards.forEach((c, i) => c.classList.toggle('active', i === idx));
    audio.src = SONGS[idx].src;
    if (autoPlay) togglePlay(true);
  }

  function togglePlay(forcePlay = null) {
    ensureAnalyser();
    if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
    const shouldPlay = forcePlay !== null ? forcePlay : audio.paused;
    if (shouldPlay) {
      audio.play().catch(() => {});
      playBtn.textContent = '⏸ Pause';
    } else {
      audio.pause();
      playBtn.textContent = '▶ Play';
    }
  }

  cards.forEach((c, i) => c.addEventListener('click', () => selectSong(i, true)));
  playBtn.addEventListener('click', () => togglePlay());
  muteBtn.addEventListener('click', () => {
    audio.muted = !audio.muted;
    muteBtn.textContent = audio.muted ? '🔇 Muted' : '🔊 Sound';
    if (onMuteChange) onMuteChange(audio.muted);
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    seekEl.value = String((audio.currentTime / audio.duration) * 100);
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    timeEl.textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`;
  });
  audio.addEventListener('ended', () => {
    playBtn.textContent = '▶ Play';
  });
  seekEl.addEventListener('input', () => {
    if (audio.duration) audio.currentTime = (Number(seekEl.value) / 100) * audio.duration;
  });

  openBtn.addEventListener('click', () => {
    isOpen = true;
    modal.classList.remove('hidden');
    setupThree();
  });
  closeBtn.addEventListener('click', () => {
    isOpen = false;
    modal.classList.add('hidden');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && !audio.paused) togglePlay(false);
  });
}
