#include <stdio.h>
#include <stdlib.h>
#include <math.h>

#define MAX 50          // 顺序存储时多项式的最大项数
#define EPS 1e-6        // 判断双精度浮点数是否为零的阈值

// ---------- 数据结构定义 ----------
// 顺序存储：项（系数+指数）
typedef struct { double c; int e; } Term;
// 顺序存储多项式：由项数组和实际项数组成
typedef struct { Term t[MAX]; int n; } APoly;

// 链式存储：多项式节点（系数+指数+下一节点指针）
typedef struct N { double c; int e; struct N *next; } Node, *LPoly;

// ---------- 通用工具函数 ----------
// 判断一个浮点数是否接近零
int iszero(double v) { return fabs(v) < EPS; }

// 清空输入缓冲区，直到遇到换行符（避免残留输入干扰后续读取）
void flush(void) { while (getchar() != '\n'); }

// ---------- 顺序存储（数组）相关函数 ----------
// 对多项式的项进行排序，asc=1为升幂（指数从小到大），asc=0为降幂（指数从大到小）
void asort(APoly *p, int asc) {
    for (int i = 0; i < p->n-1; i++)
        for (int j = 0; j < p->n-1-i; j++)
            if (asc ? p->t[j].e > p->t[j+1].e : p->t[j].e < p->t[j+1].e)
                { Term tmp = p->t[j]; p->t[j] = p->t[j+1]; p->t[j+1] = tmp; }
}

// 清理顺序多项式：删除所有系数为零的项
void aclean(APoly *p) {
    int i = 0;
    while (i < p->n)
        if (iszero(p->t[i].c)) {
            // 将后续项向前移动覆盖当前项
            for (int j=i; j<p->n-1; j++) p->t[j]=p->t[j+1];
            p->n--;
        } else i++;
}

// 输入顺序多项式，自动合并同指数项并忽略系数为零的项
void ainput(APoly *p, const char *name) {
    int n; p->n = 0;
    printf("\n输入多项式 %s\n请输入项数(1-%d): ", name, MAX);
    scanf("%d", &n); flush();
    if (n<1||n>MAX) n=1;
    for (int i = 0; i < n; i++) {
        double c; int e, found=0;
        printf("第%d项 - 系数: ", i+1); scanf("%lf", &c);
        printf("指数: "); scanf("%d", &e); flush();
        if (iszero(c)) { printf("系数为0，跳过\n"); continue; }
        // 查找是否已有同指数项，若有则合并系数
        for (int j=0; j<p->n; j++) if (p->t[j].e==e) { p->t[j].c+=c; found=1; break; }
        if (!found) { p->t[p->n].c=c; p->t[p->n].e=e; p->n++; }
    }
    aclean(p);
}

// 输出顺序多项式，根据asc选择升幂或降幂排列显示
void aprint(APoly *p, const char *name, int asc) {
    APoly tmp = *p; asort(&tmp, asc);
    if (!tmp.n) { printf("%s = 0\n", name); return; }
    printf("%s = ", name);
    for (int i = 0; i < tmp.n; i++) {
        double ac = fabs(tmp.t[i].c); int e = tmp.t[i].e;
        if (i==0) { if (tmp.t[i].c<0) printf("-"); }
        else printf(tmp.t[i].c>=0 ? " + " : " - ");
        if (e==0) printf("%.2f", ac);
        else if (ac==1.0) printf("x"); else printf("%.2fx", ac);
        if (e>1) printf("^%d", e);
    }
    printf("  (%s)\n", asc ? "升幂排列" : "降幂排列");
}

// 顺序多项式加法/减法（sub=0加法，sub=1为A减B）
void aadd(APoly *a, APoly *b, APoly *r, int sub) {
    r->n = 0;
    // 先将A的所有项复制到结果中
    for (int i=0; i<a->n; i++) r->t[r->n++] = a->t[i];
    // 处理B的每一项，根据sub决定加或减到结果中
    for (int i=0; i<b->n; i++) {
        int found=0;
        for (int j=0; j<r->n; j++)
            if (r->t[j].e==b->t[i].e) { r->t[j].c += sub ? -b->t[i].c : b->t[i].c; found=1; break; }
        if (!found && r->n<MAX) { r->t[r->n].c = sub ? -b->t[i].c : b->t[i].c; r->t[r->n].e = b->t[i].e; r->n++; }
    }
    aclean(r);
}

