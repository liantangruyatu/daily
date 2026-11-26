#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <limits.h>
#include <conio.h>

#define MAX_CITY 20
#define INF INT_MAX
#define TRUE 1
#define FALSE 0

// 城市名称最大长度
#define MAX_NAME 50

// 边结构体（用于Kruskal算法）
typedef struct {
    int src;
    int dest;
    int weight;
} Edge;

// 邻接表节点
typedef struct ArcNode {
    int adjvex;
    int weight;
    struct ArcNode *next;
} ArcNode;

// 邻接表头节点
typedef struct {
    char name[MAX_NAME];
    ArcNode *firstarc;
} VNode;

// 邻接表图结构
typedef struct {
    VNode vertices[MAX_CITY];
    int vexnum, arcnum;
} ALGraph;

// 邻接矩阵图结构
typedef struct {
    char names[MAX_CITY][MAX_NAME];
    int edges[MAX_CITY][MAX_CITY];
    int vexnum, arcnum;
} MGraph;

// 并查集结构（用于Kruskal算法）
typedef struct {
    int parent[MAX_CITY];
    int rank[MAX_CITY];
} DisjointSet;

// 全局变量存储最小生成树结果
typedef struct {
    int from;
    int to;
    int weight;
} MSTEdge;

MSTEdge mstResult[MAX_CITY];
int mstCount = 0;
int totalWeight = 0;

// 清屏函数
void clearScreen() {
    system("cls");
}

// 暂停函数
void pauseScreen() {
    printf("\n按任意键继续...");
    getch();
}

// 显示标题
void showTitle() {
    printf("========================================\n");
    printf("     城市网络建设 - 最小生成树系统    \n");
    printf("========================================\n\n");
}

// 初始化邻接矩阵图
void initMGraph(MGraph *G) {
    int i, j;
    G->vexnum = 0;
    G->arcnum = 0;
    for (i = 0; i < MAX_CITY; i++) {
        for (j = 0; j < MAX_CITY; j++) {
            G->edges[i][j] = INF;
        }
        G->edges[i][i] = 0;
    }
}

// 初始化邻接表图
void initALGraph(ALGraph *G) {
    int i;
    G->vexnum = 0;
    G->arcnum = 0;
    for (i = 0; i < MAX_CITY; i++) {
        G->vertices[i].firstarc = NULL;
        G->vertices[i].name[0] = '\0';
    }
}

// 添加城市
void addCity(MGraph *MG, ALGraph *ALG, char *name) {
    if (MG->vexnum >= MAX_CITY) {
        printf("城市数量已达上限！\n");
        return;
    }
    strcpy(MG->names[MG->vexnum], name);
    strcpy(ALG->vertices[ALG->vexnum].name, name);
    MG->vexnum++;
    ALG->vexnum++;
}

// 查找城市索引
int findCityIndex(MGraph *MG, char *name) {
    int i;
    for (i = 0; i < MG->vexnum; i++) {
        if (strcmp(MG->names[i], name) == 0) {
            return i;
        }
    }
    return -1;
}

// 添加边（邻接矩阵）
void addEdgeMatrix(MGraph *G, int src, int dest, int weight) {
    G->edges[src][dest] = weight;
    G->edges[dest][src] = weight;
    G->arcnum++;
}

// 添加边（邻接表）
void addEdgeList(ALGraph *G, int src, int dest, int weight) {
    ArcNode *node;
    
    // 添加src到dest的边
    node = (ArcNode *)malloc(sizeof(ArcNode));
    node->adjvex = dest;
    node->weight = weight;
    node->next = G->vertices[src].firstarc;
    G->vertices[src].firstarc = node;
    
    // 添加dest到src的边
    node = (ArcNode *)malloc(sizeof(ArcNode));
    node->adjvex = src;
    node->weight = weight;
    node->next = G->vertices[dest].firstarc;
    G->vertices[dest].firstarc = node;
    
    G->arcnum++;
}

// 显示邻接矩阵
void displayMGraph(MGraph *G) {
    int i, j;
    printf("\n邻接矩阵表示：\n");
    printf("    ");
    for (i = 0; i < G->vexnum; i++) {
        printf("%-8s", G->names[i]);
    }
    printf("\n");
    
    for (i = 0; i < G->vexnum; i++) {
        printf("%-4s", G->names[i]);
        for (j = 0; j < G->vexnum; j++) {
            if (G->edges[i][j] == INF) {
                printf("%-8s", "∞");
            } else {
                printf("%-8d", G->edges[i][j]);
            }
        }
        printf("\n");
    }
}

// 显示邻接表
void displayALGraph(ALGraph *G) {
    int i;
    ArcNode *p;
    printf("\n邻接表表示：\n");
    for (i = 0; i < G->vexnum; i++) {
        printf("%s -> ", G->vertices[i].name);
        p = G->vertices[i].firstarc;
        while (p != NULL) {
            printf("%s(%d) ", G->vertices[p->adjvex].name, p->weight);
            p = p->next;
        }
        printf("\n");
    }
}

