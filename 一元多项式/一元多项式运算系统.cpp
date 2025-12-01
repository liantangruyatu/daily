#include <stdio.h>
#include <stdlib.h>
#include <math.h>

// 定义常量
#define MAX_TERMS 50        // 最大项数
#define EPS 1e-6           // 判断浮点数是否为零的精度

// 顺序存储结构 - 用数组存储多项式
typedef struct {
	double coeff;          // 系数
	int exp;              // 指数
} Term;

typedef struct {
	Term data[MAX_TERMS];  // 存储多项式各项的数组
	int length;           // 多项式的项数
} SeqPoly;

// 链式存储结构 - 用链表存储多项式
typedef struct Node {
	double coeff;         // 系数
	int exp;             // 指数
	struct Node *next;   // 指向下一个节点的指针
} Node, *LinkPoly;

// 函数声明
void showMenu();                                    // 显示主菜单
void testSeqPoly();                                // 测试顺序存储
void testLinkPoly();                               // 测试链式存储

// 顺序存储相关函数
void inputSeqPoly(SeqPoly *p, char *name);         // 输入多项式
void printSeqPoly(SeqPoly *p, char *name, int order); // 输出多项式
void sortSeqPoly(SeqPoly *p, int order);           // 排序多项式
void addSeqPoly(SeqPoly *a, SeqPoly *b, SeqPoly *c); // 多项式加法
void subSeqPoly(SeqPoly *a, SeqPoly *b, SeqPoly *c); // 多项式减法
void mulSeqPoly(SeqPoly *a, SeqPoly *b, SeqPoly *c); // 多项式乘法

// 链式存储相关函数
void inputLinkPoly(LinkPoly *p, char *name);        // 输入多项式
void printLinkPoly(LinkPoly p, char *name, int order); // 输出多项式
void sortLinkPoly(LinkPoly *p, int order);          // 排序多项式
LinkPoly addLinkPoly(LinkPoly a, LinkPoly b);       // 多项式加法
LinkPoly subLinkPoly(LinkPoly a, LinkPoly b);       // 多项式减法
LinkPoly mulLinkPoly(LinkPoly a, LinkPoly b);       // 多项式乘法
void freeLinkPoly(LinkPoly *p);                     // 释放链表内存

// 工具函数
int isZero(double x);                               // 判断是否为零
void clearBuffer();                                 // 清空输入缓冲区

int main() {
	int choice;

	printf("=======================================\n");
	printf("       一元多项式运算系统\n");
	printf("=======================================\n");

	while (1) {
		showMenu();
		printf("请选择操作(0-2): ");
		scanf("%d", &choice);
		clearBuffer();

		switch (choice) {
			case 1:
				testSeqPoly();    // 测试顺序存储
				break;
			case 2:
				testLinkPoly();   // 测试链式存储
				break;
			case 0:
				printf("谢谢使用，再见！\n");
				return 0;
			default:
				printf("输入错误，请重新选择！\n");
		}

		printf("\n按回车键继续...");
		getchar();
	}

	return 0;
}

// 显示主菜单
void showMenu() {
	printf("\n=======================================\n");
	printf("1. 顺序存储结构测试\n");
	printf("2. 链式存储结构测试\n");
	printf("0. 退出程序\n");
	printf("=======================================\n");
}

