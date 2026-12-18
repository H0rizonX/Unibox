"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { AVAILABILITY, BUDGET_RANGES, PROJECT_TYPES } from "@/lib/data/site";
import BrickFrame from "./brick-frame";

interface FormState {
  type: string;
  budget: string;
  description: string;
  name: string;
  email: string;
}

const INITIAL: FormState = {
  type: PROJECT_TYPES[0],
  budget: BUDGET_RANGES[1],
  description: "",
  name: "",
  email: "",
};

function Chips({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="lc-eyebrow">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = option === value;
          return (
            <button
              aria-pressed={selected}
              className={`lc-tag cursor-pointer transition-colors ${
                selected ? "!bg-[var(--ink)] !text-white" : "hover:bg-black/4"
              }`}
              key={option}
              onClick={() => onChange(option)}
              type="button"
            >
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function ContactSection() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [submitted, setSubmitted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [buttonSize, setButtonSize] = useState({ width: 0, height: 0 });

  // 测量按钮真实尺寸，让积木边框与按钮严丝合缝
  useEffect(() => {
    const node = buttonRef.current;
    if (!node) return;
    const update = () => setButtonSize({ width: node.offsetWidth, height: node.offsetHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const update = (key: keyof FormState) => (value: string) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  const canSubmit = form.description.trim().length > 8 && form.email.trim().length > 4;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitted(true);
  };

  return (
    <section className="lc-section" id="contact">
      <div className="lc-container grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="lc-eyebrow">Contact</p>
            <h2 className="lc-h2 mt-5">
              Have an Idea?
              <br />
              Let&apos;s Build It.
            </h2>
            <p className="lc-lead mt-6 max-w-[40ch]">
              告诉我你想做什么，我会回复一份清晰的方案：范围、时间与报价。平均响应时间{" "}
              {AVAILABILITY.responseTime}。
            </p>
          </Reveal>

          <div className="mt-10 space-y-3 border-t border-black/8 pt-8">
            <div className="flex items-center gap-3">
              <span className="lc-dot" />
              <p className="text-sm font-medium">{AVAILABILITY.statusLabel}</p>
            </div>
            <p className="text-sm text-[var(--ink-2)]">{AVAILABILITY.nextSlot}</p>
            <p className="text-sm text-[var(--ink-2)]">hello@horizon.studio</p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form className="lc-card p-8 md:p-10" onSubmit={handleSubmit}>
            <div className="space-y-8">
              <Chips
                label="Project Type"
                onChange={update("type")}
                options={PROJECT_TYPES}
                value={form.type}
              />
              <Chips
                label="Budget"
                onChange={update("budget")}
                options={BUDGET_RANGES}
                value={form.budget}
              />

              <div>
                <label className="lc-eyebrow block" htmlFor="description">
                  Project Description
                </label>
                <textarea
                  className="mt-3 w-full resize-none rounded-2xl bg-[var(--paper)] p-4 text-sm leading-relaxed outline-none transition-shadow focus:shadow-[inset_0_0_0_1.5px_var(--ink)]"
                  id="description"
                  onChange={(event) => update("description")(event.target.value)}
                  placeholder="目标、参考站点、期望上线时间……"
                  rows={4}
                  value={form.description}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="lc-eyebrow block" htmlFor="name">
                    Your Name
                  </label>
                  <input
                    className="mt-3 w-full rounded-2xl bg-[var(--paper)] px-4 py-3.5 text-sm outline-none transition-shadow focus:shadow-[inset_0_0_0_1.5px_var(--ink)]"
                    id="name"
                    onChange={(event) => update("name")(event.target.value)}
                    placeholder="Alex"
                    value={form.name}
                  />
                </div>
                <div>
                  <label className="lc-eyebrow block" htmlFor="email">
                    Email
                  </label>
                  <input
                    className="mt-3 w-full rounded-2xl bg-[var(--paper)] px-4 py-3.5 text-sm outline-none transition-shadow focus:shadow-[inset_0_0_0_1.5px_var(--ink)]"
                    id="email"
                    onChange={(event) => update("email")(event.target.value)}
                    placeholder="alex@company.com"
                    type="email"
                    value={form.email}
                  />
                </div>
              </div>
            </div>

            <div className="relative mt-16">
              {submitted && buttonSize.width > 0 && (
                <BrickFrame height={buttonSize.height} width={buttonSize.width} />
              )}
              <Magnetic>
                <button
                  className="lc-btn w-full"
                  disabled={!canSubmit}
                  ref={buttonRef}
                  type="submit"
                >
                  {submitted ? (
                    <>
                      <Check className="size-4" strokeWidth={2} />
                      Message sent — talk soon
                    </>
                  ) : (
                    "Let's Build Together"
                  )}
                </button>
              </Magnetic>
            </div>

            <p className="mt-12 text-center text-xs text-[var(--ink-2)]">
              {submitted
                ? "已收到，我会在 4 小时内回复。演示站点不会真实发送邮件。"
                : "表单为演示用途，不会真实发送邮件。"}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
