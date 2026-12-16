# Unibox Main 站点风格规范

> 版本：v1.0
> 日期：2026-12-16
> 范围：`apps/main`（Next.js 主站）
> 依据：`src/components/space-hero/*`（首屏）、`src/app/globals.css`、`src/components/home-page`、`src/components/site-header`、`src/components/queue-page`
> 文档说明：本文先还原**首页首屏**的既有风格（配色、文字颜色、字号、组件、动效），再把它抽象成一套**全站可复用的设计 token 与组件规范**，并给出首屏与首屏以下两套现存风格的对齐方案。

---

## 一、现状速览：站点目前存在两套风格

| 维度 | 首屏（HeroSection / `.vh-root`） | 首页首屏以下（HomePage / TakerMarquee / HowItWorks） | 队列页 `/queue`（未改造） |
| --- | --- | --- | --- |
| 气质 | 深空、体素宇宙、电影感、沉浸式 | 深空、玻璃质感、简洁 | 深空、玻璃质感、简洁 |
| 底色 | `#04061a` 深蓝黑 + 蓝紫径向渐变 | `--night #04061a` + 顶部一处蓝色光晕 | 同左 |
| 文字色 | 纯白 + 多级白色透明度 | 纯白 + 多级白色透明度（`--night-fg-*`） | 同左 |
| 字体 | Poppins（自托管 woff2，400–700） | `--font-display`（同一套 Poppins 栈） | 同左 |
| 字号 | 流体 `clamp()`，随视口缩放 | 流体 `clamp()`（28–52px 标题） | 流体 `clamp()`（32–68px 标题） |
| 圆角 | 胶囊 `999px`、气泡 `16px`、圆形按钮 | 胶囊 `999px`、卡片 `16px` | 胶囊 `999px`、浮层 `16px` |
| 文案 | 英文（Explore / A Bigger World） | 中文 | 中文 |
| 导航 | 全站唯一 `SiteNav`（fixed，首屏之上透明 → 滚动后玻璃吸顶） | 同左 | 同左 |

**结论（2026-12-16 二次更新）：全站已统一到同一套深空 token（`--night-*` / `--font-display`），导航合并为唯一的 fixed `SiteNav`（首屏导航样式），队列页也已改为深空风格。** 全站交互统一由 Lenis（滚轮平滑）+ GSAP ScrollTrigger（视差与滚动揭示）驱动。下文第二节记录首屏事实，第三节给出统一规范，第四节列出已落地项与剩余项。

---

## 二、首页首屏风格详解（现状还原）

### 2.1 整体气质

- **主题**：Dreamy Voxel Universe —— 由 Three.js / React Three Fiber 驱动的体素（voxel）宇宙场景：星球、浮空岛屿、城堡、宇航员、飞船、星云、流星。
- **构图**：全屏 `100svh`（最小 `560px`）沉浸式画布；UI 全部为绝对定位的 HTML 层，叠在 3D 之上。左侧 1/3 为主标题区，右侧为分页圆点，底部居中为滚动提示，顶部为三栏导航。
- **关键词**：深空蓝、发光玻璃（glassmorphism）、大字号粗标题、电影感布光、缓入式入场动画。
- **交互**：鼠标视差（镜头随指针偏移）、3D 物体 hover 出提示（`.vh-tip`）、点击宇航员弹气泡（`.vh-bubble`）、点击星球推镜。

### 2.2 背景与氛围色

| 用途 | 值 |
| --- | --- |
| 根底色 | `#04061a` |
| 占位渐变（场景未就绪时） | `radial-gradient(120% 90% at 50% 125%, #1b3fa8 0%, rgba(20,40,120,.5) 35%, transparent 70%)` + `radial-gradient(60% 50% at 72% 18%, rgba(88,70,190,.32) 0%, transparent 70%)` + `linear-gradient(180deg, #050822 0%, #070b2c 55%, #0b1440 100%)` |
| 暗角（保证左侧文字可读） | `linear-gradient(90deg, rgba(3,6,24,.62) 0%, rgba(3,6,24,.32) 28%, transparent 48%)` + `radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(2,4,16,.55) 100%)` |
| 画布淡入 | `opacity 0 → 1`，`1.2s ease` |

