import * as THREE from "three";
import { clamp, lerp, smoothstep } from "./math";
import { fbm3, valueNoise3 } from "./noise";

/**
 * 全部贴图都在运行时程序化生成，不依赖任何外部图片资源。
 * 星球贴图按行分片生成并让出主线程，避免阻塞首屏 UI 动画。
 */

const nextTick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("无法创建 2D canvas 上下文");
  return ctx;
}

function toTexture(canvas: HTMLCanvasElement, srgb: boolean, repeat = false): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
  }
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export interface PlanetTextures {
  day: THREE.CanvasTexture;
  night: THREE.CanvasTexture;
  clouds: THREE.CanvasTexture;
}

const planetCache = new Map<number, Promise<PlanetTextures>>();

/** 带缓存的异步贴图生成，配合 React Suspense 使用 */
export function getPlanetTextures(size = 1024): Promise<PlanetTextures> {
  const cached = planetCache.get(size);
  if (cached) return cached;
  const promise = createPlanetTextures(size);
  planetCache.set(size, promise);
  return promise;
}

async function createPlanetTextures(size: number): Promise<PlanetTextures> {
  const width = size;
  const height = size / 2;
  // 云层用半分辨率：本身是柔和的低频图案，肉眼几乎无差别，但省下 3/4 的计算量
  const cloudWidth = width / 2;
  const cloudHeight = height / 2;
  const dayCanvas = createCanvas(width, height);
  const nightCanvas = createCanvas(width, height);
  const cloudCanvas = createCanvas(cloudWidth, cloudHeight);
  const dayCtx = context2d(dayCanvas);
  const nightCtx = context2d(nightCanvas);
  const cloudCtx = context2d(cloudCanvas);
  const dayImg = dayCtx.createImageData(width, height);
  const nightImg = nightCtx.createImageData(width, height);
  const cloudImg = cloudCtx.createImageData(cloudWidth, cloudHeight);

  const SEA = 0.5;

  for (let y = 0; y < height; y++) {
    const lat = (0.5 - (y + 0.5) / height) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const absLat = Math.abs(sinLat);

    for (let x = 0; x < width; x++) {
      const lon = ((x + 0.5) / width) * Math.PI * 2;
      // 在球面上采样噪声，保证经度方向无缝
      const px = cosLat * Math.cos(lon);
      const py = sinLat;
      const pz = cosLat * Math.sin(lon);
      const i = (y * width + x) * 4;

      const continent = fbm3(px * 1.6 + 3.1, py * 1.6, pz * 1.6, 5, 11);
      const detail = fbm3(px * 7, py * 7, pz * 7, 3, 29);
      const h = continent + (detail - 0.5) * 0.16;

      let r: number;
      let g: number;
      let b: number;
      let light = 0;

      if (h < SEA) {
        // 浅海 → 深海
        const depth = clamp((SEA - h) / 0.22, 0, 1);
        r = lerp(56, 8, depth);
        g = lerp(138, 40, depth);
        b = lerp(222, 122, depth);
      } else {
        const elevation = clamp((h - SEA) / 0.28, 0, 1);
        const moisture = fbm3(px * 3.3, py * 3.3, pz * 3.3, 2, 53);
        // 植被 → 裸岩 → 雪线
        if (elevation < 0.3) {
          const t = elevation / 0.3;
          r = lerp(86, 44, t);
          g = lerp(160, 112, t);
          b = lerp(92, 72, t);
        } else if (elevation < 0.65) {
          const t = (elevation - 0.3) / 0.35;
          r = lerp(44, 146, t);
          g = lerp(112, 130, t);
          b = lerp(72, 118, t);
        } else {
          const t = (elevation - 0.65) / 0.35;
          r = lerp(146, 238, t);
          g = lerp(130, 244, t);
          b = lerp(118, 252, t);
        }
        // 干旱带：低湿度 + 中低纬度
        const dry =
          (1 - smoothstep(0.34, 0.5, moisture)) *
          smoothstep(0.05, 0.2, absLat) *
          (1 - smoothstep(0.45, 0.62, absLat));
        r = lerp(r, 204, dry * 0.8);
        g = lerp(g, 178, dry * 0.8);
        b = lerp(b, 122, dry * 0.8);

        // 城市灯光：集群 + 线状网络 + 零散点
        if (absLat < 0.82) {
          const cluster = smoothstep(0.4, 0.6, fbm3(px * 4.5, py * 4.5, pz * 4.5, 2, 71));
          const ridge = 1 - Math.abs(2 * valueNoise3(px * 30, py * 30, pz * 30, 91) - 1);
          const dots = valueNoise3(px * 96, py * 96, pz * 96, 97);
          const coast = 1 - smoothstep(0, 0.08, h - SEA);
          light =
            cluster * (smoothstep(0.78, 0.96, ridge) * 0.9 + smoothstep(0.62, 0.88, dots) * 0.95);
          light *= 1 + coast * 0.7;
          light = clamp(light, 0, 1);
        }
      }

      // 极地冰盖
      const ice = smoothstep(0.84, 0.93, absLat + (detail - 0.5) * 0.12);
      r = lerp(r, 236, ice);
      g = lerp(g, 244, ice);
      b = lerp(b, 255, ice);

      dayImg.data[i] = r;
      dayImg.data[i + 1] = g;
      dayImg.data[i + 2] = b;
      dayImg.data[i + 3] = 255;

      nightImg.data[i] = 255 * light;
      nightImg.data[i + 1] = 196 * light;
      nightImg.data[i + 2] = 112 * light;
      nightImg.data[i + 3] = 255;
    }

    if (y % 32 === 31) await nextTick();
  }

  // 云层：带域扭曲的分形噪声
  for (let y = 0; y < cloudHeight; y++) {
    const lat = (0.5 - (y + 0.5) / cloudHeight) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    for (let x = 0; x < cloudWidth; x++) {
      const lon = ((x + 0.5) / cloudWidth) * Math.PI * 2;
      const px = cosLat * Math.cos(lon);
      const py = sinLat;
      const pz = cosLat * Math.sin(lon);
      const warp = fbm3(px * 2.2, py * 2.2, pz * 2.2, 2, 131);
      const cloud = fbm3(px * 3.2 + warp * 1.4, py * 3.2 + warp, pz * 3.2 - warp * 1.2, 4, 151);
      const value = smoothstep(0.56, 0.8, cloud) * 255;
      const i = (y * cloudWidth + x) * 4;
      cloudImg.data[i] = value;
      cloudImg.data[i + 1] = value;
      cloudImg.data[i + 2] = value;
      cloudImg.data[i + 3] = 255;
    }
    if (y % 32 === 31) await nextTick();
  }

  dayCtx.putImageData(dayImg, 0, 0);
  nightCtx.putImageData(nightImg, 0, 0);
  cloudCtx.putImageData(cloudImg, 0, 0);

  return {
    day: toTexture(dayCanvas, true),
    night: toTexture(nightCanvas, true),
    clouds: toTexture(cloudCanvas, false, true),
  };
}

