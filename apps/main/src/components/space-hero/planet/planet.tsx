"use client";

import { use, useEffect, useMemo, useRef } from "react";
import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { zoomToPlanet } from "../camera/camera-rig";
import { SCENE } from "../layout";
import { heroStore, setAnchor, useHeroStore } from "../store";
import { damp } from "../utils/math";
import { projectToScreen } from "../utils/screen";
import { createGlowTexture, getPlanetTextures } from "../utils/textures";
import { PlanetAtmosphere } from "./planet-atmosphere";

const planetVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vPosW = worldPosition.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const planetFragment = /* glsl */ `
  uniform sampler2D dayMap;
  uniform sampler2D nightMap;
  uniform vec3 uSunDir;
  uniform vec3 uGlow;
  uniform float uHover;
  uniform float uFade;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vPosW);
    float ndl = dot(N, uSunDir);
    float day = smoothstep(-0.22, 0.42, ndl);

    vec3 surface = texture2D(dayMap, vUv).rgb;
    vec3 lights = texture2D(nightMap, vUv).rgb;

    // 夜面城市灯光，悬停时增强
    float nightMask = 1.0 - smoothstep(-0.12, 0.3, ndl);
    vec3 city = lights * nightMask * (2.1 + uHover * 1.9);

    // 海洋高光
    vec3 H = normalize(uSunDir + V);
    float spec = pow(max(dot(N, H), 0.0), 48.0) * day * 0.55;

    vec3 color = surface * (0.05 + day * 0.95) + city + vec3(0.75, 0.86, 1.0) * spec;

    // 边缘大气光
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);
    color += uGlow * fresnel * (0.5 + day * 0.95) * (1.0 + uHover * 1.1);

    gl_FragColor = vec4(color * uFade, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const cloudVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;

  void main() {
    vUv = uv;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const cloudFragment = /* glsl */ `
  uniform sampler2D cloudMap;
  uniform vec3 uSunDir;
  uniform float uFade;
  varying vec2 vUv;
  varying vec3 vNormalW;

  void main() {
    float cloud = texture2D(cloudMap, vUv).r;
    float day = smoothstep(-0.3, 0.4, dot(normalize(vNormalW), uSunDir));
    vec3 color = vec3(0.95, 0.97, 1.0) * (0.08 + day * 0.8);
    gl_FragColor = vec4(color, cloud * 0.8 * uFade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface PlanetProps {
  textureSize: number;
}

/** 巨大的蓝色星球：自转、云层、夜面城市灯光与大气辉光 */
export function Planet({ textureSize }: PlanetProps) {
  // Suspense：贴图异步生成，期间由 fallback 接管
  const textures = use(getPlanetTextures(textureSize));
  const planetRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const atmosphereMaterial = useRef<THREE.ShaderMaterial | null>(null);
  const hover = useRef(0);
  const fade = useRef(0);
  const hovered = useHeroStore((state) => state.hovered === "planet");
  const { size, camera } = useThree();
  const radius = SCENE.planet.radius;

  const { planetGeometry, cloudGeometry, planetMaterial, cloudMaterial, haloMaterial, temp } =
    useMemo(() => {
      const sunDirection = new THREE.Vector3(...SCENE.sunDirection).normalize();
      const planetGeometry = new THREE.SphereGeometry(radius, 96, 64);
      const cloudGeometry = new THREE.SphereGeometry(radius * 1.014, 72, 48);
      const planetMaterial = new THREE.ShaderMaterial({
        uniforms: {
          dayMap: { value: textures.day },
          nightMap: { value: textures.night },
          uSunDir: { value: sunDirection },
          uGlow: { value: new THREE.Color("#4d8dff") },
          uHover: { value: 0 },
          uFade: { value: 0 },
        },
        vertexShader: planetVertex,
        fragmentShader: planetFragment,
      });
      const cloudMaterial = new THREE.ShaderMaterial({
        uniforms: {
          cloudMap: { value: textures.clouds },
          uSunDir: { value: sunDirection },
          uFade: { value: 0 },
        },
        vertexShader: cloudVertex,
        fragmentShader: cloudFragment,
        transparent: true,
        depthWrite: false,
      });
      const haloMaterial = new THREE.SpriteMaterial({
        map: createGlowTexture(256),
        color: "#3568ff",
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      return {
        planetGeometry,
        cloudGeometry,
        planetMaterial,
        cloudMaterial,
        haloMaterial,
        temp: { anchor: new THREE.Vector3(), screen: { x: 0, y: 0, visible: true } },
      };
    }, [textures, radius]);

  useEffect(() => {
    return () => {
      planetGeometry.dispose();
      cloudGeometry.dispose();
      planetMaterial.dispose();
      cloudMaterial.dispose();
      haloMaterial.map?.dispose();
      haloMaterial.dispose();
    };
  }, [planetGeometry, cloudGeometry, planetMaterial, cloudMaterial, haloMaterial]);

  useFrame((_, dt) => {
    hover.current = damp(hover.current, hovered ? 1 : 0, 3.5, dt);
    // 贴图就绪后淡入，避免突然出现
    fade.current = damp(fade.current, 1, 2.4, dt);
    const boost = hover.current;
    const alpha = fade.current;
    planetMaterial.uniforms.uHover.value = boost;
    planetMaterial.uniforms.uFade.value = alpha;
    cloudMaterial.uniforms.uFade.value = alpha;
    if (atmosphereMaterial.current) {
      atmosphereMaterial.current.uniforms.uIntensity.value = (1.6 + boost * 1.5) * alpha;
    }
    haloMaterial.opacity = (0.55 + boost * 0.3) * alpha;

    if (planetRef.current) planetRef.current.rotation.y += dt * 0.012;
    if (cloudsRef.current) cloudsRef.current.rotation.y -= dt * 0.007;

    // "Explore" 提示锚定在星球左上方边缘
    temp.anchor.set(
      SCENE.planet.position[0] - radius * 0.42,
      SCENE.planet.position[1] + radius * 0.9,
      SCENE.planet.position[2] + radius * 0.3,
    );
    projectToScreen(temp.anchor, camera, size.width, size.height, temp.screen);
    setAnchor("planet", temp.screen.x, temp.screen.y, temp.screen.visible);
  });

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    heroStore.set({ hovered: "planet" });
  };

  const handleOut = () => {
    if (heroStore.get().hovered === "planet") heroStore.set({ hovered: null });
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    zoomToPlanet();
  };

  return (
    <group position={SCENE.planet.position} rotation={[0, 0, 0.28]}>
      <mesh ref={planetRef} geometry={planetGeometry} material={planetMaterial} />
      <mesh ref={cloudsRef} geometry={cloudGeometry} material={cloudMaterial} />
      <PlanetAtmosphere radius={radius} materialRef={atmosphereMaterial} />
      <sprite material={haloMaterial} scale={[radius * 3.1, radius * 3.1, 1]} />
      {/* 低面数碰撞体：只用于 Raycaster，避免对高模球体做射线检测 */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: R3F 网格不是 DOM 元素 */}
      <mesh onPointerOver={handleOver} onPointerOut={handleOut} onClick={handleClick}>
        <sphereGeometry args={[radius, 32, 24]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  );
}