// 顺序多项式乘法
void amul(APoly *a, APoly *b, APoly *r) {
    r->n = 0;
    for (int i=0; i<a->n; i++) for (int j=0; j<b->n; j++) {
        double c = a->t[i].c * b->t[j].c; int e = a->t[i].e + b->t[j].e;
        if (iszero(c)) continue;
        int found=0;
        // 查找是否已有相同指数项，有则合并
        for (int k=0; k<r->n; k++) if (r->t[k].e==e) { r->t[k].c+=c; found=1; break; }
        if (!found && r->n<MAX) { r->t[r->n].c=c; r->t[r->n].e=e; r->n++; }
    }
    aclean(r);
}

// ---------- 链式存储（链表）相关函数 ----------
// 释放整个链表的内存
void lfree(LPoly *p) { while (*p) { Node *t=*p; *p=(*p)->next; free(t); } }

// 创建一个新的链表节点
Node *lnew(double c, int e) {
    Node *n = (Node *)malloc(sizeof(Node));
    if (n) { n->c=c; n->e=e; n->next=NULL; }
    return n;
}

// 清理链表：删除所有系数为零的节点
void lclean(LPoly *p) {
    Node *prev=NULL, *cur=*p;
    while (cur)
        if (iszero(cur->c)) {
            Node *t=cur;
            if(prev) prev->next=cur->next; else *p=cur->next;
            cur=cur->next;
            free(t);
        } else { prev=cur; cur=cur->next; }
}

// 对链表多项式排序（冒泡排序，根据asc升幂或降幂）
void lsort(LPoly *p, int asc) {
    if (!*p) return;
    int sw;
    do {
        sw=0;
        for (Node *c=*p; c->next; c=c->next)
            if (asc ? c->e > c->next->e : c->e < c->next->e) {
                // 交换节点中的数据（系数和指数）
                double tc=c->c; int te=c->e;
                c->c=c->next->c; c->e=c->next->e;
                c->next->c=tc; c->next->e=te;
                sw=1;
            }
    } while(sw);
}

// 输入链表多项式，自动合并同指数项
void linput(LPoly *p, const char *name) {
    int n; lfree(p);
    printf("\n输入多项式 %s\n请输入项数(1-%d): ", name, MAX);
    scanf("%d", &n); flush();
    if (n<1||n>MAX) n=1;
    for (int i=0; i<n; i++) {
        double c; int e, found=0;
        printf("第%d项 - 系数: ", i+1); scanf("%lf", &c);
        printf("指数: "); scanf("%d", &e); flush();
        if (iszero(c)) { printf("系数为0，跳过\n"); continue; }
        // 查找同指数项并合并
        for (Node *cur=*p; cur; cur=cur->next) if (cur->e==e) { cur->c+=c; found=1; break; }
        if (!found) { Node *nd=lnew(c,e); nd->next=*p; *p=nd; } // 头插法
    }
    lclean(p);
}

// 输出链表多项式（先复制一份再排序输出，避免破坏原链表）
void lprint(LPoly p, const char *name, int asc) {
    if (!p) { printf("%s = 0\n", name); return; }
    LPoly tmp=NULL;
    // 复制链表到tmp（头插法复制，顺序会反转）
    for (Node *c=p; c; c=c->next) { Node *n=lnew(c->c,c->e); n->next=tmp; tmp=n; }
    lsort(&tmp, asc);
    printf("%s = ", name);
    int first=1;
    for (Node *c=tmp; c; c=c->next) {
        double ac=fabs(c->c);
        if (first) { if(c->c<0) printf("-"); first=0; }
        else printf(c->c>=0 ? " + " : " - ");
        if (c->e==0) printf("%.2f", ac);
        else if (ac==1.0) printf("x"); else printf("%.2fx", ac);
        if (c->e>1) printf("^%d", c->e);
    }
    printf("  (%s)\n", asc ? "升幂排列" : "降幂排列");
    lfree(&tmp);
}

