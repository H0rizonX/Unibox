"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { ModelStage } from "@/components/services/model-stage";
import { type Order, ORDERS } from "@/lib/data/site";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

const GAP = 24;

function OrderCard({
  order,
  active,
  onOpen,
  onHover,
  registerRef,
}: {
  order: Order;
  active: boolean;
  onOpen: () => void;
  onHover: (id: string | null) => void;
  registerRef: (node: HTMLDivElement | null) => void;
}) {
  return (
    <div
      className="shrink-0 will-change-transform"
      onPointerEnter={() => onHover(order.id)}
      onPointerLeave={() => onHover(null)}
      ref={registerRef}
      style={{ width: "var(--order-card)" }}
    >
      <button
        className="lc-card group block w-full cursor-pointer p-6 text-left transition-transform duration-500 ease-out hover:-translate-y-1.5"
        onClick={onOpen}
        type="button"
      >
        <div className="relative h-[190px] overflow-hidden rounded-[20px] bg-[var(--paper)]">
          <ModelStage
            active={active}
            className="h-full w-full"
            fitHeight={5.4}
            fitWidth={8}
            kind={order.model}
          />
        </div>

        <div className="mt-6 flex items-center justify-between">
          <span className="lc-eyebrow">{order.id}</span>
          {order.demo && <span className="lc-demo">DEMO</span>}
        </div>

        <h3 className="lc-h3 mt-3">{order.project}</h3>

        <div className="mt-4 flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-full text-xs font-semibold text-white"
            style={{ background: order.accent }}
          >
            {order.initials}
          </span>
          <div>
            <p className="text-sm font-medium">{order.client}</p>
            <p className="text-xs text-[var(--ink-2)]">{order.type}</p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-black/6 pt-5">
          <div>
            <dt className="lc-eyebrow">Queue</dt>
            <dd className="mt-1.5 text-sm font-medium">#{order.queuePosition}</dd>
          </div>
          <div>
            <dt className="lc-eyebrow">Starts</dt>
            <dd className="mt-1.5 text-sm font-medium">{order.startDate}</dd>
          </div>
          <div>
            <dt className="lc-eyebrow">Done</dt>
            <dd className="mt-1.5 text-sm font-medium">{order.endDate}</dd>
          </div>
        </dl>
      </button>
    </div>
  );
}

function OrderDetail({ order, onClose }: { order: Order; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        aria-label="Close order details"
        className="absolute inset-0 cursor-default bg-black/25 backdrop-blur-sm"
        onClick={onClose}
        type="button"
      />
      <div
        aria-modal="true"
        className="lc-card relative w-full max-w-lg p-8"
        role="dialog"
        style={{ boxShadow: "var(--shadow-float)" }}
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="lc-eyebrow">{order.id}</span>
              {order.demo && <span className="lc-demo">DEMO</span>}
            </div>
            <h3 className="lc-h3 mt-3">{order.project}</h3>
            <p className="mt-1 text-sm text-[var(--ink-2)]">
              {order.client} · {order.type}
            </p>
          </div>
          <button
            aria-label="Close"
            className="lc-tag cursor-pointer"
            onClick={onClose}
            type="button"
          >
            <X className="size-4" strokeWidth={1.6} />
          </button>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-[var(--ink-2)]">{order.summary}</p>

        <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-black/6 pt-5">
          <div>
            <dt className="lc-eyebrow">Queue</dt>
            <dd className="mt-1.5 text-sm font-medium">#{order.queuePosition}</dd>
          </div>
          <div>
            <dt className="lc-eyebrow">Est. start</dt>
            <dd className="mt-1.5 text-sm font-medium">{order.startDate}</dd>
          </div>
          <div>
            <dt className="lc-eyebrow">Est. finish</dt>
            <dd className="mt-1.5 text-sm font-medium">{order.endDate}</dd>
          </div>
        </dl>

        <ul className="mt-6 flex flex-wrap gap-2">
          {order.scope.map((item) => (
            <li className="lc-tag" key={item}>
              {item}
            </li>
          ))}
        </ul>

        {/* biome-ignore lint/a11y/useValidAnchor: 页内导航到联系表单，同时关闭浮层 */}
        <a className="lc-btn mt-8 w-full" href="#contact" onClick={onClose}>
          Start a similar project
          <ArrowUpRight className="size-4" strokeWidth={1.6} />
        </a>
      </div>
    </div>
  );
}

