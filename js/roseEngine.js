import * as THREE from "three";
import { THEMES, getPhrasesForName } from "./data.js";

const STAGES = [
  { key: "bud",   start: 0,  end: 13 },
  { key: "stem",  start: 13, end: 24 },
  { key: "bloom", start: 24, end: 41 },
  { key: "read",  start: 41, end: 60 },
  { key: "love",  start: 60, end: 84 }
];

export class RoseEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.cb = callbacks;

    this.timeline = 0;
    this.speed = 0.7; // Ultra-smooth slow cinematic default
    this.paused = false;
    this.manualOrbit = false;
    this.currentStage = "bud";
    this.readIndex = -1;

    this.themeKey = "crimson";
    this.name = "Aradhya Sahu";
    this.phrases = getPhrasesForName(this.name);
    this.totalInstances = 0;

    // Camera spherical controls for smooth manual orbit & pinch zoom
    this.camTarget = new THREE.Vector3(0, -0.35, 0);
    this.camPos = new THREE.Vector3(0, 1.2, 6.2);
    this.userYaw = 0;
    this.userPitch = 0.28;
    this.userDist = 6.2;

    this.initScene();
    this.buildTextAtlas();
    this.buildBotanicalRose();
    this.buildAmbientMagic();
    this.bindInteraction();
    this.resize();
    this.startLoop();
  }

  initScene() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(new THREE.Color(THEMES[this.themeKey].bg), 1);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(THEMES[this.themeKey].bg, 0.042);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.08, 90);
    this.camera.position.copy(this.camPos);

    this.roseGroup = new THREE.Group();
    this.scene.add(this.roseGroup);

    window.addEventListener("resize", () => this.resize());
  }

  // Generate crisp 2048x2048 multi-script Text Atlas dynamically for ANY name
  buildTextAtlas() {
    const cols = 4;
    const rows = 16;
    const size = 2048;
    const cellW = size / cols;
    const cellH = size / rows;

    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, size, size);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const fonts = [
      '600 44px "Cormorant Garamond", "Noto Sans Devanagari", serif',
      'italic 600 44px "Cormorant Garamond", "Noto Sans Devanagari", serif',
      '500 38px "JetBrains Mono", "Noto Sans Devanagari", monospace',
      '400 46px "Noto Sans Devanagari", Georgia, serif'
    ];

    const list = this.phrases;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const idx = (r * cols + col) % list.length;
        const phrase = list[idx].text;
        const cx = col * cellW + cellW * 0.5;
        const cy = r * cellH + cellH * 0.5;

        ctx.font = fonts[(r + col) % fonts.length];
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "rgba(255,255,255,0.45)";
        ctx.shadowBlur = 4;
        ctx.fillText(phrase, cx, cy, cellW - 26);
      }
    }

    if (this.atlasTex) this.atlasTex.dispose();
    this.atlasTex = new THREE.CanvasTexture(c);
    this.atlasTex.minFilter = THREE.LinearMipmapLinearFilter;
    this.atlasTex.magFilter = THREE.LinearFilter;
    this.atlasTex.anisotropy = 4;
    this.atlasTex.needsUpdate = true;

    if (this.roseMat) {
      this.roseMat.uniforms.uAtlas.value = this.atlasTex;
    }
  }

  // True Botanical 3D Rose Surface Evaluator (Bud & Bloom dual-state!)
  evalPetalPoint(petalIdx, totalPetals, u, v, isBloom) {
    const layer = petalIdx / (totalPetals - 1); // 0 = inner bud core, 1 = outer petals
    const goldenAngle = 2.399963229728653;
    const baseAngle = petalIdx * goldenAngle;

    // Rose petal width profile (heart/spoon shaped, narrow at base, full rounded upper lobe)
    const widthProfile = Math.sin(Math.pow(v, 0.72) * Math.PI) * (0.42 + 0.58 * Math.min(1, v / 0.35));
    const topNotch = 1.0 - 0.055 * Math.exp(-u * u * 10.0) * Math.max(0, (v - 0.68) / 0.32);

    const petalW = (0.46 + 1.08 * Math.pow(layer, 0.72)) * widthProfile;
    const petalH = (1.18 + 1.05 * Math.pow(layer, 0.58)) * topNotch;

    // Cup wrapping angle across petal width u in [-1, 1]
    const cupAngle = u * (isBloom ? (0.78 - 0.22 * layer) : 0.92);
    const radialBase = isBloom
      ? (0.08 + 0.62 * Math.pow(layer, 0.85))
      : (0.06 + 0.44 * Math.pow(layer, 0.85));

    // Opening tilt angle from vertical
    const tilt = isBloom
      ? (0.14 + 1.34 * Math.pow(layer, 1.12))
      : (0.04 + 0.24 * Math.pow(layer, 1.05));

    // Tip outward recurve (signature rose petal curl!)
    const tipZone = Math.max(0, (v - 0.52) / 0.48);
    const curl = isBloom
      ? Math.pow(tipZone, 2.0) * (0.16 + 0.62 * layer)
      : -Math.pow(tipZone, 1.8) * (0.18 * (1.0 - 0.4 * layer)); // curves gently inward when bud!

    // Organic edge wave
    const ruffle = Math.sin(u * Math.PI * 1.5 + petalIdx * 1.7) * 0.065 * v * (isBloom ? layer : 0.25);

    const localAngle = baseAngle + cupAngle;
    const distFromStem = radialBase + Math.sin(tilt + curl) * (v * petalH) + ruffle;
    const cupIndent = (1.0 - Math.cos(cupAngle)) * petalW * 0.22;

    const r = Math.max(0.03, distFromStem - cupIndent);
    const y = Math.cos(tilt + curl * 0.75) * (v * petalH) - Math.pow(layer, 1.4) * (isBloom ? 0.22 : 0.06);

    const x = Math.cos(localAngle) * r;
    const z = Math.sin(localAngle) * r;

    return new THREE.Vector3(x, y, z);
  }

  evalSepalPoint(sepalIdx, u, v, isBloom) {
    const angle = (sepalIdx / 5) * Math.PI * 2 + 0.3;
    const taper = Math.pow(1.0 - v, 0.85) * Math.sin(Math.min(1, v * 3.5) * Math.PI * 0.5);
    const halfW = 0.28 * taper;

    const rBud = 0.34 + 0.26 * Math.sin(v * Math.PI * 0.8) + v * 0.18;
    const yBud = -0.14 + v * 1.25 - Math.pow(v, 2.2) * 0.22;

    const rBloom = 0.34 + v * 1.55;
    const yBloom = -0.16 + Math.sin(v * Math.PI * 0.75) * 0.28 - Math.pow(v, 2.0) * 0.46;

    const r = isBloom ? rBloom : rBud;
    const y = isBloom ? yBloom : yBud;
    const sideAngle = angle + u * (halfW / Math.max(0.22, r));

    return new THREE.Vector3(Math.cos(sideAngle) * r, y, Math.sin(sideAngle) * r);
  }

  evalStemCenter(t) {
    // t in [0, 1] from calyx (y = -0.15) to bottom (y = -3.85)
    const y = -0.15 - t * 3.7;
    const x = Math.sin(t * 2.3) * 0.18;
    const z = Math.cos(t * 1.8) * 0.08 - 0.08;
    return new THREE.Vector3(x, y, z);
  }

  evalLeafPoint(side, u, v) {
    // side: -1 (left higher), +1 (right lower)
    const attachT = side === -1 ? 0.42 : 0.58;
    const base = this.evalStemCenter(attachT);

    const leafLen = side === -1 ? 1.55 : 1.42;
    const serration = 1.0 + 0.07 * Math.sin(v * Math.PI * 7.0);
    const widthShape = Math.sin(Math.pow(v, 0.75) * Math.PI) * 0.54 * serration;

    const along = v * leafLen;
    const across = u * widthShape;

    // Gentle arch + V-fold along midrib
    const archY = Math.sin(v * Math.PI * 0.8) * 0.32 - Math.pow(v, 1.9) * 0.56 + (side === -1 ? 0.14 : -0.05);
    const foldY = Math.abs(u) * 0.08 * Math.sin(v * Math.PI);

    const yaw = side === -1 ? Math.PI * 0.92 : -0.12;
    const cosA = Math.cos(yaw);
    const sinA = Math.sin(yaw);

    const lx = along * cosA - across * sinA;
    const lz = along * sinA + across * cosA + Math.sin(v * Math.PI) * (side * 0.18);
    const ly = archY + foldY;

    return new THREE.Vector3(base.x + lx, base.y + ly, base.z + lz);
  }

  // Compute orientation quaternion aligned tangent to surface
  computeSurfaceQuat(p, pU, pV) {
    const tU = new THREE.Vector3().subVectors(pU, p).normalize();
    const tV = new THREE.Vector3().subVectors(pV, p).normalize();
    const n = new THREE.Vector3().crossVectors(tU, tV).normalize();
    if (n.lengthSq() < 0.0001) n.set(0, 0, 1);
    const orthoV = new THREE.Vector3().crossVectors(n, tU).normalize();
    const m = new THREE.Matrix4().makeBasis(tU, orthoV, n);
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }

  buildBotanicalRose() {
    if (this.roseMesh) {
      this.roseGroup.remove(this.roseMesh);
      this.roseMesh.geometry.dispose();
      this.roseMat.dispose();
    }

    const instances = [];
    const totalPetals = 42;
    const eps = 0.015;

    // 1. 42 Sculpted Rose Petals (~12,100 text strokes)
    for (let p = 0; p < totalPetals; p++) {
      const layer = p / (totalPetals - 1);
      const rows = Math.round(13 + layer * 10);
      const cols = Math.round(10 + layer * 9);

      for (let r = 0; r < rows; r++) {
        const v = 0.06 + (r / (rows - 1)) * 0.91;
        for (let c = 0; c < cols; c++) {
          const jitterU = (Math.random() - 0.5) * 0.11;
          const jitterV = (Math.random() - 0.5) * 0.035;
          const u = Math.max(-0.96, Math.min(0.96, -0.92 + (c / (cols - 1)) * 1.84 + jitterU));
          const vv = Math.max(0.04, Math.min(0.98, v + jitterV));

          const budP = this.evalPetalPoint(p, totalPetals, u, vv, false);
          const budU = this.evalPetalPoint(p, totalPetals, u + eps, vv, false);
          const budV = this.evalPetalPoint(p, totalPetals, u, vv + eps, false);
          const budQ = this.computeSurfaceQuat(budP, budU, budV);

          const bloomP = this.evalPetalPoint(p, totalPetals, u, vv, true);
          const bloomU = this.evalPetalPoint(p, totalPetals, u + eps, vv, true);
          const bloomV = this.evalPetalPoint(p, totalPetals, u, vv + eps, true);
          const bloomQ = this.computeSurfaceQuat(bloomP, bloomU, bloomV);

          const scaleW = 0.24 + layer * 0.19 + Math.random() * 0.06;
          const scaleH = 0.056 + layer * 0.024;

          instances.push({
            budP, budQ, bloomP, bloomQ,
            scale: [scaleW, scaleH],
            partType: 0, // Petal
            layer,
            tipV: vv,
            delay: (1.0 - layer) * 0.52 + vv * 0.12 // Outer petals unfurl FIRST -> inner!
          });
        }
      }
    }

    // 2. Curved Botanical Stem (~2,100 text strokes)
    const stemCount = 2100;
    for (let i = 0; i < stemCount; i++) {
      const t = Math.random();
      const ang = Math.random() * Math.PI * 2;
      const rad = (0.145 - Math.sin(t * Math.PI) * 0.032) + (Math.random() - 0.5) * 0.014;
      const c0 = this.evalStemCenter(t);
      const c1 = this.evalStemCenter(Math.min(1, t + 0.01));
      const p = new THREE.Vector3(c0.x + Math.cos(ang) * rad, c0.y, c0.z + Math.sin(ang) * rad);
      const pU = new THREE.Vector3(c0.x + Math.cos(ang + 0.1) * rad, c0.y, c0.z + Math.sin(ang + 0.1) * rad);
      const pV = new THREE.Vector3(c1.x + Math.cos(ang) * rad, c1.y, c1.z + Math.sin(ang) * rad);
      const q = this.computeSurfaceQuat(p, pU, pV);

      instances.push({
        budP: p, budQ: q, bloomP: p, bloomQ: q,
        scale: [0.19 + Math.random() * 0.06, 0.048],
        partType: 1, // Stem
        layer: t,
        tipV: 0.3 + Math.random() * 0.4,
        delay: t * 0.65
      });
    }

    // 3. Plump Calyx / Receptacle (~700 strokes)
    for (let i = 0; i < 700; i++) {
      const t = Math.random();
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.14 + Math.sin(t * Math.PI * 0.85) * 0.28;
      const y = -0.34 + t * 0.46;
      const p = new THREE.Vector3(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
      const pU = new THREE.Vector3(Math.cos(ang + 0.1) * rad, y, Math.sin(ang + 0.1) * rad);
      const pV = new THREE.Vector3(Math.cos(ang) * (rad + 0.01), y + 0.05, Math.sin(ang) * (rad + 0.01));
      const q = this.computeSurfaceQuat(p, pU, pV);

      instances.push({
        budP: p, budQ: q, bloomP: p, bloomQ: q,
        scale: [0.22, 0.052],
        partType: 1,
        layer: 0.15,
        tipV: t,
        delay: 0.08 + t * 0.15
      });
    }

    // 4. 5 Graceful Arching Sepals (~1,250 strokes)
    for (let s = 0; s < 5; s++) {
      for (let i = 0; i < 250; i++) {
        const v = 0.05 + Math.random() * 0.93;
        const u = (Math.random() - 0.5) * 1.9;
        const budP = this.evalSepalPoint(s, u, v, false);
        const budQ = this.computeSurfaceQuat(
          budP,
          this.evalSepalPoint(s, u + 0.03, v, false),
          this.evalSepalPoint(s, u, v + 0.03, false)
        );
        const bloomP = this.evalSepalPoint(s, u, v, true);
        const bloomQ = this.computeSurfaceQuat(
          bloomP,
          this.evalSepalPoint(s, u + 0.03, v, true),
          this.evalSepalPoint(s, u, v + 0.03, true)
        );

        instances.push({
          budP, budQ, bloomP, bloomQ,
          scale: [0.2 + (1 - v) * 0.1, 0.048],
          partType: 2, // Sepal (grows with stem, arches back during bloom)
          layer: v,
          tipV: v,
          delay: 0.2 + v * 0.35
        });
      }
    }

    // 5. 2 Lush Serrated Veined Leaves (~2,100 strokes)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 1050; i++) {
        const v = 0.04 + Math.random() * 0.94;
        const u = (Math.random() - 0.5) * 1.92;
        const p = this.evalLeafPoint(side, u, v);
        const q = this.computeSurfaceQuat(
          p,
          this.evalLeafPoint(side, u + 0.025, v),
          this.evalLeafPoint(side, u, v + 0.025)
        );
        const isVein = Math.abs(u) < 0.09 ? 1.0 : 0.0;

        instances.push({
          budP: p, budQ: q, bloomP: p, bloomQ: q,
          scale: [0.24 + Math.random() * 0.08, 0.052],
          partType: 3, // Leaf
          layer: isVein ? 1.0 : (0.35 + v * 0.5),
          tipV: v,
          delay: 0.45 + v * 0.45
        });
      }
    }

    this.totalInstances = instances.length;

    // Pack into a SINGLE GPU InstancedBufferGeometry
    const baseGeo = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = baseGeo.index;
    geo.attributes.position = baseGeo.attributes.position;
    geo.attributes.uv = baseGeo.attributes.uv;
    geo.instanceCount = this.totalInstances;

    const aScatter = new Float32Array(this.totalInstances * 3);
    const aBudPos = new Float32Array(this.totalInstances * 3);
    const aBudQuat = new Float32Array(this.totalInstances * 4);
    const aBloomPos = new Float32Array(this.totalInstances * 3);
    const aBloomQuat = new Float32Array(this.totalInstances * 4);
    const aScale = new Float32Array(this.totalInstances * 2);
    const aMeta = new Float32Array(this.totalInstances * 4); // partType, layer, tipV, delay
    const aAtlas = new Float32Array(this.totalInstances * 2); // col, row

    for (let i = 0; i < this.totalInstances; i++) {
      const it = instances[i];

      // Swirling cosmic cloud starting coordinates
      const rCloud = 2.6 + Math.random() * 4.8;
      const th = Math.random() * Math.PI * 2;
      const ph = (Math.random() - 0.5) * Math.PI;
      aScatter[i * 3]     = Math.cos(th) * Math.cos(ph) * rCloud;
      aScatter[i * 3 + 1] = Math.sin(ph) * rCloud + 0.5;
      aScatter[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * rCloud;

      aBudPos[i * 3]     = it.budP.x;
      aBudPos[i * 3 + 1] = it.budP.y;
      aBudPos[i * 3 + 2] = it.budP.z;

      aBudQuat[i * 4]     = it.budQ.x;
      aBudQuat[i * 4 + 1] = it.budQ.y;
      aBudQuat[i * 4 + 2] = it.budQ.z;
      aBudQuat[i * 4 + 3] = it.budQ.w;

      aBloomPos[i * 3]     = it.bloomP.x;
      aBloomPos[i * 3 + 1] = it.bloomP.y;
      aBloomPos[i * 3 + 2] = it.bloomP.z;

      aBloomQuat[i * 4]     = it.bloomQ.x;
      aBloomQuat[i * 4 + 1] = it.bloomQ.y;
      aBloomQuat[i * 4 + 2] = it.bloomQ.z;
      aBloomQuat[i * 4 + 3] = it.bloomQ.w;

      aScale[i * 2]     = it.scale[0];
      aScale[i * 2 + 1] = it.scale[1];

      aMeta[i * 4]     = it.partType;
      aMeta[i * 4 + 1] = it.layer;
      aMeta[i * 4 + 2] = it.tipV;
      aMeta[i * 4 + 3] = it.delay;

      aAtlas[i * 2]     = i % 4;
      aAtlas[i * 2 + 1] = Math.floor(Math.random() * 16);
    }

    geo.setAttribute("aScatter", new THREE.InstancedBufferAttribute(aScatter, 3));
    geo.setAttribute("aBudPos", new THREE.InstancedBufferAttribute(aBudPos, 3));
    geo.setAttribute("aBudQuat", new THREE.InstancedBufferAttribute(aBudQuat, 4));
    geo.setAttribute("aBloomPos", new THREE.InstancedBufferAttribute(aBloomPos, 3));
    geo.setAttribute("aBloomQuat", new THREE.InstancedBufferAttribute(aBloomQuat, 4));
    geo.setAttribute("aScale", new THREE.InstancedBufferAttribute(aScale, 2));
    geo.setAttribute("aMeta", new THREE.InstancedBufferAttribute(aMeta, 4));
    geo.setAttribute("aAtlas", new THREE.InstancedBufferAttribute(aAtlas, 2));

    const t = THEMES[this.themeKey];
    this.roseMat = new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: this.atlasTex },
        uTime: { value: 0 },
        uWeave: { value: 0 },
        uStem: { value: 0 },
        uBloom: { value: 0 },
        uInner: { value: new THREE.Vector3(...t.innerPetal) },
        uMid: { value: new THREE.Vector3(...t.midPetal) },
        uOuter: { value: new THREE.Vector3(...t.outerPetal) },
        uFrost: { value: new THREE.Vector3(...t.tipFrost) },
        uStemDark: { value: new THREE.Vector3(...t.stemDark) },
        uStemBright: { value: new THREE.Vector3(...t.stemBright) }
      },
      vertexShader: /* glsl */ `
        attribute vec3 aScatter;
        attribute vec3 aBudPos;
        attribute vec4 aBudQuat;
        attribute vec3 aBloomPos;
        attribute vec4 aBloomQuat;
        attribute vec2 aScale;
        attribute vec4 aMeta;
        attribute vec2 aAtlas;

        uniform float uTime;
        uniform float uWeave;
        uniform float uStem;
        uniform float uBloom;

        varying vec2 vUv;
        varying vec4 vMeta;
        varying float vAlpha;
        varying float vDepthGlow;

        vec3 applyQuat(vec3 v, vec4 q) {
          return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
        }

        vec4 nlerpQuat(vec4 a, vec4 b, float t) {
          if (dot(a, b) < 0.0) b = -b;
          return normalize(mix(a, b, t));
        }

        float easeOutCubic(float x) {
          float t = clamp(x, 0.0, 1.0);
          return 1.0 - pow(1.0 - t, 3.0);
        }

        void main() {
          float part = aMeta.x;
          float layer = aMeta.y;
          float tipV = aMeta.z;
          float delay = aMeta.w;

          // Atlas UV mapping (4 cols x 16 rows)
          vUv = vec2((aAtlas.x + uv.x) / 4.0, 1.0 - (aAtlas.y + (1.0 - uv.y)) / 16.0);
          vMeta = aMeta;

          float vis = 1.0;
          vec3 pos = aBudPos;
          vec4 quat = aBudQuat;

          if (part < 0.5) {
            // PETALS: Cosmic Swirl -> Bud -> Slow Outer-to-Inner Bloom
            float wProg = easeOutCubic((uWeave - (1.0 - layer) * 0.25) / 0.75);
            float bProg = easeOutCubic((uBloom - delay * 0.55) / 0.45);

            vec3 targetP = mix(aBudPos, aBloomPos, bProg);
            quat = nlerpQuat(aBudQuat, aBloomQuat, bProg);

            // Spiral swirl during cosmic weave
            float swirl = (1.0 - wProg) * 2.4;
            float cs = cos(swirl);
            float sn = sin(swirl);
            vec3 sc = vec3(aScatter.x * cs - aScatter.z * sn, aScatter.y, aScatter.x * sn + aScatter.z * cs);
            pos = mix(sc, targetP, wProg);

            // Gentle living breathing breeze once bloomed
            float breeze = sin(uTime * 1.1 + layer * 5.0 + pos.x * 2.0) * 0.025 * tipV * (0.3 + bProg * 0.7);
            pos.x += breeze;
            pos.y += breeze * 0.5;

            vis = smoothstep(0.0, 0.22, uWeave + layer * 0.15);
          } else {
            // STEM, CALYX, SEPALS, LEAVES
            float sProg = easeOutCubic((uStem - delay * 0.6) / 0.4);
            vis = sProg;

            if (part > 1.5 && part < 2.5) {
              // Sepals hug bud, then arch gracefully back during bloom
              float bProg = easeOutCubic((uBloom - 0.05) / 0.65);
              pos = mix(aBudPos, aBloomPos, bProg);
              quat = nlerpQuat(aBudQuat, aBloomQuat, bProg);
       
