#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include <math.h>

#define MAX_SIZE 1000
#define MAX_EXPR 1000

// 运算符栈结构
typedef struct {
	char data[MAX_SIZE];
	int top;
} CharStack;

// 数值栈结构
typedef struct {
	double data[MAX_SIZE];
	int top;
} DoubleStack;

// 栈操作函数声明
void initCharStack(CharStack *s);
void initDoubleStack(DoubleStack *s);
int isCharStackEmpty(CharStack *s);
int isDoubleStackEmpty(DoubleStack *s);
int isCharStackFull(CharStack *s);
int isDoubleStackFull(DoubleStack *s);
void pushChar(CharStack *s, char c);
void pushDouble(DoubleStack *s, double num);
char popChar(CharStack *s);
double popDouble(DoubleStack *s);
char topChar(CharStack *s);

// 表达式处理函数声明
int getPriority(char op);
int isOperator(char c);
int isValidExpression(const char *expr);
char *infixToPostfix(const char *infix);
double evaluatePostfix(const char *postfix);
void printMenu();
void printSeparator();

int main() {
	char infix[MAX_EXPR];
	char *postfix;
	double result;
	int choice;

	printf("╔══════════════════════════════════════════════════════════════╗\n");
	printf("║                   表达式求值与转换系统                       ║\n");
	printf("║                    Expression Calculator                     ║\n");
	printf("╚══════════════════════════════════════════════════════════════╝\n");
	printf("\n");

	while (1) {
		printMenu();
		printf("请选择操作 (1-4): ");

		if (scanf("%d", &choice) != 1) {
			printf("输入错误，请输入数字\n");
			while (getchar() != '\n'); // 清空输入缓冲区
			continue;
		}

		while (getchar() != '\n'); // 清空输入缓冲区

		switch (choice) {
			case 1: // 中缀转后缀
				printf("\n请输入中缀表达式: ");
				fgets(infix, MAX_EXPR, stdin);
				infix[strcspn(infix, "\n")] = 0; // 移除换行符

				if (!isValidExpression(infix)) {
					printf("表达式格式错误\n");
					break;
				}

				postfix = infixToPostfix(infix);
				if (postfix != NULL) {
					printf("后缀表达式: %s\n", postfix);
					free(postfix);
				} else {
					printf("转换失败\n");
				}
				break;

			case 2: // 表达式求值
				printf("\n请输入中缀表达式: ");
				fgets(infix, MAX_EXPR, stdin);
				infix[strcspn(infix, "\n")] = 0;

				if (!isValidExpression(infix)) {
					printf("表达式格式错误\n");
					break;
				}

				postfix = infixToPostfix(infix);
				if (postfix != NULL) {
					printf("后缀表达式: %s\n", postfix);
					result = evaluatePostfix(postfix);
					if (result != -999999) { // 错误标志
						printf("计算结果: %.6g\n", result);
					}
					free(postfix);
				} else {
					printf("计算失败！\n");
				}
				break;

			case 3: // 帮助信息
				printf("\n╔══════════════════════════════════════════════════════════════╗\n");
				printf("║                           使用说明                           ║\n");
				printf("╠══════════════════════════════════════════════════════════════╣\n");
				printf("║ 支持的运算符:                                                ║\n");
				printf("║   +  : 加法                                                  ║\n");
				printf("║   -  : 减法 (支持负数，如 -5*2)                              ║\n");
				printf("║   *  : 乘法                                                  ║\n");
				printf("║   /  : 除法                                                  ║\n");
				printf("║   ^  : 乘方                                                  ║\n");
				printf("║   () : 括号 (支持嵌套)                                       ║\n");
				printf("║                                                              ║\n");
				printf("║ 表达式示例:                                                  ║\n");
				printf("║   (3+5)*2          →  3 5 + 2 *        = 16                  ║\n");
				printf("║   -5*2+3           →  -5 2 * 3 +       = -7                  ║\n");
				printf("║   2^3^2            →  2 3 2 ^ ^        = 512                 ║\n");
				printf("║   (2+3)*(4-1)      →  2 3 + 4 1 - *    = 15                  ║\n");
				printf("║   10.5/2.5         →  10.5 2.5 /       = 4.2                 ║\n");
				printf("║                                                              ║\n");
				printf("╚══════════════════════════════════════════════════════════════╝\n");
				break;

			case 4: // 退出
				printf("\n感谢使用，再见\n");
				return 0;

			default:
				printf("无效选择！请选择 1-4\n");
		}

		printSeparator();
	}

	return 0;
}

