<div align="center">

# 🧱 LEGO CoverLab

**Build with Bricks. Think with Algorithms.**

用搭乐高的方式，看懂最小权顶点覆盖与优先队列式分支限界法。

[**在线体验**](https://luo00oul.github.io/LEGO-CoverLab/) · [源代码](https://github.com/luo00oul/LEGO-CoverLab/tree/main/src) · [系列项目](#series) · [构建状态](https://github.com/luo00oul/LEGO-CoverLab/actions/workflows/pages.yml)

[![Publish CoverLab](https://github.com/luo00oul/LEGO-CoverLab/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/luo00oul/LEGO-CoverLab/actions/workflows/pages.yml)

湖南大学 · 计算机科学与技术 · 《算法设计与分析》第四次小班讨论 · 实现题 6-2

</div>

## 📖 项目简介

**装 1 个摄像头要花 100，装 4 个却只花 4。你会怎么选？**

在乐高城市里，每条街道至少有一端装了摄像头，才算受到监控。路口的安装费用各不相同。一个能同时覆盖多条街道的中心路口，可能恰好是全城最贵的位置。

LEGO CoverLab 把这个选址问题拆成三个可以亲手验证的问题：哪些路口必须选？哪些方案已经不可能成功？什么时候可以确定，队列里再也找不到更便宜的方案？

打开 [**https://luo00oul.github.io/LEGO-CoverLab/**](https://luo00oul.github.io/LEGO-CoverLab/) 即可体验。搜索、穷举校验和动画播放均在浏览器本地完成，无需注册或配置 API 密钥。

## 🎮 第一次玩，建议试这三步

1. **在「互动挑战」里选「星形陷阱」。** 先只选中心点，再改选四个外围点。观察覆盖道路数和总费用各发生了什么变化。
2. **进入「动态演示」，选择教学样例。** 用「下一步」跟踪一次出队。对照左侧原图、中间子集树和右侧队列，找出下一次要扩展的结点。
3. **切换到教材样例，点击「直接结果」。** 沿绿色路径读出选择向量，再回到原图检查每条街道。试着解释为什么最优费用恰好是 14。

## ✨ 功能导览

| 页面 | 可以做什么 |
| --- | --- |
| 🧱 首页 | 暂停或逐步播放摄像头部署过程，对照顶点费用、覆盖道路数和总费用 |
| 01 · 问题引入 | 从城市监控选址理解“一条边至少选中一个端点” |
| 02 · 数学建模 | 将路口、道路和安装费用转换为顶点、无向边和顶点权值 |
| 03 · 互动挑战 | 点击顶点、撤销选择，查看未覆盖边、解向量与最优方案 |
| 04 · 算法设计 | 从暴力枚举推导子集树，理解活结点、限界函数和两类剪枝 |
| 05 · 动态演示 | 同步查看原图、搜索树和优先队列，支持回退、变速、缩放、拖动和隐藏剪枝 |
| 06 · 分析总结 | 阅读 C++17 参考实现与正确性证明，比较搜索效果，探索匹配下界 |
| 🖥️ 演示模式 | 使用精简导航、键盘翻页和全屏展示进行课堂讲解 |

## 🧩 算法问题

给定无向图 $G=(V,E)$，每个顶点 $i$ 有正权值 $w_i$。若选择顶点 $i$，令 $x_i=1$，否则令 $x_i=0$。

目标是让所选顶点的总权值最小：

$$
\min \sum_{i=1}^{n} w_i x_i
$$

每条边至少要有一个端点被选中：

$$
x_u+x_v\geq 1 \quad \forall (u,v)\in E, \qquad x_i\in\{0,1\}.
$$

### 三组内置样例

| 样例 | 顶点 / 边 | 一组最优选择 | 最小费用 | 适合观察 |
| --- | --- | --- | ---: | --- |
| 教学小图 | 5 / 5 | 1、3、4 | 9 | 活结点如何入队与出队 |
| 教材样例 | 7 / 7 | 1、3、4、5、7 | 14 | 如何避开高费用顶点 |
| 星形陷阱 | 5 / 4 | 2、3、4、5 | 4 | 顶点数量与总权值的区别 |

三组图都可以在第 03 章挑战。第 05 章提供教学小图和教材样例的完整搜索轨迹。

### 教材样例 · 实现题 6-2

第一行给出顶点数和边数，第二行给出各顶点的权值，随后每行是一条无向边的两个端点。顶点从 1 开始编号。

**输入 `input.txt`**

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

**输出 `output.txt`**

```text
14
1 0 1 1 1 0 1
```

<details>
<summary><strong>不用跑程序，怎么证明 14 已经最优？</strong></summary>

选取顶点 1、3、4、5、7 可以覆盖全部 7 条边，费用为 $1+1+1+1+10=14$。因此，费用为 100 的顶点 2 和 6 都不可能出现在最优解中。

- 排除顶点 2 后，边 (2,4)、(2,5) 迫使我们选择 4 和 5。
- 排除顶点 6 后，边 (1,6)、(3,6)、(4,6)、(6,7) 迫使我们选择 1、3、4、7。

合并两组必选顶点，恰好得到上面的可行方案。它也覆盖了剩余的边 (4,5)，所以最优费用就是 **14**。

</details>

## 🧠 核心算法

### 1. 分支：把方案展开成子集树

根结点代表尚未做出任何选择。第 $i$ 层决定是否选择顶点 $i$。左分支选入并累加费用，右分支排除并检查是否出现无法覆盖的边。每个完整的 0/1 向量对应一条从根到叶的路径。

### 2. 限界：让最有希望的结点先出队

因为权值为正，后续选择只会让费用保持不变或增加。当前累计费用 $C$ 就是该分支的下界 $LB$。已找到的最低可行费用记为上界 $UB$，初始取正无穷。

优先队列先取 $LB$ 最小的活结点。下界相同时，演示程序优先扩展更深的结点。到达更便宜的可行叶结点时，更新 $UB$ 和最优向量。

### 3. 剪枝：什么情况下可以停止搜索？

| 判断 | 教材样例中的情形 | 可以得出什么结论 |
| --- | --- | --- |
| 可行性剪枝 | 已排除 2，又排除 4 | 边 (2,4) 的两个端点都被排除，后续选择无法补救 |
| 最优性剪枝 | 已知可行费用为 14，某分支选了费用为 100 的顶点 | 该分支的任何后续方案都无法更便宜 |
| 全局终止 | 队首的下界已经不小于 $UB$ | 其余活结点的下界只会更高或相等，可以结束搜索 |

这里求一个最优解，因此允许在 $LB=UB$ 时剪枝。若要枚举**所有**并列最优解，等号情形就需要保留。

### 4. 拓展：匹配下界

从尚未覆盖的边中，挑出一组互不共享端点的边，记为匹配 $M$。每条边至少需要支付较便宜端点的费用。由于端点互不重复，这些费用可以相加：

$$
LB_{M}=C+\sum_{(u,v)\in M}\min(w_u,w_v).
$$

例如，在教材样例的根结点取 (6,7)、(2,4)，最低还要支付 $10+1=11$。于是搜索开始前就知道最优费用至少为 11。第 06 章展示这一拓展，第 05 章使用基础下界 $LB=C$。

### 5. 复杂度与实现差异

完整子集树有 $2^n$ 个叶结点。剪枝能减少实际访问量，最坏情况下仍需指数级搜索。

- **C++17 参考实现**用小根堆维护活结点，每个结点保存长度为 $n$ 的决策向量。按最坏情况估计，时间为 $O(2^n(n+m))$，活结点存储上界为 $O(n2^n)$，其中 $m$ 是边数。
- **浏览器演示**用排序数组维护队列顺序，并保存逐步回放所需的状态快照。动画播放时长由速度控制，不能用来衡量算法运行时间。

## 🔬 为什么“优先选覆盖道路最多的点”会失败？

星形图中，中心点连接四条道路，四个外围点分别只连接一条道路。

| 方案 | 摄像头数量 | 覆盖道路 | 总费用 |
| --- | ---: | ---: | ---: |
| 只选中心点 | 1 | 4 / 4 | 100 |
| 选择全部外围点 | 4 | 4 / 4 | **4** |

两种方案都合法，但第一种的费用是第二种的 25 倍。只看度数会忽略安装费用。第 03 章通过小规模穷举独立计算最优值，供玩家核对自己的方案。

## 🖥️ 课堂演示

| 快捷键或控件 | 操作 |
| --- | --- |
| `PageUp` / `PageDown` | 上一页 / 下一页 |
| `←` / `→` | 切换章节，第 05 章除外 |
| `F` / `Esc` | 演示模式下切换全屏 / 退出演示模式 |
| 上一步 / 下一步 | 在第 05 章回看或推进一次搜索 |
| 慢 / 常 / 快 | 调整自动播放速度 |
| 直接结果 / 重置 | 查看完整结果 / 回到初始状态 |

## 🛠️ 技术栈与代码导航

| 技术 | 用途 | 入口 |
| --- | --- | --- |
| React 19、TypeScript | 章节导航与交互状态 | [App.tsx](src/App.tsx) |
| TypeScript | 分支限界、穷举校验与匹配下界 | [branchAndBound.ts](src/utils/branchAndBound.ts) |
| SVG | 绘制原图和可交互搜索树 | [GraphCanvas](src/components/GraphCanvas.tsx) · [SearchTreeCanvas](src/components/SearchTreeCanvas.tsx) |
| Tailwind CSS 4、Framer Motion、Lucide React | 响应式布局、过渡动画与图标 | [样式](src/index.css) · [章节](src/components/chapters) |
| KaTeX | 数学公式渲染 | [MathFormula](src/components/MathFormula.tsx) |
| Vite 8、Bun | 前端构建与依赖管理 | [package.json](package.json) · [Vite 配置](vite.config.ts) |
| GitHub Actions、GitHub Pages | 自动构建和静态托管 | [pages.yml](.github/workflows/pages.yml) |

## 🚀 快速开始

准备 Git、Node.js 和 Bun。与仓库部署环境保持一致时可选用 Node.js 24。

```sh
git clone https://github.com/luo00oul/LEGO-CoverLab.git
cd LEGO-CoverLab
bun install --frozen-lockfile
bun run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。

| 命令 | 用途 |
| --- | --- |
| `bun run lint` | 使用 TypeScript 检查类型 |
| `bun run build` | 将生产版本构建到 `dist/` |
| `bun run preview` | 本地预览构建结果 |

也可使用 npm，依次执行 `npm install` 和 `npm run dev`。

### 💻 运行 C++17 参考实现

在「06 分析总结 → 核心代码」中切换到完整代码，保存为 `main.cpp`。将上面的教材输入保存为同目录下的 `input.txt`。参考代码和三组样例都维护在 [problemData.ts](src/data/problemData.ts) 中。

在 Windows PowerShell 下运行：

```powershell
g++ -std=c++17 -O2 main.cpp -o cover.exe
.\cover.exe
Get-Content .\output.txt
```

第一行应为 `14`，第二行应为 `1 0 1 1 1 0 1`。

### 🌐 自动部署

推送到 `main` 后，[Publish CoverLab](https://github.com/luo00oul/LEGO-CoverLab/actions/workflows/pages.yml) 会使用 Bun 按锁文件安装依赖，通过 Vite 构建并将 `dist/` 发布到 GitHub Pages。仅修改 `README.md` 时跳过部署，也可以从 Actions 页面手动运行工作流。

<a id="series"></a>

## 🧱 LEGO Algorithm Lab 系列

| 项目 | 算法主题 | 在线体验 |
| --- | --- | --- |
| [LEGO BatchLab](https://github.com/luo00oul/lego-batchlab) | 批处理调度 | [打开实验](https://luo00oul.github.io/lego-batchlab/) |
| [LEGO HuffmanLab](https://github.com/luo00oul/lego-huffmanlab) | 多元 Huffman 编码与贪心算法 | [打开实验](https://luo00oul.github.io/lego-huffmanlab/) |
| [LEGO CoverLab](https://github.com/luo00oul/LEGO-CoverLab) | 最小权顶点覆盖与分支限界法 | [打开实验](https://luo00oul.github.io/LEGO-CoverLab/) |

## 👥 小组成员

| 成员 | 职责安排 |
| --- | --- |
| 罗瑞恒（组长，网站制作与总集成） | 负责网站整体制作，包括页面结构、积木视觉设计、交互体验和算法过程可视化；统筹模块集成、部署与最终验收。 |
| 左佳豪（课堂主讲与演示） | 负责题目引入、最小权顶点覆盖概念、分支限界搜索与剪枝过程的讲解及结论总结；负责课堂网页操作与投屏演示。 |
| 张思怡（资料与文档） | 负责整理项目资料、校对讲稿与说明文档，协助准备课堂展示材料。 |
| 汪林波（算法设计与实现） | 负责最小权顶点覆盖的分支限界算法、搜索状态与剪枝逻辑的设计和实现，并核对关键步骤。 |
| 冉晨洋（测试与验证） | 负责构造测试样例、检查边界情况和结果正确性，验证 C++ 参考实现与网页结果的一致性，并整理测试记录。 |

## 🤝 反馈与贡献

如果发现计算结果、剪枝解释或页面显示有问题，欢迎[提交 Issue](https://github.com/luo00oul/LEGO-CoverLab/issues/new)。附上样例名称、演示步数和预期结果，便于复现。

本项目为独立的课程教学作品，与 LEGO Group 无官方合作、授权或关联关系。

<div align="center">

**Build with Bricks. Think with Algorithms.**

</div>