// Prim算法（使用邻接矩阵）
void primMST(MGraph *G) {
    int selected[MAX_CITY] = {0};
    int i, j, min, u, v, count;
    
    mstCount = 0;
    totalWeight = 0;
    
    // 从第一个城市开始
    selected[0] = 1;
    
    printf("\nPrim算法过程（基于邻接矩阵）：\n");
    printf("起始城市：%s\n", G->names[0]);
    
    // 需要选择vexnum-1条边
    for (count = 0; count < G->vexnum - 1; count++) {
        min = INF;
        
        // 寻找最小权重边
        for (i = 0; i < G->vexnum; i++) {
            if (selected[i]) {
                for (j = 0; j < G->vexnum; j++) {
                    if (!selected[j] && G->edges[i][j] != INF && G->edges[i][j] < min) {
                        min = G->edges[i][j];
                        u = i;
                        v = j;
                    }
                }
            }
        }
        
        if (min != INF) {
            selected[v] = 1;
            mstResult[mstCount].from = u;
            mstResult[mstCount].to = v;
            mstResult[mstCount].weight = min;
            mstCount++;
            totalWeight += min;
            printf("选择边: %s - %s, 权重: %d\n", G->names[u], G->names[v], min);
        }
    }
}

// 并查集操作
void initSet(DisjointSet *set, int n) {
    int i;
    for (i = 0; i < n; i++) {
        set->parent[i] = i;
        set->rank[i] = 0;
    }
}

int findSet(DisjointSet *set, int x) {
    if (set->parent[x] != x) {
        set->parent[x] = findSet(set, set->parent[x]);
    }
    return set->parent[x];
}

void unionSet(DisjointSet *set, int x, int y) {
    int rootX = findSet(set, x);
    int rootY = findSet(set, y);
    
    if (rootX != rootY) {
        if (set->rank[rootX] < set->rank[rootY]) {
            set->parent[rootX] = rootY;
        } else if (set->rank[rootX] > set->rank[rootY]) {
            set->parent[rootY] = rootX;
        } else {
            set->parent[rootY] = rootX;
            set->rank[rootX]++;
        }
    }
}

// 冒泡排序（按边权重升序）
void sortEdges(Edge edges[], int n) {
    int i, j;
    Edge temp;
    for (i = 0; i < n - 1; i++) {
        for (j = 0; j < n - i - 1; j++) {
            if (edges[j].weight > edges[j + 1].weight) {
                temp = edges[j];
                edges[j] = edges[j + 1];
                edges[j + 1] = temp;
            }
        }
    }
}

// Kruskal算法（使用邻接表）
void kruskalMST(ALGraph *G) {
    Edge *edges;
    DisjointSet set;
    int i, edgeCount = 0;
    ArcNode *p;
    
    mstCount = 0;
    totalWeight = 0;
    
    // 收集所有边
    edges = (Edge *)malloc(G->arcnum * sizeof(Edge));
    for (i = 0; i < G->vexnum; i++) {
        p = G->vertices[i].firstarc;
        while (p != NULL) {
            if (i < p->adjvex) {  // 避免重复添加
                edges[edgeCount].src = i;
                edges[edgeCount].dest = p->adjvex;
                edges[edgeCount].weight = p->weight;
                edgeCount++;
            }
            p = p->next;
        }
    }
    
    // 按权重排序
    sortEdges(edges, edgeCount);
    
    // 初始化并查集
    initSet(&set, G->vexnum);
    
    printf("\nKruskal算法过程（基于邻接表）：\n");
    
    // 构造最小生成树
    for (i = 0; i < edgeCount && mstCount < G->vexnum - 1; i++) {
        if (findSet(&set, edges[i].src) != findSet(&set, edges[i].dest)) {
            unionSet(&set, edges[i].src, edges[i].dest);
            mstResult[mstCount].from = edges[i].src;
            mstResult[mstCount].to = edges[i].dest;
            mstResult[mstCount].weight = edges[i].weight;
            mstCount++;
            totalWeight += edges[i].weight;
            printf("选择边: %s - %s, 权重: %d\n", 
                   G->vertices[edges[i].src].name, 
                   G->vertices[edges[i].dest].name, 
                   edges[i].weight);
        }
    }
    
    free(edges);
}

// 显示最小生成树结果
void showMST(ALGraph *G) {
    int i;
    printf("\n========================================\n");
    printf("         最小生成树结果\n");
    printf("========================================\n");
    printf("架设线路如下：\n\n");
    for (i = 0; i < mstCount; i++) {
        printf("线路 %d: %s <-> %s, 建设成本: %d 万元\n", 
               i + 1,
               G->vertices[mstResult[i].from].name,
               G->vertices[mstResult[i].to].name,
               mstResult[i].weight);
    }
    printf("\n总建设成本: %d 万元\n", totalWeight);
    printf("========================================\n");
}

