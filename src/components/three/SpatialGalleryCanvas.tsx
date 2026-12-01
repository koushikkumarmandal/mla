import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GalleryItem } from '@/src/data/constituencyData';
import { detectWebGlSupport, useReducedMotionPreference } from '@/src/utils/webgl';

interface SpatialGalleryCanvasProps {
  items: GalleryItem[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onOpenLightbox: (item: GalleryItem) => void;
}

function GalleryEnvironment() {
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

interface FloatingFrameProps {
  item: GalleryItem;
  index: number;
  total: number;
  activeIndex: number;
  isHovered: boolean;
  onHover: (idx: number | null) => void;
  onClick: () => void;
  reducedMotion: boolean;
}

function FloatingGalleryFrame({
  item,
  index,
  total,
  activeIndex,
  isHovered,
  onHover,
  onClick,
  reducedMotion,
}: FloatingFrameProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { gl } = useThree();

  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(item.image);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    return tex;
  }, [item.image, gl]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);

    // Arrange frames in a smooth orbital 3D arc centered on activeIndex
    let rel = index - activeIndex;
    if (total > 2) {
      if (rel > total / 2) rel -= total;
      if (rel < -total / 2) rel += total;
    }

    const angleStep = total <= 3 ? 0.56 : 0.48;
    const theta = rel * angleStep;
    const radius = 5.4;
    const isFocused = rel === 0;

    const targetX = Math.sin(theta) * radius;
    const targetZ = Math.cos(theta) * radius - radius + (isFocused ? 0.65 : -0.35) + (isHovered ? 0.35 : 0);
    const floatY = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.1 + index * 1.3) * 0.08;
    const targetY = (isFocused ? 0.14 : -0.08) + (isHovered ? 0.14 : 0) + floatY;
    const targetRotY = -theta * 0.85;
    const targetScale = isFocused ? (isHovered ? 1.1 : 1.05) : isHovered ? 0.94 : 0.84;

    groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, targetX, 5.2, dt);
    groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, targetY, 5.2, dt);
    groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, targetZ, 5.2, dt);
    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotY, 5.2, dt);

    const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5.5, dt);
    groupRef.current.scale.setScalar(s);
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(index);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(null);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onClick();
  };

  const isActive = index === activeIndex;

  return (
    <group
      ref={groupRef}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Brushed Gold Frame Backing */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[2.92, 2.02, 0.07]} />
        <meshStandardMaterial
          color={isActive ? '#D4A853' : '#524429'}
          metalness={0.92}
          roughness={isActive ? 0.22 : 0.45}
        />
      </mesh>
      {/* Inner Obsidian Mat */}
      <mesh position={[0, 0, -0.008]}>
        <boxGeometry args={[2.78, 1.88, 0.02]} />
        <meshStandardMaterial color="#0A0A0E" roughness={0.85} metalness={0.1} />
      </mesh>
      {/* High-Res Photograph Plane */}
      <mesh position={[0, 0, 0.008]}>
        <planeGeometry args={[2.68, 1.78]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.38}
          metalness={0.05}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={isActive ? 0.24 : 0.08}
        />
      </mesh>
      {/* Subtle Golden Pedestal Accent for Active Item */}
      <mesh position={[0, -1.16, 0]}>
        <boxGeometry args={[isActive ? 1.6 : 0.5, 0.025, 0.04]} />
        <meshStandardMaterial
          color={isActive ? '#E8C57B' : '#3A3224'}
          metalness={0.9}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

function CarouselCameraRig({ pointerX }: { pointerX: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerX.current * 0.55, 3.8, dt);
    camera.lookAt(0, 0.04, 0);
  });
  return null;
}

export const SpatialGalleryCanvas: React.FC<SpatialGalleryCanvasProps> = ({
  items,
  activeIndex,
  onSelectIndex,
  onOpenLightbox,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const pointerX = useRef(0);
  const reducedMotion = useReducedMotionPreference();
  const webgl = useMemo(() => detectWebGlSupport(), []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  if (!webgl.available) {
    return null;
  }

  return (
    <div
      className="w-full h-[420px] sm:h-[470px] relative select-none"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerX.current = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      }}
      onPointerLeave={() => {
        pointerX.current = 0;
      }}
    >
      <Canvas
        dpr={webgl.isSoftwareGl ? [1, 1] : [1, 1.8]}
        camera={{ position: [0, 0.22, 4.9], fov: 42, near: 0.1, far: 40 }}
        gl={{
          antialias: !webgl.isSoftwareGl,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
      >
        <GalleryEnvironment />
        <CarouselCameraRig pointerX={pointerX} />
        <hemisphereLight args={['#CAD4E8', '#1F180D', 0.85]} />
        <directionalLight position={[4, 5, 6]} intensity={2.1} color="#FFE5BC" />
        <directionalLight position={[-5, 2, 3]} intensity={0.85} color="#9FB5DE" />

        {items.map((item, idx) => (
          <FloatingGalleryFrame
            key={item.id}
            item={item}
            index={idx}
            total={items.length}
            activeIndex={activeIndex}
            isHovered={hoveredIdx === idx}
            onHover={setHoveredIdx}
            onClick={() => {
              if (idx === activeIndex) {
                onOpenLightbox(item);
              } else {
                onSelectIndex(idx);
              }
            }}
            reducedMotion={reducedMotion}
          />
        ))}

        {/* Reflective Architectural Stage Floor */}
        <mesh position={[0, -1.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[9, 48]} />
          <meshStandardMaterial color="#0A0A0E" roughness={0.42} metalness={0.55} />
        </mesh>
        <mesh position={[0, -1.43, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.2, 5.26, 64]} />
          <meshStandardMaterial color="#8E6E2F" metalness={0.9} roughness={0.28} />
        </mesh>
      </Canvas>
    </div>
  );
};

export default SpatialGalleryCanvas;
