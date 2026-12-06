import React, {useMemo, useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {interpolate, random, Easing} from 'remotion';

export const P = {sand: '#D09A55', sand2: '#C4934F', sandWet: '#8E6232', stone: '#EAD7AE', stone2: '#D2B784', white: '#F4EEDF', nile: '#2F6E8A', palm: '#4E7A3A', palm2: '#3B6230', trunk: '#7A5530', ink: '#15151C', red: '#C2412D', water: '#7CC8E4', copper: '#C27A3A', wood: '#8C5A2E', wood2: '#6B4220', fire: '#F29A2E', mud: '#A8744A', mud2: '#C08A58', linen: '#F2E6C9', clay: '#B5643A', gold: '#E8B33A', reed: '#C9A65A'};
const SKIN = ['#8A5530', '#A2683A', '#B47A48', '#7A4626', '#94603A'];
const KILT = ['#F4EAD2', '#E8DCC0', '#F7F0E2', '#DCCBA5', '#EFE3C8'];

const ease = Easing.inOut(Easing.cubic);
export const track = (f: number, keys: [number, number[]][]) => {
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, a] = keys[i], [f1, b] = keys[i + 1];
    if (f <= f1) { const t = interpolate(f, [f0, f1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}); return a.map((v, k) => v + (b[k] - v) * t); }
  }
  return keys[keys.length - 1][1];
};

// one continuous camera path through the whole site
const POS: [number, number[]][] = [
  [0, [0, 42, 62]], [150, [12, 16, 30]], [215, [6, 12, 34]], [300, [-22, 5.5, 30]], [453, [-26, 3.2, 25.5]],
  [520, [-18, 12, 36]], [601, [-5.5, 3.6, 16]], [870, [-2.2, 3.0, 9.6]], [1000, [24, 11, 20]], [1046, [25, 9, 11]],
  [1150, [35, 6, -10]], [1250, [32, 5, -16]], [1330, [15, 9, 17]], [1420, [5, 1.4, 15]], [1580, [0, 32, 34]],
];
const LOOK: [number, number[]][] = [
  [0, [0, 2, 0]], [150, [0, 3, 0]], [215, [0, 1, 0]], [300, [-30, 0.6, 20]], [453, [-30, 0.9, 20]],
  [520, [-30, 0, 10]], [601, [-12, 0.8, 8]], [870, [-7, 0.8, 4.5]], [1000, [4, 3, 0]], [1046, [6, 4, 0]],
  [1150, [25, 0.8, -25]], [1250, [24, 0.8, -24]], [1330, [0, 3, 0]], [1420, [0, 5.5, 0]], [1580, [0, 4, 0]],
];
export const Cam: React.FC<{f: number}> = ({f}) => {
  const {camera} = useThree();
  const p = track(f, POS), l = track(f, LOOK);
  camera.position.set(p[0] + Math.sin(f * 0.02) * 0.12, p[1] + Math.sin(f * 0.03) * 0.08, p[2]);
  camera.lookAt(l[0], l[1], l[2]);
  return null;
};

// ---------- procedural textures ----------
const mkTex = (draw: (g: CanvasRenderingContext2D) => void, rep: [number, number], size = 256) => {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d')!; draw(g);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const speck = (g: CanvasRenderingContext2D, seed: string, n: number, cols: string[], rmax: number, a: number) => {
  for (let i = 0; i < n; i++) { g.globalAlpha = a * random(`${seed}a${i}`); g.fillStyle = cols[i % cols.length]; const r = 0.5 + random(`${seed}r${i}`) * rmax; g.beginPath(); g.arc(random(`${seed}x${i}`) * 256, random(`${seed}y${i}`) * 256, r, 0, 7); g.fill(); }
  g.globalAlpha = 1;
};
const useTextures = () => useMemo(() => {
  const stone = mkTex((g) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 256, 256);
    speck(g, 'st', 1400, ['#8C7650', '#FFF6E0', '#A68A5C'], 2.2, 0.35);
    g.strokeStyle = 'rgba(90,70,40,0.35)'; g.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) { g.beginPath(); let x = random(`cx${i}`) * 256, y = random(`cy${i}`) * 256; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (random(`cdx${i}${k}`) - 0.5) * 40; y += random(`cdy${i}${k}`) * 22; g.lineTo(x, y); } g.stroke(); }
    // chisel marks
    g.strokeStyle = 'rgba(80,60,35,0.22)'; g.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const x = random(`mx${i}`) * 256, y = random(`my${i}`) * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7, y + 3); g.stroke(); }
  }, [1, 1]);
  const sand = mkTex((g) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(150,110,60,0.18)'; g.lineWidth = 3;
    for (let y = 0; y < 256; y += 9) { g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); g.stroke(); }
    speck(g, 'sd', 2200, ['#9E7A45', '#FFF4DA'], 1.4, 0.4);
  }, [60, 60]);
  const brick = mkTex((g) => {
    g.fillStyle = '#B98455'; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) { const off = r % 2 ? 26 : 0; g.fillStyle = ['#A9744A', '#B9845A', '#9C6A42', '#C49264'][(r + c) % 4]; g.fillRect(c * 52 + off - 26 + 2, r * 32 + 2, 48, 28); }
    speck(g, 'br', 600, ['#6E4A2A', '#E2B88A'], 1.5, 0.3);
  }, [3, 1]);
  const wood = mkTex((g) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(70,40,15,0.35)';
    for (let i = 0; i < 30; i++) { g.lineWidth = 1 + random(`w${i}`) * 2; g.beginPath(); const y = random(`wy${i}`) * 256; for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 4); g.stroke(); }
  }, [1, 1]);
  const casing = mkTex((g) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(160,140,100,0.25)'; g.lineWidth = 1;
    for (let y = 0; y < 256; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    speck(g, 'cs', 500, ['#CFC2A4'], 1.2, 0.3);
  }, [6, 12]);
  return {stone, sand, brick, wood, casing};
}, []);
const TexCtx = React.createContext<ReturnType<typeof useTextures> | null>(null);
export const TexProvider: React.FC<{children: React.ReactNode}> = ({children}) => { const t = useTextures(); return <TexCtx.Provider value={t}>{children}</TexCtx.Provider>; };
const useT = () => React.useContext(TexCtx)!;

