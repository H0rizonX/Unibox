"use client";

import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import SiteHeader from "@/components/site-header";
import type { QueueItem, Taker } from "@/lib/takers";
import { takers } from "@/lib/takers";

type Filter = "all" | "open" | "short";

interface QueuePageProps {
  initialTakerId?: string;
}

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

  const selectClass =
    "mt-2 w-full appearance-none border-b border-[var(--rule)] bg-transparent pb-2 font-sans text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--ink)]";

  return (
    <main className="min-h-svh bg-[var(--paper)] text-[var(--ink)]">
      <SiteHeader active="queue" />

      <section className="border-b border-[var(--rule)]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex items-center justify-between border-b border-[var(--rule)] py-3 font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-3)]">
            <Link
              className="editorial-link inline-flex items-center gap-1.5 hover:text-[var(--ink)]"
              href="/"
            >
              <ArrowLeft className="size-3" strokeWidth={1.5} />
              返回首页
            </Link>
            <span className="hidden sm:inline">queue / live</span>
          </div>

          <div className="grid gap-10 py-12 lg:grid-cols-[1.3fr_0.7fr] lg:items-end lg:py-16">
            <h1 className="font-serif text-[clamp(2.25rem,5.5vw,4.5rem)] font-normal leading-[1.08] tracking-[-0.015em]">
              选一个正在接单的人，
              <br />
              然后<span className="italic">排队</span>。
            </h1>
            <div>
              <p className="max-w-md text-sm leading-[1.9] text-[var(--ink-2)]">
                左侧选人，右侧看他此刻的队列和预计完成时间。选定后上传模型，你会排到队尾。
              </p>
              <p className="mt-3 font-mono text-[9px] text-[var(--ink-3)]">页面数据为演示数据</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--rule)] pb-4">
          <div className="flex flex-wrap gap-6">
            {[
              ["all", "全部接单者"],
              ["open", "接单中"],
              ["short", "队列最短"],
            ].map(([value, label]) => (
              <button
                className={`editorial-link pb-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
                  filter === value
                    ? "border-b border-[var(--ink)] text-[var(--ink)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink)]"
                }`}
                key={value}
                onClick={() => setFilter(value as Filter)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ink-3)]">
            共 {visibleTakers.length} 位接单者
          </p>
        </div>

        <div className="mt-8 grid gap-12 lg:grid-cols-[260px_1fr] lg:gap-16">
          {/* Index of takers — numbered lines, no cards */}
          <aside className="border-t border-[var(--rule-strong)]">
            {visibleTakers.map((taker, index) => {
              const isActive = taker.id === selected.id;
              return (
                <button
                  className={`w-full border-b border-[var(--rule)] py-4 pr-2 text-left transition-[padding] ${
                    isActive ? "border-l-2 border-l-[var(--ink)] pl-4" : "hover:pl-4"
                  }`}
                  key={taker.id}
                  onClick={() => handleSelect(taker.id)}
                  type="button"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-[9px] text-[var(--ink-3)]">
                      #{String(index + 1).padStart(2, "0")}
                    </span>
                    <span className={`font-serif text-lg ${isActive ? "italic" : ""}`}>
                      {taker.name}
                    </span>
                  </span>
                  <span className="mt-1 block pl-8 font-mono text-[9px] text-[var(--ink-3)]">
                    {taker.distanceKm}km · 评分 {taker.rating} · 队列 {taker.queue.length}/
                    {queueLimit}
                  </span>
                </button>
              );
            })}
          </aside>

          <div className="space-y-12">
            {/* Selected taker */}
            <section className="border-b border-[var(--rule-strong)] pb-8">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-3)]">
                    selected / {selected.id}
                  </p>
                  <h2 className="mt-3 font-serif text-4xl sm:text-5xl">{selected.name}</h2>
                  <p className="mt-2 font-serif text-lg italic text-[var(--ink-2)]">
                    {selected.tagline}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-serif text-3xl">
                    {queue.length}
                    <span className="text-lg text-[var(--ink-3)]">/{queueLimit}</span>
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                    队列 · 约 {selected.avgWaitHours}h 等待
                  </p>
                </div>
              </div>

              <dl className="mt-8 grid gap-x-8 gap-y-4 border-t border-[var(--rule)] pt-5 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["位置", selected.city],
                  ["完成", `${selected.completed} 单`],
                  ["单价", selected.pricePerGram],
                  ["状态", selected.status],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                      {label}
                    </dt>
                    <dd className="mt-1 text-sm text-[var(--ink-2)]">{value}</dd>
                  </div>
                ))}
              </dl>

              <p className="mt-5 text-sm leading-7 text-[var(--ink-2)]">
                {selected.printers.join(" / ")} · {selected.materials.join(" / ")}
              </p>
            </section>

            {submittedPosition !== null && (
              <div className="flex items-center gap-3 border-y border-[var(--ink)] py-4 text-sm">
                <Check className="size-4 shrink-0" strokeWidth={1.5} />
                已加入队列，你目前排在第 {submittedPosition} 位。
              </div>
            )}

            {/* Public queue */}
            <section>
              <div className="flex items-baseline justify-between border-b border-[var(--rule-strong)] pb-3">
                <h3 className="font-serif text-2xl">公开队列</h3>
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ink-3)]">
                  实时位次
                </span>
              </div>
              <div className="border-t border-[var(--rule)]">
                {queue.map((item, index) => {
                  const mine = myOrderIds.includes(item.id);
                  return (
                    <div
                      className={`grid grid-cols-[40px_1fr_auto] items-baseline gap-4 border-b border-[var(--rule)] py-4 ${
                        mine ? "border-l-2 border-l-[var(--ink)] pl-4" : ""
                      }`}
                      key={item.id}
                    >
                      <span className="font-mono text-[10px] text-[var(--ink-3)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <p className="font-serif text-lg">
                          {item.modelName}
                          {mine && (
                            <span className="ml-3 font-mono text-[9px] text-[var(--ink)]">
                              我的
                            </span>
                          )}
                        </p>
                        <p className="mt-1 font-mono text-[9px] text-[var(--ink-3)]">
                          {item.material} · {item.eta}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-[9px] uppercase tracking-[0.14em] ${
                          item.status === "打印中" ? "text-[var(--ink)]" : "text-[var(--ink-3)]"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Upload form — underline controls, no cards */}
            <section className="border-t border-[var(--rule-strong)] pt-8">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-3)]">
                upload / join the queue
              </p>
              <h3 className="mt-3 font-serif text-2xl">上传模型并加入队列</h3>

              {!canAccept && (
                <p className="mt-4 text-sm text-[var(--ink-3)]">
                  这位接单者当前暂停接单或队列已满，换一位再试试。
                </p>
              )}

              <form className="mt-8" onSubmit={handleSubmit}>
                <label
                  className="flex cursor-pointer items-center justify-between gap-4 border-b border-dashed border-[var(--rule-strong)] pb-4 transition-colors hover:border-[var(--ink)]"
                  htmlFor="model-file"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-serif text-lg">
                      {fileName || "点击选择模型文件"}
                    </span>
                    <span className="mt-1 block font-mono text-[9px] text-[var(--ink-3)]">
                      支持 STL / OBJ / 3MF · 单文件最大 100MB
                    </span>
                  </span>
                  <span className="shrink-0 border-b border-[var(--ink)] pb-0.5 font-mono text-[9px] uppercase tracking-[0.14em]">
                    选择文件
                  </span>
                </label>
                <input
                  accept=".stl,.obj,.3mf"
                  className="hidden"
                  id="model-file"
                  onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
                  type="file"
                />

                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                    材料
                    <select
                      className={selectClass}
                      onChange={(event) => setMaterial(event.target.value)}
                      value={material}
                    >
                      {["PLA", "PETG", "树脂", "TPU"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                    层高
                    <select
                      className={selectClass}
                      onChange={(event) => setLayer(event.target.value)}
                      value={layer}
                    >
                      {["0.08mm", "0.12mm", "0.2mm"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                    填充
                    <select
                      className={selectClass}
                      onChange={(event) => setInfill(event.target.value)}
                      value={infill}
                    >
                      {["10%", "20%", "50%", "100%"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                    颜色
                    <select
                      className={selectClass}
                      onChange={(event) => setColor(event.target.value)}
                      value={color}
                    >
                      {["黑色", "白色", "灰色", "蓝色", "红色"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                    数量
                    <input
                      className={selectClass}
                      min="1"
                      onChange={(event) => setQuantity(event.target.value)}
                      type="number"
                      value={quantity}
                    />
                  </label>
                </div>

                <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-[var(--rule)] pt-6">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                    {material} · {layer} · 填充 {infill} · {color} · {quantity} 件
                  </p>
                  <p className="font-serif text-2xl">¥ 44.00</p>
                </div>

                <button
                  className={`mt-6 inline-flex items-center gap-2 bg-[var(--ink)] px-6 py-3 text-sm text-[var(--paper)] transition-opacity hover:opacity-85 ${
                    canSubmit ? "" : "opacity-40"
                  }`}
                  type="submit"
                >
                  加入队列 · 成为第 {queue.length + 1} 位
                  <ArrowUpRight className="size-4" strokeWidth={1.5} />
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>

      <footer className="border-t border-[var(--rule)]">
        <div className="mx-auto max-w-7xl px-5 py-8 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ink-3)] sm:px-8">
          © 2026 unibox · personal 3d print match
        </div>
      </footer>
    </main>
  );
};

export default QueuePage;
