"use client";

import gsap from "gsap";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import SiteFooter from "@/components/site-footer";
import type { QueueItem, Taker } from "@/lib/takers";
import { takers } from "@/lib/takers";
import "./styles.css";

type Filter = "all" | "open" | "short";

interface QueuePageProps {
  initialTakerId?: string;
}

const FILTERS: Array<[Filter, string]> = [
  ["all", "全部接单者"],
  ["open", "接单中"],
  ["short", "队列最短"],
];

const QueuePage = ({ initialTakerId }: QueuePageProps) => {
  const initialId =
    initialTakerId && takers.some((taker) => taker.id === initialTakerId)
      ? initialTakerId
      : takers[0].id;

  const [selectedId, setSelectedId] = useState(initialId);
  const [filter, setFilter] = useState<Filter>("all");
  const [fileName, setFileName] = useState("");
  const [material, setMaterial] = useState("PLA");
  const [layer, setLayer] = useState("0.12mm");
  const [infill, setInfill] = useState("20%");
  const [color, setColor] = useState("黑色");
  const [quantity, setQuantity] = useState("1");
  const [extraQueues, setExtraQueues] = useState<Record<string, QueueItem[]>>({});
  const [myOrderIds, setMyOrderIds] = useState<string[]>([]);
  const [submittedPosition, setSubmittedPosition] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null);

  const visibleTakers = useMemo(() => {
    if (filter === "open") return takers.filter((taker) => taker.status === "接单中");
    if (filter === "short") return [...takers].sort((a, b) => a.queue.length - b.queue.length);
    return takers;
  }, [filter]);

  const selected: Taker = takers.find((taker) => taker.id === selectedId) ?? takers[0];
  const queue = [...selected.queue, ...(extraQueues[selected.id] ?? [])];
  const queueLimit = 5;
  const canAccept = selected.status === "接单中" && queue.length < queueLimit;
  const canSubmit = canAccept && fileName.trim().length > 0;

  // 入场：标题、索引、面板依次浮现
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-q-anim]",
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.08, delay: 0.1 },
      );
    }, node);
    return () => ctx.revert();
  }, []);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setSubmittedPosition(null);
    setFileName("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    const id = `mine-${Date.now()}`;
    const item: QueueItem = {
      id,
      modelName: fileName.trim(),
      material,
      status: "排队中",
      eta: "预计 +3.5h",
    };

    setExtraQueues((prev) => ({
      ...prev,
      [selected.id]: [...(prev[selected.id] ?? []), item],
    }));
    setMyOrderIds((prev) => [...prev, id]);
    setSubmittedPosition(queue.length + 1);
    setFileName("");
  };

  return (
    <main className="night-page q-main" ref={root}>
      <div className="q-wrap">
        <div className="q-top night-meta" data-q-anim>
          <Link href="/">
            <ArrowLeft className="size-3" strokeWidth={1.5} />
            返回首页
          </Link>
          <span className="hidden sm:inline">queue / live</span>
        </div>

        <section className="q-hero">
          <h1 className="q-title" data-q-anim>
            选一个正在接单的人，
            <br />
            然后<span className="night-gradient-text">排队</span>。
          </h1>
          <div data-q-anim>
            <p className="q-desc">
              左侧选人，右侧看他此刻的队列和预计完成时间。选定后上传模型，你会排到队尾。
            </p>
            <p className="night-meta" style={{ marginTop: 12 }}>
              页面数据为演示数据
            </p>
          </div>
        </section>

        <div className="q-toolbar" data-q-anim>
          <div className="q-filters">
            {FILTERS.map(([value, label]) => (
              <button
                className={`q-filter${filter === value ? " is-active" : ""}`}
                key={value}
                onClick={() => setFilter(value)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
          <p className="night-meta">共 {visibleTakers.length} 位接单者</p>
        </div>

        <div className="q-grid">
          {/* 接单者索引 */}
          <aside className="q-aside" data-q-anim>
            {visibleTakers.map((taker, index) => {
              const isActive = taker.id === selected.id;
              return (
                <button
                  className={`q-taker${isActive ? " is-active" : ""}`}
                  key={taker.id}
                  onClick={() => handleSelect(taker.id)}
                  type="button"
                >
                  <span className="q-taker__name">
                    <span className="night-meta">#{String(index + 1).padStart(2, "0")}</span>
                    {taker.name}
                  </span>
                  <span className="q-taker__meta night-meta">
                    {taker.distanceKm}km · 评分 {taker.rating} · 队列 {taker.queue.length}/
                    {queueLimit}
                  </span>
                </button>
              );
            })}
          </aside>

          <div>
            {/* 选中的接单者 */}
            <section className="q-panel" data-q-anim>
              <div className="q-panel__head">
                <div>
                  <p className="night-meta">selected / {selected.id}</p>
                  <h2 className="q-name">{selected.name}</h2>
                  <p className="q-tagline">{selected.tagline}</p>
                </div>
                <div>
                  <p className="q-count">
                    {queue.length}
                    <em>/{queueLimit}</em>
                  </p>
                  <p className="night-meta" style={{ marginTop: 8 }}>
                    队列 · 约 {selected.avgWaitHours}h 等待
                  </p>
                </div>
              </div>

              <dl className="q-dl">
                {[
                  ["位置", selected.city],
                  ["完成", `${selected.completed} 单`],
                  ["单价", selected.pricePerGram],
                  ["状态", selected.status],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="night-meta">{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>

              <p className="q-printers">
                {selected.printers.join(" / ")} · {selected.materials.join(" / ")}
              </p>
            </section>

            {submittedPosition !== null && (
              <div className="q-notice night-glass">
                <Check className="size-4 shrink-0" strokeWidth={1.5} />
                已加入队列，你目前排在第 {submittedPosition} 位。
              </div>
            )}

            {/* 公开队列 */}
            <section className="q-section" data-q-anim>
              <div className="q-section__head">
                <h3 className="q-section__title">公开队列</h3>
                <span className="night-meta">实时位次</span>
              </div>
              <div>
                {queue.map((item, index) => {
                  const mine = myOrderIds.includes(item.id);
                  return (
                    <div className={`q-row${mine ? " is-mine" : ""}`} key={item.id}>
                      <span className="night-meta">{String(index + 1).padStart(2, "0")}</span>
                      <div>
                        <p className="q-row__name">
                          {item.modelName}
                          {mine && <span className="night-meta">我的</span>}
                        </p>
                        <p className="night-meta" style={{ marginTop: 6 }}>
                          {item.material} · {item.eta}
                        </p>
                      </div>
                      <span
                        className="night-meta"
                        style={{ color: item.status === "打印中" ? "var(--night-fg)" : undefined }}
                      >
                        {item.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 上传表单 */}
            <section className="q-form" data-q-anim>
              <p className="night-meta">upload / join the queue</p>
              <h3 className="q-section__title" style={{ marginTop: 12 }}>
                上传模型并加入队列
              </h3>

              {!canAccept && (
                <p className="q-empty">这位接单者当前暂停接单或队列已满，换一位再试试。</p>
              )}

              <form onSubmit={handleSubmit}>
                <label className="q-file" htmlFor="model-file">
                  <span className="min-w-0">
                    <span className="q-file__name">{fileName || "点击选择模型文件"}</span>
                    <span className="q-file__hint night-meta">
                      支持 STL / OBJ / 3MF · 单文件最大 100MB
                    </span>
                  </span>
                  <span className="q-file__action night-meta">选择文件</span>
                </label>
                <input
                  accept=".stl,.obj,.3mf"
                  className="hidden"
                  id="model-file"
                  onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
                  type="file"
                />

                <div className="q-fields">
                  <label className="q-field night-meta">
                    材料
                    <select
                      className="q-control"
                      onChange={(event) => setMaterial(event.target.value)}
                      value={material}
                    >
                      {["PLA", "PETG", "树脂", "TPU"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="q-field night-meta">
                    层高
                    <select
                      className="q-control"
                      onChange={(event) => setLayer(event.target.value)}
                      value={layer}
                    >
                      {["0.08mm", "0.12mm", "0.2mm"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="q-field night-meta">
                    填充
                    <select
                      className="q-control"
                      onChange={(event) => setInfill(event.target.value)}
                      value={infill}
                    >
                      {["10%", "20%", "50%", "100%"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="q-field night-meta">
                    颜色
                    <select
                      className="q-control"
                      onChange={(event) => setColor(event.target.value)}
                      value={color}
                    >
                      {["黑色", "白色", "灰色", "蓝色", "红色"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="q-field night-meta">
                    数量
                    <input
                      className="q-control"
                      min="1"
                      onChange={(event) => setQuantity(event.target.value)}
                      type="number"
                      value={quantity}
                    />
                  </label>
                </div>

                <div className="q-summary">
                  <p className="night-meta">
                    {material} · {layer} · 填充 {infill} · {color} · {quantity} 件
                  </p>
                  <p className="q-price">¥ 44.00</p>
                </div>

                <button className="q-submit" disabled={!canSubmit} type="submit">
                  加入队列 · 成为第 {queue.length + 1} 位
                  <ArrowUpRight className="size-4" strokeWidth={1.5} />
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>

      <SiteFooter backHref="/" backLabel="返回首页 ↑" />
    </main>
  );
};

export default QueuePage;
