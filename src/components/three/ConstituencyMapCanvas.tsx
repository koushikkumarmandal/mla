import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ConstituencyLandmark, MapLandmarkCategory } from '@/src/data/constituencyData';
import { detectWebGlSupport, useReducedMotionPreference } from '@/src/utils/webgl';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

interface ConstituencyMapCanvasProps {
  landmarks: ConstituencyLandmark[];
  activeCategory: 'All' | MapLandmarkCategory;
  selectedLandmark: ConstituencyLandmark | null;
  onSelectLandmark: (landmark: ConstituencyLandmark) => void;
  resetTrigger: number;
}

function MapEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = new RoomEnvironment();
    const rt = pmrem.fromScene(env, 0.04);
    scene.environment = rt.texture;
    env.dispose();
    pmrem.dispose();
    return () => {
      rt.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);
  return null;
}

/**
 * Animated Dwarakeswar River flowing along the eastern edge of Goghat I–Arambagh corridor
 */
function DwarakeswarRiverWater({ reducedMotion }: { reducedMotion: boolean }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color('#0B1B2B') },
      uShallow: { value: new THREE.Color('#1A3A52') },
      uGold: { value: new THREE.Color('#D4A853') },
    }),
    []
  );

  useFrame((state) => {
    if (matRef.current && !reducedMotion) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh position={[5.8, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[3.8, 15.6, 20, 44]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform vec3 uDeep;
          uniform vec3 uShallow;
          uniform vec3 uGold;
          varying vec2 vUv;

          void main() {
            float flow = vUv.y * 14.0 - uTime * 0.45;
            float wave1 = sin(flow + sin(vUv.x * 10.0) * 1.4) * 0.5 + 0.5;
            float wave2 = cos(vUv.y * 20.0 + uTime * 0.35 + vUv.x * 8.0) * 0.5 + 0.5;
            float shimmer = pow(wave1 * wave2, 3.0);
            float bankFade = smoothstep(0.0, 0.28, vUv.x);
            vec3 water = mix(uShallow, uDeep, bankFade);
            float ghatReflect = smoothstep(0.32, 0.0, vUv.x) * (0.28 + 0.45 * shimmer);
            vec3 finalColor = water + uGold * (shimmer * 0.14 + ghatReflect * 0.42);
            gl_FragColor = vec4(finalColor, 1.0);
          }
        `}
      />
    </mesh>
  );
}

/**
 * Animated Miniature 3D Commuter Train gliding along the Sheoraphuli–Goghat Railway Corridor
 */
function AnimatedGoghatTrain({ reducedMotion }: { reducedMotion: boolean }) {
  const trainRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!trainRef.current || reducedMotion) return;
    const t = (state.clock.elapsedTime * 0.55) % 14.5;
    trainRef.current.position.z = -7.2 + t;
  });

  return (
    <group ref={trainRef} position={[3.45, 0.14, -2]}>
      {/* Lead EMU Coach */}
      <mesh position={[0, 0, 0.65]}>
        <boxGeometry args={[0.18, 0.18, 0.58]} />
        <meshStandardMaterial color="#D8D5CD" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.02, 0.95]}>
        <boxGeometry args={[0.14, 0.08, 0.03]} />
        <meshStandardMaterial color="#F0CB7D" emissive="#F0CB7D" emissiveIntensity={1.5} />
      </mesh>
      {/* Second Coach */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.18, 0.18, 0.58]} />
        <meshStandardMaterial color="#426791" metalness={0.45} roughness={0.4} />
      </mesh>
      {/* Third Coach */}
      <mesh position={[0, 0, -0.65]}>
        <boxGeometry args={[0.18, 0.18, 0.58]} />
        <meshStandardMaterial color="#D8D5CD" metalness={0.5} roughness={0.35} />
      </mesh>
    </group>
  );
}

/**
 * Instanced Palm Groves & Rural Bengal Greenery across Goghat I & II
 */
function GoghatFoliageInstanced() {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopyRef = useRef<THREE.InstancedMesh>(null);

  const trees = useMemo(() => {
    const coords: [number, number, number][] = [];
    let seed = 108;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const blocked: [number, number, number][] = [
      [-0.8, -1.6, 1.5],
      [-0.4, 1.3, 1.4],
      [2.4, -0.5, 1.6],
      [0.6, 3.6, 1.6],
      [2.2, -3.7, 1.4],
      [-4.4, -2.8, 1.5],
    ];
    for (let i = 0; i < 200 && coords.length < 95; i++) {
      const x = -6.2 + rand() * 9.5;
      const z = -6.4 + rand() * 12.8;
      if (Math.abs(x - 3.45) < 0.55 || Math.abs(z - -0.25) < 0.58) continue;
      if (blocked.some(([bx, bz, r]) => Math.hypot(x - bx, z - bz) < r)) continue;
      coords.push([x, z, 0.72 + rand() * 0.48]);
    }
    return coords;
  }, []);

  useEffect(() => {
    if (!trunkRef.current || !canopyRef.current) return;
    const greens = ['#2C4B33', '#35583D', '#27422D', '#406040'];

    trees.forEach(([x, z, scale], i) => {
      _dummy.position.set(x, 0.15 * scale, z);
      _dummy.scale.set(scale, scale, scale);
      _dummy.rotation.set(0, i * 0.7, 0);
      _dummy.updateMatrix();
      trunkRef.current!.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(x, 0.44 * scale, z);
      _dummy.scale.set(scale, scale * 1.15, scale);
      _dummy.updateMatrix();
      canopyRef.current!.setMatrixAt(i, _dummy.matrix);

      _color.set(greens[i % greens.length]);
      canopyRef.current!.setColorAt(i, _color);
    });

    trunkRef.current.instanceMatrix.needsUpdate = true;
    canopyRef.current.instanceMatrix.needsUpdate = true;
    if (canopyRef.current.instanceColor) canopyRef.current.instanceColor.needsUpdate = true;
    trunkRef.current.computeBoundingSphere();
    canopyRef.current.computeBoundingSphere();
  }, [trees]);

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, trees.length]}>
        <cylinderGeometry args={[0.04, 0.06, 0.3, 6]} />
        <meshStandardMaterial color="#4B3828" roughness={0.9} metalness={0.05} />
      </instancedMesh>
      <instancedMesh ref={canopyRef} args={[undefined, undefined, trees.length]}>
        <dodecahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial color="#34563B" roughness={0.82} metalness={0.05} />
      </instancedMesh>
    </group>
  );
}

/**
 * Ambient Rural Bengal Village Clusters & Paddy Fields
 */
function AmbientVillageFabric() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const blocks = useMemo(() => {
    const arr: [number, number, number, number, number][] = [
      [-2.8, 1.4, 0.65, 0.32, 0.55],
      [-3.9, 2.4, 0.75, 0.3, 0.55],
      [-5.1, 0.9, 0.68, 0.34, 0.6],
      [-2.4, -4.6, 0.7, 0.32, 0.55],
      [0.4, -4.9, 0.65, 0.36, 0.5],
      [1.2, 1.6, 0.7, 0.34, 0.55],
      [-1.8, 3.8, 0.72, 0.3, 0.55],
      [-3.4, 4.4, 0.68, 0.32, 0.55],
      [2.6, 3.1, 0.65, 0.36, 0.5],
      [-5.0, -5.0, 0.7, 0.3, 0.6],
      [-2.6, -1.6, 0.6, 0.32, 0.5],
      [0.8, -1.9, 0.62, 0.35, 0.52],
    ];
    return arr;
  }, []);

  useEffect(() => {
    if (!meshRef.current) return;
    const palette = ['#2A2522', '#262830', '#312A24', '#23252D'];
    blocks.forEach(([x, z, w, h, d], i) => {
      _dummy.position.set(x, h / 2, z);
      _dummy.scale.set(w, h, d);
      _dummy.rotation.set(0, 0, 0);
      _dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, _dummy.matrix);
      _color.set(palette[i % palette.length]);
      meshRef.current!.setColorAt(i, _color);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    meshRef.current.computeBoundingSphere();
  }, [blocks]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, blocks.length]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#2A2726" roughness={0.8} metalness={0.14} />
    </instancedMesh>
  );
}

/**
 * Multi-Part Procedural 3D Architectural Landmarks for 201 Goghat (SC)
 */
function GoghatLandmarkModel({
  landmark,
  isSelected,
  isHovered,
  isDimmed,
  onSelect,
  onHover,
  reducedMotion,
}: {
  landmark: ConstituencyLandmark;
  isSelected: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  onSelect: () => void;
  onHover: (id: string | null) => void;
  reducedMotion: boolean;
}) {
  const beaconRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (beaconRef.current) {
      const bob = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 2.2 + landmark.position3D[0]) * 0.09;
      const baseH = landmark.modelType === 'temple' ? 2.05 : 1.55;
      beaconRef.current.position.y = THREE.MathUtils.damp(
        beaconRef.current.position.y,
        baseH + bob + (isSelected || isHovered ? 0.24 : 0),
        6,
        dt
      );
      if (!reducedMotion) {
        beaconRef.current.rotation.y += dt * (isSelected ? 1.8 : 0.7);
      }
    }
    if (ringRef.current) {
      const targetScale = isSelected ? 1.38 : isHovered ? 1.18 : 0.96;
      const s = THREE.MathUtils.damp(ringRef.current.scale.x, targetScale, 6, dt);
      ringRef.current.scale.set(s, s, 1);
    }
  });

  const highlightColor = isSelected ? '#F0CB7D' : isHovered ? '#E8C57B' : '#D4A853';
  const bodyOpacity = isDimmed ? 0.32 : 1;

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect();
  };

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(landmark.id);
    document.body.style.cursor = 'pointer';
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(null);
    document.body.style.cursor = 'auto';
  };

  return (
    <group
      position={landmark.position3D}
      onClick={handleClick}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
    >
      {/* Plinth */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[1.72, 0.08, 1.42]} />
        <meshStandardMaterial
          color={isSelected ? '#362D1C' : '#1E1F26'}
          roughness={0.7}
          metalness={0.3}
          transparent={isDimmed}
          opacity={bodyOpacity}
        />
      </mesh>

      {/* Selection Perimeter Brass Ring */}
      <mesh ref={ringRef} position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.88, 0.98, 32]} />
        <meshStandardMaterial
          color={highlightColor}
          emissive={highlightColor}
          emissiveIntensity={isSelected ? 1.25 : isHovered ? 0.8 : 0.28}
          metalness={0.86}
          roughness={0.24}
          transparent
          opacity={isDimmed ? 0.12 : isSelected ? 0.95 : 0.55}
        />
      </mesh>

      {/* 1. Kamarpukur Ramakrishna Math Precinct (Bengal Atchala Temple Spire + Sacred Pukur) */}
      {landmark.modelType === 'temple' && (
        <group position={[0, 0.08, 0]}>
          {/* Main Sanctuary Terracotta Base */}
          <mesh position={[-0.22, 0.28, -0.06]}>
            <boxGeometry args={[0.76, 0.56, 0.72]} />
            <meshStandardMaterial color="#B96545" roughness={0.72} metalness={0.08} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          {/* Curved Lower Bengal Chala Roof */}
          <mesh position={[-0.22, 0.68, -0.06]}>
            <coneGeometry args={[0.58, 0.36, 4]} />
            <meshStandardMaterial color="#9E4F34" roughness={0.76} metalness={0.1} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          {/* Upper Temple Spire Tower */}
          <mesh position={[-0.22, 0.96, -0.06]}>
            <cylinderGeometry args={[0.16, 0.28, 0.34, 8]} />
            <meshStandardMaterial color="#C97351" roughness={0.68} metalness={0.12} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          {/* Golden Kalasa Finial */}
          <mesh position={[-0.22, 1.24, -0.06]}>
            <octahedronGeometry args={[0.09, 0]} />
            <meshStandardMaterial color="#F0CB7D" emissive="#D4A853" emissiveIntensity={0.65} metalness={0.95} roughness={0.18} />
          </mesh>
          {/* Sacred Reflecting Pukur (Pond) with Sandstone Ghats */}
          <mesh position={[0.42, 0.03, 0.08]}>
            <boxGeometry args={[0.56, 0.06, 0.88]} />
            <meshStandardMaterial color="#BFA886" roughness={0.74} metalness={0.08} />
          </mesh>
          <mesh position={[0.42, 0.068, 0.08]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.44, 0.74]} />
            <meshStandardMaterial color="#1E4B68" roughness={0.18} metalness={0.45} />
          </mesh>
        </group>
      )}

      {/* 2. Kamarpukur Rural Hospital */}
      {landmark.modelType === 'hospital' && (
        <group position={[0, 0.08, 0]}>
          <mesh position={[-0.26, 0.34, 0]}>
            <boxGeometry args={[0.85, 0.68, 0.72]} />
            <meshStandardMaterial color="#DCD3C4" roughness={0.68} metalness={0.08} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          <mesh position={[-0.26, 0.74, 0]}>
            <boxGeometry args={[0.9, 0.12, 0.76]} />
            <meshStandardMaterial color="#7C4A35" roughness={0.8} metalness={0.1} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          <mesh position={[0.38, 0.44, 0.06]}>
            <boxGeometry args={[0.56, 0.88, 0.62]} />
            <meshPhysicalMaterial color="#7BA6C2" roughness={0.18} metalness={0.65} clearcoat={0.9} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          <mesh position={[0.38, 0.91, 0.06]}>
            <boxGeometry args={[0.26, 0.05, 0.08]} />
            <meshStandardMaterial color="#E05A47" emissive="#E05A47" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0.38, 0.91, 0.06]}>
            <boxGeometry args={[0.08, 0.05, 0.26]} />
            <meshStandardMaterial color="#E05A47" emissive="#E05A47" emissiveIntensity={0.5} />
          </mesh>
        </group>
      )}

      {/* 3. Goghat Railway Station (GOGT) */}
      {landmark.modelType === 'station' && (
        <group position={[0, 0.08, 0]}>
          <mesh position={[-0.2, 0.28, 0]}>
            <boxGeometry args={[0.52, 0.56, 1.18]} />
            <meshStandardMaterial color="#CCB9A1" roughness={0.72} metalness={0.1} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          <mesh position={[0.34, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 1.32, 16, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#6D7C8D" metalness={0.74} roughness={0.3} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          <mesh position={[0.55, 0.27, -0.45]}>
            <cylinderGeometry args={[0.035, 0.035, 0.54, 8]} />
            <meshStandardMaterial color="#D4A853" metalness={0.86} roughness={0.26} />
          </mesh>
          <mesh position={[0.55, 0.27, 0.45]}>
            <cylinderGeometry args={[0.035, 0.035, 0.54, 8]} />
            <meshStandardMaterial color="#D4A853" metalness={0.86} roughness={0.26} />
          </mesh>
        </group>
      )}

      {/* 4. Garh Mandaran Heritage Fort & Eco-Park */}
      {landmark.modelType === 'fort' && (
        <group position={[0, 0.08, 0]}>
          {/* Sandstone Fort Rampart Wall */}
          <mesh position={[0, 0.28, -0.1]}>
            <boxGeometry args={[1.18, 0.56, 0.74]} />
            <meshStandardMaterial color="#9E7958" roughness={0.82} metalness={0.08} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          {/* Twin Cylindrical Corner Bastions */}
          <mesh position={[-0.56, 0.42, 0.24]}>
            <cylinderGeometry args={[0.2, 0.24, 0.84, 14]} />
            <meshStandardMaterial color="#8E6948" roughness={0.8} metalness={0.08} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          <mesh position={[0.56, 0.42, 0.24]}>
            <cylinderGeometry args={[0.2, 0.24, 0.84, 14]} />
            <meshStandardMaterial color="#8E6948" roughness={0.8} metalness={0.08} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          {/* Central Heritage Gateway Arch Crest */}
          <mesh position={[0, 0.62, 0.22]}>
            <boxGeometry args={[0.52, 0.26, 0.18]} />
            <meshStandardMaterial color="#C8A26A" roughness={0.68} metalness={0.18} />
          </mesh>
          {/* Landscaped Eco-Park Lawn */}
          <mesh position={[0, 0.03, 0.42]}>
            <boxGeometry args={[1.38, 0.06, 0.34]} />
            <meshStandardMaterial color="#2D5A3B" roughness={0.88} metalness={0.04} />
          </mesh>
        </group>
      )}

      {/* 5. Goghat High School & Smart Academic Hub */}
      {landmark.modelType === 'college' && (
        <group position={[0, 0.08, 0]}>
          <mesh position={[0, 0.34, -0.1]}>
            <boxGeometry args={[1.34, 0.68, 0.64]} />
            <meshStandardMaterial color="#B56548" roughness={0.76} metalness={0.06} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          <mesh position={[0, 0.72, -0.1]}>
            <boxGeometry args={[1.42, 0.09, 0.7]} />
            <meshStandardMaterial color="#DDD2BE" roughness={0.62} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0.94, -0.1]}>
            <sphereGeometry args={[0.24, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color="#D4A853" metalness={0.88} roughness={0.26} />
          </mesh>
          <mesh position={[-0.48, 0.24, 0.34]}>
            <boxGeometry args={[0.32, 0.48, 0.34]} />
            <meshStandardMaterial color="#9F573D" roughness={0.78} metalness={0.06} />
          </mesh>
          <mesh position={[0.48, 0.24, 0.34]}>
            <boxGeometry args={[0.32, 0.48, 0.34]} />
            <meshStandardMaterial color="#9F573D" roughness={0.78} metalness={0.06} />
          </mesh>
        </group>
      )}

      {/* 6. Badanganj Agri-Market & Water Complex */}
      {landmark.modelType === 'waterplant' && (
        <group position={[0, 0.08, 0]}>
          <mesh position={[-0.36, 0.18, 0.12]}>
            <cylinderGeometry args={[0.34, 0.36, 0.36, 20]} />
            <meshStandardMaterial color="#9BA6B2" roughness={0.62} metalness={0.22} transparent={isDimmed} opacity={bodyOpacity} />
          </mesh>
          <mesh position={[-0.36, 0.37, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.29, 20]} />
            <meshStandardMaterial color="#2D6E91" roughness={0.2} metalness={0.3} />
          </mesh>
          <mesh position={[0.36, 0.44, -0.1]}>
            <cylinderGeometry args={[0.08, 0.12, 0.88, 12]} />
            <meshStandardMaterial color="#7C8591" roughness={0.7} metalness={0.25} />
          </mesh>
          <mesh position={[0.36, 0.94, -0.1]}>
            <cylinderGeometry args={[0.36, 0.28, 0.34, 20]} />
            <meshStandardMaterial color="#D4D8DE" roughness={0.48} metalness={0.32} />
          </mesh>
          <mesh position={[0.04, 0.2, -0.35]}>
            <boxGeometry args={[0.52, 0.4, 0.34]} />
            <meshStandardMaterial color="#B58E4A" roughness={0.62} metalness={0.25} />
          </mesh>
        </group>
      )}

      {/* Glowing 3D Golden Beacon */}
      <group ref={beaconRef} position={[0, 1.55, 0]}>
        <mesh>
          <octahedronGeometry args={[isSelected ? 0.21 : 0.15, 0]} />
          <meshStandardMaterial
            color={highlightColor}
            emissive={highlightColor}
            emissiveIntensity={isSelected ? 1.5 : isHovered ? 1.0 : 0.55}
            metalness={0.92}
            roughness={0.18}
            transparent={isDimmed}
            opacity={isDimmed ? 0.25 : 1}
          />
        </mesh>
        <mesh position={[0, -0.38, 0]}>
          <cylinderGeometry args={[0.012, 0.004, 0.62, 6]} />
          <meshStandardMaterial
            color={highlightColor}
            transparent
            opacity={isDimmed ? 0.15 : 0.68}
          />
        </mesh>
      </group>
    </group>
  );
}

function MapCameraDirector({
  selectedLandmark,
  resetTrigger,
  isSoftwareGl,
}: {
  selectedLandmark: ConstituencyLandmark | null;
  resetTrigger: number;
  isSoftwareGl: boolean;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const isAnimatingRef = useRef(false);
  const desiredCamPos = useRef(new THREE.Vector3(-9.5, 9.2, 10.6));
  const desiredTarget = useRef(new THREE.Vector3(0.0, 0.2, -0.3));

  useEffect(() => {
    if (selectedLandmark) {
      const [x, , z] = selectedLandmark.position3D;
      desiredTarget.current.set(x, 0.4, z);
      desiredCamPos.current.set(x - 4.4, 5.2, z + 5.2);
      isAnimatingRef.current = true;
    }
  }, [selectedLandmark]);

  useEffect(() => {
    if (resetTrigger > 0) {
      desiredTarget.current.set(0.0, 0.2, -0.3);
      desiredCamPos.current.set(-9.5, 9.2, 10.6);
      isAnimatingRef.current = true;
    }
  }, [resetTrigger]);

  useFrame((_, delta) => {
    if (!isAnimatingRef.current || !controlsRef.current) return;
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-4.5 * dt);

    _targetPos.copy(desiredCamPos.current);
    _targetLook.copy(desiredTarget.current);

    camera.position.lerp(_targetPos, alpha);
    controlsRef.current.target.lerp(_targetLook, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(_targetPos) < 0.06 &&
      controlsRef.current.target.distanceTo(_targetLook) < 0.06
    ) {
      isAnimatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.07}
      minDistance={5.2}
      maxDistance={19}
      maxPolarAngle={Math.PI / 2.25}
      minPolarAngle={Math.PI / 6}
      onStart={() => {
        isAnimatingRef.current = false;
      }}
    />
  );
}

export const ConstituencyMapCanvas: React.FC<ConstituencyMapCanvasProps> = ({
  landmarks,
  activeCategory,
  selectedLandmark,
  onSelectLandmark,
  resetTrigger,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const reducedMotion = useReducedMotionPreference();
  const webgl = useMemo(() => detectWebGlSupport(), []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  if (!webgl.available) return null;

  return (
    <div className="w-full h-full relative select-none">
      <Canvas
        dpr={webgl.isSoftwareGl ? [1, 1] : [1, 1.8]}
        camera={{ position: [-9.5, 9.2, 10.6], fov: 36, near: 0.2, far: 80 }}
        gl={{
          antialias: !webgl.isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
      >
        <color attach="background" args={['#080A0D']} />
        <fogExp2 attach="fog" args={['#080A0D', 0.031]} />

        <MapEnvironment />
        <hemisphereLight args={['#B7C7E4', '#231D14', 0.8]} />
        <directionalLight position={[-7, 12, 8]} intensity={2.25} color="#FFE4B8" />
        <directionalLight position={[10, 6, -6]} intensity={0.85} color="#8BAAD8" />

        <MapCameraDirector
          selectedLandmark={selectedLandmark}
          resetTrigger={resetTrigger}
          isSoftwareGl={webgl.isSoftwareGl}
        />

        <group>
          {/* Extended Western Hooghly Terrain Horizon */}
          <mesh position={[0, -0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[70, 70]} />
            <meshStandardMaterial color="#0A0D12" roughness={0.95} metalness={0.05} />
          </mesh>

          {/* Elevated Architectural Plinth of Goghat I & II Blocks */}
          <mesh position={[-1.4, -0.16, 0]}>
            <boxGeometry args={[10.8, 0.32, 15.6]} />
            <meshStandardMaterial color="#161920" roughness={0.84} metalness={0.14} />
          </mesh>

          {/* Embankment along Dwarakeswar River */}
          <mesh position={[4.05, -0.02, 0]}>
            <boxGeometry args={[0.36, 0.36, 15.6]} />
            <meshStandardMaterial color="#9E8767" roughness={0.72} metalness={0.12} />
          </mesh>

          {/* Animated Dwarakeswar River */}
          <DwarakeswarRiverWater reducedMotion={reducedMotion} />

          {/* Road & Rail Corridors (Y-offset >= 0.02 to prevent Z-fighting) */}
          {/* State Highway 2 (Arambagh — Goghat — Kamarpukur — Badanganj — Bishnupur) */}
          <mesh position={[-1.4, 0.022, -0.25]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[10.6, 0.56]} />
            <meshStandardMaterial color="#262933" roughness={0.85} metalness={0.1} />
          </mesh>
          <mesh position={[-1.4, 0.034, -0.25]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[10.6, 0.04]} />
            <meshStandardMaterial color="#D4A853" roughness={0.5} metalness={0.5} />
          </mesh>

          {/* Kamarpukur — Garh Mandaran Heritage Connector */}
          <mesh position={[0.05, 0.024, 1.3]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.42, 7.6]} />
            <meshStandardMaterial color="#2D2B27" roughness={0.82} metalness={0.1} />
          </mesh>

          {/* Badanganj — North Link Road */}
          <mesh position={[-3.3, 0.024, -2.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.34, 5.4]} />
            <meshStandardMaterial color="#23262F" roughness={0.85} metalness={0.1} />
          </mesh>

          {/* Sheoraphuli — Goghat — Bishnupur Railway Line */}
          <mesh position={[3.45, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.28, 15.4]} />
            <meshStandardMaterial color="#3B3530" roughness={0.9} metalness={0.2} />
          </mesh>
          <mesh position={[3.39, 0.042, 0]}>
            <boxGeometry args={[0.025, 0.025, 15.4]} />
            <meshStandardMaterial color="#9BA5B0" metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[3.51, 0.042, 0]}>
            <boxGeometry args={[0.025, 0.025, 15.4]} />
            <meshStandardMaterial color="#9BA5B0" metalness={0.9} roughness={0.25} />
          </mesh>

          {/* Live Animated 3D Commuter Train on Goghat Rail Line */}
          <AnimatedGoghatTrain reducedMotion={reducedMotion} />

          {/* Golden Survey Grid */}
          <gridHelper args={[16, 16, '#3D321D', '#1C2029']} position={[-1.2, 0.015, 0]} />

          {/* Rural Fabric & Instanced Greenery */}
          <AmbientVillageFabric />
          <GoghatFoliageInstanced />

          {/* Interactive 201 Goghat Landmarks */}
          {landmarks.map((landmark) => {
            const isDimmed =
              activeCategory !== 'All' && landmark.category !== activeCategory;
            return (
              <GoghatLandmarkModel
                key={landmark.id}
                landmark={landmark}
                isSelected={selectedLandmark?.id === landmark.id}
                isHovered={hoveredId === landmark.id}
                isDimmed={isDimmed}
                onSelect={() => onSelectLandmark(landmark)}
                onHover={setHoveredId}
                reducedMotion={reducedMotion}
              />
            );
          })}
        </group>
      </Canvas>
    </div>
  );
};

export default ConstituencyMapCanvas;
