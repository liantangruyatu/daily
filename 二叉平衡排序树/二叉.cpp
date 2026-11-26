/*
 ============================================================
  AVL 平衡二叉排序树  -- 纯 C 实现
  功能：插入 / 删除 / 查找 / 中序遍历 / 树形打印
  编译：gcc -std=c99 -Wall -o avl_tree avl_tree.c
 ============================================================
*/

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* =========================================================
   节点结构
   ========================================================= */
typedef struct Node {
    int          key;
    int          height;
    struct Node *left;
    struct Node *right;
} Node;

/* =========================================================
   基本辅助函数
   ========================================================= */
static int max2(int a, int b) { return a > b ? a : b; }

static int nodeHeight(const Node *n) { return n ? n->height : 0; }

static int balanceFactor(const Node *n) {
    return n ? nodeHeight(n->left) - nodeHeight(n->right) : 0;
}

static void updateHeight(Node *n) {
    if (n)
        n->height = 1 + max2(nodeHeight(n->left), nodeHeight(n->right));
}

static Node *newNode(int key) {
    Node *n = (Node *)malloc(sizeof(Node));
    if (!n) { fprintf(stderr, "内存分配失败\n"); exit(1); }
    n->key    = key;
    n->height = 1;
    n->left   = NULL;
    n->right  = NULL;
    return n;
}

/* =========================================================
   四种旋转
   =========================================================

   右旋 (LL):
        y                x
       / \              / \
      x   T3   -->    T1   y
     / \                  / \
    T1  T2              T2  T3
*/
static Node *rotateRight(Node *y) {
    Node *x  = y->left;
    Node *T2 = x->right;
    x->right = y;
    y->left  = T2;
    updateHeight(y);
    updateHeight(x);
    printf("  [旋转] 节点 %d 执行右旋 (LL)\n", y->key);
    return x;
}

/*
   左旋 (RR):
      x                   y
     / \                 / \
    T1   y    -->       x   T3
        / \            / \
       T2  T3         T1  T2
*/
static Node *rotateLeft(Node *x) {
    Node *y  = x->right;
    Node *T2 = y->left;
    y->left  = x;
    x->right = T2;
    updateHeight(x);
    updateHeight(y);
    printf("  [旋转] 节点 %d 执行左旋 (RR)\n", x->key);
    return y;
}

/* 左右旋 (LR): 先左旋左子，再右旋根 */
static Node *rotateLeftRight(Node *z) {
    printf("  [旋转] 节点 %d 执行左右旋 (LR)\n", z->key);
    z->left = rotateLeft(z->left);
    return rotateRight(z);
}

/* 右左旋 (RL): 先右旋右子，再左旋根 */
static Node *rotateRightLeft(Node *z) {
    printf("  [旋转] 节点 %d 执行右左旋 (RL)\n", z->key);
    z->right = rotateRight(z->right);
    return rotateLeft(z);
}

/* =========================================================
   再平衡（插入/删除后统一调用）
   ========================================================= */
static Node *rebalance(Node *n) {
    updateHeight(n);
    int bf = balanceFactor(n);

    if (bf > 1  && balanceFactor(n->left)  >= 0) return rotateRight(n);     /* LL */
    if (bf > 1  && balanceFactor(n->left)  <  0) return rotateLeftRight(n); /* LR */
    if (bf < -1 && balanceFactor(n->right) <= 0) return rotateLeft(n);      /* RR */
    if (bf < -1 && balanceFactor(n->right) >  0) return rotateRightLeft(n); /* RL */
    return n;
}

/* =========================================================
   插入
   ========================================================= */
static Node *insert(Node *root, int key, int *inserted) {
    if (!root) { *inserted = 1; return newNode(key); }
    if      (key < root->key) root->left  = insert(root->left,  key, inserted);
    else if (key > root->key) root->right = insert(root->right, key, inserted);
    else { *inserted = 0; return root; }   /* 重复键，跳过 */
    return rebalance(root);
}

/* =========================================================
   找子树最小节点（用于删除）
   ========================================================= */
static Node *minNode(Node *n) {
    while (n->left) n = n->left;
    return n;
}

/* =========================================================
   删除
   ========================================================= */
static Node *removeNode(Node *root, int key, int *removed) {
    if (!root) { *removed = 0; return NULL; }
    if      (key < root->key) root->left  = removeNode(root->left,  key, removed);
    else if (key > root->key) root->right = removeNode(root->right, key, removed);
    else {
        *removed = 1;
        if (!root->left || !root->right) {
            Node *tmp = root->left ? root->left : root->right;
            free(root);
            return tmp;
        }
        /* 用中序后继替换 */
        Node *succ = minNode(root->right);
        root->key  = succ->key;
        int dummy  = 0;
        root->right = removeNode(root->right, succ->key, &dummy);
    }
    return rebalance(root);
}