const M: React.FC<{c: string; o?: number; e?: string; ei?: number; map?: THREE.Texture}> = ({c, o = 1, e, ei = 0, map}) => <meshToonMaterial color={c} map={map ?? null} transparent={o < 1} opacity={o} emissive={e ?? '#000'} emissiveIntensity={ei} />;
const Shadow: React.FC<{r?: number; o?: number; p?: number[]}> = ({r = 0.35, o = 0.28, p = [0, 0.012, 0]}) => <mesh position={p as any} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r, 20]} /><meshBasicMaterial color="#3A2610" transparent opacity={o} depthWrite={false} /></mesh>;

// ---------- ink outlines so every element reads clearly ----------
const OL_MAT = new THREE.MeshBasicMaterial({color: '#20150D', side: THREE.BackSide});
const skipGeo = (g: THREE.BufferGeometry) => g instanceof THREE.PlaneGeometry || g instanceof THREE.CircleGeometry;
export const Outlined: React.FC<{children: React.ReactNode; w?: number}> = ({children, w = 0.03}) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const g = ref.current; if (!g) return; const list: THREE.Mesh[] = [];
    g.traverse((o: any) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.isOl && o.material && o.material.isMeshToonMaterial && !skipGeo(o.geometry)) list.push(o); });
    for (const m of list) {
      let c: THREE.Mesh = m.userData.ol;
      if (!c) { c = new THREE.Mesh(m.geometry, OL_MAT); c.userData.isOl = true; m.add(c); m.userData.ol = c; }
      if (c.geometry !== m.geometry || !c.userData.sized) { c.geometry = m.geometry; m.geometry.computeBoundingSphere(); const r = Math.max(0.02, m.geometry.boundingSphere!.radius); const k = 1 + w / r; c.scale.set(k, k, k); c.userData.sized = true; }
      const mat = m.material as THREE.Material; c.visible = !(mat.transparent && mat.opacity < 0.99);
    }
  });
  return <group ref={ref}>{children}</group>;
};

// ---------- the world ----------
export const Ground: React.FC = () => {
  const T = useT();
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(400, 400, 140, 140); g.rotateX(-Math.PI / 2);
    const a = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); const d = Math.hypot(x, z); const amp = Math.min(1, Math.max(0, (d - 48) / 40)); a.setY(i, amp * (Math.sin(x * 0.06) * 2.2 + Math.cos(z * 0.05 + x * 0.02) * 1.8) - 0.02 + Math.sin(x * 0.7) * Math.cos(z * 0.6) * 0.03); }
    g.computeVertexNormals(); return g;
  }, []);
  return <>
    <mesh geometry={geo}><M c={P.sand} map={T.sand} /></mesh>
    <mesh position={[0, 0.03, -70]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[400, 14]} /><M c={P.nile} /></mesh>
    <mesh position={[0, 0.02, -62.5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[400, 2]} /><M c="#7E8F45" /></mesh>
    {Array.from({length: 34}).map((_, i) => { const x = -120 + i * 7.5 + random(`pl${i}`) * 4; const z = -60 + random(`pz${i}`) * 5; return <Palm key={i} x={x} z={z} s={0.8 + random(`ps${i}`) * 0.5} seed={i} />; })}
    {/* scattered rubble + tool debris around the site */}
    {Array.from({length: 70}).map((_, i) => { const a = random(`rb${i}`) * 6.28, r = 7 + random(`rr${i}`) * 30; return <mesh key={i} position={[Math.cos(a) * r, 0.08, Math.sin(a) * r]} rotation={[random(`rx${i}`), a, 0]}><dodecahedronGeometry args={[0.08 + random(`rs${i}`) * 0.18, 0]} /><M c={i % 2 ? P.stone : P.stone2} map={T.stone} /></mesh>; })}
  </>;
};
const Palm: React.FC<{x: number; z: number; s: number; seed: number}> = ({x, z, s, seed}) => (
  <group position={[x, 0, z]} scale={s} rotation={[0, seed, 0]}>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <mesh key={k} position={[Math.sin(k * 0.4) * 0.1, 0.35 + k * 0.62, 0]} rotation={[0, 0, 0.06]}><cylinderGeometry args={[0.16 - k * 0.006, 0.2 - k * 0.006, 0.6, 7]} /><M c={k % 2 ? P.trunk : '#8B6236'} /></mesh>)}
    {Array.from({length: 9}).map((_, k) => { const a = (k / 9) * 6.28; return <group key={k} position={[0, 5.0, 0]} rotation={[0, a, 0]}><mesh position={[1.1, -0.25, 0]} rotation={[0, 0, -0.45]}><boxGeometry args={[2.4, 0.04, 0.55]} /><M c={k % 2 ? P.palm : P.palm2} /></mesh></group>; })}
    {[0, 1, 2].map((k) => <mesh key={k} position={[Math.cos(k * 2) * 0.22, 4.75, Math.sin(k * 2) * 0.22]}><sphereGeometry args={[0.1, 8, 6]} /><M c="#8A4A22" /></mesh>)}
  </group>
);

export const Sun: React.FC<{f: number}> = ({f}) => (
  <group position={[-60, 40 + f * 0.004, -160]}>
    <mesh><circleGeometry args={[14, 48]} /><meshBasicMaterial color="#FBE3A0" fog={false} /></mesh>
    {Array.from({length: 16}).map((_, i) => <mesh key={i} rotation={[0, 0, i * 0.3927 + f * 0.002]}><planeGeometry args={[3, 70]} /><meshBasicMaterial color="#F7D38A" transparent opacity={0.22} fog={false} /></mesh>)}
  </group>
);

