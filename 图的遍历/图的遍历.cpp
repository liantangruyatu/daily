#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_VERTEX_NUM 20
#define INFINITY 65535
#define TRUE 1
#define FALSE 0

typedef int Boolean;
Boolean visited[MAX_VERTEX_NUM];

/* ============================================================
 * 基本数据类型定义
 * ============================================================ */

/* 图的类型 */
typedef enum {
    DG = 0,  /* 有向图 */
    UDG,     /* 无向图 */
    DN,      /* 有向网 */
    UDN      /* 无向网 */
} GraphKind;

/* ============================================================
 * 邻接矩阵存储结构
 * ============================================================ */

typedef struct {
    char vexs[MAX_VERTEX_NUM][10];  /* 顶点表 */
    int  arcs[MAX_VERTEX_NUM][MAX_VERTEX_NUM]; /* 邻接矩阵 */
    int  vexnum;   /* 顶点数 */
    int  arcnum;   /* 边/弧数 */
    GraphKind kind;
} MGraph;

/* ============================================================
 * 邻接表存储结构
 * ============================================================ */

typedef struct ArcNode {
    int  adjvex;           /* 该弧所指向的顶点位置 */
    int  weight;           /* 权值 */
    struct ArcNode *next;
} ArcNode;

typedef struct {
    char       data[10];   /* 顶点信息 */
    ArcNode   *firstarc;   /* 指向第一条弧 */
} VNode;

typedef struct {
    VNode      vertices[MAX_VERTEX_NUM];
    int        vexnum;
    int        arcnum;
    GraphKind  kind;
} ALGraph;

/* ============================================================
 * 工具函数
 * ============================================================ */

void printTitle(const char *title) {
    int len = (int)strlen(title);
    int total = 60;
    int pad = (total - len - 2) / 2;
    int i;
    printf("\n");
    for (i = 0; i < total; i++) printf("=");
    printf("\n");
    for (i = 0; i < pad; i++) printf(" ");
    printf("[ %s ]", title);
    for (i = 0; i < pad; i++) printf(" ");
    printf("\n");
    for (i = 0; i < total; i++) printf("=");
    printf("\n");
}

void printLine() {
    int i;
    for (i = 0; i < 60; i++) printf("-");
    printf("\n");
}

const char *kindName(GraphKind kind) {
    switch (kind) {
        case DG:  return "有向图";
        case UDG: return "无向图";
        case DN:  return "有向网";
        case UDN: return "无向网";
        default:  return "未知";
    }
}

/* ============================================================
 * 邻接矩阵 —— 功能实现
 * ============================================================ */

/* 查找顶点位置，不存在返回-1 */
int MLocateVex(MGraph *G, const char *v) {
    int i;
    for (i = 0; i < G->vexnum; i++)
        if (strcmp(G->vexs[i], v) == 0) return i;
    return -1;
}