// 测试顺序存储结构
void testSeqPoly() {
	SeqPoly polyA, polyB, result;  // 定义三个多项式：A、B和结果
	int op;

	printf("\n========== 顺序存储结构测试 ==========\n");

	// 初始化多项式
	polyA.length = 0;
	polyB.length = 0;
	result.length = 0;

	// 输入两个多项式
	inputSeqPoly(&polyA, "A(x)");
	inputSeqPoly(&polyB, "B(x)");

	// 显示输入的多项式（降幂排列）
	printf("\n输入的多项式：\n");
	sortSeqPoly(&polyA, 0);  // 0表示降幂排列
	sortSeqPoly(&polyB, 0);
	printSeqPoly(&polyA, "A(x)", 0);
	printSeqPoly(&polyB, "B(x)", 0);

	while (1) {
		printf("\n选择运算：\n");
		printf("1. A(x) + B(x)  (加法)\n");
		printf("2. A(x) - B(x)  (减法)\n");
		printf("3. A(x) * B(x)  (乘法)\n");
		printf("0. 返回主菜单\n");
		printf("请选择(0-3): ");
		scanf("%d", &op);
		clearBuffer();

		if (op == 0)
			break;

		result.length = 0;  // 清空结果

		switch (op) {
			case 1:
				addSeqPoly(&polyA, &polyB, &result);
				printf("\n加法运算结果：\n");
				printSeqPoly(&result, "M(x) = A(x) + B(x)", 0);  // 降幂
				printSeqPoly(&result, "M(x) = A(x) + B(x)", 1);  // 升幂
				break;
			case 2:
				subSeqPoly(&polyA, &polyB, &result);
				printf("\n减法运算结果：\n");
				printSeqPoly(&result, "M(x) = A(x) - B(x)", 0);  // 降幂
				printSeqPoly(&result, "M(x) = A(x) - B(x)", 1);  // 升幂
				break;
			case 3:
				mulSeqPoly(&polyA, &polyB, &result);
				printf("\n乘法运算结果：\n");
				printSeqPoly(&result, "M(x) = A(x) * B(x)", 0);  // 降幂
				printSeqPoly(&result, "M(x) = A(x) * B(x)", 1);  // 升幂
				break;
			default:
				printf("输入错误！\n");
		}
	}
}

// 测试链式存储结构
void testLinkPoly() {
	LinkPoly polyA = NULL, polyB = NULL, result = NULL;  // 定义三个链表指针
	int op;

	printf("\n========== 链式存储结构测试 ==========\n");

	// 输入两个多项式
	inputLinkPoly(&polyA, "A(x)");
	inputLinkPoly(&polyB, "B(x)");

	// 显示输入的多项式（降幂排列）
	printf("\n输入的多项式：\n");
	sortLinkPoly(&polyA, 0);  // 0表示降幂排列
	sortLinkPoly(&polyB, 0);
	printLinkPoly(polyA, "A(x)", 0);
	printLinkPoly(polyB, "B(x)", 0);

	while (1) {
		printf("\n选择运算：\n");
		printf("1. A(x) + B(x)  (加法)\n");
		printf("2. A(x) - B(x)  (减法)\n");
		printf("3. A(x) * B(x)  (乘法)\n");
		printf("0. 返回主菜单\n");
		printf("请选择(0-3): ");
		scanf("%d", &op);
		clearBuffer();

		if (op == 0)
			break;

		// 释放之前的结果
		if (result != NULL) {
			freeLinkPoly(&result);
		}

		switch (op) {
			case 1:
				result = addLinkPoly(polyA, polyB);
				printf("\n加法运算结果：\n");
				printLinkPoly(result, "M(x) = A(x) + B(x)", 0);  // 降幂
				printLinkPoly(result, "M(x) = A(x) + B(x)", 1);  // 升幂
				break;
			case 2:
				result = subLinkPoly(polyA, polyB);
				printf("\n减法运算结果：\n");
				printLinkPoly(result, "M(x) = A(x) - B(x)", 0);  // 降幂
				printLinkPoly(result, "M(x) = A(x) - B(x)", 1);  // 升幂
				break;
			case 3:
				result = mulLinkPoly(polyA, polyB);
				printf("\n乘法运算结果：\n");
				printLinkPoly(result, "M(x) = A(x) * B(x)", 0);  // 降幂
				printLinkPoly(result, "M(x) = A(x) * B(x)", 1);  // 升幂
				break;
			default:
				printf("输入错误！\n");
		}
	}

	// 释放内存
	freeLinkPoly(&polyA);
	freeLinkPoly(&polyB);
	freeLinkPoly(&result);
}

// ========== 顺序存储相关函数实现 ==========