// ---------- props ----------
const Mallet: React.FC = () => { const T = useT(); return <group><mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.018, 0.02, 0.3, 6]} /><M c={P.wood} map={T.wood} /></mesh><mesh position={[0, -0.3, 0]}><cylinderGeometry args={[0.07, 0.08, 0.14, 10]} /><M c={P.wood2} map={T.wood} /></mesh></group>; };
const Chisel: React.FC = () => <group><mesh position={[0, -0.08, 0.02]} rotation={[0.3, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.2, 6]} /><M c={P.copper} e={P.copper} ei={0.15} /></mesh></group>;
export const Jar: React.FC<{c?: string; s?: number}> = ({c = P.clay, s = 1}) => {
  const geo = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.09, 0.01], [0.15, 0.1], [0.16, 0.2], [0.12, 0.3], [0.07, 0.34], [0.08, 0.38]].map(([x, y]) => new THREE.Vector2(x, y)), 14), []);
  return <mesh geometry={geo} scale={s}><M c={c} /></mesh>;
};
const Basket: React.FC = () => <group><mesh><cylinderGeometry args={[0.24, 0.17, 0.16, 12, 1, true]} /><meshToonMaterial color={P.reed} side={THREE.DoubleSide} /></mesh><mesh position={[0, 0.06, 0]}><sphereGeometry args={[0.2, 10, 6, 0, 6.3, 0, 1.2]} /><M c={P.stone2} /></mesh></group>;
const Staff: React.FC = () => <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.018, 0.018, 1.7, 6]} /><M c={P.wood2} /></mesh>;
export const RopeCoil: React.FC<{p: number[]}> = ({p}) => <group position={p as any}>{[0, 1, 2].map((k) => <mesh key={k} position={[0, 0.04 + k * 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.24 - k * 0.03, 0.025, 6, 20]} /><M c={P.reed} /></mesh>)}</group>;

