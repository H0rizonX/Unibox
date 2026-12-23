import type { Metadata } from "next";
import { WORKS } from "@/lib/site";

export const metadata: Metadata = {
  title: "作品",
};

export default function WorksPage() {
  return (
    <>
      <div className="page-title">
        <div className="eyebrow">SELECTED WORKS</div>
        <h1>每一个细节，都值得认真对待。</h1>
        <p>从艺术摆件到功能原型，探索 3D 制造的可能。</p>
      </div>
      <div className="gallery">
        {WORKS.map((work) => (
          <article className="card" key={work.title}>
            <div className="card-art">{work.icon}</div>
            <div className="card-body">
              <h3>{work.title}</h3>
              <p>{work.summary}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
