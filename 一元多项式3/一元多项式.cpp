#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

#define MAX_TERMS 100  // 顺序存储的最大项数

// 多项式项的定义
typedef struct {
    int coef;  // 系数
    int exp;   // 指数
} Term;

// 顺序存储结构
typedef struct {
    Term terms[MAX_TERMS];
    int size;  // 当前项数
} SeqPolynomial;

// 链式存储结构
typedef struct Node {
    int coef;
    int exp;
    struct Node *next;
} Node, *LinkPolynomial;

// 全局变量用于菜单选择
int storageType = 1;  // 1:顺序存储, 2:链式存储
int sortOrder = 1;    // 1:升幂, 2:降幂

// 函数声明
void clearScreen();
void pressEnterToContinue();
void displayMenu();
void selectStorageType();
void selectSortOrder();
void inputPolynomial(SeqPolynomial *sp, LinkPolynomial *lp);
void displayPolynomial(SeqPolynomial sp, LinkPolynomial lp);
void addPolynomial(SeqPolynomial sp1, SeqPolynomial sp2, SeqPolynomial *result,
                   LinkPolynomial lp1, LinkPolynomial lp2, LinkPolynomial *lpResult);
void subPolynomial(SeqPolynomial sp1, SeqPolynomial sp2, SeqPolynomial *result,
                   LinkPolynomial lp1, LinkPolynomial lp2, LinkPolynomial *lpResult);
void mulPolynomial(SeqPolynomial sp1, SeqPolynomial sp2, SeqPolynomial *result,
                   LinkPolynomial lp1, LinkPolynomial lp2, LinkPolynomial *lpResult);

// 顺序存储操作函数
void initSeqPolynomial(SeqPolynomial *p);
void sortSeqPolynomial(SeqPolynomial *p, int order);
void mergeSeqPolynomial(SeqPolynomial *p);
void insertSeqTerm(SeqPolynomial *p, int coef, int exp);
void copySeqPolynomial(SeqPolynomial *dest, SeqPolynomial src);

// 链式存储操作函数
void initLinkPolynomial(LinkPolynomial *p);
void insertLinkTerm(LinkPolynomial *p, int coef, int exp);
void sortLinkPolynomial(LinkPolynomial *p, int order);
void mergeLinkPolynomial(LinkPolynomial *p);
void copyLinkPolynomial(LinkPolynomial *dest, LinkPolynomial src);
void freeLinkPolynomial(LinkPolynomial *p);

// 工具函数
int isValidInput(const char *str);