// 输入多项式（顺序存储）
void inputSeqPoly(SeqPoly *p, char *name) {
	int n, i, j;
	double coeff;
	int exp;
	int found;  // 标记是否找到相同指数的项

	printf("\n输入多项式 %s\n", name);
	printf("请输入项数(1-%d): ", MAX_TERMS);
	scanf("%d", &n);
	clearBuffer();

	// 检查输入的项数是否合法
	if (n < 1 || n > MAX_TERMS) {
		printf("项数超出范围，设置为1\n");
		n = 1;
	}

	p->length = 0;  // 初始化长度为0

	for (i = 0; i < n; i++) {
		printf("第%d项 - ", i + 1);
		printf("系数: ");
		scanf("%lf", &coeff);
		printf("指数: ");
		scanf("%d", &exp);
		clearBuffer();

		// 如果系数为0，跳过这一项
		if (isZero(coeff)) {
			printf("系数为0，跳过此项\n");
			continue;
		}

		// 检查是否已存在相同指数的项
		found = 0;
		for (j = 0; j < p->length; j++) {
			if (p->data[j].exp == exp) {
				p->data[j].coeff += coeff;  // 合并同类项
				found = 1;
				break;
			}
		}

		// 如果没找到相同指数的项，添加新项
		if (!found) {
			p->data[p->length].coeff = coeff;
			p->data[p->length].exp = exp;
			p->length++;
		}
	}

	// 删除系数为0的项
	i = 0;
	while (i < p->length) {
		if (isZero(p->data[i].coeff)) {
			// 将后面的项前移
			for (j = i; j < p->length - 1; j++) {
				p->data[j] = p->data[j + 1];
			}
			p->length--;
		} else {
			i++;
		}
	}
}

// 输出多项式（顺序存储）
void printSeqPoly(SeqPoly *p, char *name, int order) {
	int i;
	SeqPoly temp = *p;  // 创建临时副本用于排序

	// 如果多项式为空
	if (temp.length == 0) {
		printf("%s = 0\n", name);
		return;
	}

	// 排序
	sortSeqPoly(&temp, order);

	printf("%s = ", name);

	for (i = 0; i < temp.length; i++) {
		double coeff = temp.data[i].coeff;
		int exp = temp.data[i].exp;

		// 输出符号
		if (i == 0) {
			if (coeff < 0)
				printf("-");
		} else {
			if (coeff >= 0)
				printf(" + ");
			else
				printf(" - ");
		}

		// 输出系数的绝对值
		coeff = fabs(coeff);

		// 根据指数情况输出系数
		if (exp == 0) {
			// 常数项，直接输出系数
			printf("%.2f", coeff);
		} else if (coeff == 1.0) {
			// 系数为1时，不输出系数（除非是常数项）
			printf("x");
		} else {
			// 一般情况，输出系数和x
			printf("%.2fx", coeff);
		}

		// 输出指数
		if (exp > 1) {
			printf("^%d", exp);
		}
	}

	// 输出排列方式说明
	printf("  (%s)\n", order ? "升幂排列" : "降幂排列");
}

// 排序多项式（顺序存储）
void sortSeqPoly(SeqPoly *p, int order) {
	int i, j;
	Term temp;

	// 冒泡排序
	for (i = 0; i < p->length - 1; i++) {
		for (j = 0; j < p->length - 1 - i; j++) {
			// order=1表示升幂排列，order=0表示降幂排列
			int shouldSwap = order ?
			                 (p->data[j].exp > p->data[j + 1].exp) :
			                 (p->data[j].exp < p->data[j + 1].exp);

			if (shouldSwap) {
				temp = p->data[j];
				p->data[j] = p->data[j + 1];
				p->data[j + 1] = temp;
			}
		}
	}
}

// 多项式加法（顺序存储）
void addSeqPoly(SeqPoly *a, SeqPoly *b, SeqPoly *c) {
	int i, j, found;

	c->length = 0;  // 初始化结果多项式

	// 先复制多项式a的所有项到结果中
	for (i = 0; i < a->length; i++) {
		c->data[c->length] = a->data[i];
		c->length++;
	}

	// 处理多项式b的每一项
	for (i = 0; i < b->length; i++) {
		found = 0;
		// 在结果中查找相同指数的项
		for (j = 0; j < c->length; j++) {
			if (c->data[j].exp == b->data[i].exp) {
				c->data[j].coeff += b->data[i].coeff;  // 系数相加
				found = 1;
				break;
			}
		}
		// 如果没找到相同指数的项，添加新项
		if (!found && c->length < MAX_TERMS) {
			c->data[c->length] = b->data[i];
			c->length++;
		}
	}

	// 删除系数为0的项
	i = 0;
	while (i < c->length) {
		if (isZero(c->data[i].coeff)) {
			for (j = i; j < c->length - 1; j++) {
				c->data[j] = c->data[j + 1];
			}
			c->length--;
		} else {
			i++;
		}
	}
}

