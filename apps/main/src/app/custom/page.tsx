"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";

export default function CustomPage() {
  const toast = useToast();
  const [refName, setRefName] = useState("");

  return (
    <>
      <div className="page-title">
        <div className="eyebrow">CUSTOM DESIGN</div>
        <h1>从一个想法开始。</h1>
        <p>描述你想制作的物品，我们会与你一起把它变成三维模型。</p>
      </div>
      <div className="formgrid">
        <div className="panel">
          <h3>告诉我们你的想法</h3>
          <div className="field">
            <label htmlFor="projectName">项目名称</label>
            <input id="projectName" placeholder="例如：桌面收纳架 / 个性化摆件" />
          </div>
          <div className="field">
            <label htmlFor="projectDesc">需求描述</label>
            <textarea
              id="projectDesc"
              placeholder="用途是什么？大概尺寸是多少？有什么特别的结构或细节？"
            />
          </div>
          <div className="field">
            <label htmlFor="refFile">参考图片 / 草图</label>
            <label className="upload" htmlFor="refFile">
              <strong>＋ 上传参考文件</strong>
              图片、PDF 或其他参考资料
              <input
                id="refFile"
                multiple
                onChange={(event) => {
                  const count = event.target.files?.length ?? 0;
                  setRefName(count ? `已选择 ${count} 个文件` : "");
                }}
                type="file"
              />
            </label>
            <div className="sub">{refName}</div>
          </div>
          <div className="field">
            <label htmlFor="budget">预算范围（选填）</label>
            <select defaultValue="暂不确定" id="budget">
              <option>暂不确定</option>
              <option>100 元以内</option>
              <option>100–300 元</option>
              <option>300–800 元</option>
              <option>800 元以上</option>
            </select>
          </div>
          <button className="btn" onClick={() => toast("演示：定制需求已提交")} type="button">
            提交定制需求 →
          </button>
        </div>
        <div className="panel">
          <h3>我们可以帮助你</h3>
          <div className="card-art" style={{ borderRadius: 14, height: 250 }}>
            ✧
          </div>
          <h3 style={{ marginTop: 20 }}>从概念到实物，一起完成。</h3>
          <p className="sub">需求沟通 → 三维建模 → 模型确认 → 3D 打印 → 后处理与寄送。</p>
          <span className="tag">产品原型</span>
          <span className="tag">个性摆件</span>
          <span className="tag">结构零件</span>
          <span className="tag">生活用品</span>
        </div>
      </div>
    </>
  );
}