**暗角是首屏可读性的关键**：左侧横向压暗到 62%，标题才能在明亮星云上站住。任何新增首屏文字都应落在暗角覆盖区内。

### 2.3 文字颜色体系（首屏）

首屏不使用彩色文字，**全部是白色 + 透明度分级**，唯一例外是标题第二行的蓝白渐变。

| 层级 | 颜色 | 用在哪 |
| --- | --- | --- |
| 主文字 | `#ffffff` | H1 第一行、logo、CTA、播放按钮、激活态导航 |
| 标题渐变 | `linear-gradient(90deg, #ffffff 0%, #d6e4ff 52%, #9db8ff 100%)` | H1 第二行（`background-clip: text`） |
| 次级 | `rgba(255,255,255,.88)` | "Watch Trailer" 文字按钮 |
| 次级 | `rgba(255,255,255,.84)` / `.78` | 滚动提示文字、导航链接默认态 |
| 三级 | `rgba(255,255,255,.74)` | 副标题 |
| 弱化 | `rgba(255,255,255,.70)` / `.34` | 滚动箭头、未激活分页圆点 |
| 描边 / 分隔线 | `rgba(255,255,255,.5)`–`.6`；`--vh-line: rgba(160,190,255,.38)` | CTA 边框、播放按钮边框、气泡与提示边框 |
| 点缀高亮 | `#9fd8ff`（带 `0 0 8px` 发光） | 3D 锚点提示的小圆点 |

> **规则**：首屏文字不引入第三种色相；层级只靠透明度与字重表达。需要强调时用「渐变标题」或「发光圆点」，不用彩色字。

### 2.4 字体

- 主字体：**VH Poppins**（自托管 `public/fonts/poppins-latin-{400,500,600,700}-normal.woff2`，`font-display: swap`，仅 latin 子集）。
- 回退链：`"VH Poppins", "Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", sans-serif`
- 中文没有对应字重文件，落到 PingFang SC / 微软雅黑，因此**中文标题的粗细观感会弱于英文**——首屏文案目前全英文（Explore / A Bigger World / Build. Play. Discover.），这是有意为之。

### 2.5 字号与排版（首屏）

| 元素 | 字号 | 字重 | 行高 | 字距 | 备注 |
| --- | --- | --- | --- | --- | --- |
| H1 主标题 | `clamp(38px, 4.9vw, 86px)` | 700 | 1.06 | `-0.025em` | `drop-shadow(0 2px 18px rgba(3,6,24,.55))`；分两行，行内 `overflow: hidden` 做遮罩上滑入场 |
| H1（移动 ≤767px） | `clamp(32px, 8.8vw, 52px)` | 700 | 1.06 | `-0.025em` | — |
| H1（矮屏 ≤620px 高） | `clamp(34px, 4.2vw, 60px)` | 700 | 1.06 | `-0.025em` | 同时标题区 `top` 由 33% 降到 26% |
| 副标题 | `clamp(13px, 1.15vw, 17px)` | 400 | 默认 | `0.01em` | 上间距 `clamp(14px, 1.6vw, 22px)` |
| 导航链接 | `13.5px` | 500 | 默认 | `0.01em` | 激活态底部 `1.5px` 白色下划线，距文字 `9px` |
| 导航 CTA | `13px` | 500 | — | — | 胶囊按钮 |
| 文字按钮（Trailer） | `13px` | 500 | — | `0.01em` | 无边框 |
| 滚动提示文字 | `12px` | 400 | — | `0.06em` | — |
| 3D 锚点提示 `.vh-tip` | `11.5px` | 500 | — | `0.14em` + 大写 | 岛屿标签 `12px` / `0.1em` / 不大写 |
| 气泡标题 | `14px` | 600 | — | `0.01em` | — |
| 气泡正文 | `12.5px` | 400 | 1.55 | — | `rgba(255,255,255,.8)` |

**尺寸风格总结**：首屏是「**一个巨型标题 + 全部小字**」的强对比结构——标题按视口宽度线性缩放（38→86px），其余所有 UI 文字压缩在 11.5–17px 区间且**不随视口放大**。层级靠「尺寸断崖」而非「逐级递减」建立。

### 2.6 布局与间距

