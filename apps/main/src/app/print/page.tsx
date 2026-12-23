"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";

export default function PrintPage() {
  const toast = useToast();
  const [fileName, setFileName] = useState("");

  return (
    <>
      <div className="page-title">
        <div className="eyebrow">3D PRINTING</div>
        <h1>模型打印</h1>
        <p>上传你的 3D 文件，查看模型并提交打印要求。</p>
      </div>
      <div className="formgrid">
        <div className="panel">
          <h3>提交打印需求</h3>
          <div className="field">
            <label htmlFor="modelFile">上传模型文件</label>
            <label className="upload" htmlFor="modelFile">
              <strong>＋ 选择模型文件</strong>
              支持 STL / OBJ / 3MF（原型演示）
              <input
                accept=".stl,.obj,.3mf"
                id="modelFile"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  setFileName(file ? `已选择：${file.name}` : "");
                }}
                type="file"
              />
            </label>
            <div className="sub">{fileName}</div>
          </div>
          <div className="field">
            <label htmlFor="printMaterial">打印材料</label>
            <select defaultValue="PLA — 日常原型 / 外观件" id="printMaterial">
              <option>PLA — 日常原型 / 外观件</option>
              <option>PETG — 韧性与耐热性</option>
              <option>ABS — 工程用途</option>
              <option>树脂 — 精细细节</option>
            </select>
          </div>
          <div className="field">
            <span className="field-label">颜色偏好</span>
            <div>
              <span className="tag">白色</span>
              <span className="tag">黑色</span>
              <span className="tag">灰色</span>
              <span className="tag">其他颜色</span>
            </div>
          </div>
          <div className="field">
            <label htmlFor="printNotes">尺寸 / 精度 / 其他要求</label>
            <textarea id="printNotes" placeholder="请填写尺寸、用途、精度、数量及其他要求…" />
          </div>
          <button
            className="btn"
            onClick={() => toast("演示：打印需求已提交，正式版将保存至你的账户")}
            type="button"
          >
            提交打印需求 →
          </button>
        </div>
        <div className="panel">
          <h3>模型预览</h3>
          <div className="preview">
            <div className="model" />
          </div>
          <div className="preview-tools">
            <span>交互式 3D 预览 · 示意模型</span>
            <span>拖动旋转 / 滚轮缩放</span>
          </div>
          <p className="sub">
            正式版将接入 Three.js，解析真实模型文件并显示尺寸、面数与模型检查结果。
          </p>
        </div>
      </div>
    </>
  );
}
