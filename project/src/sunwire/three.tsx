import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {random} from 'remotion';

const OL = new THREE.MeshBasicMaterial({color: '#1b1626', side: THREE.BackSide});
// inverted-hull ink outline
const O: React.FC<{children: React.ReactNode; k?: number}> = ({children, k = 1.06}) => <group>{children}{React.Children.map(children, (c: any) => React.cloneElement(c, {material: OL, scale: k, key: 'ol'}))}</group>;

const brass = () => new THREE.MeshPhongMaterial({color: '#c99a3a', specular: '#fff1b8', shininess: 90, emissive: '#2a1600'});
const CamSet: React.FC<{pos: [number, number, number]; look: [number, number, number]; fov?: number}> = ({pos, look, fov = 35}) => {
  const {camera} = useThree();
  camera.position.set(...pos); (camera as THREE.PerspectiveCamera).fov = fov; (camera as THREE.PerspectiveCamera).updateProjectionMatrix(); camera.lookAt(...look);
  return null;
};

export const Machine3D: React.FC<{noDesk?: boolean; press: number; cam: {pos: [number, number, number]; look: [number, number, number]; fov?: number}; lamp?: number; aur?: number; glow?: number}> = ({press, cam, lamp = 1, aur = 0, glow = 0, noDesk}) => {
  const M = useMemo(() => ({
    wood: new THREE.MeshPhongMaterial({color: '#7a4526', specular: '#553322', shininess: 25}),
    wood2: new THREE.MeshPhongMaterial({color: '#5a2f1a', specular: '#442211', shininess: 20}),
    brass: brass(),
    coil: new THREE.MeshPhongMaterial({color: '#b5562a', specular: '#ffb080', shininess: 50}),
    black: new THREE.MeshPhongMaterial({color: '#1d1a22', specular: '#888', shininess: 70}),
    wire: new THREE.MeshPhongMaterial({color: '#d36b2c', emissive: '#ffcf5a', emissiveIntensity: 0, shininess: 60}),
  }), []);
  M.wire.emissiveIntensity = glow * 2.2;
  const kr = -0.09 * press; // key lever tilt
  const ar = 0.06 * press;  // sounder armature
  return (
    <ThreeCanvas width={1080} height={1920} camera={{fov: 35, near: 0.05, far: 100}} gl={{alpha: true}} style={{position: 'absolute'}}>
      <CamSet {...cam} />
      <ambientLight intensity={0.35} color="#8a7ab0" />
      <pointLight position={[-2.5, 3.2, 2.5]} intensity={40 * lamp} distance={20} color="#ffc27a" />
      <directionalLight position={[3, 2, -3]} intensity={2.4 * aur} color="#5dffb5" />
      <directionalLight position={[-3, 2.5, -3]} intensity={1.6 * aur} color="#ff5f8a" />
      <directionalLight position={[2, 4, 4]} intensity={0.5} color="#ffffff" />
      {/* key: base + lever + knob */}
      <group position={[-0.9, 0, 0.6]} rotation={[0, 0.25, 0]}>
        <O><mesh position={[0, 0.08, 0]} material={M.wood}><boxGeometry args={[1.6, 0.16, 0.7]} /></mesh></O>
        <O><mesh position={[0.15, 0.24, 0]} material={M.brass}><boxGeometry args={[0.18, 0.16, 0.3]} /></mesh></O>
        <group position={[0.15, 0.34, 0]} rotation={[0, 0, kr]}>
          <O><mesh position={[-0.35, 0.03, 0]} material={M.brass}><boxGeometry args={[1.1, 0.06, 0.1]} /></mesh></O>
          <O><mesh position={[-0.85, 0.11, 0]} material={M.black}><cylinderGeometry args={[0.17, 0.2, 0.12, 24]} /></mesh></O>
          <O><mesh position={[-0.85, 0.06, 0]} material={M.brass}><cylinderGeometry args={[0.06, 0.06, 0.1, 12]} /></mesh></O>
        </group>
        <O><mesh position={[0.55, 0.24, 0]} material={M.brass}><cylinderGeometry args={[0.07, 0.09, 0.16, 16]} /></mesh></O>
        <O><mesh position={[-0.6, 0.2, 0.22]} material={M.brass}><cylinderGeometry args={[0.05, 0.05, 0.1, 12]} /></mesh></O>
      </group>
      {/* sounder: base, two coils, posts, armature */}
      <group position={[0.75, 0, -0.35]} rotation={[0, -0.35, 0]}>
        <O><mesh position={[0, 0.09, 0]} material={M.wood2}><boxGeometry args={[1.4, 0.18, 0.9]} /></mesh></O>
        {[-0.18, 0.18].map((z) => <group key={z}>
          <O><mesh position={[-0.2, 0.42, z]} material={M.coil}><cylinderGeometry args={[0.15, 0.15, 0.48, 24]} /></mesh></O>
          <O><mesh position={[-0.2, 0.68, z]} material={M.brass}><cylinderGeometry args={[0.17, 0.17, 0.05, 24]} /></mesh></O>
        </group>)}
        <O><mesh position={[0.45, 0.55, 0]} material={M.brass}><boxGeometry args={[0.12, 0.75, 0.12]} /></mesh></O>
        <group position={[0.45, 0.82, 0]} rotation={[0, 0, ar]}>
          <O><mesh position={[-0.42, 0, 0]} material={M.brass}><boxGeometry args={[0.95, 0.07, 0.42]} /></mesh></O>
          <O><mesh position={[-0.9, 0.0, 0]} material={M.black}><boxGeometry args={[0.08, 0.16, 0.16]} /></mesh></O>
        </group>
        <O><mesh position={[0.45, 0.95, 0]} material={M.brass}><sphereGeometry args={[0.07, 16, 12]} /></mesh></O>
      </group>
      {/* wire from sounder going back + up */}
      <mesh material={M.wire}><tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(1.3, 0.2, -0.5), new THREE.Vector3(2.0, 0.25, -1.2), new THREE.Vector3(2.6, 1.5, -2.6), new THREE.Vector3(2.4, 3.5, -3.4)]), 40, 0.035, 8, false]} /></mesh>
      <mesh material={M.wire}><tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(-0.3, 0.2, 0.7), new THREE.Vector3(0.4, 0.05, 0.4), new THREE.Vector3(0.9, 0.12, -0.2)]), 20, 0.03, 8, false]} /></mesh>
      {/* desk */}
      {!noDesk && <mesh position={[0, -0.05, 0]} material={M.wood2}><boxGeometry args={[9, 0.1, 6]} /></mesh>}
    </ThreeCanvas>
  );
};