// 打印菜单
void printMenu() {
	printf("┌──────────────────────────────────────────────────────────────┐\n");
	printf("│                           主菜单                             │\n");
	printf("├──────────────────────────────────────────────────────────────┤\n");
	printf("│  1. 中缀转后缀                                               │\n");
	printf("│  2. 表达式求值                                               │\n");
	printf("│  3. 帮助信息                                                 │\n");
	printf("│  4. 退出程序                                                 │\n");
	printf("└──────────────────────────────────────────────────────────────┘\n");
}

// 打印分隔线
void printSeparator() {
	printf("\n══════════════════════════════════════════════════════════════\n\n");
}

// 初始化字符栈
void initCharStack(CharStack *s) {
	s->top = -1;
}

// 初始化数值栈
void initDoubleStack(DoubleStack *s) {
	s->top = -1;
}

// 判断字符栈是否为空
int isCharStackEmpty(CharStack *s) {
	return s->top == -1;
}

// 判断数值栈是否为空
int isDoubleStackEmpty(DoubleStack *s) {
	return s->top == -1;
}

// 判断字符栈是否已满
int isCharStackFull(CharStack *s) {
	return s->top == MAX_SIZE - 1;
}

// 判断数值栈是否已满
int isDoubleStackFull(DoubleStack *s) {
	return s->top == MAX_SIZE - 1;
}

// 字符入栈
void pushChar(CharStack *s, char c) {
	if (!isCharStackFull(s)) {
		s->data[++s->top] = c;
	}
}

// 数值入栈
void pushDouble(DoubleStack *s, double num) {
	if (!isDoubleStackFull(s)) {
		s->data[++s->top] = num;
	}
}

// 字符出栈
char popChar(CharStack *s) {
	if (!isCharStackEmpty(s)) {
		return s->data[s->top--];
	}
	return '\0';
}

// 数值出栈
double popDouble(DoubleStack *s) {
	if (!isDoubleStackEmpty(s)) {
		return s->data[s->top--];
	}
	return 0;
}

// 获取栈顶字符
char topChar(CharStack *s) {
	if (!isCharStackEmpty(s)) {
		return s->data[s->top];
	}
	return '\0';
}

// 获取运算符优先级
int getPriority(char op) {
	switch (op) {
		case '+':
		case '-':
			return 1;
		case '*':
		case '/':
			return 2;
		case '^':
			return 3;
		case '(':
			return 0;
		default:
			return -1;
	}
}

// 判断是否为运算符
int isOperator(char c) {
	return c == '+' || c == '-' || c == '*' || c == '/' || c == '^';
}

// 验证表达式合法性
int isValidExpression(const char *expr) {
	int len = strlen(expr);
	int bracketCount = 0;
	int i;

	if (len == 0) {
		printf("表达式不能为空\n");
		return 0;
	}

	// 检查括号匹配
	for (i = 0; i < len; i++) {
		if (expr[i] == '(') {
			bracketCount++;
		} else if (expr[i] == ')') {
			bracketCount--;
			if (bracketCount < 0) {
				printf("括号不匹配：多余的右括号\n");
				return 0;
			}
		}
	}

	if (bracketCount != 0) {
		printf("括号不匹配：缺少 %d 个右括号\n", bracketCount);
		return 0;
	}

	// 检查非法字符
	for (i = 0; i < len; i++) {
		char c = expr[i];
		if (!isdigit(c) && !isOperator(c) && c != '(' && c != ')' && c != '.' && c != ' ') {
			printf("包含非法字符: '%c'\n", c);
			return 0;
		}
	}

	return 1;
}

