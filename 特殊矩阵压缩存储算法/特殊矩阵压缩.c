#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>
#include <math.h>

// ================== 辅助函数 ==================
void printHeader(const char *title) {
    printf("\n========== %s ==========\n", title);
}

// ================== 1. 特殊矩阵压缩存储 ==================
// 对称矩阵、三角矩阵、对角矩阵
typedef struct {
    int *data;          // 一维压缩数组
    int n;              // 矩阵阶数
    int mode;           // 0:对称 1:上三角 2:下三角 3:对角
    int size;           // 压缩后大小
} SpecialMatrix;

// 初始化特殊矩阵 (全0)
SpecialMatrix* createSpecialMatrix(int n, int mode) {
    SpecialMatrix *sm = (SpecialMatrix*)malloc(sizeof(SpecialMatrix));
    sm->n = n;
    sm->mode = mode;
    int size = 0;
    if (mode == 0) size = n*(n+1)/2;      // 对称
    else if (mode == 1 || mode == 2) size = n*(n+1)/2; // 三角
    else if (mode == 3) size = n;          // 对角
    sm->size = size;
    sm->data = (int*)calloc(size, sizeof(int));
    return sm;
}

// 销毁
void freeSpecialMatrix(SpecialMatrix *sm) {
    if (sm) {
        free(sm->data);
        free(sm);
    }
}

// 设置值 (i,j 从0开始)
bool setSpecialValue(SpecialMatrix *sm, int i, int j, int val) {
    if (i < 0 || i >= sm->n || j < 0 || j >= sm->n) return false;
    int idx = -1;
    int mode = sm->mode;
    if (mode == 0) { // 对称: 只存下三角 i>=j
        if (i < j) { int t=i; i=j; j=t; }
        idx = i*(i+1)/2 + j;
    } else if (mode == 1) { // 上三角
        if (i > j) return false; // 不允许设置下三角
        idx = i*(2*sm->n - i + 1)/2 + (j - i);
    } else if (mode == 2) { // 下三角
        if (i < j) return false;
        idx = i*(i+1)/2 + j;
    } else if (mode == 3) { // 对角
        if (i != j) return false;
        idx = i;
    }
    if (idx < 0 || idx >= sm->size) return false;
    sm->data[idx] = val;
    return true;
}

// 获取值 (i,j 从0开始)
int getSpecialValue(SpecialMatrix *sm, int i, int j) {
    if (i < 0 || i >= sm->n || j < 0 || j >= sm->n) return 0;
    int idx = -1;
    int mode = sm->mode;
    if (mode == 0) { // 对称
        if (i < j) { int t=i; i=j; j=t; }
        idx = i*(i+1)/2 + j;
    } else if (mode == 1) { // 上三角
        if (i > j) return 0; // 下三角为0
        idx = i*(2*sm->n - i + 1)/2 + (j - i);
    } else if (mode == 2) { // 下三角
        if (i < j) return 0;
        idx = i*(i+1)/2 + j;
    } else if (mode == 3) { // 对角
        if (i != j) return 0;
        idx = i;
    }
    if (idx < 0 || idx >= sm->size) return 0;
    return sm->data[idx];
}

// 显示压缩后的地址和值 (地址即下标)
void displaySpecialMatrix(SpecialMatrix *sm) {
    int i;
    printf("矩阵阶数: %d, 压缩模式: ", sm->n);
    switch(sm->mode) {
        case 0: printf("对称矩阵"); break;
        case 1: printf("上三角矩阵"); break;
        case 2: printf("下三角矩阵"); break;
        case 3: printf("对角矩阵"); break;
    }
    printf(", 压缩大小: %d\n", sm->size);
    printf("下标 | 值\n");
    for (i=0; i<sm->size; i++) {
        printf(" %3d | %3d\n", i, sm->data[i]);
    }
}

// 从原地址读取 (用户输入i,j)
void querySpecialValue(SpecialMatrix *sm) {
    int i, j;
    printf("请输入原矩阵中的行i 列j (0~%d): ", sm->n-1);
    scanf("%d %d", &i, &j);
    int val = getSpecialValue(sm, i, j);
    printf("压缩后读取的值: %d\n", val);
}

// ================== 2. 稀疏矩阵三元组表示 ==================
typedef struct {
    int row, col, val;
} Triple;

typedef struct {
    Triple *data;
    int rows, cols, nums;  // 行数,列数,非零元素个数
    int capacity;
} TSMatrix;