/* 创建邻接矩阵图 */
int CreateMGraph(MGraph *G, GraphKind kind) {
    int i, j, k, w;
    char v1[10], v2[10];
    int isNet = (kind == DN || kind == UDN);
    int isDirected = (kind == DG || kind == DN);

    G->kind = kind;

    printTitle("邻接矩阵建图");
    printf("  图类型：%s\n", kindName(kind));
    printLine();

    /* 输入顶点数和边数 */
    while (1) {
        printf("  请输入顶点数 (5~%d)：", MAX_VERTEX_NUM);
        if (scanf("%d", &G->vexnum) != 1 || G->vexnum < 5 || G->vexnum > MAX_VERTEX_NUM) {
            printf("  [错误] 顶点数不合法，请重新输入！\n");
            while (getchar() != '\n');
            continue;
        }
        break;
    }

    int maxArc = isDirected ? G->vexnum * (G->vexnum - 1)
                            : G->vexnum * (G->vexnum - 1) / 2;
    while (1) {
        printf("  请输入边/弧数 (0~%d)：", maxArc);
        if (scanf("%d", &G->arcnum) != 1 || G->arcnum < 0 || G->arcnum > maxArc) {
            printf("  [错误] 边数不合法，请重新输入！\n");
            while (getchar() != '\n');
            continue;
        }
        break;
    }

    /* 初始化矩阵 */
    for (i = 0; i < G->vexnum; i++)
        for (j = 0; j < G->vexnum; j++)
            G->arcs[i][j] = (isNet ? INFINITY : 0);
    for (i = 0; i < G->vexnum; i++)
        G->arcs[i][i] = 0;

    /* 输入顶点信息 */
    printf("\n  请依次输入 %d 个顶点名称（不超过9个字符）：\n  ", G->vexnum);
    for (i = 0; i < G->vexnum; i++) {
        while (1) {
            printf("  顶点[%d]：", i + 1);
            if (scanf("%9s", G->vexs[i]) != 1) {
                while (getchar() != '\n');
                continue;
            }
            /* 检查重复 */
            int dup = 0;
            for (j = 0; j < i; j++)
                if (strcmp(G->vexs[j], G->vexs[i]) == 0) { dup = 1; break; }
            if (dup) {
                printf("  [错误] 顶点名称重复，请重新输入！\n");
                continue;
            }
            break;
        }
    }

    /* 输入边/弧信息 */
    printf("\n  请输入 %d 条%s信息：\n", G->arcnum, isDirected ? "弧" : "边");
    if (isNet) printf("  格式：起点 终点 权值\n\n");
    else       printf("  格式：起点 终点\n\n");

    for (k = 0; k < G->arcnum; k++) {
        while (1) {
            printf("  第%d条%s：", k + 1, isDirected ? "弧" : "边");
            if (isNet) {
                if (scanf("%9s %9s %d", v1, v2, &w) != 3) {
                    printf("  [错误] 输入格式错误！\n");
                    while (getchar() != '\n');
                    continue;
                }
            } else {
                if (scanf("%9s %9s", v1, v2) != 2) {
                    printf("  [错误] 输入格式错误！\n");
                    while (getchar() != '\n');
                    continue;
                }
                w = 1;
            }

            i = MLocateVex(G, v1);
            j = MLocateVex(G, v2);

            if (i < 0) { printf("  [错误] 顶点 \"%s\" 不存在！\n", v1); continue; }
            if (j < 0) { printf("  [错误] 顶点 \"%s\" 不存在！\n", v2); continue; }
            if (i == j) { printf("  [错误] 不允许自环！\n"); continue; }
            if (isNet && w <= 0) { printf("  [错误] 权值必须为正整数！\n"); continue; }

            /* 检查重复边 */
            if ((isNet && G->arcs[i][j] != INFINITY) ||
                (!isNet && G->arcs[i][j] != 0)) {
                printf("  [错误] 该%s已存在！\n", isDirected ? "弧" : "边");
                continue;
            }

            G->arcs[i][j] = (isNet ? w : 1);
            if (!isDirected) G->arcs[j][i] = G->arcs[i][j];
            break;
        }
    }

    printf("\n  [成功] %s（邻接矩阵）创建完毕！\n", kindName(kind));
    return 1;
}

/* 打印邻接矩阵 */
void PrintMGraph(MGraph *G) {
    int i, j;
    int isNet = (G->kind == DN || G->kind == UDN);

    printTitle("邻接矩阵");
    printf("  图类型：%s  顶点数：%d  边/弧数：%d\n\n",
           kindName(G->kind), G->vexnum, G->arcnum);

    /* 表头 */
    printf("  %8s", " ");
    for (i = 0; i < G->vexnum; i++)
        printf("  %6s", G->vexs[i]);
    printf("\n");
    printLine();

    for (i = 0; i < G->vexnum; i++) {
        printf("  %8s", G->vexs[i]);
        for (j = 0; j < G->vexnum; j++) {
            if (isNet && G->arcs[i][j] == INFINITY && i != j)
                printf("  %6s", "∞");
            else
                printf("  %6d", G->arcs[i][j]);
        }
        printf("\n");
    }
    printf("\n");
}

/* 邻接矩阵 DFS */
void MDFS(MGraph *G, int v) {
    int w;
    int isNet = (G->kind == DN || G->kind == UDN);
    visited[v] = TRUE;
    printf("  %s", G->vexs[v]);

    for (w = 0; w < G->vexnum; w++) {
        int connected = isNet ? (G->arcs[v][w] != INFINITY && G->arcs[v][w] != 0)
                               : (G->arcs[v][w] != 0);
        if (connected && !visited[w]) {
            printf(" -> ");
            MDFS(G, w);
        }
    }
}