/* =========================================================
   查找
   ========================================================= */
static int searchNode(const Node *root, int key) {
    if (!root)            return 0;
    if (key == root->key) return 1;
    return key < root->key ? searchNode(root->left, key)
                           : searchNode(root->right, key);
}

/* =========================================================
   中序遍历（输出升序序列）
   ========================================================= */
static int inorderCount;   /* 全局计数，用于换行控制 */

static void inorder(const Node *root) {
    if (!root) return;
    inorder(root->left);
    printf("%4d", root->key);
    inorderCount++;
    if (inorderCount % 15 == 0) printf("\n  ");
    inorder(root->right);
}

/* =========================================================
   树形可视化（层序 BFS + 位置编码）
   节点显示格式：值(bf=平衡因子)
   ========================================================= */
#define MAX_NODES 256

typedef struct { Node *n; int idx; } PNode;

/* =========================================================
   树形可视化（画布法，兼容 C/C++，无嵌套函数）
   ========================================================= */

/* 画布绘制所需的上下文信息 */
typedef struct {
    char **canvas;   /* 画布二维数组 */
    int    width;    /* 画布宽度 */
    int    height;   /* 画布高度 */
} Canvas;

/* 递归绘制节点到画布的辅助函数（独立定义，非嵌套） */
static void drawNodeToCanvas(Node *node, int depth, int row,
                             int left, int right, Canvas *cv) {
    if (!node) return;
    int col = (left + right) / 2;
    int bf = balanceFactor(node);

    /* 绘制节点标签 */
    char label[16];
    snprintf(label, sizeof(label), "%d(%+d)", node->key, bf);
    int len = (int)strlen(label);
    int start = col - len / 2;
    for (int i = 0; i < len; i++)
        cv->canvas[row][start + i] = label[i];

    /* 左孩子连线 */
    if (node->left) {
        int childCol = (left + col) / 2;
        int childRow = row + 3;
        cv->canvas[row + 1][col - 1] = '/';
        cv->canvas[row + 2][childCol + 1] = '/';
        drawNodeToCanvas(node->left, depth + 1, childRow, left, col, cv);
    }

    /* 右孩子连线 */
    if (node->right) {
        int childCol = (col + right) / 2;
        int childRow = row + 3;
        cv->canvas[row + 1][col + 1] = '\\';
        cv->canvas[row + 2][childCol - 1] = '\\';
        drawNodeToCanvas(node->right, depth + 1, childRow, col, right, cv);
    }
}

static void printTree(Node *root) {
    if (!root) {
        printf("  (空树)\n");
        return;
    }

    int h = nodeHeight(root);
    if (h > 6) {
        printf("  (树高 %d，节点较多，请通过中序遍历查看所有节点)\n", h);
        return;
    }

    /* 计算画布尺寸 */
    int leafCount = 1 << (h - 1);
    int cellW = 7;   /* 每个节点标签宽度 */
    int canvasW = leafCount * cellW + (leafCount - 1) * 2;
    int canvasH = h * 3 - 2;

    /* 分配画布内存 */
    char **canvas = (char **)malloc(canvasH * sizeof(char *));
    for (int i = 0; i < canvasH; i++) {
        canvas[i] = (char *)malloc(canvasW + 1);
        memset(canvas[i], ' ', canvasW);
        canvas[i][canvasW] = '\0';
    }

    /* 初始化画布上下文 */
    Canvas cv;
    cv.canvas = canvas;
    cv.width  = canvasW;
    cv.height = canvasH;

    /* 递归绘制 */
    drawNodeToCanvas(root, 0, 0, 0, canvasW - 1, &cv);

    /* 输出非空行 */
    for (int i = 0; i < canvasH; i++) {
        int isEmpty = 1;
        for (int j = 0; j < canvasW; j++) {
            if (canvas[i][j] != ' ') { isEmpty = 0; break; }
        }
        if (!isEmpty)
            printf("  %s\n", canvas[i]);
    }

    /* 释放内存 */
    for (int i = 0; i < canvasH; i++) free(canvas[i]);
    free(canvas);
}

/* =========================================================
   释放全树内存
   ========================================================= */
static void freeTree(Node *root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    free(root);
}

/* =========================================================
   界面辅助
   ========================================================= */
static void printBanner(void) {
    printf("\n");
    printf("  +================================================+\n");
    printf("  |       AVL 平衡二叉排序树  演示系统             |\n");
    printf("  |   Balanced Binary Search Tree (AVL Tree)       |\n");
    printf("  +================================================+\n");
    printf("  说明: 从空树开始插入，每次插入/删除后自动调整平衡。\n\n");
}