// 默认数据初始化
void initDefaultData(MGraph *MG, ALGraph *ALG) {
    // 初始化5个城市
    addCity(MG, ALG, "北京");
    addCity(MG, ALG, "上海");
    addCity(MG, ALG, "广州");
    addCity(MG, ALG, "深圳");
    addCity(MG, ALG, "成都");
    
    // 添加边（距离成本，单位：万元）
    addEdgeMatrix(MG, 0, 1, 1200);
    addEdgeMatrix(MG, 0, 2, 1800);
    addEdgeMatrix(MG, 0, 3, 2000);
    addEdgeMatrix(MG, 0, 4, 1500);
    addEdgeMatrix(MG, 1, 2, 1300);
    addEdgeMatrix(MG, 1, 3, 1100);
    addEdgeMatrix(MG, 1, 4, 1600);
    addEdgeMatrix(MG, 2, 3, 300);
    addEdgeMatrix(MG, 2, 4, 1400);
    addEdgeMatrix(MG, 3, 4, 1700);
    
    addEdgeList(ALG, 0, 1, 1200);
    addEdgeList(ALG, 0, 2, 1800);
    addEdgeList(ALG, 0, 3, 2000);
    addEdgeList(ALG, 0, 4, 1500);
    addEdgeList(ALG, 1, 2, 1300);
    addEdgeList(ALG, 1, 3, 1100);
    addEdgeList(ALG, 1, 4, 1600);
    addEdgeList(ALG, 2, 3, 300);
    addEdgeList(ALG, 2, 4, 1400);
    addEdgeList(ALG, 3, 4, 1700);
}

// 手动输入数据
void manualInput(MGraph *MG, ALGraph *ALG) {
    int n, i, j, weight;
    char name[MAX_NAME];
    
    initMGraph(MG);
    initALGraph(ALG);
    
    printf("请输入城市数量（5-%d）：", MAX_CITY);
    scanf("%d", &n);
    while (n < 5 || n > MAX_CITY) {
        printf("城市数量必须在5到%d之间，请重新输入：", MAX_CITY);
        scanf("%d", &n);
    }
    
    getchar(); // 吸收回车
    printf("\n请输入城市名称：\n");
    for (i = 0; i < n; i++) {
        printf("城市 %d: ", i + 1);
        gets(name);
        addCity(MG, ALG, name);
    }
    
    printf("\n请输入城市之间的连接成本（输入-1表示不连通）：\n");
    for (i = 0; i < n; i++) {
        for (j = i + 1; j < n; j++) {
            printf("%s 到 %s 的建设成本（万元）：", MG->names[i], MG->names[j]);
            scanf("%d", &weight);
            if (weight > 0) {
                addEdgeMatrix(MG, i, j, weight);
                addEdgeList(ALG, i, j, weight);
            }
        }
    }
}

// 主菜单
void mainMenu() {
    MGraph MG;
    ALGraph ALG;
    int choice;
    int dataInitialized = 0;
    
    initMGraph(&MG);
    initALGraph(&ALG);
    
    while (1) {
        clearScreen();
        showTitle();
        printf("主菜单：\n");
        printf("1. 使用默认数据（5个城市）\n");
        printf("2. 手动输入数据\n");
        printf("3. 显示图结构\n");
        printf("4. Prim算法求解（邻接矩阵）\n");
        printf("5. Kruskal算法求解（邻接表）\n");
        printf("6. 显示最小生成树结果\n");
        printf("0. 退出系统\n");
        printf("========================================\n");
        printf("请选择操作：");
        scanf("%d", &choice);
        
        switch (choice) {
            case 1:
                initMGraph(&MG);
                initALGraph(&ALG);
                initDefaultData(&MG, &ALG);
                dataInitialized = 1;
                printf("\n默认数据已加载！\n");
                pauseScreen();
                break;
                
            case 2:
                manualInput(&MG, &ALG);
                dataInitialized = 1;
                printf("\n数据输入完成！\n");
                pauseScreen();
                break;
                
            case 3:
                if (!dataInitialized) {
                    printf("\n请先初始化数据！\n");
                } else {
                    displayMGraph(&MG);
                    displayALGraph(&ALG);
                }
                pauseScreen();
                break;
                
            case 4:
                if (!dataInitialized) {
                    printf("\n请先初始化数据！\n");
                } else if (MG.arcnum < MG.vexnum - 1) {
                    printf("\n图不连通，无法生成最小生成树！\n");
                } else {
                    primMST(&MG);
                }
                pauseScreen();
                break;
                
            case 5:
                if (!dataInitialized) {
                    printf("\n请先初始化数据！\n");
                } else if (ALG.arcnum < ALG.vexnum - 1) {
                    printf("\n图不连通，无法生成最小生成树！\n");
                } else {
                    kruskalMST(&ALG);
                }
                pauseScreen();
                break;
                
            case 6:
                if (!dataInitialized || mstCount == 0) {
                    printf("\n请先执行算法生成最小生成树！\n");
                } else {
                    showMST(&ALG);
                }
                pauseScreen();
                break;
                
            case 0:
                printf("\n感谢使用，再见！\n");
                return;
                
            default:
                printf("\n无效选择，请重新输入！\n");
                pauseScreen();
        }
    }
}

// 主函数
int main() {
    mainMenu();
    return 0;
}