TSMatrix* createTSMatrix(int rows, int cols) {
    TSMatrix *ts = (TSMatrix*)malloc(sizeof(TSMatrix));
    ts->rows = rows;
    ts->cols = cols;
    ts->nums = 0;
    ts->capacity = 100;
    ts->data = (Triple*)malloc(sizeof(Triple) * ts->capacity);
    return ts;
}

void freeTSMatrix(TSMatrix *ts) {
    if (ts) {
        free(ts->data);
        free(ts);
    }
}

// 添加非零元素 (按行优先插入, 重复则覆盖)
void addTriple(TSMatrix *ts, int row, int col, int val) {
    int i;
    if (val == 0) return;
    // 查找是否已存在
    for (i=0; i<ts->nums; i++) {
        if (ts->data[i].row == row && ts->data[i].col == col) {
            ts->data[i].val = val;
            return;
        }
    }
    if (ts->nums >= ts->capacity) {
        ts->capacity *= 2;
        ts->data = (Triple*)realloc(ts->data, sizeof(Triple) * ts->capacity);
    }
    ts->data[ts->nums].row = row;
    ts->data[ts->nums].col = col;
    ts->data[ts->nums].val = val;
    ts->nums++;
    // 保持按行优先排序 (简单冒泡)
    for (i=ts->nums-1; i>0; i--) {
        if (ts->data[i].row < ts->data[i-1].row || 
           (ts->data[i].row == ts->data[i-1].row && ts->data[i].col < ts->data[i-1].col)) {
            Triple tmp = ts->data[i]; ts->data[i] = ts->data[i-1]; ts->data[i-1] = tmp;
        } else break;
    }
}

// 三元组加法
TSMatrix* addTSMatrix(TSMatrix *a, TSMatrix *b) {
    int i, j, r, c, v, write;
    if (a->rows != b->rows || a->cols != b->cols) {
        printf("矩阵维度不匹配,无法相加!\n");
        return NULL;
    }
    TSMatrix *res = createTSMatrix(a->rows, a->cols);
    // 将a,b的所有三元组加入结果 (合并同类项)
    for (i=0; i<a->nums; i++) {
        addTriple(res, a->data[i].row, a->data[i].col, a->data[i].val);
    }
    for (i=0; i<b->nums; i++) {
        r = b->data[i].row; 
        c = b->data[i].col; 
        v = b->data[i].val;
        // 查找res中是否已存在
        bool found = false;
        for (j=0; j<res->nums; j++) {
            if (res->data[j].row == r && res->data[j].col == c) {
                res->data[j].val += v;
                found = true;
                break;
            }
        }
        if (!found) {
            addTriple(res, r, c, v);
        }
    }
    // 删除值为0的元素
    write = 0;
    for (i=0; i<res->nums; i++) {
        if (res->data[i].val != 0) {
            res->data[write++] = res->data[i];
        }
    }
    res->nums = write;
    return res;
}

// 三元组减法
TSMatrix* subTSMatrix(TSMatrix *a, TSMatrix *b) {
    int i, j, r, c, v, write;
    if (a->rows != b->rows || a->cols != b->cols) {
        printf("矩阵维度不匹配,无法相减!\n");
        return NULL;
    }
    TSMatrix *res = createTSMatrix(a->rows, a->cols);
    for (i=0; i<a->nums; i++) {
        addTriple(res, a->data[i].row, a->data[i].col, a->data[i].val);
    }
    for (i=0; i<b->nums; i++) {
        r = b->data[i].row; 
        c = b->data[i].col; 
        v = -b->data[i].val;
        bool found = false;
        for (j=0; j<res->nums; j++) {
            if (res->data[j].row == r && res->data[j].col == c) {
                res->data[j].val += v;
                found = true;
                break;
            }
        }
        if (!found) {
            addTriple(res, r, c, v);
        }
    }
    write = 0;
    for (i=0; i<res->nums; i++) {
        if (res->data[i].val != 0) {
            res->data[write++] = res->data[i];
        }
    }
    res->nums = write;
    return res;
}

void displayTSMatrix(TSMatrix *ts) {
    int i;
    printf("三元组表示: 行数=%d, 列数=%d, 非零元=%d\n", ts->rows, ts->cols, ts->nums);
    printf("行 列 值\n");
    for (i=0; i<ts->nums; i++) {
        printf("%d %d %d\n", ts->data[i].row, ts->data[i].col, ts->data[i].val);
    }
}