| 项 | 值 |
| --- | --- |
| 首屏容器 | `100vh` / `100svh`，`min-height: 560px`，`overflow: hidden`，`isolation: isolate` |
| 导航 | `padding: 26px clamp(20px, 3.6vw, 56px)`；三栏 `grid-template-columns: 1fr auto 1fr`（logo 左 / 链接居中 / CTA 右） |
| 导航链接间距 | `clamp(18px, 2.8vw, 46px)` |
| 标题区 | `left: clamp(20px, 6.8vw, 120px)`；`top: 33%`；`max-width: min(48vw, 660px)` |
| 行动区 | 上间距 `clamp(22px, 2.8vw, 40px)`，元素间距 `16px` |
| 滚动提示 | `bottom: clamp(18px, 4.2vh, 38px)`，居中 |
| 分页圆点 | `right: clamp(14px, 2.2vw, 34px)`，垂直居中，间距 `12px`，点径 `6px` |
| 移动端（≤767px） | 导航两栏、隐藏中间链接、`padding: 16px 18px`；标题区 `left/right: 18px`、`top: 11%`、取消最大宽度；隐藏分页圆点；暗角改为顶部纵向压暗 |

**边距风格**：全部用 `clamp()` 做流体边距，桌面端留白充足（左右 56–120px），移动端收紧到 18–20px。

### 2.7 形状、材质与阴影

| 元素 | 尺寸 / 圆角 | 背景 | 边框 | 模糊 |
| --- | --- | --- | --- | --- |
| 导航 CTA | `padding: 9px 20px`，`999px` | `rgba(255,255,255,.04)` | `1px rgba(255,255,255,.5)` | `blur(6px)` |
| 播放按钮 | `46×46`，`50%` | `rgba(255,255,255,.06)` | `1px rgba(255,255,255,.6)` | `blur(6px)` |
| 锚点提示 | `padding: 7px 14px`，`999px` | `rgba(10,16,46,.72)` | `1px var(--vh-line)` | `blur(8px)` |
| 气泡 | `min(290px, 72vw)`，`padding: 14px 16px 15px`，`16px` | `rgba(12,18,52,.9)` | `1px var(--vh-line)` | `blur(10px)`，阴影 `0 18px 40px rgba(2,6,30,.5)` |
| 分页圆点 | `6×6`，`50%` | 未激活 `.34` 白 / 激活纯白 + `0 0 10px rgba(255,255,255,.7)` | — | — |

**材质风格**：统一的「半透明深色/白色 + backdrop-filter 模糊 + 1px 淡蓝描边」玻璃拟态；圆角只用胶囊（999px）与中圆角（16px），不存在直角控件。

### 2.8 动效

- **入场时间线（GSAP，`power3.out`）**：导航 `0.15s` → 标题行 1 `0.45s` → 标题行 2 `0.6s`（两行均为 `yPercent 110 → 0` 遮罩上滑，各 `1.0s`）→ 副标题 `1.0s`（`y: 18`）→ 播放按钮 `1.3s`（`scale .6 → 1`，`back.out(1.8)`）→ 文字按钮 `1.42s`（`x: -12`）→ 滚动提示 `1.9s` → 分页圆点 `2.1s`。
- **悬停反馈**：统一 `0.2s ease`（颜色 / 背景 / 边框），按钮附加 `translateY(-1px)` 或 `scale(1.06)`。
- **循环动画**：滚动提示整体上下浮动 `2.6s ease-in-out infinite`（幅度 6px）；滚轮 `1.8s` 下滑并淡出。
- **降级**：`prefers-reduced-motion: reduce` 时 GSAP 直接置为终态、循环动画关闭；帧率过低时 `PerformanceMonitor` 自动降 DPR、关阴影与泛光。
- **兜底**：3D 场景 5 秒内未就绪也强制显示 UI，避免白屏。

### 2.9 3D 场景配色（氛围来源）

| 光源 | 颜色 | 强度 |
| --- | --- | --- |
| 半球环境光 | 天 `#a9c2ff` / 地 `#1a1446` | 0.9 |
| 主光（带阴影） | `#e8edff` | 2.3 |
| 逆光轮廓 | `#6f8cff` | 1.5 |
| 星球反照（自下而上） | `#3f6dff` | 0.75 |