void MDFSTraverse(MGraph *G) {
    int i;
    char startV[10];

    printTitle("邻接矩阵 DFS 深度优先遍历");
    printf("  可用顶点：");
    for (i = 0; i < G->vexnum; i++)
        printf("%s ", G->vexs[i]);
    printf("\n\n");

    while (1) {
        printf("  请输入起始顶点：");
        if (scanf("%9s", startV) != 1) { while (getchar() != '\n'); continue; }
        i = MLocateVex(G, startV);
        if (i < 0) { printf("  [错误] 顶点 \"%s\" 不存在！\n", startV); continue; }
        break;
    }

    for (i = 0; i < G->vexnum; i++) visited[i] = FALSE;

    printf("\n  DFS遍历序列：\n  ");
    int start = MLocateVex(G, startV);
    MDFS(G, start);

    /* 处理非连通图 */
    for (i = 0; i < G->vexnum; i++) {
        if (!visited[i]) {
            printf(" -> ");
            MDFS(G, i);
        }
    }
    printf("\n");
}

/* 邻接矩阵 BFS */
void MBFSTraverse(MGraph *G) {
    int i, v, w;
    char startV[10];
    int queue[MAX_VERTEX_NUM];
    int front = 0, rear = 0;
    int isNet = (G->kind == DN || G->kind == UDN);

    printTitle("邻接矩阵 BFS 广度优先遍历");
    printf("  可用顶点：");
    for (i = 0; i < G->vexnum; i++)
        printf("%s ", G->vexs[i]);
    printf("\n\n");

    while (1) {
        printf("  请输入起始顶点：");
        if (scanf("%9s", startV) != 1) { while (getchar() != '\n'); continue; }
        i = MLocateVex(G, startV);
        if (i < 0) { printf("  [错误] 顶点 \"%s\" 不存在！\n", startV); continue; }
        break;
    }

    for (i = 0; i < G->vexnum; i++) visited[i] = FALSE;

    printf("\n  BFS遍历序列：\n  ");

    /* 从起始顶点开始 */
    int startIdx = MLocateVex(G, startV);

    /* 先处理起始顶点，再处理非连通部分 */
    for (int s = 0; s < G->vexnum; s++) {
        int idx = (s == 0) ? startIdx : s;
        if (s != 0 && idx == startIdx) continue;
        if (visited[idx]) continue;

        visited[idx] = TRUE;
        if (front != rear || s == 0) printf("%s", G->vexs[idx]);
        else printf(" -> %s", G->vexs[idx]);
        queue[rear++] = idx;

        while (front != rear) {
            v = queue[front++];
            for (w = 0; w < G->vexnum; w++) {
                int connected = isNet ? (G->arcs[v][w] != INFINITY && G->arcs[v][w] != 0)
                                       : (G->arcs[v][w] != 0);
                if (connected && !visited[w]) {
                    visited[w] = TRUE;
                    printf(" -> %s", G->vexs[w]);
                    queue[rear++] = w;
                }
            }
        }
    }
    printf("\n");
}

/* ============================================================
 * 邻接表 —— 功能实现
 * ============================================================ */

int ALLocateVex(ALGraph *G, const char *v) {
    int i;
    for (i = 0; i < G->vexnum; i++)
        if (strcmp(G->vertices[i].data, v) == 0) return i;
    return -1;
}

/* 释放邻接表 */
void DestroyALGraph(ALGraph *G) {
    int i;
    for (i = 0; i < G->vexnum; i++) {
        ArcNode *p = G->vertices[i].firstarc;
        while (p) {
            ArcNode *q = p->next;
            free(p);
            p = q;
        }
        G->vertices[i].firstarc = NULL;
    }
}

/* 向邻接表中添加弧 */
void ALAddArc(ALGraph *G, int i, int j, int w) {
    ArcNode *p = (ArcNode *)malloc(sizeof(ArcNode));
    if (!p) { printf("  [错误] 内存分配失败！\n"); exit(1); }
    p->adjvex = j;
    p->weight = w;
    p->next = G->vertices[i].firstarc;
    G->vertices[i].firstarc = p;
}

