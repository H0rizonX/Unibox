"use client";

import { RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { IsoScene, piecesToIso } from "@/components/lego/iso";
import { LazyCanvas } from "@/components/lego/lazy-canvas";
import { Reveal } from "@/components/motion/reveal";
import { MOBILE_BRICK_COUNT, PLAYGROUND_BRICKS, SOCKETS } from "@/lib/data/playground";
import type { PieceDef } from "@/lib/lego/pieces";
import { useRuntime } from "@/lib/runtime";
import PlaygroundScene from "./scene";

function Fallback({ bricks }: { bricks: PieceDef[] }) {
  const iso = useMemo(() => piecesToIso(bricks), [bricks]);
  return (
    <div className="flex h-full w-full items-center justify-center">
      <IsoScene bricks={iso} className="h-full w-full max-w-[760px] p-8" scale={16} />
    </div>
  );
}

export default function PlaygroundSection() {
  const runtime = useRuntime();
  const [seed, setSeed] = useState(0);
  const [progress, setProgress] = useState({ placed: 0, total: SOCKETS.length });

  const bricks = useMemo(
    () => (runtime.mobile ? PLAYGROUND_BRICKS.slice(0, MOBILE_BRICK_COUNT) : PLAYGROUND_BRICKS),
    [runtime.mobile],
  );

  // 降级展示用：把物理积木转成静态模型
  const fallbackPieces = useMemo<PieceDef[]>(
    () =>
      bricks.map((brick) => ({
        id: brick.id,
        geometry: brick.geometry,
        color: brick.color,
        position: brick.position,
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
        group: "playground",
        order: 0,
      })),
    [bricks],
  );

  const completed = progress.placed >= progress.total;

  return (
    <section className="lc-section" id="playground">
      <div className="lc-container">
        <Reveal>
          <p className="lc-eyebrow">Playground · Optional</p>
          <h2 className="lc-h2 mt-5 max-w-[18ch]">Move the bricks. Build something.</h2>
          <p className="lc-lead mt-6 max-w-[54ch]">
            这是一个可选的互动区：拖动积木、点击弹跳，把四块积木拼到发光的拼接位上。不想玩可以直接跳过，
            不影响下面的内容。
          </p>
        </Reveal>

        <div className="lc-card relative mt-12 h-[520px] overflow-hidden md:h-[600px]">
          <LazyCanvas
            camera={{ position: [0, 15, 17], fov: 40, near: 0.5, far: 140 }}
            className="h-full w-full"
            fallback={<Fallback bricks={fallbackPieces} />}
            rootMargin="300px"
            style={{ touchAction: "none" }}
          >
            <PlaygroundScene
              bricks={bricks}
              key={seed}
              onProgress={(placed, total) => setProgress({ placed, total })}
            />
          </LazyCanvas>

          <div className="pointer-events-none absolute inset-x-5 top-5 flex flex-wrap items-start justify-between gap-3">
            <span className="lc-tag">Drag · Click to bounce · Snap 4 pieces</span>
            {completed && (
              <span className="lc-tag !bg-[var(--ink)] !text-white">
                All bricks snapped. Nice build.
              </span>
            )}
          </div>

          <div className="pointer-events-none absolute inset-x-5 bottom-5 flex items-center justify-between gap-3">
            <span className="lc-eyebrow">
              {progress.placed} / {progress.total} snapped
            </span>
            <button
              className="lc-tag pointer-events-auto cursor-pointer"
              onClick={() => {
                setSeed((value) => value + 1);
                setProgress({ placed: 0, total: SOCKETS.length });
              }}
              type="button"
            >
              <RotateCcw className="size-3.5" strokeWidth={1.8} />
              Reset
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