static void printMenu(void) {
    printf("  +-----------------------------+\n");
    printf("  |  1. 插入节点                |\n");
    printf("  |  2. 删除节点                |\n");
    printf("  |  3. 查找节点                |\n");
    printf("  |  4. 中序遍历 (有序输出)     |\n");
    printf("  |  5. 可视化打印树形          |\n");
    printf("  |  6. 批量插入                |\n");
    printf("  |  0. 退出                    |\n");
    printf("  +-----------------------------+\n");
    printf("  请选择 > ");
}

static void printSep(void) {
    printf("  --------------------------------------------------\n");
}

/* 安全读取一个整数，返回 1 成功，0 失败 */
static int readInt(int *val) {
    char buf[64];
    if (!fgets(buf, sizeof(buf), stdin)) return 0;
    return sscanf(buf, "%d", val) == 1;
}

/* 读取一行并批量解析整数，返回解析到的个数 */
static int readInts(int *arr, int maxCnt) {
    char buf[1024];
    int  cnt = 0;
    if (!fgets(buf, sizeof(buf), stdin)) return 0;
    char *p = buf;
    while (cnt < maxCnt) {
        while (*p == ' ' || *p == '\t') p++;
        if (*p == '\n' || *p == '\r' || *p == '\0') break;
        char *end;
        long v = strtol(p, &end, 10);
        if (end == p) break;
        arr[cnt++] = (int)v;
        p = end;
    }
    return cnt;
}

/* =========================================================
   主函数
   ========================================================= */
int main(void) {

    Node *root = NULL;
    int   choice;
    char  choiceBuf[16];

    printBanner();

    for (;;) {
        printMenu();

        if (!fgets(choiceBuf, sizeof(choiceBuf), stdin)) break;
        if (sscanf(choiceBuf, "%d", &choice) != 1) {
            printf("  输入无效，请输入数字。\n");
            continue;
        }
        printSep();

        switch (choice) {

        /* ---- 插入 ---------------------------------------- */
        case 1: {
            int v;
            printf("  输入要插入的整数: ");
            if (!readInt(&v)) { printf("  输入无效。\n"); break; }
            int inserted = 0;
            printf("\n  插入 %d ...\n", v);
            root = insert(root, v, &inserted);
            if (inserted)
                printf("  插入成功。树高 = %d，根 = %d\n",
                       nodeHeight(root), root->key);
            else
                printf("  键值 %d 已存在，跳过。\n", v);
            break;
        }

        /* ---- 删除 ---------------------------------------- */
        case 2: {
            int v;
            printf("  输入要删除的整数: ");
            if (!readInt(&v)) { printf("  输入无效。\n"); break; }
            int removed = 0;
            printf("\n  删除 %d ...\n", v);
            root = removeNode(root, v, &removed);
            if (removed)
                printf("  删除成功。\n");
            else
                printf("  节点 %d 不存在。\n", v);
            break;
        }

        /* ---- 查找 ---------------------------------------- */
        case 3: {
            int v;
            printf("  输入要查找的整数: ");
            if (!readInt(&v)) { printf("  输入无效。\n"); break; }
            if (searchNode(root, v))
                printf("  找到节点 %d\n", v);
            else
                printf("  节点 %d 不存在。\n", v);
            break;
        }

        /* ---- 中序遍历 ------------------------------------ */
        case 4: {
            if (!root) { printf("  (树为空)\n"); break; }
            printf("  中序遍历结果 (升序排列):\n  ");
            inorderCount = 0;
            inorder(root);
            printf("\n  共 %d 个节点。\n", inorderCount);
            break;
        }

        /* ---- 可视化 -------------------------------------- */
        case 5: {
            printf("  树形结构 (节点值 + 平衡因子 bf):\n");
            printTree(root);
            printf("  树高 = %d\n", nodeHeight(root));
            break;
        }

        /* ---- 批量插入 ------------------------------------ */
        case 6: {
            int arr[256];
            printf("  输入一组整数 (空格分隔，回车结束):\n  > ");
            int cnt = readInts(arr, 256);
            int ok = 0, dup = 0;
            for (int i = 0; i < cnt; i++) {
                int inserted = 0;
                root = insert(root, arr[i], &inserted);
                if (inserted) ok++; else dup++;
            }
            printf("  批量插入完成: 成功 %d 个，重复跳过 %d 个。\n", ok, dup);
            printf("  当前树高 = %d\n", nodeHeight(root));

            printf("  中序遍历: ");
            inorderCount = 0;
            inorder(root);
            printf("\n");

            printTree(root);
            break;
        }

        /* ---- 退出 ---------------------------------------- */
        case 0:
            freeTree(root);
            printf("  程序已退出。\n\n");
            return 0;

        default:
            printf("  无效选项，请重新输入。\n");
        }

        printSep();
    }

    freeTree(root);
    return 0;
}
