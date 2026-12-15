"use client";

export function ScrollHint() {
  return (
    <div className="vh-scroll" data-vh-anim="scroll">
      <div className="vh-scroll__inner">
        <span className="vh-scroll__mouse" aria-hidden="true">
          <span className="vh-scroll__wheel" />
        </span>
        <span className="vh-scroll__label">Scroll to Explore</span>
        <svg className="vh-scroll__chevron" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path
            d="M3 5.5 7 9.5l4-4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