// ---------- people: each one a little different ----------
type Act = 'pull' | 'hammer' | 'pour' | 'walk' | 'idle' | 'carry' | 'lever' | 'point' | 'knead' | 'push';
export const Worker: React.FC<{p: number[]; rot?: number; f: number; act?: Act; ph?: number; seed?: string; s?: number; head?: number; noShadow?: boolean}> = ({p, rot = 0, f, act = 'idle', ph = 0, seed = 'w', s = 1, head, noShadow}) => {
  const r = (k: string) => random(`${seed}${k}`);
  const skin = SKIN[Math.floor(r('sk') * SKIN.length)], kilt = KILT[Math.floor(r('kl') * KILT.length)];
  const hd = head ?? Math.floor(r('hd') * 3); // 0 hair, 1 white cloth, 2 striped cloth
  const belt = r('bl') > 0.5 ? P.red : '#B8862E';
  const sc = s * (0.92 + r('ht') * 0.16), girth = 0.9 + r('gt') * 0.25;
  const t = f * 0.25 + ph;
  let lean = 0, bob = 0, sR = Math.sin(t) * 0.35, sL = -Math.sin(t) * 0.35, eR = -0.2, eL = -0.2, hR = 0, hL = 0, kR = 0, kL = 0, twist = 0;
  if (act === 'walk' || act === 'carry') { hR = Math.sin(t) * 0.5; hL = -hR; kR = Math.max(0, -Math.sin(t)) * 0.7; kL = Math.max(0, Math.sin(t)) * 0.7; bob = Math.abs(Math.cos(t)) * 0.04; }
  if (act === 'carry') { sL = -2.9; eL = -0.5; }
  if (act === 'pull') { const tt = t * 0.6; lean = 0.32 + Math.sin(tt * 2) * 0.04; sR = -1.35; sL = -1.25; eR = -0.25; eL = -0.3; hR = Math.sin(tt) * 0.45 - 0.2; hL = -Math.sin(tt) * 0.45 - 0.2; kR = Math.max(0, -Math.sin(tt)) * 0.6 + 0.25; kL = Math.max(0, Math.sin(tt)) * 0.6 + 0.25; bob = -0.04; }
  if (act === 'hammer') { const sw = Math.max(0, Math.sin(t * 1.4)); sR = -0.6 - sw * 2.2; eR = -0.3 - sw * 0.9; sL = -1.0; eL = -0.9; lean = 0.22; kR = 0.35; kL = 0.35; hR = -0.3; hL = 0.1; bob = -0.05; twist = sw * 0.12; }
  if (act === 'pour') { sR = -1.7; sL = -1.5; eR = -0.6; eL = -0.6; lean = 0.08; }
  if (act === 'lever') { const pu = (Math.sin(t * 0.8) + 1) / 2; lean = 0.55 + pu * 0.15; sR = -0.9; sL = -0.9; eR = -0.2; eL = -0.2; kR = 0.4 + pu * 0.3; kL = 0.5; hR = -0.5; hL = 0.2; bob = -0.08 - pu * 0.05; }
  if (act === 'push') { lean = 0.5; sR = -1.5; sL = -1.5; eR = -0.4; eL = -0.4; hR = Math.sin(t * 0.6) * 0.3 - 0.4; hL = -Math.sin(t * 0.6) * 0.3 - 0.2; kR = 0.4; kL = 0.4; bob = -0.05; }
  if (act === 'point') { sR = -1.4 + Math.sin(t * 0.5) * 0.15; eR = -0.05; sL = -0.3; eL = -0.5; twist = Math.sin(t * 0.3) * 0.3; }
  if (act === 'knead') { lean = 0.6; sR = -0.9 + Math.sin(t) * 0.2; sL = -0.9 - Math.sin(t) * 0.2; eR = -0.3; eL = -0.3; kR = 1.4; kL = 1.4; hR = -1.2; hL = -1.2; bob = -0.38; }
  if (act === 'idle') { sR = Math.sin(t * 0.3) * 0.06; sL = -sR; lean = 0.02 * Math.sin(t * 0.2); }
  const Arm = ({side, sh, el, hold}: {side: number; sh: number; el: number; hold?: React.ReactNode}) => (
    <group position={[side * 0.21 * girth, 1.36, 0]} rotation={[sh, 0, side * 0.08]}>
      <mesh position={[0, -0.14, 0]}><cylinderGeometry args={[0.052, 0.045, 0.28, 7]} /><M c={skin} /></mesh>
      <group position={[0, -0.28, 0]} rotation={[el, 0, 0]}>
        <mesh position={[0, -0.13, 0]}><cylinderGeometry args={[0.043, 0.036, 0.26, 7]} /><M c={skin} /></mesh>
        {r('br') > 0.6 && side > 0 && <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.042, 0.012, 5, 10]} /><M c={P.gold} /></mesh>}
        <mesh position={[0, -0.29, 0]}><sphereGeometry args={[0.045, 8, 6]} /><M c={skin} /></mesh>
        <group position={[0, -0.3, 0]}>{hold}</group>
      </group>
    </group>
  );
  const Leg = ({side, hip, knee}: {side: number; hip: number; knee: number}) => (
    <group position={[side * 0.09, 0.78, 0]} rotation={[hip, 0, 0]}>
      <mesh position={[0, -0.18, 0]}><cylinderGeometry args={[0.065, 0.05, 0.38, 7]} /><M c={skin} /></mesh>
      <group position={[0, -0.37, 0]} rotation={[knee, 0, 0]}>
        <mesh position={[0, -0.18, 0]}><cylinderGeometry args={[0.048, 0.04, 0.36, 7]} /><M c={skin} /></mesh>
        <mesh position={[0, -0.38, 0.05]}><boxGeometry args={[0.08, 0.04, 0.2]} /><M c={skin} /></mesh>
      </group>
    </group>
  );
  return <group position={p as any} rotation={[0, rot, 0]} scale={sc}>
    {!noShadow && <Shadow r={0.32} />}
    <group position={[0, bob, 0]}>
      {Leg({side: 1, hip: hR, knee: kR})}{Leg({side: -1, hip: hL, knee: kL})}
      <group position={[0, 0.8, 0]} rotation={[lean, twist, 0]}><group position={[0, -0.8, 0]}>
        {/* kilt + belt */}
        <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.15 * girth, 0.24 * girth, 0.32, 10]} /><M c={kilt} /></mesh>
        <mesh position={[0, 0.66, 0.2 * girth]} rotation={[0.25, 0, 0]}><boxGeometry args={[0.14, 0.24, 0.02]} /><M c={kilt} /></mesh>
        <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.152 * girth, 0.152 * girth, 0.05, 10]} /><M c={belt} /></mesh>
        {/* torso */}
        <mesh position={[0, 1.13, 0]} scale={[girth, 1, 0.75 * girth]}><cylinderGeometry args={[0.22, 0.15, 0.52, 10]} /><M c={skin} /></mesh>
        {r('nk') > 0.5 && <mesh position={[0, 1.33, 0.02]} rotation={[Math.PI / 2 - 0.25, 0, 0]}><torusGeometry args={[0.12, 0.03, 6, 14, Math.PI]} /><M c={r('nc') > 0.5 ? '#2E7D8C' : P.gold} /></mesh>}
        <mesh position={[0, 1.44, 0]}><cylinderGeometry args={[0.05, 0.06, 0.1, 7]} /><M c={skin} /></mesh>
        {/* head */}
        <group position={[0, 1.58, 0]}>
          <mesh scale={[0.95, 1.08, 1]}><sphereGeometry args={[0.13, 14, 12]} /><M c={skin} /></mesh>
          <mesh position={[0, -0.005, 0.125]}><boxGeometry args={[0.03, 0.05, 0.035]} /><M c={skin} /></mesh>
          {[-1, 1].map((k) => <mesh key={k} position={[k * 0.045, 0.02, 0.118]}><sphereGeometry args={[0.014, 6, 5]} /><meshBasicMaterial color={P.ink} /></mesh>)}
          {[-1, 1].map((k) => <mesh key={k} position={[k * 0.128, 0, 0]}><sphereGeometry args={[0.03, 6, 5]} /><M c={skin} /></mesh>)}
          {hd === 0 && <mesh position={[0, 0.03, -0.01]}><sphereGeometry args={[0.138, 14, 10, 0, 6.3, 0, 1.45]} /><M c="#1C1612" /></mesh>}
          {hd > 0 && <group>
            <mesh position={[0, 0.03, -0.01]}><sphereGeometry args={[0.142, 14, 10, 0, 6.3, 0, 1.5]} /><M c={hd === 2 ? '#2E5E9C' : P.linen} /></mesh>
            {[-1, 1].map((k) => <mesh key={k} position={[k * 0.13, -0.1, -0.02]} rotation={[0, 0, k * 0.12]}><boxGeometry args={[0.03, 0.26, 0.14]} /><M c={hd === 2 ? '#2E5E9C' : P.linen} /></mesh>)}
            {hd === 2 && [0, 1, 2].map((k) => <mesh key={k} position={[0, 0.1 - k * 0.07, 0]}><cylinderGeometry args={[0.145, 0.145, 0.018, 14, 1, true]} /><meshToonMaterial color={P.gold} side={THREE.DoubleSide} /></mesh>)}
          </group>}
        </group>
        {Arm({side: 1, sh: sR, el: eR, hold: act === 'hammer' ? <group rotation={[-1.4, 0, 0]}><Mallet /></group> : act === 'pour' ? <group position={[-0.1, 0, 0.12]} rotation={[2.2, 0, 0]}><Jar /></group> : act === 'point' ? null : null})}
        {Arm({side: -1, sh: sL, el: eL, hold: act === 'hammer' ? <Chisel /> : act === 'point' ? <group rotation={[0.3, 0, 0]}><Staff /></group> : act === 'carry' ? <group position={[0.1, 0.05, 0]}><Basket /></group> : null})}
      </group></group>
    </group>
  </group>;
};

// ---------- pyramid, block by block ----------
const NL = 24, HB = 5, HT = 6.35;
const LAYOUT = (() => {
  const out: {layer: number; x: number; z: number; w: number; d: number}[] = [];
  for (let i = 0; i < NL; i++) {
    const w = 2 * HB * (1 - i / NL); const n = Math.max(2, Math.round(w / 0.95)); const bs = w / n;
    const list: typeof out = [];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      if (!(a === 0 || b === 0 || a === n - 1 || b === n - 1)) continue;
      list.push({layer: i, x: -w / 2 + bs * (a + 0.5), z: -w / 2 + bs * (b + 0.5), w: bs, d: bs});
    }
    list.sort((p, q) => Math.atan2(p.z, p.x) - Math.atan2(q.z, q.x));
    out.push(...list);
  }
  return out;
})();
const LAYER_START = (() => { const s: number[] = []; let c = 0; for (let i = 0; i < NL; i++) { s.push(c); c += LAYOUT.filter((b) => b.layer === i).length; } s.push(c); return s; })();

