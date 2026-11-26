#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_PRIORITY 5

typedef struct Node {
    char name[50];
    int priority;
    int arrival;
    struct Node *next;
} Node;

typedef struct {
    Node *front, *rear;
    int count;
} Queue;

Queue queues[MAX_PRIORITY + 1];
int globalOrder = 0;

void initQueues() {
    for (int i = 0; i <= MAX_PRIORITY; i++) {
        queues[i].front = queues[i].rear = NULL;
        queues[i].count = 0;
    }
}

void enqueue(int pri, const char *name) {
    Node *n = (Node *)malloc(sizeof(Node));
    strcpy(n->name, name);
    n->priority = pri;
    n->arrival = ++globalOrder;
    n->next = NULL;
    if (queues[pri].rear == NULL)
        queues[pri].front = queues[pri].rear = n;
    else {
        queues[pri].rear->next = n;
        queues[pri].rear = n;
    }
    queues[pri].count++;
}

Node *dequeue() {
    for (int i = MAX_PRIORITY; i >= 1; i--) {
        if (queues[i].front) {
            Node *n = queues[i].front;
            queues[i].front = n->next;
            if (queues[i].front == NULL) queues[i].rear = NULL;
            queues[i].count--;
            return n;
        }
    }
    return NULL;
}

void showStatus() {
    printf("\n====== 当前候诊情况 ======\n");
    int total = 0;
    for (int i = MAX_PRIORITY; i >= 1; i--) {
        if (queues[i].count > 0) {
            printf("  优先级 %d: ", i);
            Node *p = queues[i].front;
            while (p) {
                printf("[%s] ", p->name);
                p = p->next;
            }
            printf("(%d人)\n", queues[i].count);
            total += queues[i].count;
        }
    }
    if (total == 0) printf("  暂无病人候诊\n");
    printf("  共 %d 人候诊\n", total);
    printf("==========================\n");
}

int main() {
    initQueues();
    int choice;

    printf("╔══════════════════════════════╗\n");
    printf("║     医院候诊排队管理系统     ║\n");
    printf("║  优先级 1(低) ~ %d(高)        ║\n", MAX_PRIORITY);
    printf("╚══════════════════════════════╝\n");

    while (1) {
        printf("\n----- 菜单 -----\n");
        printf("  1. 新病人挂号\n");
        printf("  2. 医生叫号诊治\n");
        printf("  3. 退出系统\n");
        printf("请输入操作: ");

        if (scanf("%d", &choice) != 1) {
            while (getchar() != '\n');
            printf("输入无效，请重新输入！\n");
            continue;
        }

        if (choice == 1) {
            char name[50];
            int pri;
            printf("请输入病人姓名: ");
            scanf("%s", name);
            printf("请输入优先级(1~%d, 数字越大病情越重): ", MAX_PRIORITY);
            scanf("%d", &pri);
            if (pri < 1 || pri > MAX_PRIORITY) {
                printf("优先级无效！请输入1~%d\n", MAX_PRIORITY);
                continue;
            }
            enqueue(pri, name);
            printf("√ 病人 [%s] 已加入候诊队列，优先级: %d\n", name, pri);
            showStatus();

        } else if (choice == 2) {
            Node *n = dequeue();
            if (n) {
                printf("★ 请 [%s] (优先级%d) 到诊室就诊！\n", n->name, n->priority);
                free(n);
            } else {
                printf("当前没有候诊病人。\n");
            }
            showStatus();

        } else if (choice == 3) {
            printf("系统已退出，祝您健康！\n");
            // 释放内存
            for (int i = 1; i <= MAX_PRIORITY; i++) {
                Node *p = queues[i].front;
                while (p) { Node *t = p; p = p->next; free(t); }
            }
            break;
        } else {
            printf("无效操作，请重新输入！\n");
        }
    }
    return 0;
}
