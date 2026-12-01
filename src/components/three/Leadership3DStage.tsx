import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { LeadershipMoment } from '@/src/data/constituencyData';
import { OfficialPhotoMap } from '@/src/context/OfficialMediaContext';
import { detectWebGlSupport, useReducedMotionPreference } from '@/src/utils/webgl';

const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();

interface Leadership3DStageProps {
  moments: LeadershipMoment[];
  photos: OfficialPhotoMap;
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  onInspectFull: (moment: LeadershipMoment) => void;
}

function HallEnvironment() {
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

function MonumentPanel3D({
  moment,
  imageUrl,
  index,
  total,
  isSelected,
  isHovered,
  onHover,
  onClick,
  reducedMotion,
}: {
  moment: LeadershipMoment;
  imageUrl: string;
  index: number;
  total: number;
  isSelected: boolean;
  isHovered: boolean;
  onHover: (idx: number | null) => void;
  onClick: () => void;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { gl } = useThree();

  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(imageUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    return tex;
  }, [imageUrl, gl]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  // Arrange the 5 leadership monoliths in a majestic 3D curved sanctuary ring
  const radius = 5.4;
  const angle = (index / total) * Math.PI * 2;
  const baseX = Math.sin(angle) * radius;
  const baseZ = Math.cos(angle) * radius;

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const floatY = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.15 + index * 1.4) * 0.06;
    const targetY = (isSelected ? 0.24 : 0.04) + (isHovered ? 0.1 : 0) + floatY;
    const targetScale = isSelected ? 1.12 : isHovered ? 1.04 : 0.96;

    groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, targetY, 5.2, dt);
    const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5.2, dt);
    groupRef.current.scale.setScalar(s);
  });

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(index);
    document.body.style.cursor = 'pointer';
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(null);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onClick();
  };

  return (
    <group
      ref={groupRef}
      position={[baseX, 0.04, baseZ]}
      rotation={[0, angle + Math.PI, 0]}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      {/* Architectural Obsidian Monolith Pedestal Column */}
      <mesh position={[0, -1.62, -0.05]}>
        <boxGeometry args={[2.1, 0.56, 0.42]} />
        <meshStandardMaterial color="#121218" metalness={0.45} roughness={0.55} />
      </mesh>
      <mesh position={[0, -1.32, -0.04]}>
        <boxGeometry args={[2.35, 0.06, 0.48]} />
        <meshStandardMaterial
          color={isSelected ? '#F0CB7D' : '#8E6E2F'}
          metalness={0.94}
          roughness={0.22}
        />
      </mesh>

      {/* Main Brushed Gold Outer Bevel Frame */}
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[3.22, 2.38, 0.12]} />
        <meshPhysicalMaterial
          color={isSelected ? '#E8C57B' : '#9B7834'}
          metalness={0.94}
          roughness={isSelected ? 0.18 : 0.34}
          clearcoat={0.6}
        />
      </mesh>

      {/* Inner Dark Obsidian Fillet */}
      <mesh position={[0, 0, 0.008]}>
        <boxGeometry args={[3.04, 2.2, 0.025]} />
        <meshStandardMaterial color="#09090D" roughness={0.85} metalness={0.12} />
      </mesh>

      {/* High-Resolution Official Leadership Photograph */}
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[2.92, 2.08]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.36}
          metalness={0.05}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={isSelected ? 0.25 : 0.1}
        />
      </mesh>

      {/* Crown Brass Finial Arch */}
      <mesh position={[0, 1.32, -0.02]}>
        <boxGeometry args={[1.45, 0.045, 0.08]} />
        <meshStandardMaterial
          color={isSelected ? '#F0CB7D' : '#6A5325'}
          emissive={isSelected ? '#D4A853' : '#000000'}
          emissiveIntensity={isSelected ? 0.7 : 0}
          metalness={0.95}
          roughness={0.2}
        />
      </mesh>

      {/* Ground Golden Glow Ring */}
      <mesh position={[0, -1.89, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.15, 1.24, 32]} />
        <meshStandardMaterial
          color="#D4A853"
          emissive="#D4A853"
          emissiveIntensity={isSelected ? 1.1 : 0.15}
          transparent
          opacity={isSelected ? 0.9 : 0.28}
        />
      </mesh>
    </group>
  );
}