/** 柔和的径向辉光（光晕、引擎尾焰、粒子） */
export function createGlowTexture(size = 256): THREE.CanvasTexture {
  const canvas = createCanvas(size, size);
  const ctx = context2d(canvas);
  const c = size / 2;
  const gradient = ctx.createRadialGradient(c, c, 0, c, c, c);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.18, "rgba(255,255,255,0.72)");
  gradient.addColorStop(0.45, "rgba(255,255,255,0.22)");
  gradient.addColorStop(0.75, "rgba(255,255,255,0.05)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return toTexture(canvas, true);
}

/** 四角星芒 */
export function createSparkleTexture(size = 128): THREE.CanvasTexture {
  const canvas = createCanvas(size, size);
  const ctx = context2d(canvas);
  const c = size / 2;
  const gradient = ctx.createRadialGradient(c, c, 0, c, c, c);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.12, "rgba(255,255,255,0.6)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.08)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  ctx.globalCompositeOperation = "lighter";
  for (const [w, h] of [
    [size, size * 0.035],
    [size * 0.035, size],
  ]) {
    const beam = ctx.createLinearGradient(c - w / 2, c - h / 2, c + w / 2, c + h / 2);
    beam.addColorStop(0, "rgba(255,255,255,0)");
    beam.addColorStop(0.5, "rgba(255,255,255,0.95)");
    beam.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = beam;
    ctx.fillRect(c - w / 2, c - h / 2, w, h);
  }
  return toTexture(canvas, true);
}

/** 深蓝宇宙 + 蓝紫星云（等距柱状投影，贴在天球内壁） */
export function createNebulaTexture(size = 1024): THREE.CanvasTexture {
  const width = size;
  const height = size / 2;
  const canvas = createCanvas(width, height);
  const ctx = context2d(canvas);
  const img = ctx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const lat = (0.5 - (y + 0.5) / height) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    for (let x = 0; x < width; x++) {
      const lon = ((x + 0.5) / width) * Math.PI * 2;
      const px = cosLat * Math.cos(lon);
      const py = sinLat;
      const pz = cosLat * Math.sin(lon);
      const i = (y * width + x) * 4;

      const n = fbm3(px * 1.8, py * 1.8, pz * 1.8, 5, 201);
      const violet = smoothstep(0.45, 0.85, fbm3(px * 3.1 + 7, py * 3.1, pz * 3.1, 4, 211));
      const cloud = smoothstep(0.44, 0.82, n);
      // 一条倾斜的银河带
      const bandCoord = py * 0.72 + px * 0.48 - pz * 0.5;
      const band = Math.exp(-bandCoord * bandCoord * 9);

      img.data[i] = clamp(6 + cloud * (22 + violet * 62) + band * (10 + cloud * 34), 0, 255);
      img.data[i + 1] = clamp(10 + cloud * (32 + violet * 20) + band * (18 + cloud * 38), 0, 255);
      img.data[i + 2] = clamp(30 + cloud * (96 + violet * 66) + band * (48 + cloud * 78), 0, 255);
      img.data[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return toTexture(canvas, true);
}

/** 带环行星的气态条纹 */
export function createGasGiantTexture(size = 512): THREE.CanvasTexture {
  const width = size;
  const height = size / 2;
  const canvas = createCanvas(width, height);
  const ctx = context2d(canvas);
  const img = ctx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const lat = (0.5 - (y + 0.5) / height) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    for (let x = 0; x < width; x++) {
      const lon = ((x + 0.5) / width) * Math.PI * 2;
      const px = cosLat * Math.cos(lon);
      const py = sinLat;
      const pz = cosLat * Math.sin(lon);
      const i = (y * width + x) * 4;

      const wobble = fbm3(px * 3, py * 8, pz * 3, 3, 301) * 0.1;
      const band = Math.sin((py + wobble) * 21) * 0.5 + 0.5;
      const storm = fbm3(px * 6, py * 6, pz * 6, 3, 311);
      const t = clamp(band * 0.75 + storm * 0.35, 0, 1);

      img.data[i] = lerp(128, 240, t);
      img.data[i + 1] = lerp(104, 214, t);
      img.data[i + 2] = lerp(150, 196, t);
      img.data[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return toTexture(canvas, true);
}