int main() {
    SeqPolynomial sp1, sp2, spResult;
    LinkPolynomial lp1 = NULL, lp2 = NULL, lpResult = NULL;
    int choice;
    
    initSeqPolynomial(&sp1);
    initSeqPolynomial(&sp2);
    initSeqPolynomial(&spResult);
    
    while (1) {
        clearScreen();
        printf("╔════════════════════════════════════════╗\n");
        printf("║      一元多项式运算系统               ║\n");
        printf("╠════════════════════════════════════════╣\n");
        printf("║  当前存储方式: %s                  ║\n", 
               storageType == 1 ? "顺序存储" : "链式存储");
        printf("║  当前排序方式: %s                  ║\n", 
               sortOrder == 1 ? "升幂排列" : "降幂排列");
        printf("╠════════════════════════════════════════╣\n");
        printf("║  1. 设置存储方式                     ║\n");
        printf("║  2. 设置排序方式                     ║\n");
        printf("║  3. 输入多项式 A(x)                  ║\n");
        printf("║  4. 输入多项式 B(x)                  ║\n");
        printf("║  5. 显示多项式 A(x)                  ║\n");
        printf("║  6. 显示多项式 B(x)                  ║\n");
        printf("║  7. 计算 A(x) + B(x)                 ║\n");
        printf("║  8. 计算 A(x) - B(x)                 ║\n");
        printf("║  9. 计算 A(x) × B(x)                 ║\n");
        printf("║  10. 显示计算结果                    ║\n");
        printf("║  0. 退出系统                         ║\n");
        printf("╚════════════════════════════════════════╝\n");
        printf("请选择操作: ");
        
        char input[10];
        scanf("%s", input);
        if (!isValidInput(input)) {
            printf("无效输入，请重新选择！\n");
            pressEnterToContinue();
            continue;
        }
        choice = atoi(input);
        
        switch (choice) {
            case 1:
                selectStorageType();
                // 切换存储方式时清空数据
                initSeqPolynomial(&sp1);
                initSeqPolynomial(&sp2);
                initSeqPolynomial(&spResult);
                freeLinkPolynomial(&lp1);
                freeLinkPolynomial(&lp2);
                freeLinkPolynomial(&lpResult);
                lp1 = lp2 = lpResult = NULL;
                break;
            case 2:
                selectSortOrder();
                break;
            case 3:
                printf("输入多项式 A(x):\n");
                inputPolynomial(&sp1, &lp1);
                break;
            case 4:
                printf("输入多项式 B(x):\n");
                inputPolynomial(&sp2, &lp2);
                break;
            case 5:
                printf("A(x) = ");
                displayPolynomial(sp1, lp1);
                pressEnterToContinue();
                break;
            case 6:
                printf("B(x) = ");
                displayPolynomial(sp2, lp2);
                pressEnterToContinue();
                break;
            case 7:
                addPolynomial(sp1, sp2, &spResult, lp1, lp2, &lpResult);
                printf("A(x) + B(x) = ");
                displayPolynomial(spResult, lpResult);
                pressEnterToContinue();
                break;
            case 8:
                subPolynomial(sp1, sp2, &spResult, lp1, lp2, &lpResult);
                printf("A(x) - B(x) = ");
                displayPolynomial(spResult, lpResult);
                pressEnterToContinue();
                break;
            case 9:
                mulPolynomial(sp1, sp2, &spResult, lp1, lp2, &lpResult);
                printf("A(x) × B(x) = ");
                displayPolynomial(spResult, lpResult);
                pressEnterToContinue();
                break;
            case 10:
                printf("计算结果 M(x) = ");
                displayPolynomial(spResult, lpResult);
                pressEnterToContinue();
                break;
            case 0:
                printf("感谢使用，再见！\n");
                freeLinkPolynomial(&lp1);
                freeLinkPolynomial(&lp2);
                freeLinkPolynomial(&lpResult);
                return 0;
            default:
                printf("无效选择，请重新输入！\n");
                pressEnterToContinue();
        }
    }
    return 0;
}

// 清屏函数
void clearScreen() {
    #ifdef _WIN32
        system("cls");
    #else
        system("clear");
    #endif
}

// 按回车继续
void pressEnterToContinue() {
    printf("\n按回车键继续...");
    getchar();
    getchar();
}

// 验证输入是否为有效整数
int isValidInput(const char *str) {
    if (str == NULL || *str == '\0') return 0;
    if (*str == '-' || *str == '+') str++;
    while (*str) {
        if (*str < '0' || *str > '9') return 0;
        str++;
    }
    return 1;
}

// 选择存储方式
void selectStorageType() {
    int choice;
    printf("\n选择存储方式:\n");
    printf("1. 顺序存储\n");
    printf("2. 链式存储\n");
    printf("请选择: ");
    scanf("%d", &choice);
    if (choice == 1 || choice == 2) {
        storageType = choice;
        printf("已设置为%s存储\n", storageType == 1 ? "顺序" : "链式");
    } else {
        printf("无效选择，保持原有设置\n");
    }
    pressEnterToContinue();
}

// 选择排序方式
void selectSortOrder() {
    int choice;
    printf("\n选择排序方式:\n");
    printf("1. 升幂排列\n");
    printf("2. 降幂排列\n");
    printf("请选择: ");
    scanf("%d", &choice);
    if (choice == 1 || choice == 2) {
        sortOrder = choice;
        printf("已设置为%s排列\n", sortOrder == 1 ? "升幂" : "降幂");
    } else {
        printf("无效选择，保持原有设置\n");
    }
    pressEnterToContinue();
}

