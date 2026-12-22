export interface GraphVertex {
  id: number;
  weight: number;
  x: number;
  y: number;
  landmark: string;
}

export interface GraphEdge {
  u: number;
  v: number;
  street: string;
}

export interface GraphPreset {
  id: 'textbook' | 'teaching' | 'star';
  name: string;
  shortName: string;
  description: string;
  vertices: GraphVertex[];
  edges: GraphEdge[];
  expectedOptimal: number;
}

/**
 * 教材《算法设计与分析》实现题 6-2 输入样例
 * 7 7
 * 1 100 1 1 1 100 10
 * 1 6 / 2 4 / 2 5 / 3 6 / 4 5 / 4 6 / 6 7
 * 教师修正最优值：14 (向量 1 0 1 1 1 0 1)
 */
export const SAMPLE_VERTICES: GraphVertex[] = [
  {id: 1, weight: 1, x: 96, y: 108, landmark: '北街口'},
  {id: 2, weight: 100, x: 478, y: 204, landmark: '中央广场'},
  {id: 3, weight: 1, x: 96, y: 282, landmark: '南巷口'},
  {id: 4, weight: 1, x: 356, y: 132, landmark: '东市场'},
  {id: 5, weight: 1, x: 356, y: 278, landmark: '地铁站'},
  {id: 6, weight: 100, x: 222, y: 196, landmark: '商业中心'},
  {id: 7, weight: 10, x: 222, y: 66, landmark: '学校门口'},
];

export const SAMPLE_EDGES: GraphEdge[] = [
  {u: 1, v: 6, street: '北商路'},
  {u: 2, v: 4, street: '东环路'},
  {u: 2, v: 5, street: '南环路'},
  {u: 3, v: 6, street: '南商路'},
  {u: 4, v: 5, street: '站前街'},
  {u: 4, v: 6, street: '中心大道'},
  {u: 6, v: 7, street: '学府路'},
];

/**
 * 教学样例（5顶点5边）：专为课堂逐步演示设计，清晰展示入队、出队、可行性剪枝与最优性剪枝
 * 权值：w = [3, 12, 2, 4, 2]
 * 最优解：{1, 3, 5}，费用 3 + 2 + 2 = 7? Let's verify:
 * edges: (1,2), (2,3), (2,4), (3,4), (4,5) -> {1,3,5}: (2,4) uncovered!
 * {2, 4} covers ALL? (1,2)✓ (2,3)✓ (2,4)✓ (3,4)✓ (4,5)✓ cost=16
 * {1, 3, 4}: (1,2)✓ (2,3)✓ (2,4)✓ (3,4)✓ (4,5)✓ cost=3+2+4=9!
 * {2, 3, 5}: cost=16; {1, 4, 5}: (2,3) uncovered!
 * Optimal = {1, 3, 4} = 9, uniquely! And v2=12 immediately demonstrates bound pruning 12 >= 9!
 */
export const TEACHING_VERTICES: GraphVertex[] = [
  {id: 1, weight: 3, x: 102, y: 112, landmark: '西门'},
  {id: 2, weight: 12, x: 256, y: 112, landmark: '中心环岛'},
  {id: 3, weight: 2, x: 416, y: 112, landmark: '北巷'},
  {id: 4, weight: 4, x: 336, y: 248, landmark: '南街口'},
  {id: 5, weight: 2, x: 162, y: 248, landmark: '车站'},
];

export const TEACHING_EDGES: GraphEdge[] = [
  {u: 1, v: 2, street: '西大道'},
  {u: 2, v: 3, street: '北环路'},
  {u: 2, v: 4, street: '中轴路'},
  {u: 3, v: 4, street: '东巷'},
  {u: 4, v: 5, street: '站前路'},
];

/**
 * 星形陷阱图（5顶点4边）：证明“最少顶点数量 ≠ 最小总费用”
 * 中心 v1 权值 100，叶子 v2..v5 权值均为 1
 */
export const STAR_VERTICES: GraphVertex[] = [
  {id: 1, weight: 100, x: 280, y: 180, landmark: '枢纽中心'},
  {id: 2, weight: 1, x: 280, y: 66, landmark: '北口'},
  {id: 3, weight: 1, x: 430, y: 180, landmark: '东口'},
  {id: 4, weight: 1, x: 280, y: 294, landmark: '南口'},
  {id: 5, weight: 1, x: 130, y: 180, landmark: '西口'},
];

