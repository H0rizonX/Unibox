# Print3D — main

Print3D 主站：按原型页实现的 3D 建模与打印服务站点。

## 技术栈

- Next.js 16（App Router · TypeScript）
- React 19
- Biome（Lint + Format）

## 页面

- `/` 首页
- `/print` 模型打印
- `/custom` 定制建模
- `/works` 作品
- `/orders` 我的订单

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

- 视觉与交互按 `print3d_prototype.html` 实现：CSS 示意模型、表单提交 toast、演示订单。
- 搜索、登录、提交需求目前为原型演示，正式版再接入账户与真实报价流程。