const earthTex = () => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = '#2f6fd6'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = i % 4 ? '#4fbf6a' : '#d8c27a'; g.beginPath(); g.ellipse(random('ex' + i) * 512, 40 + random('ey' + i) * 176, 20 + random('ew' + i) * 50, 12 + random('eh' + i) * 30, random('er' + i) * 3, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 18); g.fillRect(0, 238, 512, 18);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
export const Earth3D: React.FC<{rot: number; aur: number; zoom: number}> = ({rot, aur, zoom}) => {
  const tex = useMemo(earthTex, []);
  const mat = useMemo(() => new THREE.MeshToonMaterial({map: tex}), [tex]);
  const ring = useMemo(() => new THREE.MeshBasicMaterial({color: '#57ffb0', transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false}), []);
  const ring2 = useMemo(() => new THREE.MeshBasicMaterial({color: '#ff5f8a', transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false}), []);
  ring.opacity = .85 * aur; ring2.opacity = .55 * aur;
  return (
    <ThreeCanvas width={1080} height={1920} camera={{fov: 30, near: 0.1, far: 100}} gl={{alpha: true}} style={{position: 'absolute'}}>
      <CamSet pos={[0, 0, 18 / zoom]} look={[0, 0, 0]} fov={30} />
      <ambientLight intensity={0.25} color="#6070ff" />
      <directionalLight position={[-6, 2, 3]} intensity={3.2} color="#fff0c8" />
      <group rotation={[0.42, rot, 0.1]}>
        <O k={1.025}><mesh material={mat}><sphereGeometry args={[1.6, 64, 48]} /></mesh></O>
        <mesh position={[0, 1.18, 0]} rotation={[Math.PI / 2, 0, 0]} material={ring}><torusGeometry args={[0.95, 0.07, 12, 64]} /></mesh>
        <mesh position={[0, 1.26, 0]} rotation={[Math.PI / 2, 0, 0]} material={ring2}><torusGeometry args={[0.85, 0.12, 12, 64]} /></mesh>
        <mesh position={[0, -1.18, 0]} rotation={[Math.PI / 2, 0, 0]} material={ring}><torusGeometry args={[0.95, 0.07, 12, 64]} /></mesh>
      </group>
    </ThreeCanvas>
  );
};

// project a world point to screen px for a Machine3D camera
export type Cam3 = {pos: [number, number, number]; look: [number, number, number]; fov?: number};
export const proj = (p: [number, number, number], cam: Cam3): [number, number] => {
  const c = new THREE.PerspectiveCamera(cam.fov ?? 35, 1080 / 1920, 0.05, 100); c.position.set(...cam.pos); c.lookAt(...cam.look); c.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(c); return [(v.x + 1) / 2 * 1080, (1 - v.y) / 2 * 1920];
};
export const knobWorld = (press: number): [number, number, number] => {
  const g = new THREE.Object3D(); g.position.set(-0.9, 0, 0.6); g.rotation.y = 0.25;
  const l = new THREE.Object3D(); l.position.set(0.15, 0.34, 0); l.rotation.z = -0.09 * press; g.add(l);
  const k = new THREE.Object3D(); k.position.set(-0.85, 0.2, 0); l.add(k); g.updateMatrixWorld(true);
  const v = new THREE.Vector3(); k.getWorldPosition(v); return [v.x, v.y, v.z];
};