export const STAR_EDGES: GraphEdge[] = [
  {u: 1, v: 2, street: '北干道'},
  {u: 1, v: 3, street: '东干道'},
  {u: 1, v: 4, street: '南干道'},
  {u: 1, v: 5, street: '西干道'},
];

export const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: 'textbook',
    name: '教材样例（7点7边）',
    shortName: '教材样例',
    description: '实现题 6-2 原题输入样例，教师修正最优值为 14。',
    vertices: SAMPLE_VERTICES,
    edges: SAMPLE_EDGES,
    expectedOptimal: 14,
  },
  {
    id: 'teaching',
    name: '教学小图（5点5边）',
    shortName: '教学样例',
    description: '精简 5 顶点图，完整呈现入队、可行性剪枝与最优性剪枝。',
    vertices: TEACHING_VERTICES,
    edges: TEACHING_EDGES,
    expectedOptimal: 9,
  },
  {
    id: 'star',
    name: '星形陷阱（5点4边）',
    shortName: '星形陷阱',
    description: '中心权值 100，叶子均为 1：最少点 ≠ 最小费。',
    vertices: STAR_VERTICES,
    edges: STAR_EDGES,
    expectedOptimal: 4,
  },
];

export const INPUT_TXT_CONTENT = `7 7
1 100 1 1 1 100 10
1 6
2 4
2 5
3 6
4 5
4 6
6 7`;

export const OUTPUT_TXT_CORRECTED = `14
1 0 1 1 1 0 1`;

export const OUTPUT_TXT_TEXTBOOK_ERR = `13
1 0 1 1 1 0 1`;

export const COURSE_INFO = {
  brand: 'LEGO CoverLab',
  titleCn: '最小权顶点覆盖实验室',
  titleEn: 'Minimum Weight Vertex Cover',
  tagline: '如何用最低的成本，守护整座城市？',
  university: '湖南大学',
  major: '计算机科学与技术',
  course: '《算法设计与分析》',
  session: '第四次小班讨论',
  problem: '算法实现题 6-2 最小权顶点覆盖问题',
  algorithm: '优先队列式分支限界法',
};

export const TEAM_MEMBERS = {
  leader: '罗瑞恒',
  members: ['冉晨洋', '汪林波', '张思怡', '左佳豪', '周若涵'],
};

export interface ChapterMeta {
  id: number; // 0 = Home Cover, 1..6 = 01..06
  code: string;
  label: string;
  shortLabel: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {id: 1, code: '01', label: '问题引入', shortLabel: '引入'},
  {id: 2, code: '02', label: '数学建模', shortLabel: '建模'},
  {id: 3, code: '03', label: '互动挑战', shortLabel: '挑战'},
  {id: 4, code: '04', label: '算法设计', shortLabel: '设计'},
  {id: 5, code: '05', label: '动态演示', shortLabel: '演示'},
  {id: 6, code: '06', label: '分析总结', shortLabel: '总结'},
];

export interface CodeAnnotation {
  id: string;
  title: string;
  lines: [number, number];
  desc: string;
  color: 'blue' | 'red' | 'yellow' | 'green' | 'orange';
}

export const CPP_CODE_CORE = `struct Node {
    int level;              // 当前决策深度 (已决定 1..level)
    int cost;               // 当前已选顶点总费用 C
    int lb;                 // 费用下界 LB = C (因 w_i > 0)
    vector<int> x;          // -1 未定, 0 不选, 1 选择
    bool operator>(const Node& o) const {
        if (lb != o.lb) return lb > o.lb;
        return level < o.level;
    }
};

// 可行性剪枝：若某条边两端均已设为 0，则不可行
bool isFeasible(const Node& node, const vector<pair<int,int>>& edges) {
    for (auto [u, v] : edges)
        if (node.x[u] == 0 && node.x[v] == 0)
            return false;
    return true;
}

// 限界函数：正权图中已选费用即合法下界
int lowerBound(const Node& node) {
    return node.cost;
}

// 主循环：最小优先队列式分支限界
while (!pq.empty()) {
    Node cur = pq.top();
    pq.pop();

    // 最优性剪枝：队首下界 >= 当前最优，队列剩余结点全可剪枝
    if (cur.lb >= bestCost) break;

    int nextV = cur.level + 1;

    // 左子结点：选择 nextV (x[nextV] = 1)
    Node left = cur;
    left.level = nextV;
    left.x[nextV] = 1;
    left.cost += w[nextV];
    left.lb = lowerBound(left);
    if (left.lb < bestCost) {
        if (nextV == n) { bestCost = left.cost; bestX = left.x; }
        else pq.push(left);
    }

    // 右子结点：不选 nextV (x[nextV] = 0)
    Node right = cur;
    right.level = nextV;
    right.x[nextV] = 0;
    right.lb = lowerBound(right);
    if (isFeasible(right, edges) && right.lb < bestCost) {
        if (nextV == n) { bestCost = right.cost; bestX = right.x; }
        else pq.push(right);
    }
}`;