export default function OrdersSection() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<Array<HTMLDivElement | null>>([]);
  const offset = useRef(0);
  const indexRef = useRef(1);
  const wheelCooldown = useRef(0);
  const drag = useRef({
    active: false,
    startX: 0,
    startOffset: 0,
    moved: 0,
    lastX: 0,
    velocity: 0,
  });

  const [index, setIndex] = useState(1);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [metrics, setMetrics] = useState({ card: 420, viewport: 1200 });

  const step = metrics.card + GAP;
  const centerOffset = useCallback(
    (i: number) => (metrics.viewport - metrics.card) / 2 - i * step,
    [metrics, step],
  );

  const syncScales = useCallback(() => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport) return;
    const x = Number(gsap.getProperty(track, "x")) || 0;
    const center = viewport.clientWidth / 2;
    cardsRef.current.forEach((card, i) => {
      if (!card) return;
      const cardCenter = x + i * step + metrics.card / 2;
      const distance = Math.min(1, Math.abs(cardCenter - center) / step);
      gsap.set(card, {
        scale: 1 - 0.12 * distance,
        opacity: 1 - 0.45 * distance,
      });
    });
  }, [metrics.card, step]);

  const applyOffset = useCallback(
    (value: number, animate: boolean) => {
      const track = trackRef.current;
      if (!track) return;
      offset.current = value;
      gsap.killTweensOf(track);
      if (animate && !prefersReducedMotion()) {
        gsap.to(track, {
          x: value,
          duration: 0.9,
          ease: "power3.out",
          onUpdate: syncScales,
        });
      } else {
        gsap.set(track, { x: value });
        syncScales();
      }
    },
    [syncScales],
  );

  const goTo = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(ORDERS.length - 1, target));
      indexRef.current = clamped;
      setIndex(clamped);
      applyOffset(centerOffset(clamped), true);
    },
    [applyOffset, centerOffset],
  );

  // 尺寸变化时重新对齐
  useEffect(() => {
    const update = () => {
      const width = window.innerWidth;
      const card = Math.min(460, Math.max(280, width * 0.34));
      setMetrics({ card, viewport: viewportRef.current?.clientWidth ?? width });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    applyOffset(centerOffset(indexRef.current), false);
  }, [applyOffset, centerOffset]);

  // 滚轮横向切换（仅在横向滚动或按住 Shift 时接管，避免劫持页面纵向滚动）
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onWheel = (event: WheelEvent) => {
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey;
      if (!horizontal) return;
      event.preventDefault();
      const now = performance.now();
      if (now - wheelCooldown.current < 420) return;
      wheelCooldown.current = now;
      const direction = (event.deltaX || event.deltaY) > 0 ? 1 : -1;
      goTo(indexRef.current + direction);
    };
    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, [goTo]);

  // 自动轮播
  useEffect(() => {
    if (paused || activeOrder || prefersReducedMotion()) return;
    const id = window.setInterval(() => {
      const next = indexRef.current + 1 > ORDERS.length - 1 ? 0 : indexRef.current + 1;
      goTo(next);
    }, 4500);
    return () => window.clearInterval(id);
  }, [paused, activeOrder, goTo]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    drag.current = {
      active: true,
      startX: event.clientX,
      startOffset: offset.current,
      moved: 0,
      lastX: event.clientX,
      velocity: 0,
    };
    gsap.killTweensOf(trackRef.current);
    setDragging(true);
    setPaused(true);
  };

  // 拖拽期间在 window 上监听：指针移出轮播区域也能继续拖动，且不劫持卡片上的 click
  useEffect(() => {
    if (!dragging) return;

    const onMove = (event: PointerEvent) => {
      const state = drag.current;
      if (!state.active) return;
      const delta = event.clientX - state.startX;
      state.moved = Math.max(state.moved, Math.abs(delta));
      state.velocity = event.clientX - state.lastX;
      state.lastX = event.clientX;
      applyOffset(state.startOffset + delta, false);
    };

    const onUp = () => {
      const state = drag.current;
      if (!state.active) return;
      state.active = false;
      const projected = offset.current + state.velocity * 5;
      goTo(Math.round((centerOffset(0) - projected) / step));
      setDragging(false);
      setPaused(false);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [dragging, applyOffset, centerOffset, goTo, step]);

  return (
    <section className="lc-section overflow-hidden" id="orders">
      <div className="lc-container">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="lc-eyebrow">Current Orders</p>
              <h2 className="lc-h2 mt-5 max-w-[16ch]">Currently In Progress.</h2>
            </div>
            <p className="flex items-center gap-2 text-sm text-[var(--ink-2)]">
              <span className="lc-demo">DEMO</span>
              以下订单为演示数据，用于展示排队与交付节奏。
            </p>
          </div>
        </Reveal>
      </div>

      <div
        className="mt-14 cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerLeave={() => setPaused(false)}
        ref={viewportRef}
        style={{ ["--order-card" as string]: `${metrics.card}px` }}
      >
        <div className="flex items-stretch" ref={trackRef} style={{ gap: `${GAP}px` }}>
          {ORDERS.map((order, i) => (
            <OrderCard
              active={hoverId === order.id}
              key={order.id}
              onHover={setHoverId}
              onOpen={() => {
                if (drag.current.moved > 8) return;
                setActiveOrder(order);
              }}
              order={order}
              registerRef={(node) => {
                cardsRef.current[i] = node;
              }}
            />
          ))}
        </div>
      </div>

      {/* 积木轨道：既是进度指示，也是可点击的切换器 */}
      <div className="lc-container mt-10 flex items-center justify-center gap-5">
        <button
          aria-label="Previous order"
          className="lc-tag cursor-pointer"
          onClick={() => goTo(index - 1)}
          type="button"
        >
          <ArrowLeft className="size-4" strokeWidth={1.6} />
        </button>

        <div className="flex items-center gap-2.5">
          {ORDERS.map((order, i) => (
            <button
              aria-label={`Go to ${order.project}`}
              className="group relative cursor-pointer pt-2"
              key={order.id}
              onClick={() => goTo(i)}
              type="button"
            >
              <span className="absolute inset-x-1.5 top-0 flex justify-between">
                <span
                  className={`size-1.5 rounded-full transition-colors ${
                    i === index ? "bg-[var(--ink)]" : "bg-black/15"
                  }`}
                />
                <span
                  className={`size-1.5 rounded-full transition-colors ${
                    i === index ? "bg-[var(--ink)]" : "bg-black/15"
                  }`}
                />
              </span>
              <span
                className={`block h-2.5 w-9 rounded-[3px] transition-colors ${
                  i === index ? "bg-[var(--ink)]" : "bg-black/12 group-hover:bg-black/25"
                }`}
              />
            </button>
          ))}
        </div>

        <button
          aria-label="Next order"
          className="lc-tag cursor-pointer"
          onClick={() => goTo(index + 1)}
          type="button"
        >
          <ArrowRight className="size-4" strokeWidth={1.6} />
        </button>
      </div>

      {activeOrder && <OrderDetail onClose={() => setActiveOrder(null)} order={activeOrder} />}
    </section>
  );
}
