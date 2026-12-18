# LEGO CREATOR — main

Horizon 的个人接单网站：整个站点由 LEGO 积木构成的 3D 世界搭建。

## 技术栈

- Next.js 16（App Router · TypeScript）
- React 19 + Tailwind CSS 4
- Three.js / React Three Fiber / drei / rapier（3D 场景与物理）
- GSAP + ScrollTrigger（时间线与滚动叙事）
- Lenis（平滑滚动）
- Biome（Lint + Format）

## 目录结构

```
src/
├── app/                     # 页面与全局样式
├── components/
│   ├── lego/                # 3D 基础件：实例化积木、布光、按需画布、吸附反馈、等距 SVG 降级
│   ├── motion/              # 滚动、磁吸按钮、3D 倾斜卡片、滚动入场
│   ├── hero/                # Priority 1 · LEGO Assembly（首屏拼装系统）
│   ├── playground/          # Priority 2 · LEGO Physics Playground（物理积木区）
│   ├── works/               # Priority 3 · LEGO Portfolio World（可探索的作品世界）
│   ├── services/            # 服务卡片 + 独立渲染的 3D 小模型
│   ├── orders/              # 当前订单横向拖拽轮播
│   ├── about/               # 交互式积木人偶
│   ├── contact/             # 联系表单 + 提交时的积木拼装动画
│   ├── site-nav/ site-footer/
├── lib/
│   ├── lego/                # 真实比例几何、材质、模型定义、拼装系统
│   ├── data/                # 站点内容与演示数据
│   ├── gsap.ts runtime.ts
```

## 开发

```bash
pnpm install
pnpm dev
```

## 常用脚本

| 命令 | 说明 |
|------|------|
| `pnpm dev` | 本地开发 |
| `pnpm build` | 生产构建 |
| `pnpm start` | 启动生产服务 |
| `pnpm lint` | Biome 检查 |
| `pnpm lint:fix` | Biome 自动修复 |

## 约定

- 3D 场景一律通过 `LazyCanvas` 按需挂载，WebGL 不可用时回退到等距 SVG 降级画面。
- 重复积木使用 `InstancedMesh` 实例化渲染，拾取走不可见的立方体代理。
- 尊重 `prefers-reduced-motion`：关闭平滑滚动、自动轮播与拼装动画。
- 订单与接单状态为演示数据（`DEMO` 标记），接入真实接口时替换 `src/lib/data/site.ts`。