// 多项式减法（顺序存储）
void subSeqPoly(SeqPoly *a, SeqPoly *b, SeqPoly *c) {
	int i, j, found;

	c->length = 0;  // 初始化结果多项式

	// 先复制多项式a的所有项到结果中
	for (i = 0; i < a->length; i++) {
		c->data[c->length] = a->data[i];
		c->length++;
	}

	// 处理多项式b的每一项（减法）
	for (i = 0; i < b->length; i++) {
		found = 0;
		// 在结果中查找相同指数的项
		for (j = 0; j < c->length; j++) {
			if (c->data[j].exp == b->data[i].exp) {
				c->data[j].coeff -= b->data[i].coeff;  // 系数相减
				found = 1;
				break;
			}
		}
		// 如果没找到相同指数的项，添加负的新项
		if (!found && c->length < MAX_TERMS) {
			c->data[c->length].coeff = -b->data[i].coeff;
			c->data[c->length].exp = b->data[i].exp;
			c->length++;
		}
	}

	// 删除系数为0的项
	i = 0;
	while (i < c->length) {
		if (isZero(c->data[i].coeff)) {
			for (j = i; j < c->length - 1; j++) {
				c->data[j] = c->data[j + 1];
			}
			c->length--;
		} else {
			i++;
		}
	}
}

// 多项式乘法（顺序存储）
void mulSeqPoly(SeqPoly *a, SeqPoly *b, SeqPoly *c) {
	int i, j, k, found;
	double newCoeff;
	int newExp;

	c->length = 0;  // 初始化结果多项式

	// 两个多项式的每一项相乘
	for (i = 0; i < a->length; i++) {
		for (j = 0; j < b->length; j++) {
			newCoeff = a->data[i].coeff * b->data[j].coeff;  // 系数相乘
			newExp = a->data[i].exp + b->data[j].exp;        // 指数相加

			if (isZero(newCoeff))
				continue;  // 跳过系数为0的项

			// 在结果中查找相同指数的项
			found = 0;
			for (k = 0; k < c->length; k++) {
				if (c->data[k].exp == newExp) {
					c->data[k].coeff += newCoeff;  // 合并同类项
					found = 1;
					break;
				}
			}

			// 如果没找到相同指数的项，添加新项
			if (!found && c->length < MAX_TERMS) {
				c->data[c->length].coeff = newCoeff;
				c->data[c->length].exp = newExp;
				c->length++;
			}
		}
	}

	// 删除系数为0的项
	i = 0;
	while (i < c->length) {
		if (isZero(c->data[i].coeff)) {
			for (j = i; j < c->length - 1; j++) {
				c->data[j] = c->data[j + 1];
			}
			c->length--;
		} else {
			i++;
		}
	}
}

// ========== 链式存储相关函数实现 ==========

// 输入多项式（链式存储）
void inputLinkPoly(LinkPoly *p, char *name) {
	int n, i;
	double coeff;
	int exp;
	Node *newNode, *current, *prev;
	int found;

	printf("\n输入多项式 %s\n", name);
	printf("请输入项数(1-%d): ", MAX_TERMS);
	scanf("%d", &n);
	clearBuffer();

	// 检查输入的项数是否合法
	if (n < 1 || n > MAX_TERMS) {
		printf("项数超出范围，设置为1\n");
		n = 1;
	}

	// 清空原有链表
	freeLinkPoly(p);

	for (i = 0; i < n; i++) {
		printf("第%d项 - ", i + 1);
		printf("系数: ");
		scanf("%lf", &coeff);
		printf("指数: ");
		scanf("%d", &exp);
		clearBuffer();

		// 如果系数为0，跳过这一项
		if (isZero(coeff)) {
			printf("系数为0，跳过此项\n");
			continue;
		}

		// 检查是否已存在相同指数的项
		found = 0;
		current = *p;
		while (current != NULL) {
			if (current->exp == exp) {
				current->coeff += coeff;  // 合并同类项
				found = 1;
				break;
			}
			current = current->next;
		}

		// 如果没找到相同指数的项，创建新节点
		if (!found) {
			newNode = (Node *)malloc(sizeof(Node));
			if (newNode == NULL) {
				printf("内存分配失败！\n");
				return;
			}
			newNode->coeff = coeff;
			newNode->exp = exp;
			newNode->next = *p;  // 插入到链表头部
			*p = newNode;
		}
	}

	// 删除系数为0的节点
	current = *p;
	prev = NULL;
	while (current != NULL) {
		if (isZero(current->coeff)) {
			if (prev == NULL) {
				*p = current->next;  // 删除头节点
			} else {
				prev->next = current->next;  // 删除中间节点
			}
			Node *temp = current;
			current = current->next;
			free(temp);
		} else {
			prev = current;
			current = current->next;
		}
	}
}