// 输入多项式
void inputPolynomial(SeqPolynomial *sp, LinkPolynomial *lp) {
    if (storageType == 1) {
        initSeqPolynomial(sp);
        printf("请输入项数: ");
        int n;
        scanf("%d", &n);
        if (n <= 0 || n > MAX_TERMS) {
            printf("项数无效！\n");
            return;
        }
        printf("请输入系数和指数（如: 3 2 表示3x^2）:\n");
        for (int i = 0; i < n; i++) {
            int coef, exp;
            printf("第%d项: ", i + 1);
            scanf("%d %d", &coef, &exp);
            if (coef != 0) {
                insertSeqTerm(sp, coef, exp);
            }
        }
        sortSeqPolynomial(sp, sortOrder);
        mergeSeqPolynomial(sp);
    } else {
        freeLinkPolynomial(lp);
        initLinkPolynomial(lp);
        printf("请输入项数: ");
        int n;
        scanf("%d", &n);
        if (n <= 0) {
            printf("项数无效！\n");
            return;
        }
        printf("请输入系数和指数（如: 3 2 表示3x^2）:\n");
        for (int i = 0; i < n; i++) {
            int coef, exp;
            printf("第%d项: ", i + 1);
            scanf("%d %d", &coef, &exp);
            if (coef != 0) {
                insertLinkTerm(lp, coef, exp);
            }
        }
        sortLinkPolynomial(lp, sortOrder);
        mergeLinkPolynomial(lp);
    }
    printf("多项式输入完成！\n");
    pressEnterToContinue();
}

// 显示多项式
void displayPolynomial(SeqPolynomial sp, LinkPolynomial lp) {
    if (storageType == 1) {
        if (sp.size == 0) {
            printf("0\n");
            return;
        }
        int first = 1;
        for (int i = 0; i < sp.size; i++) {
            if (sp.terms[i].coef == 0) continue;
            
            if (first) {
                if (sp.terms[i].coef < 0) printf("-");
                first = 0;
            } else {
                if (sp.terms[i].coef > 0) printf(" + ");
                else printf(" - ");
            }
            
            int absCoef = abs(sp.terms[i].coef);
            if (absCoef != 1 || sp.terms[i].exp == 0) {
                printf("%d", absCoef);
            }
            if (sp.terms[i].exp > 0) {
                printf("x");
                if (sp.terms[i].exp > 1) {
                    printf("^%d", sp.terms[i].exp);
                }
            }
        }
        printf("\n");
    } else {
        if (lp == NULL) {
            printf("0\n");
            return;
        }
        Node *p = lp;
        int first = 1;
        while (p) {
            if (p->coef == 0) {
                p = p->next;
                continue;
            }
            
            if (first) {
                if (p->coef < 0) printf("-");
                first = 0;
            } else {
                if (p->coef > 0) printf(" + ");
                else printf(" - ");
            }
            
            int absCoef = abs(p->coef);
            if (absCoef != 1 || p->exp == 0) {
                printf("%d", absCoef);
            }
            if (p->exp > 0) {
                printf("x");
                if (p->exp > 1) {
                    printf("^%d", p->exp);
                }
            }
            p = p->next;
        }
        printf("\n");
    }
}