/* 创建邻接表图 */
int CreateALGraph(ALGraph *G, GraphKind kind) {
    int i, j, k, w;
    char v1[10], v2[10];
    int isNet = (kind == DN || kind == UDN);
    int isDirected = (kind == DG || kind == DN);

    G->kind = kind;

    printTitle("邻接表建图");
    printf("  图类型：%s\n", kindName(kind));
    printLine();

    while (1) {
        printf("  请输入顶点数 (5~%d)：", MAX_VERTEX_NUM);
        if (scanf("%d", &G->vexnum) != 1 || G->vexnum < 5 || G->vexnum > MAX_VERTEX_NUM) {
            printf("  [错误] 顶点数不合法！\n");
            while (getchar() != '\n');
            continue;
        }
        break;
    }

    int maxArc = isDirected ? G->vexnum * (G->vexnum - 1)
                            : G->vexnum * (G->vexnum - 1) / 2;
    while (1) {
        printf("  请输入边/弧数 (0~%d)：", maxArc);
        if (scanf("%d", &G->arcnum) != 1 || G->arcnum < 0 || G->arcnum > maxArc) {
            printf("  [错误] 边数不合法！\n");
            while (getchar() != '\n');
            continue;
        }
        break;
    }

    /* 初始化顶点 */
    for (i = 0; i < G->vexnum; i++)
        G->vertices[i].firstarc = NULL;

    /* 输入顶点 */
    printf("\n  请依次输入 %d 个顶点名称：\n", G->vexnum);
    for (i = 0; i < G->vexnum; i++) {
        while (1) {
            printf("  顶点[%d]：", i + 1);
            if (scanf("%9s", G->vertices[i].data) != 1) {
                while (getchar() != '\n');
                continue;
            }
            int dup = 0;
            for (j = 0; j < i; j++)
                if (strcmp(G->vertices[j].data, G->vertices[i].data) == 0) { dup = 1; break; }
            if (dup) { printf("  [错误] 顶点名称重复！\n"); continue; }
            break;
        }
    }

    /* 输入边/弧 */
    printf("\n  请输入 %d 条%s信息：\n", G->arcnum, isDirected ? "弧" : "边");
    if (isNet) printf("  格式：起点 终点 权值\n\n");
    else       printf("  格式：起点 终点\n\n");

    for (k = 0; k < G->arcnum; k++) {
        while (1) {
            printf("  第%d条%s：", k + 1, isDirected ? "弧" : "边");
            if (isNet) {
                if (scanf("%9s %9s %d", v1, v2, &w) != 3) {
                    printf("  [错误] 输入格式错误！\n");
                    while (getchar() != '\n');
                    continue;
                }
            } else {
                if (scanf("%9s %9s", v1, v2) != 2) {
                    printf("  [错误] 输入格式错误！\n");
                    while (getchar() != '\n');
                    continue;
                }
                w = 1;
            }

            i = ALLocateVex(G, v1);
            j = ALLocateVex(G, v2);

            if (i < 0) { printf("  [错误] 顶点 \"%s\" 不存在！\n", v1); continue; }
            if (j < 0) { printf("  [错误] 顶点 \"%s\" 不存在！\n", v2); continue; }
            if (i == j) { printf("  [错误] 不允许自环！\n"); continue; }
            if (isNet && w <= 0) { printf("  [错误] 权值必须为正整数！\n"); continue; }

            /* 检查重复 */
            ArcNode *tmp = G->vertices[i].firstarc;
            int dup = 0;
            while (tmp) { if (tmp->adjvex == j) { dup = 1; break; } tmp = tmp->next; }
            if (dup) { printf("  [错误] 该%s已存在！\n", isDirected ? "弧" : "边"); continue; }

            ALAddArc(G, i, j, w);
            if (!isDirected) ALAddArc(G, j, i, w);
            break;
        }
    }

    printf("\n  [成功] %s（邻接表）创建完毕！\n", kindName(kind));
    return 1;
}