// 输出多项式（链式存储）
void printLinkPoly(LinkPoly p, char *name, int order) {
	Node *current;
	int first = 1;  // 标记是否是第一项

	// 如果链表为空
	if (p == NULL) {
		printf("%s = 0\n", name);
		return;
	}

	// 创建临时链表用于排序（这里简化处理，直接遍历）
	LinkPoly temp = NULL;
	current = p;

	// 复制链表
	while (current != NULL) {
		Node *newNode = (Node *)malloc(sizeof(Node));
		if (newNode != NULL) {
			newNode->coeff = current->coeff;
			newNode->exp = current->exp;
			newNode->next = temp;
			temp = newNode;
		}
		current = current->next;
	}

	// 排序临时链表
	sortLinkPoly(&temp, order);

	printf("%s = ", name);

	current = temp;
	while (current != NULL) {
		double coeff = current->coeff;
		int exp = current->exp;

		// 输出符号
		if (first) {
			if (coeff < 0)
				printf("-");
			first = 0;
		} else {
			if (coeff >= 0)
				printf(" + ");
			else
				printf(" - ");
		}

		// 输出系数的绝对值
		coeff = fabs(coeff);

		// 根据指数情况输出系数
		if (exp == 0) {
			// 常数项，直接输出系数
			printf("%.2f", coeff);
		} else if (coeff == 1.0) {
			// 系数为1时，不输出系数（除非是常数项）
			printf("x");
		} else {
			// 一般情况，输出系数和x
			printf("%.2fx", coeff);
		}

		// 输出指数
		if (exp > 1) {
			printf("^%d", exp);
		}

		current = current->next;
	}

	// 输出排列方式说明
	printf("  (%s)\n", order ? "升幂排列" : "降幂排列");

	// 释放临时链表
	freeLinkPoly(&temp);
}

// 排序多项式（链式存储）
void sortLinkPoly(LinkPoly *p, int order) {
	Node *current, *next;
	double tempCoeff;
	int tempExp;
	int swapped;

	if (*p == NULL || (*p)->next == NULL)
		return;  // 空链表或只有一个节点

	// 冒泡排序
	do {
		swapped = 0;
		current = *p;

		while (current->next != NULL) {
			next = current->next;

			// order=1表示升幂排列，order=0表示降幂排列
			int shouldSwap = order ?
			                 (current->exp > next->exp) :
			                 (current->exp < next->exp);

			if (shouldSwap) {
				// 交换数据
				tempCoeff = current->coeff;
				tempExp = current->exp;
				current->coeff = next->coeff;
				current->exp = next->exp;
				next->coeff = tempCoeff;
				next->exp = tempExp;
				swapped = 1;
			}
			current = current->next;
		}
	} while (swapped);
}

// 多项式加法（链式存储）
LinkPoly addLinkPoly(LinkPoly a, LinkPoly b) {
	LinkPoly result = NULL;
	Node *currentA, *currentB, *newNode, *current;
	int found;

	// 复制多项式a到结果中
	currentA = a;
	while (currentA != NULL) {
		newNode = (Node *)malloc(sizeof(Node));
		if (newNode == NULL)
			return NULL;

		newNode->coeff = currentA->coeff;
		newNode->exp = currentA->exp;
		newNode->next = result;
		result = newNode;

		currentA = currentA->next;
	}

	// 处理多项式b的每一项
	currentB = b;
	while (currentB != NULL) {
		found = 0;
		current = result;

		// 在结果中查找相同指数的项
		while (current != NULL) {
			if (current->exp == currentB->exp) {
				current->coeff += currentB->coeff;  // 系数相加
				found = 1;
				break;
			}
			current = current->next;
		}

		// 如果没找到相同指数的项，添加新节点
		if (!found) {
			newNode = (Node *)malloc(sizeof(Node));
			if (newNode != NULL) {
				newNode->coeff = currentB->coeff;
				newNode->exp = currentB->exp;
				newNode->next = result;
				result = newNode;
			}
		}

		currentB = currentB->next;
	}

	// 删除系数为0的节点
	Node *prev = NULL;
	current = result;
	while (current != NULL) {
		if (isZero(current->coeff)) {
			if (prev == NULL) {
				result = current->next;
			} else {
				prev->next = current->next;
			}
			Node *temp = current;
			current = current->next;
			free(temp);
		} else {
			prev = current;
			current = current->next;
		}
	}

	return result;
}

