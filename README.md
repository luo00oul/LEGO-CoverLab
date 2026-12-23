# LEGO CoverLab · 最小权顶点覆盖实验室

**在线体验**　[https://luo00oul.github.io/LEGO-CoverLab/](https://luo00oul.github.io/LEGO-CoverLab/)

湖南大学《算法设计与分析》第四次小班讨论 · 实现题 6-2

一条街道只要有一端装了摄像头，就能受到监控。不同路口的安装费用各不相同，怎样花最少的钱覆盖整座城市？

这个交互实验用乐高城市路网展示**最小权顶点覆盖**，再用优先队列式分支限界法寻找最优解。

## 课堂演示

1. 在首页暂停城市动画，点击「下一步」，观察一次安装能覆盖几条新道路。
2. 从「问题引入」进入「数学建模」。把路口看作顶点、街道看作无向边、安装费用看作顶点权重。
3. 点击「直接挑战」或进入第 03 章，手动选择路口。尝试分别优化摄像头数量和总费用，比较两种方案。
4. 在「算法设计」和「动态演示」中对照搜索树与优先队列，观察哪些分支被剪掉。最后进入「分析总结」。

| 快捷键 | 操作 |
| --- | --- |
| PageUp / PageDown | 上一页 / 下一页 |
| ← / → | 切换章节，第 05 章保留给演示操作 |
| F | 演示模式下切换全屏 |
| Esc | 退出演示模式 |

## 教材样例

第一行是顶点数和边数，第二行按顶点编号给出费用，后续每行是一条无向边的两个端点。

```text
7 7
1 100 1 1 1 100 10
1 6
2 4
2 5
3 6
4 5
4 6
6 7
```

令 $x_i$ 表示是否选择顶点 $i$，取值为 0 或 1。每条边 $(u,v)$ 都必须满足 $x_u+x_v\ge 1$，目标是最小化 $\sum_i w_i x_i$。

**最优费用为 14**，选择向量为 `1 0 1 1 1 0 1`。如果选了顶点 2 或 6，费用至少为 100。若两者都不选，就必须选中它们的所有邻点，即 1、3、4、5、7。这些点也覆盖了边 (4,5)，总费用为 1 + 1 + 1 + 1 + 10 = 14。

## 本地运行

需要 Node.js 和 npm。仓库也提供了 Bun 锁文件，使用 Bun 时可用 `bun install --frozen-lockfile` 和 `bun run dev`。

```sh
git clone https://github.com/luo00oul/LEGO-CoverLab.git
cd LEGO-CoverLab
npm install
npm run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。

| 命令 | 用途 |
| --- | --- |
| `npm run lint` | 使用 TypeScript 检查类型 |
| `npm run build` | 用 Vite 生成静态目录 `dist/` |
| `npm run preview` | 在本地预览构建结果 |

部署时将静态托管服务的发布目录设为 `dist/`。Vite 使用相对资源路径，可部署在子目录下。

## 修改实验

| 文件 | 内容 |
| --- | --- |
| [problemData.ts](src/data/problemData.ts) | 教材、教学和星形图样例，课程与小组信息 |
| [branchAndBound.ts](src/utils/branchAndBound.ts) | 分支限界求解、最优值校验与匹配下界 |
| [GraphCanvas.tsx](src/components/GraphCanvas.tsx) | 城市路网和顶点状态的 SVG 绘制 |
| [chapters](src/components/chapters) | 首页及六个章节的 React 组件 |
| [index.css](src/index.css) | 配色、积木控件、响应式布局 |

替换教材图时，同步检查 [CoverPage.tsx](src/components/chapters/CoverPage.tsx) 的演示顺序 `sequence`。首页按预设顺序展示一个方案，第 05 章展示实际搜索过程。