场景色域集中在**冷蓝紫**（`#050822`–`#1b3fa8`–`#6f8cff`–`#a9c2ff`），辅以少量**暖色点缀**（`#ffae45` / `#ffd28a` / `#ffe2a0`，用于星球与灯光）和极少量红色（`#e23b3b`）。UI 层不复用这些暖色。

---

## 三、全站统一风格规范（建议落地）

### 3.1 统一原则

1. ✅ **单一深空主题**：全站（首屏 / 首页首屏以下 / 队列页）统一使用 `--night-*` 语义 token，不再保留纸感浅色主题。
2. **首屏定调，内容区跟随**：首屏的「流体大标题 + 玻璃胶囊 + 白色透明度分级」是品牌识别核心；其余页面沿用同一套材质与分级，只在字号与信息密度上收敛。
3. ✅ **导航只留一套**：全站唯一 `components/site-nav`，采用首屏导航样式并 `position: fixed`；位于首屏之上时透明，滚动超过 48px 后变为深空玻璃吸顶。导航项为 Home / Explore / About / Contact + Get Started。
4. **语言**：首屏保持英文（Explore / A Bigger World / Build. Play. Discover.），业务信息区使用中文；中文字重仍待补（见第四节）。

### 3.2 颜色 token

```css
:root {
  /* —— 深空主题（全站唯一主题，globals.css 实际实现） —— */
  --night:        #04061a;                    /* 页面与首屏底色 */
  --night-2:      #070b2c;
  --night-3:      #0b1440;                    /* 表单下拉选项底色 */
  --night-fg:     #ffffff;                    /* 主文字 */
  --night-fg-2:   rgba(255, 255, 255, 0.84);   /* 次级 */
  --night-fg-3:   rgba(255, 255, 255, 0.74);   /* 三级 / 元信息 */
  --night-fg-4:   rgba(255, 255, 255, 0.34);   /* 弱化 */
  --night-line:   rgba(160, 190, 255, 0.38);   /* 玻璃描边 */
  --night-rule:   rgba(160, 190, 255, 0.18);   /* 分隔线 */
  --night-glass:  rgba(12, 18, 52, 0.72);      /* 玻璃底色 */
  --night-glow:   #9fd8ff;                    /* 发光点缀 */

  /* —— 品牌色（取自 3D 场景布光） —— */
  --brand-blue:   #1b3fa8;
  --brand-indigo: #3f6dff;
  --brand-sky:    #6f8cff;
  --brand-ice:    #d6e4ff;                    /* 标题渐变中段 */
  --brand-mist:   #9db8ff;                    /* 标题渐变末端 */

  /* —— 字体 —— */
  --font-display: "VH Poppins", "Plus Jakarta Sans", "Segoe UI", system-ui, …;

  /* —— 遗留（已无页面使用，仅 cover-art 死代码引用） —— */
  --paper / --surface / --ink / --ink-2 / --ink-3 / --rule / --rule-strong
}
```

**用色规则**
- 文字层级只允许 4 级透明度（`--night-fg` → `--night-fg-4`），不新增灰阶。
- 品牌蓝（`--brand-indigo` / `--brand-sky`）只用于**焦点态、进度指示、标题渐变**，不做大面积铺色。
- 接单者主题色（`taker.accent`）只用于卡片顶部光带、头像描边、状态点与进度条末端。
- 3D 场景的暖色（`#ffae45` 等）严禁进入 UI 层。

### 3.3 字体

| 角色 | 字体 | 字重 | 说明 |
| --- | --- | --- | --- |
| 展示 / 标题 | `--font-display`（Poppins + 中文系统黑体） | 600–700 | 全站标题统一，首屏英文标题 700 |
| 正文 | `--font-display` 同栈（PingFang SC / 微软雅黑） | 400–500 | 中文正文 |
| 元信息 / 标签 | 等宽（`ui-monospace, SFMono-Regular, Menlo, Consolas`） | 400–500 | 大写 + 宽字距，用于编号、状态、参数 |

> serif（Georgia / Songti）已从全站退出，仅剩死代码 `cover-art` 引用。

### 3.4 字号阶梯（统一后）