/* 打印邻接表 */
void PrintALGraph(ALGraph *G) {
    int i;
    int isNet = (G->kind == DN || G->kind == UDN);

    printTitle("邻接表");
    printf("  图类型：%s  顶点数：%d  边/弧数：%d\n\n",
           kindName(G->kind), G->vexnum, G->arcnum);
    printLine();

    for (i = 0; i < G->vexnum; i++) {
        printf("  [%2d] %-8s", i, G->vertices[i].data);
        ArcNode *p = G->vertices[i].firstarc;
        while (p) {
            if (isNet)
                printf(" -> (%s, w=%d)", G->vertices[p->adjvex].data, p->weight);
            else
                printf(" -> %s", G->vertices[p->adjvex].data);
            p = p->next;
        }
        printf(" -> NULL\n");
    }
    printf("\n");
}

/* 邻接表 DFS */
void ALDFS(ALGraph *G, int v) {
    ArcNode *p;
    visited[v] = TRUE;
    printf("  %s", G->vertices[v].data);

    p = G->vertices[v].firstarc;
    while (p) {
        if (!visited[p->adjvex]) {
            printf(" -> ");
            ALDFS(G, p->adjvex);
        }
        p = p->next;
    }
}

void ALDFSTraverse(ALGraph *G) {
    int i;
    char startV[10];

    printTitle("邻接表 DFS 深度优先遍历");
    printf("  可用顶点：");
    for (i = 0; i < G->vexnum; i++)
        printf("%s ", G->vertices[i].data);
    printf("\n\n");

    while (1) {
        printf("  请输入起始顶点：");
        if (scanf("%9s", startV) != 1) { while (getchar() != '\n'); continue; }
        i = ALLocateVex(G, startV);
        if (i < 0) { printf("  [错误] 顶点 \"%s\" 不存在！\n", startV); continue; }
        break;
    }

    for (i = 0; i < G->vexnum; i++) visited[i] = FALSE;

    printf("\n  DFS遍历序列：\n");
    int startIdx = ALLocateVex(G, startV);
    ALDFS(G, startIdx);

    for (i = 0; i < G->vexnum; i++) {
        if (!visited[i]) {
            printf(" -> ");
            ALDFS(G, i);
        }
    }
    printf("\n");
}

/* 邻接表 BFS */
void ALBFSTraverse(ALGraph *G) {
    int i, v;
    char startV[10];
    int queue[MAX_VERTEX_NUM];
    int front = 0, rear = 0;
    ArcNode *p;

    printTitle("邻接表 BFS 广度优先遍历");
    printf("  可用顶点：");
    for (i = 0; i < G->vexnum; i++)
        printf("%s ", G->vertices[i].data);
    printf("\n\n");

    while (1) {
        printf("  请输入起始顶点：");
        if (scanf("%9s", startV) != 1) { while (getchar() != '\n'); continue; }
        i = ALLocateVex(G, startV);
        if (i < 0) { printf("  [错误] 顶点 \"%s\" 不存在！\n", startV); continue; }
        break;
    }

    for (i = 0; i < G->vexnum; i++) visited[i] = FALSE;

    printf("\n  BFS遍历序列：\n  ");

    int startIdx = ALLocateVex(G, startV);
    int first = 1;

    for (int s = 0; s < G->vexnum; s++) {
        int idx = (s == 0) ? startIdx : s;
        if (s != 0 && idx == startIdx) continue;
        if (visited[idx]) continue;

        visited[idx] = TRUE;
        if (first) { printf("%s", G->vertices[idx].data); first = 0; }
        else        printf(" -> %s", G->vertices[idx].data);
        queue[rear++] = idx;

        while (front != rear) {
            v = queue[front++];
            p = G->vertices[v].firstarc;
            while (p) {
                if (!visited[p->adjvex]) {
                    visited[p->adjvex] = TRUE;
                    printf(" -> %s", G->vertices[p->adjvex].data);
                    queue[rear++] = p->adjvex;
                }
                p = p->next;
            }
        }
    }
    printf("\n");
}

/* ============================================================
 * 菜单系统
 * ============================================================ */

void showMainMenu() {
    printTitle("图的创建与遍历系统");
    printf("  存储结构选择：\n\n");
    printf("  ┌─────────────────────────────┐\n");
    printf("  │   1. 邻接矩阵存储           │\n");
    printf("  │   2. 邻接表存储             │\n");
    printf("  │   0. 退出程序               │\n");
    printf("  └─────────────────────────────┘\n\n");
    printf("  请选择：");
}