export const CPP_CODE_FULL = `#include <fstream>
#include <iostream>
#include <limits>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

struct Node {
    int level;
    int cost;
    int lb;
    vector<int> x;
    bool operator>(const Node& o) const {
        if (lb != o.lb) return lb > o.lb;
        return level < o.level;
    }
};

bool isFeasible(const Node& node, const vector<pair<int, int>>& edges) {
    for (const auto& [u, v] : edges) {
        if (node.x[u] == 0 && node.x[v] == 0) {
            return false;
        }
    }
    return true;
}

int lowerBound(const Node& node) {
    return node.cost;
}

int main() {
    ifstream fin("input.txt");
    ofstream fout("output.txt");
    if (!fin.is_open()) {
        cerr << "无法打开 input.txt\\n";
        return 1;
    }

    int n, m;
    fin >> n >> m;
    vector<int> w(n + 1, 0);
    for (int i = 1; i <= n; ++i) fin >> w[i];

    vector<pair<int, int>> edges(m);
    for (int i = 0; i < m; ++i) {
        fin >> edges[i].first >> edges[i].second;
    }

    priority_queue<Node, vector<Node>, greater<Node>> pq;
    pq.push({0, 0, 0, vector<int>(n + 1, -1)});

    int bestCost = numeric_limits<int>::max();
    vector<int> bestX(n + 1, 0);

    while (!pq.empty()) {
        Node cur = pq.top();
        pq.pop();

        if (cur.lb >= bestCost) break;

        int nextV = cur.level + 1;

        // 左子树：选择顶点 nextV
        Node left = cur;
        left.level = nextV;
        left.x[nextV] = 1;
        left.cost += w[nextV];
        left.lb = lowerBound(left);
        if (left.lb < bestCost) {
            if (nextV == n) {
                if (isFeasible(left, edges)) {
                    bestCost = left.cost;
                    bestX = left.x;
                }
            } else {
                pq.push(left);
            }
        }

        // 右子树：不选择顶点 nextV
        Node right = cur;
        right.level = nextV;
        right.x[nextV] = 0;
        right.lb = lowerBound(right);
        if (isFeasible(right, edges) && right.lb < bestCost) {
            if (nextV == n) {
                bestCost = right.cost;
                bestX = right.x;
            } else {
                pq.push(right);
            }
        }
    }

    fout << bestCost << "\\n";
    for (int i = 1; i <= n; ++i) {
        fout << bestX[i] << (i == n ? '\\n' : ' ');
    }
    return 0;
}`;

export const CODE_ANNOTATIONS: CodeAnnotation[] = [
  {
    id: 'node',
    title: '1. 搜索结点与比较函数',
    lines: [1, 10],
    desc: '保存深度、累计费用、下界与决策向量。小根堆按 lb 升序排列，相同时优先深入（level 更大）以更快找到可行解收紧 UB。',
    color: 'blue',
  },
  {
    id: 'feasible',
    title: '2. 可行性判断',
    lines: [12, 18],
    desc: '扫描所有无向边：若任意边 (u,v) 的两端均已被确定为 0，则该边永远无法覆盖，直接剪枝。',
    color: 'red',
  },
  {
    id: 'bound',
    title: '3. 限界函数',
    lines: [20, 23],
    desc: '所有顶点权值均为正数，后续决策不会降低总费用，因此当前累计费用 cost 即为合法下界 LB。',
    color: 'orange',
  },
  {
    id: 'branch',
    title: '4. 左右子结点生成',
    lines: [33, 54],
    desc: '左子结点选择 nextV（x=1）累加权值；右子结点不选 nextV（x=0）检验可行性。仅保留有希望的子结点入队。',
    color: 'green',
  },
  {
    id: 'loop',
    title: '5. 优先队列搜索与更新',
    lines: [25, 31],
    desc: '每次取出下界最小的活结点。一旦队首 lb ≥ bestCost，队列内其余活结点全部无需扩展，直接 break 结束。',
    color: 'yellow',
  },
];