function HallCameraDirector({
  activeIndex,
  total,
  isSoftwareGl,
}: {
  activeIndex: number;
  total: number;
  isSoftwareGl: boolean;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const flyingRef = useRef(true);

  const radius = 5.4;
  const angle = (activeIndex / total) * Math.PI * 2;
  const panelX = Math.sin(angle) * radius;
  const panelZ = Math.cos(angle) * radius;

  // Place camera inside/across the circular sanctuary facing the active monument
  const camDist = 0.85;
  const goalCamX = Math.sin(angle) * camDist;
  const goalCamZ = Math.cos(angle) * camDist;

  useEffect(() => {
    flyingRef.current = true;
  }, [activeIndex]);

  useFrame((_, delta) => {
    if (!flyingRef.current || !controlsRef.current) return;
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-4.4 * dt);

    _camGoal.set(goalCamX, 0.42, goalCamZ);
    _lookGoal.set(panelX, 0.15, panelZ);

    camera.position.lerp(_camGoal, alpha);
    controlsRef.current.target.lerp(_lookGoal, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(_camGoal) < 0.05 &&
      controlsRef.current.target.distanceTo(_lookGoal) < 0.05
    ) {
      flyingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.07}
      enablePan={false}
      minDistance={3.1}
      maxDistance={8.5}
      maxPolarAngle={Math.PI * 0.56}
      minPolarAngle={Math.PI * 0.32}
      onStart={() => {
        flyingRef.current = false;
      }}
    />
  );
}

/**
 * Central Sculptural Golden Ashoka-Inspired Rotary Pedestal & Chandelier Halo inside the 3D Hall
 */
function SanctuaryCenterpiece({ reducedMotion }: { reducedMotion: boolean }) {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z += delta * 0.16;
    }
  });

  return (
    <group>
      {/* Overhead Monumental Golden Halo Chandelier */}
      <mesh ref={ringRef} position={[0, 3.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[5.4, 0.045, 16, 96]} />
        <meshStandardMaterial
          color="#D4A853"
          emissive="#D4A853"
          emissiveIntensity={0.45}
          metalness={0.94}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 3.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.2, 0.02, 12, 64]} />
        <meshStandardMaterial color="#8E6E2F" metalness={0.92} roughness={0.25} />
      </mesh>

      {/* Reflective Circular Obsidian Sanctuary Floor */}
      <mesh position={[0, -1.91, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[10.5, 64]} />
        <meshStandardMaterial color="#0A0A0E" roughness={0.36} metalness={0.58} />
      </mesh>
      <mesh position={[0, -1.895, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.32, 5.42, 72]} />
        <meshStandardMaterial color="#B58B3B" metalness={0.92} roughness={0.24} />
      </mesh>
      <mesh position={[0, -1.895, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.1, 2.14, 48]} />
        <meshStandardMaterial color="#5A4722" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  );
}

export const Leadership3DStage: React.FC<Leadership3DStageProps> = ({
  moments,
  photos,
  activeIndex,
  onSelectIndex,
  onInspectFull,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const reducedMotion = useReducedMotionPreference();
  const webgl = useMemo(() => detectWebGlSupport(), []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  if (!webgl.available) return null;

  return (
    <div className="w-full h-[470px] sm:h-[540px] relative select-none cursor-grab active:cursor-grabbing">
      <Canvas
        dpr={webgl.isSoftwareGl ? [1, 1] : [1, 1.8]}
        camera={{ position: [0, 0.42, 0.85], fov: 46, near: 0.1, far: 60 }}
        gl={{
          antialias: !webgl.isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
      >
        <color attach="background" args={['#09080A']} />
        <fogExp2 attach="fog" args={['#09080A', 0.048]} />

        <HallEnvironment />
        <hemisphereLight args={['#CAD4E8', '#251B0F', 0.85]} />
        <directionalLight position={[4, 7, 5]} intensity={2.0} color="#FFE4B8" />
        <pointLight position={[0, 2.5, 0]} intensity={5.2} distance={14} decay={2} color="#E8C57B" />

        <HallCameraDirector
          activeIndex={activeIndex}
          total={moments.length}
          isSoftwareGl={webgl.isSoftwareGl}
        />

        <SanctuaryCenterpiece reducedMotion={reducedMotion} />

        {moments.map((moment, idx) => (
          <MonumentPanel3D
            key={moment.id}
            moment={moment}
            imageUrl={photos[moment.slot]}
            index={idx}
            total={moments.length}
            isSelected={idx === activeIndex}
            isHovered={hoveredIdx === idx}
            onHover={setHoveredIdx}
            onClick={() => {
              if (idx === activeIndex) {
                onInspectFull(moment);
              } else {
                onSelectIndex(idx);
              }
            }}
            reducedMotion={reducedMotion}
          />
        ))}
      </Canvas>
    </div>
  );
};

export default Leadership3DStage;
