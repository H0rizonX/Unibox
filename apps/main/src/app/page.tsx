import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <div className="hero">
        <div>
          <div className="eyebrow">IDEAS, MADE REAL · 3D PRINTING STUDIO</div>
          <h1>
            让创意
            <br />
            从想法变为现实。
          </h1>
          <p>
            从灵感草图到精细成品。提供专业的 3D 建模与打印服务，让每一个好想法，都有被实现的可能。
          </p>
          <div className="cta">
            <Link className="btn" href="/custom">
              开始定制 ↗
            </Link>
            <Link className="btn secondary" href="/print">
              上传模型
            </Link>
          </div>
        </div>
        <div className="visual">
          <div className="orb" />
          <div className="figure">
            <div className="head" />
            <div className="visor" />
            <div className="body" />
            <div className="arm left" />
            <div className="arm right" />
          </div>
        </div>
      </div>

      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">WHAT WE DO</div>
            <h2>把复杂的事，交给我们。</h2>
            <p>无论你有一个想法，还是已经准备好模型。</p>
          </div>
        </div>
        <div className="cards">
          <article className="card">
            <div className="card-art">◈</div>
            <div className="card-body">
              <h3>定制建模 + 打印</h3>
              <p>从想法、草图到三维模型，再到实体成品，一站式完成。</p>
              <p>
                <Link className="plain" href="/custom">
                  了解定制服务 →
                </Link>
              </p>
            </div>
          </article>
          <article className="card">
            <div className="card-art">⌘</div>
            <div className="card-body">
              <h3>模型代打印</h3>
              <p>已有 STL、3MF 或 OBJ 文件？上传模型，获取专属报价。</p>
              <p>
                <Link className="plain" href="/print">
                  开始上传 →
                </Link>
              </p>
            </div>
          </article>
          <article className="card">
            <div className="card-art">✳</div>
            <div className="card-body">
              <h3>作品与灵感</h3>
              <p>探索不同材料、结构与工艺带来的更多可能。</p>
              <p>
                <Link className="plain" href="/works">
                  浏览作品 →
                </Link>
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">HOW IT WORKS</div>
            <h2>四步，完成你的定制。</h2>
          </div>
        </div>
        <div className="steps">
          <div className="step">
            <b>01 / SUBMIT</b>
            <h3>提交需求</h3>
            <p>上传模型或描述你的创意。</p>
          </div>
          <div className="step">
            <b>02 / QUOTE</b>
            <h3>确认报价</h3>
            <p>沟通细节，获取清晰报价。</p>
          </div>
          <div className="step">
            <b>03 / CREATE</b>
            <h3>制作交付</h3>
            <p>模型确认后开始打印制作。</p>
          </div>
          <div className="step">
            <b>04 / DELIVER</b>
            <h3>发货到家</h3>
            <p>妥善包装，配送至你的手中。</p>
          </div>
        </div>
      </section>

      <div className="banner">
        <div>
          <div className="eyebrow">YOUR IDEA STARTS HERE</div>
          <h2>准备好把想法变成现实了吗？</h2>
          <p>告诉我们你的想法，剩下的交给专业流程。</p>
        </div>
        <Link className="btn secondary" href="/custom">
          提交定制需求 ↗
        </Link>
      </div>
    </>
  );
}