// ================== 3. 稀疏矩阵十字链表 ==================
typedef struct OLNode {
    int row, col, val;
    struct OLNode *right, *down;
} OLNode;

typedef struct {
    OLNode **rowHead, **colHead;
    int rows, cols, nums;
} CrossList;

CrossList* createCrossList(int rows, int cols) {
    CrossList *cl = (CrossList*)malloc(sizeof(CrossList));
    cl->rows = rows;
    cl->cols = cols;
    cl->nums = 0;
    cl->rowHead = (OLNode**)calloc(rows, sizeof(OLNode*));
    cl->colHead = (OLNode**)calloc(cols, sizeof(OLNode*));
    return cl;
}

void freeCrossList(CrossList *cl) {
    int i;
    if (!cl) return;
    // 释放所有节点 (遍历行)
    for (i=0; i<cl->rows; i++) {
        OLNode *p = cl->rowHead[i];
        while (p) {
            OLNode *q = p;
            p = p->right;
            free(q);
        }
    }
    free(cl->rowHead);
    free(cl->colHead);
    free(cl);
}

// 插入节点到十字链表
void insertCrossNode(CrossList *cl, int row, int col, int val) {
    OLNode **p, **q;
    if (val == 0) return;
    // 创建节点
    OLNode *node = (OLNode*)malloc(sizeof(OLNode));
    node->row = row; node->col = col; node->val = val;
    node->right = node->down = NULL;

    // 插入行链表 (按列号升序)
    p = &(cl->rowHead[row]);
    while (*p && (*p)->col < col) p = &((*p)->right);
    node->right = *p;
    *p = node;

    // 插入列链表 (按行号升序)
    q = &(cl->colHead[col]);
    while (*q && (*q)->row < row) q = &((*q)->down);
    node->down = *q;
    *q = node;

    cl->nums++;
}

// 从十字链表获取值
int getCrossValue(CrossList *cl, int row, int col) {
    OLNode *p = cl->rowHead[row];
    while (p && p->col < col) p = p->right;
    if (p && p->col == col) return p->val;
    return 0;
}

// 十字链表加法
CrossList* addCrossList(CrossList *a, CrossList *b) {
    int i;
    if (a->rows != b->rows || a->cols != b->cols) {
        printf("维度不匹配!\n");
        return NULL;
    }
    CrossList *res = createCrossList(a->rows, a->cols);
    // 遍历a
    for (i=0; i<a->rows; i++) {
        OLNode *p = a->rowHead[i];
        while (p) {
            int v = p->val + getCrossValue(b, p->row, p->col);
            if (v != 0) insertCrossNode(res, p->row, p->col, v);
            p = p->right;
        }
    }
    // 遍历b中a没有的
    for (i=0; i<b->rows; i++) {
        OLNode *p = b->rowHead[i];
        while (p) {
            if (getCrossValue(a, p->row, p->col) == 0) {
                insertCrossNode(res, p->row, p->col, p->val);
            }
            p = p->right;
        }
    }
    return res;
}

// 十字链表减法
CrossList* subCrossList(CrossList *a, CrossList *b) {
    int i;
    if (a->rows != b->rows || a->cols != b->cols) {
        printf("维度不匹配!\n");
        return NULL;
    }
    CrossList *res = createCrossList(a->rows, a->cols);
    for (i=0; i<a->rows; i++) {
        OLNode *p = a->rowHead[i];
        while (p) {
            int v = p->val - getCrossValue(b, p->row, p->col);
            if (v != 0) insertCrossNode(res, p->row, p->col, v);
            p = p->right;
        }
    }
    for (i=0; i<b->rows; i++) {
        OLNode *p = b->rowHead[i];
        while (p) {
            if (getCrossValue(a, p->row, p->col) == 0) {
                insertCrossNode(res, p->row, p->col, -p->val);
            }
            p = p->right;
        }
    }
    return res;
}

void displayCrossList(CrossList *cl) {
    int i;
    printf("十字链表表示: 行数=%d, 列数=%d, 非零元=%d\n", cl->rows, cl->cols, cl->nums);
    for (i=0; i<cl->rows; i++) {
        OLNode *p = cl->rowHead[i];
        while (p) {
            printf("(%d,%d,%d) ", p->row, p->col, p->val);
            p = p->right;
        }
    }
    printf("\n");
}