| Token | 值 | 用途 |
| --- | --- | --- |
| `--fs-display` | `clamp(38px, 4.9vw, 86px)` | 首屏 H1（全站仅一处） |
| `--fs-h1` | `clamp(32px, 5vw, 68px)` | 队列页大标题 |
| `--fs-h2` | `clamp(28px, 3.4vw, 52px)` | 区块标题（跑马灯 / 怎么玩） |
| `--fs-h3` | `clamp(28px, 3.4vw, 48px)` | 选中接单者名称 |
| `--fs-card` | `18px` / `20px` | 卡片名称、队列数字 |
| `--fs-body` | `14px`–`15px` | 正文 |
| `--fs-ui` | `13px`–`13.5px` | 导航、按钮、文字链 |
| `--fs-meta` | `12px`–`12.5px` | 提示、说明、规格 |
| `--fs-micro` | `11px` | 等宽元信息（大写 + `0.14em` 字距） |

**排版规则**
- 英文展示标题字距 `-0.025em`、行高 `1.06`；中文标题字距 `0.02em`、行高 `1.12–1.16`。
- 大字号一律用 `clamp()` 流体缩放；`≤12px` 的元信息不缩放。
- 元信息统一「大写 + 等宽 + 宽字距」，是全站最稳定的识别符号。

### 3.5 间距、容器与圆角

| Token | 值 |
| --- | --- |
| 页面容器 | `max-width: 1280px`，左右 `padding: clamp(20px, 6.8vw, 120px)` |
| 区块纵向间距 | `clamp(56px, 8vw, 112px)` |
| 固定导航 | 高度随状态变化：首屏之上 `26px` 上下内边距，滚动后 `16px`；锚点区块 `scroll-margin-top: 88px` |
| 圆角 | 控件 / 胶囊 `999px`；卡片与浮层 `16px` |
| 描边 | 一律 `1px`；分隔线 `--night-rule`，玻璃描边 `--night-line` |

### 3.6 组件规范

| 组件 | 规范 |
| --- | --- |
| 导航 | 全站唯一 fixed 导航：立方体 logo + 居中链接（`13.5px/500`，78% → 100%）+ 胶囊 CTA；首屏之上透明，滚动 > 48px 后 `rgba(4,6,26,.72)` + `blur(12px)` + 底部 1px 细线 |
| 主按钮（胶囊） | `padding: 9px 20px`，`1px` 描边 + `blur(6px)`，hover 背景提亮 + `translateY(-1px)`；表单提交用实心白底反色 |
| 圆形图标按钮 | `46×46`，`1px` 描边，hover `scale(1.06)` |
| 接单者卡片 | `330px` 宽玻璃卡片；顶部 1px 主题色光带（默认 35% → 悬停 100%）；悬停上浮 6px + 主题色描边与外发光；排队进度条 2px |
| 列表行 | 1px 底边线；hover 背景 `rgba(255,255,255,.03)`；选中态左侧 2px 白线 + 背景提亮 |
| 状态点 | `6px` 圆点；激活态用主题色 + 发光阴影 |
| 浮层（提示 / 气泡 / 通知） | 深色半透明 + `blur(8–10px)` + `1px --night-line`；提示用胶囊，气泡与通知用 `16px` 圆角 |
| 表单控件 | 下划线式（`border-bottom: 1px --night-line`，聚焦变白），下拉选项底色 `--night-3` |
| 页脚 | 一条大号链接（底部 1px 白线，hover 箭头位移）+ 等宽版权行，不放站点介绍 |

### 3.7 动效与滚动交互

| 场景 | 规格 |
| --- | --- |
| 滚轮平滑滚动 | Lenis（`lerp: 0.085`、`wheelMultiplier: 0.9`），与 GSAP ScrollTrigger 联动；全局挂在 `components/smooth-scroll` |
| 滚动视差 | ScrollTrigger `scrub: true`：首屏标题区 `yPercent -38` + 淡出、3D 画布 `yPercent 16` 下沉；跑马灯卡片奇偶交错 `±44px`；「怎么玩」序号 `yPercent -24` |
| 滚动揭示 | 区块标题 / 卡片 / 步骤 / 页脚链接用 `fromTo(y, opacity)` + `scrub`，进入视口过程中逐步显现 |
| hover / focus 反馈 | `180–250ms ease` |
| 入场单元素 | `600–1000ms`，`power3.out` |
| 入场序列 | 元素间隔 `80–450ms`，总时长不超过 `2.2s` |
| 画布淡入 | `1.2s ease` |
| 循环动画 | 跑马灯 `42s linear infinite`（悬停暂停）；滚动提示 `1.8–2.6s`，幅度 ≤ 6px |
| 减弱动效 | 全局遵守 `prefers-reduced-motion`：Lenis 与所有 ScrollTrigger 视差直接跳过，跑马灯停播并改为横向滚动 |

