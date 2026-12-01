import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BIOGRAPHY_MILESTONES } from '@/src/data/constituencyData';
import { OfficialPhotoMap } from '@/src/context/OfficialMediaContext';
import {
  detectWebGlSupport,
  QualityMode,
  sharedSceneState,
  useIsMobileViewport,
  useReducedMotionPreference,
} from '@/src/utils/webgl';

// Pre-allocated math helpers (zero GC inside render loop)
const _tmpVec = new THREE.Vector3();
const _tmpLook = new THREE.Vector3();
const _tmpColor = new THREE.Color();
const _tmpFogColor = new THREE.Color();
const _dummy = new THREE.Object3D();

const SECTION_FOG_COLORS = [
  new THREE.Color('#070709'), // 0: Hero Obsidian
  new THREE.Color('#0B0907'), // 1: Leadership Hall of Statecraft Warm Bronze
  new THREE.Color('#0C0A08'), // 2: Biography Amber Obsidian
  new THREE.Color('#080A0E'), // 3: Development Slate
  new THREE.Color('#08080D'), // 4: Gallery Twilight
  new THREE.Color('#070A0C'), // 5: Constituency Map Dusk
  new THREE.Color('#09080A'), // 6: Citizen Grievance Sanctuary
];

function useDynamicTexture(url: string, anisotropyMax = 8): THREE.Texture {
  const { gl } = useThree();
  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(anisotropyMax, gl.capabilities.getMaxAnisotropy());
    return tex;
  }, [url, gl, anisotropyMax]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return texture;
}

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = new RoomEnvironment();
    const renderTarget = pmrem.fromScene(env, 0.04);
    scene.environment = renderTarget.texture;
    env.dispose();
    pmrem.dispose();
    return () => {
      renderTarget.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);
  return null;
}

/**
 * Custom GLSL Volumetric Golden God-Ray Cone descending over the 3D Monument
 */
function VolumetricGodRay() {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#E8C57B') },
    }),
    []
  );

  useFrame((state) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh position={[0, 1.35, -0.3]} rotation={[0, 0, 0]}>
      <coneGeometry args={[3.4, 7.6, 36, 1, true]} />
      <shaderMaterial
        ref={matRef}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          varying vec3 vNormalView;
          void main() {
            vUv = uv;
            vNormalView = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform vec3 uColor;
          varying vec2 vUv;
          varying vec3 vNormalView;
          void main() {
            float verticalFade = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.2, vUv.y);
            float rays = 0.72 + 0.28 * sin(vUv.x * 24.0 + uTime * 0.45);
            float edgeSoft = pow(abs(vNormalView.z), 1.3);
            float alpha = verticalFade * rays * edgeSoft * 0.11;
            gl_FragColor = vec4(uColor, alpha);
          }
        `}
      />
    </mesh>
  );
}

/**
 * Custom GLSL Radial Golden Aura Halo behind the MLA Portrait Monolith
 */
function GoldenAuraHalo() {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorInner: { value: new THREE.Color('#F0CB7D') },
      uColorOuter: { value: new THREE.Color('#8E5D1A') },
      uIntensity: { value: 0.78 },
    }),
    []
  );

  useFrame((state) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh position={[0, 0.05, -0.48]}>
      <planeGeometry args={[7.8, 9.2]} />
      <shaderMaterial
        ref={matRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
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
          uniform vec3 uColorInner;
          uniform vec3 uColorOuter;
          uniform float uIntensity;
          varying vec2 vUv;

          void main() {
            vec2 centered = (vUv - 0.5) * vec2(1.0, 1.15);
            float dist = length(centered);
            float pulse = 0.93 + 0.07 * sin(uTime * 0.85);
            float core = exp(-dist * dist * 6.2) * pulse;
            float ring = smoothstep(0.47, 0.23, dist) * smoothstep(0.09, 0.28, dist) * 0.46;
            float alpha = clamp((core * 0.68 + ring) * uIntensity, 0.0, 0.88);
            vec3 col = mix(uColorOuter, uColorInner, clamp(core * 1.45, 0.0, 1.0));
            gl_FragColor = vec4(col, alpha);
          }
        `}
      />
    </mesh>
  );
}