void showKindMenu() {
    printf("\n  图的类型：\n\n");
    printf("  ┌─────────────────────────────┐\n");
    printf("  │   1. 有向图 (DG)           │\n");
    printf("  │   2. 无向图 (UDG)          │\n");
    printf("  │   3. 有向网 (DN)           │\n");
    printf("  │   4. 无向网 (UDN)          │\n");
    printf("  └─────────────────────────────┘\n\n");
    printf("  请选择：");
}

void showGraphMenu(const char *storeName) {
    printf("\n  当前存储：%s\n\n", storeName);
    printf("  ┌─────────────────────────────┐\n");
    printf("  │   1. 创建图                │\n");
    printf("  │   2. 打印图                │\n");
    printf("  │   3. DFS 深度优先遍历      │\n");
    printf("  │   4. BFS 广度优先遍历      │\n");
    printf("  │   0. 返回上级菜单          │\n");
    printf("  └─────────────────────────────┘\n\n");
    printf("  请选择：");
}

/* 邻接矩阵子菜单 */
void matrixMenu() {
    MGraph G;
    int created = 0;
    int choice, kindChoice;
    GraphKind kind;

    memset(&G, 0, sizeof(MGraph));

    while (1) {
        showGraphMenu("邻接矩阵");
        if (scanf("%d", &choice) != 1) { while (getchar() != '\n'); continue; }

        switch (choice) {
            case 1:
                showKindMenu();
                if (scanf("%d", &kindChoice) != 1 || kindChoice < 1 || kindChoice > 4) {
                    printf("  [错误] 无效选择！\n");
                    while (getchar() != '\n');
                    break;
                }
                kind = (GraphKind)(kindChoice - 1);
                CreateMGraph(&G, kind);
                created = 1;
                break;
            case 2:
                if (!created) { printf("  [提示] 请先创建图！\n"); break; }
                PrintMGraph(&G);
                break;
            case 3:
                if (!created) { printf("  [提示] 请先创建图！\n"); break; }
                MDFSTraverse(&G);
                break;
            case 4:
                if (!created) { printf("  [提示] 请先创建图！\n"); break; }
                MBFSTraverse(&G);
                break;
            case 0:
                return;
            default:
                printf("  [错误] 无效选择，请重新输入！\n");
        }
    }
}

/* 邻接表子菜单 */
void listMenu() {
    ALGraph G;
    int created = 0;
    int choice, kindChoice;
    GraphKind kind;

    memset(&G, 0, sizeof(ALGraph));

    while (1) {
        showGraphMenu("邻接表");
        if (scanf("%d", &choice) != 1) { while (getchar() != '\n'); continue; }

        switch (choice) {
            case 1:
                showKindMenu();
                if (scanf("%d", &kindChoice) != 1 || kindChoice < 1 || kindChoice > 4) {
                    printf("  [错误] 无效选择！\n");
                    while (getchar() != '\n');
                    break;
                }
                if (created) DestroyALGraph(&G);
                kind = (GraphKind)(kindChoice - 1);
                CreateALGraph(&G, kind);
                created = 1;
                break;
            case 2:
                if (!created) { printf("  [提示] 请先创建图！\n"); break; }
                PrintALGraph(&G);
                break;
            case 3:
                if (!created) { printf("  [提示] 请先创建图！\n"); break; }
                ALDFSTraverse(&G);
                break;
            case 4:
                if (!created) { printf("  [提示] 请先创建图！\n"); break; }
                ALBFSTraverse(&G);
                break;
            case 0:
                if (created) DestroyALGraph(&G);
                return;
            default:
                printf("  [错误] 无效选择，请重新输入！\n");
        }
    }
}

/* ============================================================
 * 主函数
 * ============================================================ */
int main() {
    int choice;

    while (1) {
        showMainMenu();
        if (scanf("%d", &choice) != 1) {
            while (getchar() != '\n');
            printf("  [错误] 无效输入！\n");
            continue;
        }

        switch (choice) {
            case 1: matrixMenu(); break;
            case 2: listMenu();   break;
            case 0:
                printTitle("感谢使用，再见！");
                return 0;
            default:
                printf("  [错误] 无效选择，请重新输入！\n");
        }
    }
}