export const Pyramid: React.FC<{layers: number; casing: number; ramp: number; glint: number; f: number}> = ({layers, casing, ramp, glint, f}) => {
  const T = useT();
  const ref = useRef<THREE.InstancedMesh>(null);
  const oref = useRef<THREE.InstancedMesh>(null);
  const h = HT / NL;
  useLayoutEffect(() => {
    const m = ref.current, om = oref.current; if (!m || !om) return; const d = new THREE.Object3D(); const col = new THREE.Color();
    const L = Math.min(NL, layers); const full = Math.floor(L); const frac = L - full;
    const shown = LAYER_START[full] + (full < NL ? frac * (LAYER_START[full + 1] - LAYER_START[full]) : 0);
    LAYOUT.forEach((b, i) => {
      const k = Math.min(1, Math.max(0, shown - i));
      const hide = casing > 0.98 || k <= 0;
      d.position.set(b.x, h * b.layer + h / 2 + (1 - k) * 0.8, b.z);
      d.rotation.set(0, (random(`br${i}`) - 0.5) * 0.03, 0);
      d.scale.set(hide ? 0.0001 : b.w * 0.965, hide ? 0.0001 : h * 0.94, hide ? 0.0001 : b.d * 0.965);
      d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      if (!hide) d.scale.set(b.w * 0.965 + 0.06, h * 0.94 + 0.06, b.d * 0.965 + 0.06); d.updateMatrix(); om.setMatrixAt(i, d.matrix);
      col.set(P.stone).lerp(new THREE.Color(P.stone2), random(`bc${i}`) * 0.9).multiplyScalar(0.9 + random(`bv${i}`) * 0.18);
      m.setColorAt(i, col);
    });
    m.instanceMatrix.needsUpdate = true; om.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  const top = (HT * Math.min(NL, layers)) / NL;
  const fill = [];
  for (let i = 0; i < Math.min(NL, Math.floor(layers)); i++) { const w = 2 * HB * (1 - i / NL) - 1.6; if (w > 0.2 && casing < 0.98) fill.push(<mesh key={i} position={[0, h * i + h / 2, 0]}><boxGeometry args={[w, h * 0.95, w]} /><M c={P.stone2} /></mesh>); }
  const rampLen = 18, ang = Math.atan2(top, rampLen), L = Math.hypot(rampLen, top);
  return <group>
    <instancedMesh ref={ref} args={[undefined as any, undefined as any, LAYOUT.length]}><boxGeometry args={[1, 1, 1]} /><meshToonMaterial map={T.stone} /></instancedMesh>
    <instancedMesh ref={oref} args={[undefined as any, undefined as any, LAYOUT.length]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="#5A4024" side={THREE.BackSide} /></instancedMesh>
    {fill}
    {casing > 0.001 && <group>
      <mesh position={[0, (HT * 1.045) / 2, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[HB * Math.SQRT2 * 1.045, HT * 1.045, 4, 1]} /><M c={P.white} map={T.casing} o={casing} e="#FFF2C0" ei={glint * 0.6} /></mesh>
      <mesh position={[0, HT * 1.045 - 0.22, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.46, 0.46, 4, 1]} /><M c={P.gold} o={casing} e={P.gold} ei={0.3 + glint * 1.2} /></mesh>
    </group>}
    {ramp > 0.001 && top > 0.1 && <group>
      <mesh position={[HB + rampLen / 2 - 1, top / 2, 0]} rotation={[0, 0, ang]}><boxGeometry args={[L, 0.3, 2.4]} /><M c="#EBD3AE" map={T.brick} o={ramp} /></mesh>
      <mesh position={[HB + rampLen / 2 - 1, top / 4, 0]}><boxGeometry args={[rampLen, top / 2, 2.2]} /><M c="#F2DDBA" map={T.brick} o={ramp} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[HB + rampLen / 2 - 1, top / 2 + 0.25, sd * 1.25]} rotation={[0, 0, ang]}><boxGeometry args={[L, 0.3, 0.14]} /><M c="#EBD3AE" map={T.brick} o={ramp} /></mesh>)}
      {/* timber cribbing on the ramp surface */}
      {Array.from({length: 14}).map((_, k) => { const x = HB - 1 + (k + 0.5) * (rampLen / 14); const y = (1 - (x - HB + 1) / rampLen) * top + 0.17; return <mesh key={k} position={[x, y, 0]} rotation={[0, 0, ang]}><boxGeometry args={[0.1, 0.05, 2.2]} /><M c={P.wood} o={ramp} /></mesh>; })}
    </group>}
  </group>;
};
export const rampPos = (t: number, layers: number) => { const top = (HT * Math.min(NL, layers)) / NL; const x = HB + 18 - 1 - t * 18; return [x, (1 - (x - HB + 1) / 18) * top + 0.32, 0]; };
export const rampAng = (layers: number) => Math.atan2((HT * Math.min(NL, layers)) / NL, 18);

// teams hauling blocks up the ramp
export const RampTeams: React.FC<{f: number; layers: number; o: number}> = ({f, layers, o}) => {
  const T = useT();
  if (o <= 0.01) return null;
  const ang = rampAng(layers);
  return <group>{[0, 1, 2].map((k) => {
    const t = ((f - 880) * 0.0016 + k * 0.33) % 1;
    const bp = rampPos(t, layers);
    return <group key={k}>
      <group position={bp as any} rotation={[0, 0, ang]}>
        <mesh position={[0, 0.07, 0]}><boxGeometry args={[1.0, 0.08, 0.7]} /><M c={P.wood} map={T.wood} /></mesh>
        <mesh position={[0, 0.38, 0]}><boxGeometry args={[0.85, 0.5, 0.6]} /><M c={P.stone} map={T.stone} /></mesh>
      </group>
      {[0, 1, 2, 3].map((j) => { const wp = rampPos(Math.min(1, t + 0.07 + Math.floor(j / 2) * 0.05), layers); return <Worker key={j} p={[wp[0], wp[1] - 0.17, (j % 2 ? 0.38 : -0.38)]} rot={-Math.PI / 2} f={f} act="pull" ph={j * 1.7 + k} seed={`rt${k}${j}`} s={0.85} noShadow />; })}
      {(() => { const wp = rampPos(Math.max(0, t - 0.05), layers); return <Worker p={[wp[0], wp[1] - 0.17, 0]} rot={-Math.PI / 2} f={f} act="push" ph={k} seed={`rp${k}`} s={0.85} noShadow />; })()}
    </group>;
  })}
    {/* overseer + water carriers at the ramp foot */}
    <Worker p={[HB + 18.3, 0, 1.9]} rot={-2.2} f={f} act="point" seed="ov2" head={2} />
    <Worker p={[HB + 16 - ((f * 0.03) % 6), 0, -1.9]} rot={-Math.PI / 2} f={f} act="carry" seed="wc1" />
    <group position={[HB + 18.6, 0, -1.6]}><Jar s={1.4} /><group position={[0.4, 0, 0.2]}><Jar s={1.2} c="#9C5530" /></group></group>
    <RopeCoil p={[HB + 18.8, 0, 2.6]} />
  </group>;
};

// ---------- quarry ----------
export const Quarry: React.FC<{f: number; lift: number}> = ({f, lift}) => {
  const T = useT();
  const Q = [-30, 0, 20];
  const hits = (ph: number) => { const a = (f * 0.25 + ph) * 1.4; const k = (a - Math.PI) / (2 * Math.PI); const fr = k - Math.floor(k); return fr; };
  return <group position={Q as any}>
    {/* bedrock with stepped cliff behind */}
    <mesh position={[0, -0.6, 0]}><boxGeometry args={[11, 1.2, 8]} /><M c={P.stone2} map={T.stone} /></mesh>
    <mesh position={[0, 0.9, -5.2]}><boxGeometry args={[13, 3, 2.6]} /><M c={P.stone} map={T.stone} /></mesh>
    <mesh position={[0, 2.0, -7.0]}><boxGeometry args={[15, 5, 2.6]} /><M c={P.stone2} map={T.stone} /></mesh>
    <mesh position={[-6.2, 0.6, -1]}><boxGeometry args={[2, 2.4, 9]} /><M c={P.stone} map={T.stone} /></mesh>
    {/* blocks being cut out of the bedrock, with trenches and wedges */}
    {[-3.4, -1.7, 0, 1.7, 3.4].map((x, i) => [-2.2, 0, 2.2].map((z, j) => {
      const hero = i === 2 && j === 1;
      const cut = (i + j) % 3;
      const y = hero ? lift * 0.9 : 0;
      return <group key={`${i}${j}`} position={[x, y, z]} rotation={[0, hero ? lift * 0.05 : 0, 0]}>
        <mesh position={[0, 0.4 - (cut === 0 ? 0.25 : 0), 0]}><boxGeometry args={[1.5, 0.8 - (cut === 0 ? 0.5 : 0), 1.9]} /><M c={(i + j) % 2 ? P.stone : '#CDAE74'} map={T.stone} /></mesh>
        {cut === 1 && !hero && [-0.45, 0, 0.45].map((wz, q) => <mesh key={q} position={[0.78, 0.55, wz]}><boxGeometry args={[0.06, 0.22, 0.12]} /><M c={P.wood} /></mesh>)}
      </group>;
    }))}
    {/* levers under the hero block */}
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.55, 0.35 + lift * 0.3, 1.35]} rotation={[0.35 - lift * 0.25, 0, 0]}><cylinderGeometry args={[0.04, 0.05, 2.2, 6]} /><M c={P.wood} /></mesh>)}
    <Worker p={[-0.6, 0.8, 2.4]} rot={Math.PI} f={f} act="lever" seed="lv1" ph={0} />
    <Worker p={[0.6, 0.8, 2.4]} rot={Math.PI} f={f} act="lever" seed="lv2" ph={0.4} />
    {/* stone cutters, each at his own block */}
    {[[-3.4, 1.15, Math.PI, 0], [1.7, -1.05, 0, 1.3], [3.4, 1.15, Math.PI, 2.1], [-1.7, -1.05, 0, 0.6], [-3.4, -3.25, 0, 3.0], [1.7, 3.35, Math.PI, 1.9]].map(([x, z, r, ph], i) => {
      const fr = hits(ph as number); const puff = fr < 0.25 ? fr / 0.25 : 0;
      return <group key={i}>
        <Worker p={[x as number, 0.8, z as number]} rot={r as number} f={f} act="hammer" ph={ph as number} seed={`ct${i}`} />
        {puff > 0 && [0, 1, 2].map((q) => <mesh key={q} position={[(x as number) + (q - 1) * 0.12 * (1 + puff), 0.95 + puff * 0.25, (z as number) + (r ? -0.42 : 0.42)]}><sphereGeometry args={[0.05 + puff * 0.1, 8, 6]} /><meshBasicMaterial color="#F3E7CF" transparent opacity={0.7 * (1 - puff)} /></mesh>)}
      </group>;
    })}
    <Worker p={[4.6, 0.8, -0.4]} rot={-1.9} f={f} act="point" seed="ov1" head={2} s={1.05} />
    <Worker p={[-4.5 + ((f * 0.025) % 3), 0.8, 3.5]} rot={Math.PI / 2} f={f} act="carry" seed="bc1" />
    <Worker p={[4.2, 0.8, 3.4]} rot={-2.6} f={f} act="pour" seed="dr1" ph={2} />
    {[[-4.8, -1.0], [-4.9, -0.4], [4.9, 2.2]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Jar s={1.3} c={i % 2 ? '#9C5530' : P.clay} /></group>)}
    <RopeCoil p={[4.6, 0, 1.2]} /><RopeCoil p={[-4.6, 0, 2.4]} />
    {/* finished blocks waiting */}
    {[0, 1, 2].map((k) => <mesh key={k} position={[7.4, 0.4 + (k === 2 ? 0.8 : 0), -1 + (k % 2) * 1.6]}><boxGeometry args={[1.4, 0.78, 1.8]} /><M c={P.stone} map={T.stone} /></mesh>)}
  </group>;
};

