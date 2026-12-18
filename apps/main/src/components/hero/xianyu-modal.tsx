"use client";

import { Check, Copy, ExternalLink, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { XIANYU_STORE } from "@/lib/data/site";

interface XianyuModalProps {
  open: boolean;
  onClose: () => void;
}

/** 复制文本：优先用剪贴板 API，非安全上下文（如局域网 http）退回到选中复制 */
async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 落到下面的兜底方案
    }
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(area);
  return ok;
}

/** 首屏「联系我」弹出的闲鱼店铺卡片 */
export default function XianyuModal({ open, onClose }: XianyuModalProps) {
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  // 打开时：Esc 关闭、锁住页面滚动（Lenis 靠 lenis-stopped 停住）、焦点移进弹窗
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previousOverflow = document.body.style.overflow;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    root.classList.add("lenis-stopped");
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", onKey);
      root.classList.remove("lenis-stopped");
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  // 关掉后把「已复制」复位，下次打开是干净状态
  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  const handleCopy = useCallback(async () => {
    const ok = await copyText(XIANYU_STORE.id);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }, []);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        aria-label="关闭"
        className="absolute inset-0 cursor-default bg-black/25 backdrop-blur-sm"
        onClick={onClose}
        type="button"
      />
      <div
        aria-labelledby="xianyu-store-name"
        aria-modal="true"
        className="lc-card relative w-full max-w-md p-8"
        role="dialog"
        style={{ boxShadow: "var(--shadow-float)" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="lc-eyebrow">闲鱼店铺</p>
            <h3 className="lc-h3 mt-3" id="xianyu-store-name">
              {XIANYU_STORE.name}
            </h3>
          </div>
          <button
            aria-label="关闭"
            className="lc-tag shrink-0 cursor-pointer"
            onClick={onClose}
            ref={closeRef}
            type="button"
          >
            <X className="size-4" strokeWidth={1.6} />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--ink-2)]">{XIANYU_STORE.note}</p>

        {XIANYU_STORE.qr && (
          <Image
            alt={`${XIANYU_STORE.name} 二维码`}
            className="mt-6 h-auto w-full rounded-2xl bg-[var(--paper)]"
            height={320}
            src={XIANYU_STORE.qr}
            unoptimized
            width={320}
          />
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-black/6 pt-5">
          <div className="min-w-0">
            <p className="lc-eyebrow">闲鱼号</p>
            <p className="mt-1.5 truncate text-sm font-medium">{XIANYU_STORE.id}</p>
          </div>
          <button
            className="lc-tag shrink-0 cursor-pointer transition-colors hover:bg-black/5"
            onClick={handleCopy}
            type="button"
          >
            {copied ? (
              <>
                <Check className="size-3.5" strokeWidth={2} />
                已复制
              </>
            ) : (
              <>
                <Copy className="size-3.5" strokeWidth={1.6} />
                复制
              </>
            )}
          </button>
        </div>

        {XIANYU_STORE.url && (
          <a
            className="lc-btn mt-6 w-full"
            href={XIANYU_STORE.url}
            rel="noopener noreferrer"
            target="_blank"
          >
            去闲鱼店铺
            <ExternalLink className="size-4" strokeWidth={1.6} />
          </a>
        )}
      </div>
    </div>,
    document.body,
  );
}