// 多项式加法
void addPolynomial(SeqPolynomial sp1, SeqPolynomial sp2, SeqPolynomial *result,
                   LinkPolynomial lp1, LinkPolynomial lp2, LinkPolynomial *lpResult) {
    if (storageType == 1) {
        initSeqPolynomial(result);
        for (int i = 0; i < sp1.size; i++) {
            insertSeqTerm(result, sp1.terms[i].coef, sp1.terms[i].exp);
        }
        for (int i = 0; i < sp2.size; i++) {
            insertSeqTerm(result, sp2.terms[i].coef, sp2.terms[i].exp);
        }
        sortSeqPolynomial(result, sortOrder);
        mergeSeqPolynomial(result);
    } else {
        freeLinkPolynomial(lpResult);
        initLinkPolynomial(lpResult);
        Node *p = lp1;
        while (p) {
            insertLinkTerm(lpResult, p->coef, p->exp);
            p = p->next;
        }
        p = lp2;
        while (p) {
            insertLinkTerm(lpResult, p->coef, p->exp);
            p = p->next;
        }
        sortLinkPolynomial(lpResult, sortOrder);
        mergeLinkPolynomial(lpResult);
    }
}

// 多项式减法
void subPolynomial(SeqPolynomial sp1, SeqPolynomial sp2, SeqPolynomial *result,
                   LinkPolynomial lp1, LinkPolynomial lp2, LinkPolynomial *lpResult) {
    if (storageType == 1) {
        initSeqPolynomial(result);
        for (int i = 0; i < sp1.size; i++) {
            insertSeqTerm(result, sp1.terms[i].coef, sp1.terms[i].exp);
        }
        for (int i = 0; i < sp2.size; i++) {
            insertSeqTerm(result, -sp2.terms[i].coef, sp2.terms[i].exp);
        }
        sortSeqPolynomial(result, sortOrder);
        mergeSeqPolynomial(result);
    } else {
        freeLinkPolynomial(lpResult);
        initLinkPolynomial(lpResult);
        Node *p = lp1;
        while (p) {
            insertLinkTerm(lpResult, p->coef, p->exp);
            p = p->next;
        }
        p = lp2;
        while (p) {
            insertLinkTerm(lpResult, -p->coef, p->exp);
            p = p->next;
        }
        sortLinkPolynomial(lpResult, sortOrder);
        mergeLinkPolynomial(lpResult);
    }
}

// 多项式乘法
void mulPolynomial(SeqPolynomial sp1, SeqPolynomial sp2, SeqPolynomial *result,
                   LinkPolynomial lp1, LinkPolynomial lp2, LinkPolynomial *lpResult) {
    if (storageType == 1) {
        initSeqPolynomial(result);
        for (int i = 0; i < sp1.size; i++) {
            for (int j = 0; j < sp2.size; j++) {
                int coef = sp1.terms[i].coef * sp2.terms[j].coef;
                int exp = sp1.terms[i].exp + sp2.terms[j].exp;
                insertSeqTerm(result, coef, exp);
            }
        }
        sortSeqPolynomial(result, sortOrder);
        mergeSeqPolynomial(result);
    } else {
        freeLinkPolynomial(lpResult);
        initLinkPolynomial(lpResult);
        Node *p1 = lp1;
        while (p1) {
            Node *p2 = lp2;
            while (p2) {
                int coef = p1->coef * p2->coef;
                int exp = p1->exp + p2->exp;
                insertLinkTerm(lpResult, coef, exp);
                p2 = p2->next;
            }
            p1 = p1->next;
        }
        sortLinkPolynomial(lpResult, sortOrder);
        mergeLinkPolynomial(lpResult);
    }
}

// 顺序存储初始化
void initSeqPolynomial(SeqPolynomial *p) {
    p->size = 0;
}

// 顺序存储插入项
void insertSeqTerm(SeqPolynomial *p, int coef, int exp) {
    if (p->size >= MAX_TERMS) {
        printf("多项式已满，无法插入！\n");
        return;
    }
    // 查找是否已存在相同指数的项
    for (int i = 0; i < p->size; i++) {
        if (p->terms[i].exp == exp) {
            p->terms[i].coef += coef;
            return;
        }
    }
    p->terms[p->size].coef = coef;
    p->terms[p->size].exp = exp;
    p->size++;
}