// 中缀转后缀
char *infixToPostfix(const char *infix) {
	CharStack opStack;
	char *postfix = (char *)malloc(MAX_EXPR * sizeof(char));
	int i = 0, j = 0;
	char c;

	if (postfix == NULL) {
		printf("内存分配失败\n");
		return NULL;
	}

	initCharStack(&opStack);

	while (infix[i] != '\0') {
		c = infix[i];

		// 跳过空格
		if (c == ' ') {
			i++;
			continue;
		}

		// 数字或小数点
		if (isdigit(c) || c == '.') {
			while (isdigit(infix[i]) || infix[i] == '.') {
				postfix[j++] = infix[i++];
			}
			postfix[j++] = ' ';
			continue;
		}

		// 处理负号
		if (c == '-' && (i == 0 || infix[i - 1] == '(' || isOperator(infix[i - 1]))) {
			postfix[j++] = '-';
			i++;
			while (isdigit(infix[i]) || infix[i] == '.') {
				postfix[j++] = infix[i++];
			}
			postfix[j++] = ' ';
			continue;
		}

		// 左括号
		if (c == '(') {
			pushChar(&opStack, c);
		}
		// 右括号
		else if (c == ')') {
			while (!isCharStackEmpty(&opStack) && topChar(&opStack) != '(') {
				postfix[j++] = popChar(&opStack);
				postfix[j++] = ' ';
			}
			popChar(&opStack); // 弹出左括号
		}
		// 运算符
		else if (isOperator(c)) {
			// 乘方运算符右结合
			if (c == '^') {
				while (!isCharStackEmpty(&opStack) && getPriority(topChar(&opStack)) > getPriority(c)) {
					postfix[j++] = popChar(&opStack);
					postfix[j++] = ' ';
				}
			} else {
				while (!isCharStackEmpty(&opStack) && getPriority(topChar(&opStack)) >= getPriority(c)) {
					postfix[j++] = popChar(&opStack);
					postfix[j++] = ' ';
				}
			}
			pushChar(&opStack, c);
		}

		i++;
	}

	// 弹出栈中剩余运算符
	while (!isCharStackEmpty(&opStack)) {
		postfix[j++] = popChar(&opStack);
		postfix[j++] = ' ';
	}

	if (j > 0 && postfix[j - 1] == ' ') {
		j--; // 移除最后的空格
	}
	postfix[j] = '\0';

	return postfix;
}

// 后缀表达式求值
double evaluatePostfix(const char *postfix) {
	DoubleStack numStack;
	int i = 0;
	char numStr[50];
	int numIndex;
	double num1, num2, result;

	initDoubleStack(&numStack);

	while (postfix[i] != '\0') {
		// 跳过空格
		if (postfix[i] == ' ') {
			i++;
			continue;
		}

		// 读取数字
		if (isdigit(postfix[i]) || (postfix[i] == '-' && isdigit(postfix[i + 1]))) {
			numIndex = 0;
			if (postfix[i] == '-') {
				numStr[numIndex++] = postfix[i++];
			}
			while (isdigit(postfix[i]) || postfix[i] == '.') {
				numStr[numIndex++] = postfix[i++];
			}
			numStr[numIndex] = '\0';
			pushDouble(&numStack, atof(numStr));
		}
		// 运算符
		else if (isOperator(postfix[i])) {
			if (isDoubleStackEmpty(&numStack)) {
				printf("表达式错误：缺少操作数\n");
				return -999999;
			}
			num2 = popDouble(&numStack);

			if (isDoubleStackEmpty(&numStack)) {
				printf("表达式错误：缺少操作数\n");
				return -999999;
			}
			num1 = popDouble(&numStack);

			switch (postfix[i]) {
				case '+':
					result = num1 + num2;
					break;
				case '-':
					result = num1 - num2;
					break;
				case '*':
					result = num1 * num2;
					break;
				case '/':
					if (num2 == 0) {
						printf("错误：除数不能为零\n");
						return -999999;
					}
					result = num1 / num2;
					break;
				case '^':
					result = pow(num1, num2);
					break;
				default:
					printf("未知运算符: %c\n", postfix[i]);
					return -999999;
			}
			pushDouble(&numStack, result);
			i++;
		} else {
			i++;
		}
	}

	if (isDoubleStackEmpty(&numStack)) {
		printf("表达式求值失败\n");
		return -999999;
	}

	result = popDouble(&numStack);
	if (!isDoubleStackEmpty(&numStack)) {
		printf("表达式格式错误：多余的操作数\n");
		return -999999;
	}

	return result;
}