// 多项式减法（链式存储）
LinkPoly subLinkPoly(LinkPoly a, LinkPoly b) {
	LinkPoly result = NULL;
	Node *currentA, *currentB, *newNode, *current;
	int found;

	// 复制多项式a到结果中
	currentA = a;
	while (currentA != NULL) {
		newNode = (Node *)malloc(sizeof(Node));
		if (newNode == NULL)
			return NULL;

		newNode->coeff = currentA->coeff;
		newNode->exp = currentA->exp;
		newNode->next = result;
		result = newNode;

		currentA = currentA->next;
	}

	// 处理多项式b的每一项（减法）
	currentB = b;
	while (currentB != NULL) {
		found = 0;
		current = result;

		// 在结果中查找相同指数的项
		while (current != NULL) {
			if (current->exp == currentB->exp) {
				current->coeff -= currentB->coeff;  // 系数相减
				found = 1;
				break;
			}
			current = current->next;
		}

		// 如果没找到相同指数的项，添加负的新节点
		if (!found) {
			newNode = (Node *)malloc(sizeof(Node));
			if (newNode != NULL) {
				newNode->coeff = -currentB->coeff;
				newNode->exp = currentB->exp;
				newNode->next = result;
				result = newNode;
			}
		}

		currentB = currentB->next;
	}

	// 删除系数为0的节点
	Node *prev = NULL;
	current = result;
	while (current != NULL) {
		if (isZero(current->coeff)) {
			if (prev == NULL) {
				result = current->next;
			} else {
				prev->next = current->next;
			}
			Node *temp = current;
			current = current->next;
			free(temp);
		} else {
			prev = current;
			current = current->next;
		}
	}

	return result;
}

// 多项式乘法（链式存储）
LinkPoly mulLinkPoly(LinkPoly a, LinkPoly b) {
	LinkPoly result = NULL;
	Node *currentA, *currentB, *newNode, *current;
	double newCoeff;
	int newExp, found;

	// 两个多项式的每一项相乘
	currentA = a;
	while (currentA != NULL) {
		currentB = b;
		while (currentB != NULL) {
			newCoeff = currentA->coeff * currentB->coeff;  // 系数相乘
			newExp = currentA->exp + currentB->exp;        // 指数相加

			if (!isZero(newCoeff)) { // 跳过系数为0的项
				// 在结果中查找相同指数的项
				found = 0;
				current = result;
				while (current != NULL) {
					if (current->exp == newExp) {
						current->coeff += newCoeff;  // 合并同类项
						found = 1;
						break;
					}
					current = current->next;
				}

				// 如果没找到相同指数的项，添加新节点
				if (!found) {
					newNode = (Node *)malloc(sizeof(Node));
					if (newNode != NULL) {
						newNode->coeff = newCoeff;
						newNode->exp = newExp;
						newNode->next = result;
						result = newNode;
					}
				}
			}

			currentB = currentB->next;
		}
		currentA = currentA->next;
	}

	// 删除系数为0的节点
	Node *prev = NULL;
	current = result;
	while (current != NULL) {
		if (isZero(current->coeff)) {
			if (prev == NULL) {
				result = current->next;
			} else {
				prev->next = current->next;
			}
			Node *temp = current;
			current = current->next;
			free(temp);
		} else {
			prev = current;
			current = current->next;
		}
	}

	return result;
}

// 释放链表内存
void freeLinkPoly(LinkPoly *p) {
	Node *current, *temp;

	current = *p;
	while (current != NULL) {
		temp = current;
		current = current->next;
		free(temp);  // 释放节点内存
	}
	*p = NULL;  // 将指针设为空
}

// ========== 工具函数实现 ==========

// 判断浮点数是否为零
int isZero(double x) {
	return fabs(x) < EPS;  // 使用精度比较
}

// 清空输入缓冲区
void clearBuffer() {
	int c;
	while ((c = getchar()) != '\n' && c != EOF); // 读取并丢弃字符直到换行符
}