// 顺序存储排序
void sortSeqPolynomial(SeqPolynomial *p, int order) {
    for (int i = 0; i < p->size - 1; i++) {
        for (int j = 0; j < p->size - i - 1; j++) {
            int swap = 0;
            if (order == 1) {  // 升幂
                if (p->terms[j].exp > p->terms[j+1].exp) swap = 1;
            } else {  // 降幂
                if (p->terms[j].exp < p->terms[j+1].exp) swap = 1;
            }
            if (swap) {
                Term temp = p->terms[j];
                p->terms[j] = p->terms[j+1];
                p->terms[j+1] = temp;
            }
        }
    }
}

// 顺序存储合并同类项并去除零系数项
void mergeSeqPolynomial(SeqPolynomial *p) {
    SeqPolynomial temp;
    initSeqPolynomial(&temp);
    
    for (int i = 0; i < p->size; i++) {
        if (p->terms[i].coef == 0) continue;
        int found = 0;
        for (int j = 0; j < temp.size; j++) {
            if (temp.terms[j].exp == p->terms[i].exp) {
                temp.terms[j].coef += p->terms[i].coef;
                found = 1;
                break;
            }
        }
        if (!found) {
            temp.terms[temp.size] = p->terms[i];
            temp.size++;
        }
    }
    
    // 再次去除零系数项
    p->size = 0;
    for (int i = 0; i < temp.size; i++) {
        if (temp.terms[i].coef != 0) {
            p->terms[p->size++] = temp.terms[i];
        }
    }
}

// 链式存储初始化
void initLinkPolynomial(LinkPolynomial *p) {
    *p = NULL;
}

// 链式存储插入项（按指数排序插入）
void insertLinkTerm(LinkPolynomial *p, int coef, int exp) {
    Node *newNode = (Node *)malloc(sizeof(Node));
    if (!newNode) {
        printf("内存分配失败！\n");
        return;
    }
    newNode->coef = coef;
    newNode->exp = exp;
    newNode->next = NULL;
    
    if (*p == NULL) {
        *p = newNode;
        return;
    }
    
    // 插入到链表末尾
    Node *current = *p;
    while (current->next) {
        current = current->next;
    }
    current->next = newNode;
}

// 链式存储排序
void sortLinkPolynomial(LinkPolynomial *p, int order) {
    if (*p == NULL || (*p)->next == NULL) return;
    
    Node *sorted = NULL;
    Node *current = *p;
    
    while (current) {
        Node *next = current->next;
        
        if (sorted == NULL || 
            (order == 1 && current->exp < sorted->exp) ||
            (order == 2 && current->exp > sorted->exp)) {
            current->next = sorted;
            sorted = current;
        } else {
            Node *temp = sorted;
            while (temp->next && 
                   ((order == 1 && temp->next->exp < current->exp) ||
                    (order == 2 && temp->next->exp > current->exp))) {
                temp = temp->next;
            }
            current->next = temp->next;
            temp->next = current;
        }
        current = next;
    }
    *p = sorted;
}

// 链式存储合并同类项并去除零系数项
void mergeLinkPolynomial(LinkPolynomial *p) {
    if (*p == NULL) return;
    
    Node *current = *p;
    while (current) {
        Node *runner = current->next;
        Node *prev = current;
        
        while (runner) {
            if (runner->exp == current->exp) {
                current->coef += runner->coef;
                prev->next = runner->next;
                free(runner);
                runner = prev->next;
            } else {
                prev = runner;
                runner = runner->next;
            }
        }
        current = current->next;
    }
    
    // 去除零系数项
    Node *prev = NULL;
    current = *p;
    while (current) {
        if (current->coef == 0) {
            if (prev == NULL) {
                *p = current->next;
                free(current);
                current = *p;
            } else {
                prev->next = current->next;
                free(current);
                current = prev->next;
            }
        } else {
            prev = current;
            current = current->next;
        }
    }
}

// 释放链式多项式
void freeLinkPolynomial(LinkPolynomial *p) {
    Node *current = *p;
    while (current) {
        Node *temp = current;
        current = current->next;
        free(temp);
    }
    *p = NULL;
}