// ---------- the "two million" block field ----------
export const BlockField: React.FC<{n: number}> = ({n}) => {
  const T = useT();
  const ref = useRef<THREE.InstancedMesh>(null);
  const oref = useRef<THREE.InstancedMesh>(null);
  const MAX = 2600;
  useLayoutEffect(() => {
    const m = ref.current, om = oref.current; if (!m || !om) return; const d = new THREE.Object3D(); const col = new THREE.Color();
    for (let i = 0; i < MAX; i++) {
      const gx = i % 52, gz = Math.floor(i / 52);
      const show = i < n;
      d.position.set(-56 + gx * 1.0, 0.22, -10 + gz * 1.0);
      d.rotation.set(0, (random(`bf${i}`) - 0.5) * 0.12, 0);
      d.scale.set(show ? 0.82 : 0.0001, show ? 0.44 : 0.0001, show ? 0.82 : 0.0001); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      if (show) d.scale.set(0.87, 0.49, 0.87); d.updateMatrix(); om.setMatrixAt(i, d.matrix);
      col.set(P.stone).lerp(new THREE.Color(P.stone2), random(`bk${i}`)); m.setColorAt(i, col);
    }
    m.instanceMatrix.needsUpdate = true; om.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return <group><instancedMesh ref={ref} args={[undefined as any, undefined as any, MAX]}><boxGeometry args={[1, 1, 1]} /><meshToonMaterial map={T.stone} /></instancedMesh>
    <instancedMesh ref={oref} args={[undefined as any, undefined as any, MAX]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="#5A4024" side={THREE.BackSide} /></instancedMesh></group>;
};

// ---------- sledge team, with a man on the sledge pouring water ----------
export const Sledge: React.FC<{f: number; t: number; wet: number; water: boolean}> = ({f, t, wet, water}) => {
  const T = useT();
  const start = [-12, 0, 8], end = [-6.5, 0, 4.4];
  const pos = start.map((v, i) => v + (end[i] - v) * t);
  const dir = Math.atan2(end[0] - start[0], end[2] - start[2]);
  const pull = (Math.sin(f * 0.15) + 1) / 2;
  return <group>
    <mesh position={[(start[0] + end[0]) / 2 + 1.5, 0.015, (start[2] + end[2]) / 2 - 1]} rotation={[-Math.PI / 2, 0, -dir + Math.PI / 2]}><planeGeometry args={[12, 1.8]} /><meshToonMaterial color={P.sandWet} transparent opacity={wet * 0.85} /></mesh>
    {/* drag marks behind */}
    {[-0.45, 0.45].map((o, k) => <mesh key={k} position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.001, 0.001]} /><meshBasicMaterial color="#000" /></mesh>)}
    <group position={pos as any} rotation={[0, dir, 0]}>
      <group position={[0, 0, pull * 0.03]}>
        <Shadow r={1.3} o={0.3} />
        {[-0.48, 0.48].map((x, k) => <group key={k}>
          <mesh position={[x, 0.1, -0.1]}><boxGeometry args={[0.14, 0.16, 2.6]} /><M c={P.wood} map={T.wood} /></mesh>
          <mesh position={[x, 0.2, 1.25]} rotation={[-0.6, 0, 0]}><boxGeometry args={[0.14, 0.14, 0.4]} /><M c={P.wood} map={T.wood} /></mesh>
        </group>)}
        {[-0.9, -0.3, 0.3, 0.9].map((z, k) => <mesh key={k} position={[0, 0.22, z]}><boxGeometry args={[1.25, 0.08, 0.14]} /><M c={P.wood2} map={T.wood} /></mesh>)}
        <mesh position={[0, 0.7, -0.2]}><boxGeometry args={[1.4, 0.85, 1.8]} /><M c={P.stone} map={T.stone} /></mesh>
        {[-0.5, 0.2].map((z, k) => <mesh key={k} position={[0, 0.7, z - 0.2]}><boxGeometry args={[1.44, 0.89, 0.05]} /><M c={P.reed} /></mesh>)}
        {/* water man standing on the front of the sledge */}
        <Worker p={[0, 0.26, 0.95]} rot={0} f={f} act="pour" seed="wp1" head={1} />
        {water && Array.from({length: 14}).map((_, k) => { const u = ((f * 0.09 + k / 14) % 1); return <mesh key={k} position={[(random(`wd${k}`) - 0.5) * 0.1, 1.5 - u * 1.45, 1.4 + u * 0.35]}><sphereGeometry args={[0.035 + u * 0.02, 6, 6]} /><meshBasicMaterial color={P.water} transparent opacity={0.85} /></mesh>; })}
        {water && <mesh position={[0, 0.02, 1.75]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.28 + 0.06 * Math.sin(f * 0.5), 14]} /><meshBasicMaterial color={P.water} transparent opacity={0.45} /></mesh>}
      </group>
      {/* two ropes, two lines of haulers */}
      {[-0.42, 0.42].map((x, k) => <mesh key={k} position={[x, 0.55, 4.1]} rotation={[0.07, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 6.4, 5]} /><M c={P.reed} /></mesh>)}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => <Worker key={k} p={[(k % 2 ? 0.62 : -0.62), 0, 2.0 + Math.floor(k / 2) * 0.95]} f={f} act="pull" ph={k * 0.9} seed={`hl${k}`} rot={k % 2 ? -0.15 : 0.15} />)}
      <Worker p={[1.6, 0, 2.6 + Math.sin(f * 0.02) * 0.3]} rot={-0.4} f={f} act="point" seed="ov3" head={2} s={1.05} />
      <Worker p={[-1.5, 0, 0.6]} rot={0.2} f={f} act="carry" seed="wc2" />
    </group>
  </group>;
};