// 链表多项式加法/减法（sub=0加法，sub=1为A减B）
LPoly laddsub(LPoly a, LPoly b, int sub) {
    LPoly r=NULL;
    // 将A的所有项复制到结果链表中
    for (Node *c=a; c; c=c->next) { Node *n=lnew(c->c,c->e); n->next=r; r=n; }
    // 处理B的每一项
    for (Node *c=b; c; c=c->next) {
        int found=0; double v = sub ? -c->c : c->c;
        for (Node *cur=r; cur; cur=cur->next) if (cur->e==c->e) { cur->c+=v; found=1; break; }
        if (!found) { Node *n=lnew(v,c->e); n->next=r; r=n; }
    }
    lclean(&r);
    return r;
}

// 链表多项式乘法
LPoly lmul(LPoly a, LPoly b) {
    LPoly r=NULL;
    for (Node *ca=a; ca; ca=ca->next)
        for (Node *cb=b; cb; cb=cb->next) {
            double c=ca->c*cb->c; int e=ca->e+cb->e;
            if (iszero(c)) continue;
            int found=0;
            for (Node *cur=r; cur; cur=cur->next) if (cur->e==e) { cur->c+=c; found=1; break; }
            if (!found) { Node *n=lnew(c,e); n->next=r; r=n; }
        }
    lclean(&r);
    return r;
}

// ---------- 测试函数 ----------
// 测试顺序存储结构的多项式运算
void testArray(void) {
    APoly a, b, r; a.n=0; b.n=0; r.n=0; int op;
    printf("\n========== 顺序存储结构测试 ==========\n");
    ainput(&a, "A(x)"); ainput(&b, "B(x)");
    printf("\n输入的多项式：\n"); aprint(&a,"A(x)",0); aprint(&b,"B(x)",0);
    while (1) {
        printf("\n1.加法 2.减法 3.乘法 0.返回\n请选择(0-3): ");
        scanf("%d",&op); flush(); if(!op) break;
        const char *names[]={"","M(x) = A(x) + B(x)","M(x) = A(x) - B(x)","M(x) = A(x) * B(x)"};
        if (op==1) aadd(&a,&b,&r,0);
        else if (op==2) aadd(&a,&b,&r,1);
        else if (op==3) amul(&a,&b,&r);
        else { printf("输入错误！\n"); continue; }
        printf("\n运算结果：\n"); aprint(&r,names[op],0); aprint(&r,names[op],1);
    }
}

// 测试链式存储结构的多项式运算
void testLinked(void) {
    LPoly a=NULL, b=NULL, r=NULL; int op;
    printf("\n========== 链式存储结构测试 ==========\n");
    linput(&a, "A(x)"); linput(&b, "B(x)");
    printf("\n输入的多项式：\n"); lsort(&a,0); lsort(&b,0);
    lprint(a,"A(x)",0); lprint(b,"B(x)",0);
    while (1) {
        printf("\n1.加法 2.减法 3.乘法 0.返回\n请选择(0-3): ");
        scanf("%d",&op); flush(); if(!op) break;
        lfree(&r);
        const char *names[]={"","M(x) = A(x) + B(x)","M(x) = A(x) - B(x)","M(x) = A(x) * B(x)"};
        if (op==1) r=laddsub(a,b,0);
        else if (op==2) r=laddsub(a,b,1);
        else if (op==3) r=lmul(a,b);
        else { printf("输入错误！\n"); continue; }
        printf("\n运算结果：\n"); lprint(r,names[op],0); lprint(r,names[op],1);
    }
    lfree(&a); lfree(&b); lfree(&r);
}

// ---------- 主函数 ----------
int main(void) {
    int c;
    printf("=======================================\n       一元多项式运算系统\n=======================================\n");
    while (1) {
        printf("\n=======================================\n1. 顺序存储结构测试\n2. 链式存储结构测试\n0. 退出程序\n=======================================\n请选择(0-2): ");
        scanf("%d",&c); flush();
        if (c==1) testArray();
        else if (c==2) testLinked();
        else if (c==0) { printf("谢谢使用，再见！\n"); return 0; }
        else printf("输入错误！\n");
        printf("\n按回车键继续..."); getchar();
    }
}