> 注意：被入场时间线接管的元素（`data-vh-anim`）不要再挂视差补间，避免两个补间争夺同一属性。

### 3.8 响应式

| 断点 | 变化 |
| --- | --- |
| `≥ 768px` | 完整导航（logo / 居中链接 / CTA）；首屏分页圆点显示 |
| `< 768px` | 导航隐藏中间链接、CTA 收紧；首屏标题区改为左右 18px、`top: 11%`；隐藏圆点；暗角改为纵向 |
| 高度 `≤ 620px`（且宽 ≥768px） | 首屏标题区 `top: 26%`，标题缩到 `clamp(34px, 4.2vw, 60px)` |
| 3D 场景 | 按宽高比切 DESKTOP / TABLET / MOBILE 三套机位（fov 40 / 47 / 55），低性能自动降星数、关阴影与泛光 |

---

## 四、落地改造清单（按优先级）

> 状态：✅ 已完成（2026-12-16） / ⬜ 待办

1. ✅ **P0 · 抽出 token**：`globals.css` 新增 `--night-*`、`--brand-*`、`--font-display` 与 `.night-glass` / `.night-gradient-text` / `.night-meta` / `.night-page` 工具类；首屏 `styles.css` 的 `--vh-font` / `--vh-line` 改为引用同一套变量。
2. ✅ **P0 · 导航统一**：`components/site-nav` 为全站唯一导航，采用首屏导航样式并 fixed；滚动超过 48px 切换为玻璃吸顶。原 `site-header` 与首屏 `ui/navigation` 已删除。
3. ✅ **P0 · 滚动交互**：`components/smooth-scroll`（Lenis 滚轮平滑 + ScrollTrigger 联动）挂在根布局；首屏、跑马灯、「怎么玩」、页脚均接入滚动视差与揭示动画。
4. ✅ **P1 · 首页首屏以下改造**：接单者横向跑马灯（`components/taker-marquee`，卡片带主题色光带、悬停发光）+「怎么玩」三步流程（`components/how-it-works`）+ 深空页脚（`components/site-footer`）。
5. ✅ **P1 · 队列页对齐**：`/queue` 已改为深空风格（`components/queue-page/styles.css`），下划线式控件 + 玻璃浮层。
6. ✅ **P1 · 首屏文案回退英文**：标题 Explore / A Bigger World、副标题、按钮、滚动提示、3D 提示与岛屿标签恢复英文；标题字距与行高同步还原。
7. ⬜ **P2 · 中文字重**：Poppins 只有 latin 子集，中文标题回退到系统字体，粗细观感弱于英文；如需一致需补中文字重文件。
8. ⬜ **P2 · 清理死代码**：`components/cover-art` 已无引用且属于纸感风格，可删除；`src/components/hero-two/ui` 是空目录。
9. ⬜ **P2 · 锚点平滑跳转**：导航的 `/#takers`、`/#how` 目前走浏览器默认跳转，可接入 Lenis `scrollTo` 实现平滑滚动。

---

## 五、Do / Don't

**Do**
- 全站只用白 + 透明度表达层级，不新增灰阶。
- 大标题用流体 `clamp()`，小字保持固定。
- 元信息一律等宽 + 大写 + 宽字距。
- 浮层一律「半透明 + 模糊 + 1px 淡蓝描边」。
- 视差与揭示统一走 ScrollTrigger `scrub`，滚轮平滑统一走 Lenis。
- 所有动效遵守 `prefers-reduced-motion`。

**Don't**
- 不要在首屏引入第三种文字色相（尤其暖色）。
- 不要新增第二套导航或第二套主题（纸感浅色已下线）。
- 不要给已被入场时间线接管的元素再挂视差补间。
- 不要新增 1px 以外的边框粗细（激活下划线 1.5px 是唯一例外）。
- 不要把 3D 场景的暖色（`#ffae45` 等）带进 UI；接单者主题色只用于卡片光带、头像描边与状态点。