// ---------- workers' town ----------
export const Town: React.FC<{f: number}> = ({f}) => {
  const T = useT();
  const C = [25, 0, -25];
  return <group position={C as any}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[26, 22]} /><meshToonMaterial color="#C9A06A" /></mesh>
    {Array.from({length: 16}).map((_, i) => { const x = (i % 4) * 3.4 - 5, z = Math.floor(i / 4) * 3.2 - 5; const hgt = 1.4 + random(`hh${i}`) * 0.5; return <group key={i} position={[x, 0, z]}>
      <mesh position={[0, hgt / 2, 0]}><boxGeometry args={[2.6, hgt, 2.4]} /><M c={i % 3 ? '#F0D6B0' : '#F7E2C2'} map={T.brick} /></mesh>
      <mesh position={[0, hgt + 0.08, 0]}><boxGeometry args={[2.7, 0.16, 2.5]} /><M c="#8C5E38" /></mesh>
      {[[-1.3, 0], [1.3, 0]].map(([px], k) => <mesh key={k} position={[px, hgt + 0.25, 0]}><boxGeometry args={[0.1, 0.25, 2.5]} /><M c={P.mud} /></mesh>)}
      <mesh position={[0.4, 0.55, 1.21]}><planeGeometry args={[0.6, 1.1]} /><M c="#2A1A10" /></mesh>
      <mesh position={[-0.7, hgt - 0.35, 1.21]}><planeGeometry args={[0.35, 0.18]} /><M c="#2A1A10" /></mesh>
      {random(`aw${i}`) > 0.5 && <mesh position={[0.4, 1.2, 1.45]} rotation={[0.35, 0, 0]}><boxGeometry args={[1.2, 0.04, 0.6]} /><M c={P.linen} /></mesh>}
      {random(`jr${i}`) > 0.4 && <group position={[-0.9, 0, 1.45]}><Jar s={1.1} /></group>}
    </group>; })}
    {/* bakery: domed ovens, bread moulds, beer jars */}
    {[[-8, -2.5], [-8, 0.5], [-8, 3.5]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
      <mesh position={[0, 0.0, 0]}><sphereGeometry args={[0.9, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#D9B48C" map={T.brick} /></mesh>
      <mesh position={[0.9, 0.3, 0]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.28, 12]} /><meshBasicMaterial color={P.fire} /></mesh>
      <mesh position={[0.92, 0.3, 0]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.16 + 0.04 * Math.sin(f * 0.6 + i), 12]} /><meshBasicMaterial color="#FFE08A" /></mesh>
      {[0, 1, 2, 3].map((k) => { const u = (f * 0.012 + k / 4 + i * 0.3) % 1; return <mesh key={k} position={[Math.sin(u * 6) * 0.3, 1.0 + u * 4, 0]}><sphereGeometry args={[0.3 + u * 0.6, 10, 8]} /><meshBasicMaterial color="#EDE3D2" transparent opacity={0.5 * (1 - u)} /></mesh>; })}
      {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[1.6, 0.17, -0.6 + k * 0.3]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.1, 0.34, 8]} /><M c="#C27A48" /></mesh>)}
      <Worker p={[1.25, 0, 0.9]} rot={-Math.PI / 2} f={f} act="knead" ph={i * 2} seed={`bk${i}`} />
    </group>)}
    <mesh position={[-6.0, 0.4, 6]}><boxGeometry args={[3, 0.8, 0.6]} /><M c="#EBD3AE" map={T.brick} /></mesh>
    {[0, 1, 2, 3, 4, 5].map((k) => <group key={k} position={[-7.2 + k * 0.48, 0.8, 6]}><Jar s={1.05} c={k % 2 ? '#9C5530' : P.clay} /></group>)}
    {Array.from({length: 7}).map((_, k) => <mesh key={k} position={[-3 + k * 0.6, 0.13, 7.5]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.22, 12]} /><M c="#D9A464" /></mesh>)}
    {/* street life */}
    {Array.from({length: 9}).map((_, i) => { const dirn = i % 2 ? 1 : -1; const x = ((f * 0.03 * dirn + i * 2.1) % 14 + 14) % 14 - 7; return <Worker key={i} p={[x, 0, 6.6 + (i % 3) * 0.55]} rot={dirn > 0 ? Math.PI / 2 : -Math.PI / 2} f={f} act={i % 3 === 0 ? 'carry' : 'walk'} ph={i} seed={`tw${i}`} />; })}
    <Worker p={[3, 0, 8.6]} rot={Math.PI} f={f} act="idle" seed="tw_a" />
    <Worker p={[3.6, 0, 8.4]} rot={-Math.PI * 0.8} f={f} act="point" seed="tw_b" head={0} />
    {/* a healer tending a hurt worker */}
    <group position={[7, 0, 7.2]}>
      <mesh position={[0, 0.25, 0]}><boxGeometry args={[1.6, 0.12, 0.7]} /><M c={P.wood} map={T.wood} /></mesh>
      <group position={[-0.65, 0.3, 0]} rotation={[0, 0, -Math.PI / 2]}><Worker p={[0, 0, 0]} f={f} act="idle" seed="pt1" noShadow s={0.9} /></group>
      <mesh position={[0.1, 0.42, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.3, 8]} /><M c={P.linen} /></mesh>
      <Worker p={[0.2, 0, 0.75]} rot={Math.PI} f={f} act="knead" seed="hl_er" head={1} />
    </group>
  </group>;
};

// ---------- boats bringing stone on the Nile ----------
export const Boats: React.FC<{f: number}> = ({f}) => {
  const T = useT();
  return <group>{[0, 1].map((k) => { const x = -60 + ((f * 0.03 + k * 40) % 120); return <group key={k} position={[x, 0.05, -69 + k * 3]} rotation={[0, Math.PI / 2, 0]}>
    <mesh scale={[1, 0.5, 3.2]}><sphereGeometry args={[1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><M c={P.wood} map={T.wood} /></mesh>
    <mesh position={[0, 0.35, 0]}><boxGeometry args={[1.0, 0.5, 1.6]} /><M c={P.stone} map={T.stone} /></mesh>
    <mesh position={[0, 2, 1.2]}><cylinderGeometry args={[0.05, 0.05, 4, 6]} /><M c={P.wood2} /></mesh>
    <mesh position={[0, 2.4, 1.2]}><planeGeometry args={[1.8, 2.4]} /><meshToonMaterial color={P.linen} side={THREE.DoubleSide} /></mesh>
    <Worker p={[0, 0, -2]} f={f} act="lever" seed={`bt${k}`} noShadow s={0.9} />
  </group>; })}</group>;
};