// ================== 主菜单 ==================
void specialMatrixDemo();
void sparseMatrixDemo();

int main() {
    int choice;
    do {
        printHeader("矩阵压缩存储与稀疏矩阵运算系统");
        printf("1. 特殊矩阵压缩存储 (对称/三角/对角)\n");
        printf("2. 稀疏矩阵三元组与十字链表表示及加减\n");
        printf("0. 退出\n");
        printf("请选择: ");
        scanf("%d", &choice);
        switch(choice) {
            case 1: specialMatrixDemo(); break;
            case 2: sparseMatrixDemo(); break;
            case 0: printf("退出系统.\n"); break;
            default: printf("无效选项!\n");
        }
    } while(choice != 0);
    return 0;
}

void specialMatrixDemo() {
    int n, mode;
    int i, j, val;
    char q;
    printf("请输入矩阵阶数 n: ");
    scanf("%d", &n);
    printf("选择压缩模式: 0-对称 1-上三角 2-下三角 3-对角: ");
    scanf("%d", &mode);
    if (mode < 0 || mode > 3) { printf("无效模式!\n"); return; }
    SpecialMatrix *sm = createSpecialMatrix(n, mode);
    // 输入矩阵元素
    printf("请按行输入矩阵元素 (共 %d 个, 注意模式约束):\n", n*n);
    for (i=0; i<n; i++) {
        for (j=0; j<n; j++) {
            printf("a[%d][%d] = ", i, j);
            scanf("%d", &val);
            setSpecialValue(sm, i, j, val);
        }
    }
    displaySpecialMatrix(sm);
    // 查询
    printf("是否查询原地址对应的压缩值? (y/n): ");
    scanf(" %c", &q);
    if (q == 'y' || q == 'Y') querySpecialValue(sm);
    freeSpecialMatrix(sm);
}

void sparseMatrixDemo() {
    int rows, cols;
    int r, c, v;
    printf("请输入稀疏矩阵的行数 列数: ");
    scanf("%d %d", &rows, &cols);
    // 构建两个矩阵 A, B
    TSMatrix *tsA = createTSMatrix(rows, cols);
    TSMatrix *tsB = createTSMatrix(rows, cols);
    CrossList *clA = createCrossList(rows, cols);
    CrossList *clB = createCrossList(rows, cols);

    printf("请输入矩阵A的非零元素 (输入行 列 值, 以 -1 -1 -1 结束):\n");
    while (1) {
        scanf("%d %d %d", &r, &c, &v);
        if (r == -1 && c == -1 && v == -1) break;
        if (r>=0 && r<rows && c>=0 && c<cols) {
            addTriple(tsA, r, c, v);
            insertCrossNode(clA, r, c, v);
        }
    }
    printf("请输入矩阵B的非零元素 (输入行 列 值, 以 -1 -1 -1 结束):\n");
    while (1) {
        scanf("%d %d %d", &r, &c, &v);
        if (r == -1 && c == -1 && v == -1) break;
        if (r>=0 && r<rows && c>=0 && c<cols) {
            addTriple(tsB, r, c, v);
            insertCrossNode(clB, r, c, v);
        }
    }

    printf("\n--- 矩阵A ---\n");
    displayTSMatrix(tsA);
    displayCrossList(clA);
    printf("\n--- 矩阵B ---\n");
    displayTSMatrix(tsB);
    displayCrossList(clB);

    // 加法
    TSMatrix *tsAdd = addTSMatrix(tsA, tsB);
    CrossList *clAdd = addCrossList(clA, clB);
    printf("\n=== 三元组加法结果 ===\n");
    displayTSMatrix(tsAdd);
    printf("\n=== 十字链表加法结果 ===\n");
    displayCrossList(clAdd);

    // 减法
    TSMatrix *tsSub = subTSMatrix(tsA, tsB);
    CrossList *clSub = subCrossList(clA, clB);
    printf("\n=== 三元组减法结果 ===\n");
    displayTSMatrix(tsSub);
    printf("\n=== 十字链表减法结果 ===\n");
    displayCrossList(clSub);

    freeTSMatrix(tsA); freeTSMatrix(tsB); freeTSMatrix(tsAdd); freeTSMatrix(tsSub);
    freeCrossList(clA); freeCrossList(clB); freeCrossList(clAdd); freeCrossList(clSub);
}