/**
 * Floating 3D Companion Leadership Plaque orbiting around the MLA Monolith
 */
function OrbitingLeadershipPlaque({
  url,
  angleOffset,
  radius,
  yOffset,
  reducedMotion,
}: {
  url: string;
  angleOffset: number;
  radius: number;
  yOffset: number;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const tex = useDynamicTexture(url, 4);

  useFrame((state) => {
    if (!ref.current) return;
    const t = reducedMotion ? 0 : state.clock.elapsedTime * 0.18;
    const theta = angleOffset + t;
    ref.current.position.x = Math.cos(theta) * radius;
    ref.current.position.z = Math.sin(theta) * radius - 0.85;
    ref.current.position.y = yOffset + (reducedMotion ? 0 : Math.sin(t * 2.4 + angleOffset) * 0.12);
    ref.current.rotation.y = -theta + Math.PI * 0.5;
  });

  return (
    <group ref={ref}>
      <mesh position={[0, 0, -0.025]}>
        <boxGeometry args={[1.08, 0.78, 0.036]} />
        <meshStandardMaterial color="#B58B3B" metalness={0.92} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[0.98, 0.68]} />
        <meshStandardMaterial
          map={tex}
          roughness={0.4}
          metalness={0.08}
          emissive="#ffffff"
          emissiveMap={tex}
          emissiveIntensity={0.14}
        />
      </mesh>
    </group>
  );
}

/**
 * 12-Part Composite 3D Portrait Monument of MLA Prashanta Digar
 */
