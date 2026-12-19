# @mdfriday/ui

MDFriday UI Design System — Svelte 5 components, semantic tokens, themes, and Obsidian native adapter.

Architecture: [`../arch/UX/design-system.md`](../arch/UX/design-system.md) (in the local workspace).

## Structure

```text
ui/
├── src/                      # @mdfriday/ui package source
├── apps/
│   ├── browser/              # Vite + TS + Svelte web playground
│   └── obsidian-plugin/      # Vite + TS + Svelte Obsidian view playground
└── package.json
```

## Local development (default)

日常改组件、看效果，**不需要** `build` / `npm publish`。Playground 在 dev 模式下直接编译 `src/`（含 shadcn + Tailwind，无 Preflight）。

```bash
pnpm install

# Browser：HMR，改 src/ 立即刷新
pnpm dev:browser

# Obsidian：watch 编译并自动拷到测试 vault
pnpm dev:obsidian
# 然后用 Obsidian 打开 apps/obsidian-plugin/vault，开 Hot Reload 或手动重载插件
```

| 命令 | 用途 |
|---|---|
| `pnpm dev:browser` | 本地源码 + HMR |
| `pnpm dev:obsidian` | 本地源码 + watch，并 deploy 到 vault |
| `pnpm check` | 类型检查 |
| `pnpm verify:preflight` | 确认未引入 Tailwind Preflight |

### 添加 shadcn 组件（推荐流程）

1. 本地开发：`pnpm dev:browser`（必要时再开 `pnpm dev:obsidian`）
2. 加组件：`pnpm dlx shadcn-svelte@latest add <name> -y --skip-preflight`
3. 需要时在 `src/primitives/<name>/index.ts` 做公共导出
4. 浏览器切换 Default / Slate / Zinc / Stone / Neutral / Glass 做视觉验收
5. Obsidian vault 用 Adapter 验宿主主题跟随与样式隔离
6. 发版前：`pnpm verify` → `npm publish`（日常开发不必发包）

`pnpm build` 会把 `$lib` import 改成相对路径，避免污染消费者的 `$lib`。

## Verify / release（吃 dist / registry）

发版或验证「真实包消费」时再用：

```bash
pnpm verify          # check + build dist + publint + pack/bundle smoke + 两 APP 无 alias 构建
pnpm deploy:obsidian # 用 dist exports 构建插件并部署 vault
npm publish --access public
pnpm consume:smoke   # 从 npm registry 安装并构建冒烟
```

`vite build`（production）**不**走 src alias，只走 package exports → `dist`。

## Copy injection

Studio-facing patterns keep English defaults for isolated use, and accept a `copy` object (or labeled props) from the host. Runtime pages own layout and pass translated strings; do not hardcode visible text, placeholders, or aria labels in new Studio patterns.

```svelte
<AppCard
  name={app.name}
  url={app.url}
  published={app.published}
  liveLabel="Live"
  localLabel="Local"
  favoriteLabel={`Favorite ${app.name}`}
  unfavoriteLabel={`Unfavorite ${app.name}`}
/>
```

Playground pages may pass English copy explicitly, the same way Studio pages pass `studioT(...)` results. Styles use `--mdf-*` tokens only.

## Consumer imports

```ts
import { MdfUI } from '@mdfriday/ui/root';
import { Button } from '@mdfriday/ui/button';
import { Dialog } from '@mdfriday/ui/dialog';
import { Sheet } from '@mdfriday/ui/sheet';
import '@mdfriday/ui/themes/default.css';
// or
import '@mdfriday/ui/adapters/obsidian.css';
```