function PortraitMonolith({
  photos,
  reducedMotion,
  isMobile,
  inspect3DMode,
}: {
  photos: OfficialPhotoMap;
  reducedMotion: boolean;
  isMobile: boolean;
  inspect3DMode: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const shaderMatRef = useRef<THREE.ShaderMaterial>(null);

  const portraitTexture = useDynamicTexture(photos.portraitHero, 8);

  const frameGeometry = useMemo(() => {
    const w = 2.68;
    const h = 3.52;
    const border = 0.098;
    const outer = new THREE.Shape();
    outer.moveTo(-w / 2, -h / 2);
    outer.lineTo(w / 2, -h / 2);
    outer.lineTo(w / 2, h / 2);
    outer.lineTo(-w / 2, h / 2);
    outer.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-w / 2 + border, -h / 2 + border);
    hole.lineTo(w / 2 - border, -h / 2 + border);
    hole.lineTo(w / 2 - border, h / 2 - border);
    hole.lineTo(-w / 2 + border, h / 2 - border);
    hole.closePath();
    outer.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(outer, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.036,
      bevelSize: 0.028,
      bevelSegments: 4,
    });
    geo.center();
    return geo;
  }, []);

  useEffect(() => {
    return () => frameGeometry.dispose();
  }, [frameGeometry]);

  const portraitUniforms = useMemo(
    () => ({
      uMap: { value: portraitTexture },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uGoldRim: { value: new THREE.Color('#E8C57B') },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Sync dynamic texture changes into shader uniform live
  useEffect(() => {
    portraitUniforms.uMap.value = portraitTexture;
    if (shaderMatRef.current) {
      shaderMatRef.current.uniforms.uMap.value = portraitTexture;
    }
  }, [portraitTexture, portraitUniforms]);

  // 16 sculptural brass degree ticks along the outer astrolabe ring
  const ringTicks = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = sharedSceneState.scrollProgress;
    const mx = sharedSceneState.mouseX;
    const my = sharedSceneState.mouseY;

    if (shaderMatRef.current) {
      shaderMatRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      shaderMatRef.current.uniforms.uMouse.value.set(mx, my);
    }

    if (!groupRef.current) return;

    let targetX = isMobile ? 0 : 1.55;
    let targetY = isMobile ? 0.32 : 0.08;
    let targetZ = isMobile ? -0.4 : 0.25;
    let targetRotY = -0.18;
    let targetRotX = 0.02;
    let targetScale = isMobile ? 0.84 : 1.05;

    if (inspect3DMode) {
      // Center stage for full 360° user inspection
      targetX = 0;
      targetY = 0.08;
      targetZ = 0;
      targetRotY = 0;
      targetRotX = 0;
      targetScale = isMobile ? 0.88 : 1.08;
    } else if (p < 0.14) {
      const t = p / 0.14;
      targetX = THREE.MathUtils.lerp(isMobile ? 0 : 1.55, 0, t);
      targetY = THREE.MathUtils.lerp(isMobile ? 0.32 : 0.08, 0.45, t);
      targetZ = THREE.MathUtils.lerp(isMobile ? -0.4 : 0.25, -2.4, t);
      targetRotY = THREE.MathUtils.lerp(-0.18, 0.1, t);
      targetScale = THREE.MathUtils.lerp(isMobile ? 0.84 : 1.05, 0.82, t);
    } else if (p < 0.30) {
      const t = (p - 0.14) / 0.16;
      targetX = THREE.MathUtils.lerp(0, isMobile ? 0 : -1.85, t);
      targetY = THREE.MathUtils.lerp(0.45, 0.15, t);
      targetZ = THREE.MathUtils.lerp(-2.4, -0.4, t);
      targetRotY = THREE.MathUtils.lerp(0.1, 0.25, t);
      targetScale = THREE.MathUtils.lerp(0.82, isMobile ? 0.72 : 0.94, t);
    } else if (p < 0.48) {
      const milestoneOffset = (sharedSceneState.activeMilestoneIndex - 2) * 0.08;
      targetX = isMobile ? 0 : -1.85;
      targetY = 0.15;
      targetZ = -0.5;
      targetRotY = 0.25 + milestoneOffset;
      targetScale = isMobile ? 0.7 : 0.92;
    } else if (p < 0.84) {
      targetX = 0;
      targetY = 1.25;
      targetZ = -6.8;
      targetRotY = Math.sin(state.clock.elapsedTime * 0.25) * 0.14;
      targetScale = 0.62;
    } else {
      const t = (p - 0.84) / 0.16;
      targetX = THREE.MathUtils.lerp(0, isMobile ? 0 : 2.55, t);
      targetY = THREE.MathUtils.lerp(1.25, 0.25, t);
      targetZ = THREE.MathUtils.lerp(-6.8, -1.6, t);
      targetRotY = THREE.MathUtils.lerp(0, -0.26, t);
      targetScale = THREE.MathUtils.lerp(0.62, isMobile ? 0.65 : 0.82, t);
    }

    const parallaxX = reducedMotion || inspect3DMode ? 0 : mx * 0.18;
    const parallaxY = reducedMotion || inspect3DMode ? 0 : my * 0.11;
    const breatheY = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.9) * 0.05;

    groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, targetX + parallaxX * 0.4, 3.8, dt);
    groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, targetY + breatheY + parallaxY * 0.3, 3.8, dt);
    groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, targetZ, 3.8, dt);

    groupRef.current.rotation.y = THREE.MathUtils.damp(
      groupRef.current.rotation.y,
      targetRotY + (reducedMotion || inspect3DMode ? 0 : mx * 0.22),
      4.2,
      dt
    );
    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      targetRotX + (reducedMotion || inspect3DMode ? 0 : -my * 0.12),
      4.2,
      dt
    );

    const nextScale = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 4.0, dt);
    groupRef.current.scale.setScalar(nextScale);

    if (!reducedMotion) {
      if (outerRingRef.current) {
        outerRingRef.current.rotation.z += dt * 0.13;
        outerRingRef.current.rotation.x = Math.PI * 0.08 + Math.sin(state.clock.elapsedTime * 0.35) * 0.09;
      }
      if (innerRingRef.current) {
        innerRingRef.current.rotation.z -= dt * 0.19;
        innerRingRef.current.rotation.y = Math.cos(state.clock.elapsedTime * 0.3) * 0.22;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* Part 1: Volumetric Golden Spotlight Cone */}
      <VolumetricGodRay />

      {/* Part 2: Golden Volumetric Backlight Halo */}
      <GoldenAuraHalo />

      {/* Part 3: Deep Obsidian Monolith Back Slab with Engraved Gold Back Emblem */}
      <mesh position={[0, 0, -0.1]}>
        <boxGeometry args={[2.78, 3.62, 0.16]} />
        <meshStandardMaterial color="#0D0D12" roughness={0.72} metalness={0.32} />
      </mesh>
      {/* Back-side brushed brass architectural crest (visible when orbiting 360°) */}
      <mesh position={[0, 0, -0.19]} rotation={[0, Math.PI, 0]}>
        <ringGeometry args={[0.52, 0.6, 48]} />
        <meshStandardMaterial color="#D4A853" metalness={0.94} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, -0.19]} rotation={[0, Math.PI, Math.PI / 4]}>
        <boxGeometry args={[0.55, 0.55, 0.02]} />
        <meshStandardMaterial color="#8E6E2F" metalness={0.9} roughness={0.28} />
      </mesh>

      {/* Part 4: Extruded Beveled Brushed-Gold Architectural Frame */}
      <mesh geometry={frameGeometry} position={[0, 0, 0.02]}>
        <meshPhysicalMaterial
          color="#D4A853"
          metalness={0.94}
          roughness={0.2}
          clearcoat={0.7}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Part 5: Four Sculptural Corner Brass Finials */}
      {[
        [-1.34, 1.76],
        [1.34, 1.76],
        [-1.34, -1.76],
        [1.34, -1.76],
      ].map(([cx, cy], idx) => (
        <mesh key={idx} position={[cx, cy, 0.06]}>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial color="#F0CB7D" metalness={0.96} roughness={0.16} />
        </mesh>
      ))}

      {/* Part 6: Inner Obsidian Shadow Reveal */}
      <mesh position={[0, 0, 0.055]}>
        <boxGeometry args={[2.51, 3.35, 0.02]} />
        <meshStandardMaterial color="#08080B" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* Part 7: High-Resolution MLA Prashanta Digar Portrait Plane with Custom GLSL Shader */}
      <mesh position={[0, 0, 0.074]}>
        <planeGeometry args={[2.46, 3.3]} />
        <shaderMaterial
          ref={shaderMatRef}
          uniforms={portraitUniforms}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            uniform sampler2D uMap;
            uniform float uTime;
            uniform vec2 uMouse;
            uniform vec3 uGoldRim;
            varying vec2 vUv;

            void main() {
              vec4 tex = texture2D(uMap, vUv);
              float sheenPos = fract(uTime * 0.09 + uMouse.x * 0.16);
              float diag = vUv.x * 0.7 + vUv.y * 0.3;
              float sheen = smoothstep(0.08, 0.0, abs(diag - sheenPos)) * 0.08;

              float edgeX = min(vUv.x, 1.0 - vUv.x);
              float edgeY = min(vUv.y, 1.0 - vUv.y);
              float edgeDist = min(edgeX, edgeY);
              float rimGlow = smoothstep(0.055, 0.0, edgeDist) * 0.26;

              float vignette = smoothstep(0.96, 0.36, length((vUv - 0.5) * vec2(1.05, 0.92)));
              vec3 color = tex.rgb * (0.87 + 0.13 * vignette) + uGoldRim * (sheen + rimGlow);
              gl_FragColor = vec4(color, 1.0);
            }
          `}
        />
      </mesh>

      {/* Part 8: Stepped Architectural Pedestal Plinth */}
      <mesh position={[0, -1.96, 0.02]}>
        <boxGeometry args={[2.05, 0.08, 0.32]} />
        <meshStandardMaterial color="#B88E3D" metalness={0.92} roughness={0.26} />
      </mesh>
      <mesh position={[0, -2.06, 0.02]}>
        <boxGeometry args={[2.35, 0.1, 0.44]} />
        <meshStandardMaterial color="#14141A" metalness={0.4} roughness={0.62} />
      </mesh>

      {/* Part 9: Outer Astrolabe Brass Gimbal Ring with 16 Degree Notches */}
      <group ref={outerRingRef} position={[0, 0.04, -0.26]}>
        <mesh>
          <torusGeometry args={[2.62, 0.016, 16, 128]} />
          <meshStandardMaterial color="#D4A853" metalness={0.95} roughness={0.18} />
        </mesh>
        {ringTicks.map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 2.62, Math.sin(ang) * 2.62, 0]}
            rotation={[0, 0, ang]}
          >
            <boxGeometry args={[0.1, 0.018, 0.024]} />
            <meshStandardMaterial color="#F0CB7D" metalness={0.95} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Part 10: Inner Counter-Rotating Celestial Brass Ring */}
      <mesh ref={innerRingRef} position={[0, 0.04, -0.18]} rotation={[0.42, 0.25, 0]}>
        <torusGeometry args={[2.2, 0.01, 12, 96]} />
        <meshStandardMaterial
          color="#E8C57B"
          metalness={0.92}
          roughness={0.22}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Part 11 & 12: Orbiting 3D Companion Leadership Plaques */}
      <OrbitingLeadershipPlaque
        url={photos.withSukantaMajumdar}
        angleOffset={0.4}
        radius={3.15}
        yOffset={0.72}
        reducedMotion={reducedMotion}
      />
      <OrbitingLeadershipPlaque
        url={photos.withSuvenduAdhikari}
        angleOffset={2.5}
        radius={3.25}
        yOffset={-0.35}
        reducedMotion={reducedMotion}
      />
      <OrbitingLeadershipPlaque
        url={photos.withDilipGhosh}
        angleOffset={4.6}
        radius={3.1}
        yOffset={0.22}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

/**
 * 3D Triumphal Architectural Colonnade Tunnel that the camera flies through as you scroll!
 */
function ArchitecturalColonnadeCorridor({ reducedMotion }: { reducedMotion: boolean }) {
  const leftPillarRef = useRef<THREE.InstancedMesh>(null);
  const rightPillarRef = useRef<THREE.InstancedMesh>(null);
  const archRibRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const count = 14;

  useEffect(() => {
    if (!leftPillarRef.current || !rightPillarRef.current || !archRibRef.current) return;
    for (let i = 0; i < count; i++) {
      const z = 4 - i * 3.1;

      _dummy.position.set(-5.6, 0.6, z);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(0.22, 6.2, 0.22);
      _dummy.updateMatrix();
      leftPillarRef.current.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(5.6, 0.6, z);
      _dummy.updateMatrix();
      rightPillarRef.current.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(0, 3.7, z);
      _dummy.scale.set(11.4, 0.08, 0.14);
      _dummy.updateMatrix();
      archRibRef.current.setMatrixAt(i, _dummy.matrix);
    }
    leftPillarRef.current.instanceMatrix.needsUpdate = true;
    rightPillarRef.current.instanceMatrix.needsUpdate = true;
    archRibRef.current.instanceMatrix.needsUpdate = true;
    leftPillarRef.current.computeBoundingSphere();
    rightPillarRef.current.computeBoundingSphere();
    archRibRef.current.computeBoundingSphere();
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current || reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const targetZ = sharedSceneState.scrollProgress * 18.0;
    groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, targetZ, 3.0, dt);
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={leftPillarRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#16161D" metalness={0.45} roughness={0.55} />
      </instancedMesh>
      <instancedMesh ref={rightPillarRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#16161D" metalness={0.45} roughness={0.55} />
      </instancedMesh>
      <instancedMesh ref={archRibRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#8F6F2F" metalness={0.92} roughness={0.26} />
      </instancedMesh>
    </group>
  );
}

/**
 * Flowing 3D Golden Helical Ribbon weaving down the scroll corridor
 */
function GoldenHelicalRibbon({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const angle = t * Math.PI * 4.5;
      pts.push(
        new THREE.Vector3(
          Math.cos(angle) * 4.4,
          Math.sin(angle * 0.7) * 1.9,
          4 - t * 28
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 120, 0.018, 8, false);
  }, []);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state, delta) => {
    if (!ref.current || reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    ref.current.rotation.z = state.clock.elapsedTime * 0.06;
    ref.current.position.z = THREE.MathUtils.damp(
      ref.current.position.z,
      sharedSceneState.scrollProgress * 14,
      3.0,
      dt
    );
  });

  return (
    <mesh ref={ref} geometry={geometry}>
      <meshStandardMaterial
        color="#D4A853"
        emissive="#8E6E2F"
        emissiveIntensity={0.45}
        metalness={0.95}
        roughness={0.2}
      />
    </mesh>
  );
}

/**
 * 3D Architectural Biography Timeline Plates suspended in space during Biography Chapter
 */
function BiographyTimeline3D({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const { gl } = useThree();

  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    return BIOGRAPHY_MILESTONES.map((m) => {
      const tex = loader.load(m.image);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy());
      return tex;
    });
  }, [gl]);

  useEffect(() => {
    return () => textures.forEach((t) => t.dispose());
  }, [textures]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const p = sharedSceneState.scrollProgress;

    const activeFactor =
      p < 0.25
        ? 0
        : p < 0.31
        ? (p - 0.25) / 0.06
        : p < 0.45
        ? 1
        : p < 0.52
        ? 1 - (p - 0.45) / 0.07
        : 0;

    const targetZ = THREE.MathUtils.lerp(-10.5, -1.5, activeFactor);
    const targetY =
      THREE.MathUtils.lerp(-2.5, 0.25, activeFactor) +
      (sharedSceneState.activeMilestoneIndex - 2) * 0.28;

    groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, targetZ, 3.2, dt);
    groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, targetY, 3.2, dt);
    groupRef.current.visible = groupRef.current.position.z > -9.6;

    if (!reducedMotion && groupRef.current.visible) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        -0.28 + sharedSceneState.mouseX * 0.1 + Math.sin(state.clock.elapsedTime * 0.4) * 0.04,
        3.5,
        dt
      );
    }
  });

  return (
    <group ref={groupRef} position={[2.8, -2.5, -10.5]}>
      <mesh position={[0, 0, -0.15]}>
        <cylinderGeometry args={[0.014, 0.014, 6.2, 12]} />
        <meshStandardMaterial color="#D4A853" metalness={0.92} roughness={0.22} />
      </mesh>
      {BIOGRAPHY_MILESTONES.map((milestone, idx) => {
        const y = (2 - idx) * 1.15;
        const xOffset = idx % 2 === 0 ? 0.65 : -0.55;
        const zOffset = idx * -0.25;
        return (
          <group key={milestone.id} position={[xOffset, y, zOffset]} rotation={[0, -0.18, 0]}>
            <mesh position={[-xOffset * 0.5, 0, -0.05]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.007, 0.007, Math.abs(xOffset), 8]} />
              <meshStandardMaterial color="#B88E3D" metalness={0.9} roughness={0.28} />
            </mesh>
            <mesh position={[-xOffset, 0, -0.15]}>
              <octahedronGeometry args={[0.068, 0]} />
              <meshStandardMaterial color="#E8C57B" metalness={0.95} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0, -0.03]}>
              <boxGeometry args={[1.28, 0.86, 0.04]} />
              <meshStandardMaterial color="#171512" metalness={0.55} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <planeGeometry args={[1.18, 0.76]} />
              <meshStandardMaterial map={textures[idx]} roughness={0.42} metalness={0.05} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * Instanced Floating Golden Particles for atmospheric cinematic depth
 */
function GoldenDustField({
  count,
  reducedMotion,
}: {
  count: number;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: (Math.random() - 0.5) * 17,
        y: (Math.random() - 0.5) * 10,
        z: (Math.random() - 0.5) * 16 - 2,
        scale: 0.012 + Math.random() * 0.028,
        speed: 0.18 + Math.random() * 0.36,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, [count]);

  useEffect(() => {
    if (!meshRef.current) return;
    const palette = ['#F0CB7D', '#D4A853', '#A87F32', '#F5E6C4'];
    for (let i = 0; i < count; i++) {
      _tmpColor.set(palette[i % palette.length]);
      meshRef.current.setColorAt(i, _tmpColor);
    }
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [count]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const scrollShift = sharedSceneState.scrollProgress * 6.0;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      const y = ((p.y + t * p.speed * 0.25 + scrollShift + 5) % 10) - 5;
      const x = p.x + Math.sin(t * p.speed + p.phase) * 0.24;
      const z = p.z + Math.cos(t * p.speed * 0.7 + p.phase) * 0.22;
      _dummy.position.set(x, y, z);
      _dummy.rotation.set(t * 0.4 + p.phase, t * 0.3, 0);
      _dummy.scale.setScalar(p.scale);
      _dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, _dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color="#E8C57B"
        emissive="#D4A853"
        emissiveIntensity={0.8}
        roughness={0.22}
        metalness={0.88}
      />
    </instancedMesh>
  );
}

function ArchitecturalPlinthFloor() {
  return (
    <group position={[0, -2.45, -4]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[52, 64]} />
        <meshStandardMaterial color="#09090D" roughness={0.55} metalness={0.42} />
      </mesh>
      <gridHelper args={[36, 36, '#574420', '#17171F']} position={[0, 0.02, 0]} />
    </group>
  );
}

function CameraAndAtmosphereRig({
  reducedMotion,
  inspect3DMode,
  isSoftwareGl,
}: {
  reducedMotion: boolean;
  inspect3DMode: boolean;
  isSoftwareGl: boolean;
}) {
  const { camera, scene } = useThree();
  const keyLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = sharedSceneState.scrollProgress;
    const mx = reducedMotion ? 0 : sharedSceneState.mouseX;
    const my = reducedMotion ? 0 : sharedSceneState.mouseY;

    if (!inspect3DMode) {
      const targetCamX = Math.sin(p * Math.PI * 1.8) * 1.25 + mx * 0.48;
      const targetCamY = 0.25 + Math.cos(p * Math.PI * 1.4) * 0.28 + my * 0.24;
      const targetCamZ = THREE.MathUtils.lerp(5.95, 4.75, Math.sin(p * Math.PI));

      _tmpVec.set(targetCamX, targetCamY, targetCamZ);
      camera.position.lerp(_tmpVec, 1 - Math.exp(-3.4 * dt));

      _tmpLook.set(mx * 0.2, my * 0.14, -0.7);
      camera.lookAt(_tmpLook);
    }

    const idx = Math.min(
      SECTION_FOG_COLORS.length - 1,
      Math.max(0, sharedSceneState.sectionIndex)
    );
    const desiredBg = SECTION_FOG_COLORS[idx];
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(desiredBg, 1 - Math.exp(-2.4 * dt));
    } else {
      scene.background = desiredBg.clone();
    }
    if (scene.fog instanceof THREE.FogExp2) {
      _tmpFogColor.copy(scene.fog.color).lerp(desiredBg, 1 - Math.exp(-2.4 * dt));
      scene.fog.color.copy(_tmpFogColor);
    }

    if (keyLightRef.current) {
      keyLightRef.current.position.x = 4.2 + mx * 2.0;
      keyLightRef.current.position.y = 4.5 + my * 1.3;
    }
  });

  return (
    <>
      <fogExp2 attach="fog" args={['#070709', 0.068]} />
      <hemisphereLight args={['#B8C4DB', '#2B1F11', 0.78]} />
      <directionalLight
        ref={keyLightRef}
        position={[4.2, 4.5, 5.2]}
        intensity={2.45}
        color="#FFE2B3"
      />
      <directionalLight position={[-4.5, 2.2, 2.5]} intensity={1.0} color="#A3B9E0" />
      <pointLight position={[0.4, 0.8, -1.8]} intensity={4.2} distance={10} decay={2} color="#E6B65A" />
      {inspect3DMode && (
        <OrbitControls
          enableDamping={!isSoftwareGl}
          dampingFactor={0.07}
          minDistance={3.2}
          maxDistance={9.5}
          maxPolarAngle={Math.PI * 0.62}
          minPolarAngle={Math.PI * 0.28}
        />
      )}
    </>
  );
}

interface StoryExperienceCanvasProps {
  qualityMode: QualityMode;
  photos: OfficialPhotoMap;
  inspect3DMode: boolean;
}

export const StoryExperienceCanvas: React.FC<StoryExperienceCanvasProps> = ({
  qualityMode,
  photos,
  inspect3DMode,
}) => {
  const reducedMotion = useReducedMotionPreference();
  const isMobile = useIsMobileViewport();
  const [contextLost, setContextLost] = useState(false);

  const webglInfo = useMemo(() => detectWebGlSupport(), []);

  const useLiteFallback = !webglInfo.available || contextLost || qualityMode === 'lite';

  const dpr: [number, number] = useMemo(() => {
    if (webglInfo.isSoftwareGl) return [1, 1];
    if (qualityMode === 'balanced' || isMobile) return [1, 1.35];
    return [1, 2];
  }, [webglInfo.isSoftwareGl, qualityMode, isMobile]);

  const particleCount = useMemo(() => {
    if (webglInfo.isSoftwareGl || isMobile) return 85;
    if (qualityMode === 'balanced') return 140;
    return 220;
  }, [webglInfo.isSoftwareGl, qualityMode, isMobile]);

  if (useLiteFallback) {
    return (
      <div
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#070709]"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-65"
          style={{
            background:
              'radial-gradient(circle at 68% 42%, rgba(212,168,83,0.24) 0%, rgba(16,14,12,0.75) 45%, #070709 82%)',
          }}
        />
        <div className="hidden lg:block absolute right-[10%] top-[16%] w-[360px] h-[480px] rounded-sm border border-[#D4A853]/35 overflow-hidden shadow-2xl opacity-75">
          <img
            src={photos.portraitHero}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-0 ${
        inspect3DMode ? 'z-30 pointer-events-auto cursor-grab active:cursor-grabbing' : 'z-0 pointer-events-none'
      }`}
      aria-hidden={!inspect3DMode}
    >
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0.25, 5.95], fov: 40, near: 0.1, far: 80 }}
        gl={{
          antialias: !webglInfo.isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          const dom = gl.domElement;
          const onLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          const onRestored = () => setContextLost(false);
          dom.addEventListener('webglcontextlost', onLost, false);
          dom.addEventListener('webglcontextrestored', onRestored, false);
        }}
      >
        <StudioEnvironment />
        <CameraAndAtmosphereRig
          reducedMotion={reducedMotion}
          inspect3DMode={inspect3DMode}
          isSoftwareGl={webglInfo.isSoftwareGl}
        />
        <ArchitecturalColonnadeCorridor reducedMotion={reducedMotion} />
        <GoldenHelicalRibbon reducedMotion={reducedMotion} />
        <PortraitMonolith
          photos={photos}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          inspect3DMode={inspect3DMode}
        />
        <BiographyTimeline3D reducedMotion={reducedMotion} />
        <GoldenDustField count={particleCount} reducedMotion={reducedMotion} />
        <ArchitecturalPlinthFloor />
      </Canvas>
    </div>
  );
};
