#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include <math.h>

#define MAX_SIZE 100
#define MAX_EXPR 200

// 数字栈结构
typedef struct {
    double data[MAX_SIZE];
    int top;
} NumStack;

// 运算符栈结构
typedef struct {
    char data[MAX_SIZE];
    int top;
} OpStack;

// 初始化数字栈
void initNumStack(NumStack *s) {
    s->top = -1;
}

// 初始化运算符栈
void initOpStack(OpStack *s) {
    s->top = -1;
}

// 数字栈判空
int isNumEmpty(NumStack *s) {
    return s->top == -1;
}

// 运算符栈判空
int isOpEmpty(OpStack *s) {
    return s->top == -1;
}

// 数字栈判满
int isNumFull(NumStack *s) {
    return s->top == MAX_SIZE - 1;
}

// 运算符栈判满
int isOpFull(OpStack *s) {
    return s->top == MAX_SIZE - 1;
}

// 数字入栈
int pushNum(NumStack *s, double num) {
    if (isNumFull(s)) {
        return 0;
    }
    s->data[++(s->top)] = num;
    return 1;
}

// 运算符入栈
int pushOp(OpStack *s, char op) {
    if (isOpFull(s)) {
        return 0;
    }
    s->data[++(s->top)] = op;
    return 1;
}

// 数字出栈
int popNum(NumStack *s, double *num) {
    if (isNumEmpty(s)) {
        return 0;
    }
    *num = s->data[(s->top)--];
    return 1;
}

// 运算符出栈
int popOp(OpStack *s, char *op) {
    if (isOpEmpty(s)) {
        return 0;
    }
    *op = s->data[(s->top)--];
    return 1;
}

// 获取数字栈顶元素
int getTopNum(NumStack *s, double *num) {
    if (isNumEmpty(s)) {
        return 0;
    }
    *num = s->data[s->top];
    return 1;
}

// 获取运算符栈顶元素
int getTopOp(OpStack *s, char *op) {
    if (isOpEmpty(s)) {
        return 0;
    }
    *op = s->data[s->top];
    return 1;
}

// 获取运算符优先级
int getPriority(char op) {
    switch(op) {
        case '+':
        case '-':
            return 1;
        case '*':
        case '/':
            return 2;
        case '(':
            return 0;
        default:
            return -1;
    }
}

// 执行运算
double calculate(double a, char op, double b) {
    switch(op) {
        case '+':
            return a + b;
        case '-':
            return a - b;
        case '*':
            return a * b;
        case '/':
            return a / b;
        default:
            return 0;
    }
}

// 检查表达式括号是否匹配
int checkBrackets(char *expr) {
    OpStack stack;
    int i;
    initOpStack(&stack);
    
    for (i = 0; expr[i] != '\0'; i++) {
        if (expr[i] == '(') {
            if (!pushOp(&stack, '(')) {
                return 0;
            }
        } else if (expr[i] == ')') {
            char temp;
            if (!popOp(&stack, &temp)) {
                return 0;  // 右括号多余
            }
        }
    }
    
    return isOpEmpty(&stack);
}

// 检查表达式合法性
int isValidExpression(char *expr) {
    int len = strlen(expr);
    int hasNumber = 0;
    int lastChar = 0;  // 0:开始 1:数字 2:运算符 3:左括号 4:右括号
    int i, j;
    
    if (len == 0) return 0;
    
    // 检查括号匹配
    if (!checkBrackets(expr)) {
        return 0;
    }
    
    for (i = 0; i < len; i++) {
        char ch = expr[i];
        
        // 跳过空格
        if (ch == ' ') continue;
        
        // 检查非法字符
        if (!isdigit(ch) && ch != '.' && ch != '+' && ch != '-' && 
            ch != '*' && ch != '/' && ch != '(' && ch != ')' && ch != ' ') {
            return 0;
        }
        
        if (isdigit(ch) || ch == '.') {
            // 检查小数点合法性
            if (ch == '.') {
                // 小数点前后必须有数字
                if (i == 0 || i == len - 1) return 0;
                if (!isdigit(expr[i-1]) && expr[i-1] != '.') return 0;
                // 检查同一个数字中是否有多个小数点
                j = i + 1;
                while (j < len && (isdigit(expr[j]) || expr[j] == '.')) {
                    if (expr[j] == '.') return 0;
                    j++;
                }
            }
            hasNumber = 1;
            lastChar = 1;
        } else if (ch == '+' || ch == '-' || ch == '*' || ch == '/') {
            // 运算符前面不能是运算符或左括号（除非在开头）
            if (lastChar == 2 || lastChar == 3 || (lastChar == 0 && ch != '-')) {
                return 0;
            }
            // 运算符不能在表达式末尾
            if (i == len - 1) return 0;
            lastChar = 2;
        } else if (ch == '(') {
            // 左括号前面不能是数字或右括号
            if (lastChar == 1 || lastChar == 4) return 0;
            lastChar = 3;
        } else if (ch == ')') {
            // 右括号前面不能是运算符或左括号
            if (lastChar == 2 || lastChar == 3 || lastChar == 0) return 0;
            lastChar = 4;
        }
    }
    
    // 表达式不能以运算符结尾
    if (lastChar == 2 || lastChar == 3) return 0;
    if (!hasNumber) return 0;
    
    return 1;
}

// 表达式求值
int evaluateExpression(char *expr, double *result) {
    NumStack numStack;
    OpStack opStack;
    int i = 0;
    int len = strlen(expr);
    
    initNumStack(&numStack);
    initOpStack(&opStack);
    
    while (i < len) {
        char ch = expr[i];
        
        // 跳过空格
        if (ch == ' ') {
            i++;
            continue;
        }
        
        // 处理数字（包括小数）
        if (isdigit(ch) || (ch == '-' && (i == 0 || expr[i-1] == '('))) {
            char numStr[50] = {0};
            int j = 0;
            int isNegative = 0;
            
            // 处理负号
            if (ch == '-') {
                if (i == 0 || expr[i-1] == '(') {
                    isNegative = 1;
                    i++;
                    ch = expr[i];
                }
            }
            
            // 提取数字
            while (i < len && (isdigit(expr[i]) || expr[i] == '.')) {
                numStr[j++] = expr[i++];
            }
            numStr[j] = '\0';
            
            if (strlen(numStr) == 0) return 0;
            
            double num = atof(numStr);
            if (isNegative) num = -num;
            
            if (!pushNum(&numStack, num)) return 0;
            continue;
        }
        
        // 处理左括号
        if (ch == '(') {
            if (!pushOp(&opStack, ch)) return 0;
            i++;
            continue;
        }
        
        // 处理右括号
        if (ch == ')') {
            char op;
            while (!isOpEmpty(&opStack)) {
                getTopOp(&opStack, &op);
                if (op == '(') break;
                
                double b, a;
                if (!popNum(&numStack, &b)) return 0;
                if (!popNum(&numStack, &a)) return 0;
                if (!popOp(&opStack, &op)) return 0;
                
                if (op == '/' && b == 0) {
                    printf("错误：除数不能为零！\n");
                    return 0;
                }
                
                double tempResult = calculate(a, op, b);
                if (!pushNum(&numStack, tempResult)) return 0;
            }
            
            char temp;
            if (!popOp(&opStack, &temp) || temp != '(') return 0;
            i++;
            continue;
        }
        
        // 处理运算符
        if (ch == '+' || ch == '-' || ch == '*' || ch == '/') {
            while (!isOpEmpty(&opStack)) {
                char topOp;
                getTopOp(&opStack, &topOp);
                
                if (getPriority(topOp) >= getPriority(ch)) {
                    double b, a;
                    if (!popNum(&numStack, &b)) return 0;
                    if (!popNum(&numStack, &a)) return 0;
                    if (!popOp(&opStack, &topOp)) return 0;
                    
                    if (topOp == '/' && b == 0) {
                        printf("错误：除数不能为零！\n");
                        return 0;
                    }
                    
                    double tempResult = calculate(a, topOp, b);
                    if (!pushNum(&numStack, tempResult)) return 0;
                } else {
                    break;
                }
            }
            
            if (!pushOp(&opStack, ch)) return 0;
            i++;
        }
    }
    
    // 处理剩余运算符
    while (!isOpEmpty(&opStack)) {
        char op;
        double b, a;
        
        if (!popNum(&numStack, &b)) return 0;
        if (!popNum(&numStack, &a)) return 0;
        if (!popOp(&opStack, &op)) return 0;
        
        if (op == '/' && b == 0) {
            printf("错误：除数不能为零！\n");
            return 0;
        }
        
        double tempResult = calculate(a, op, b);
        if (!pushNum(&numStack, tempResult)) return 0;
    }
    
    // 获取最终结果
    if (numStack.top != 0) return 0;
    if (!popNum(&numStack, result)) return 0;
    
    return 1;
}

// 清除输入缓冲区
void clearInputBuffer() {
    int c;
    while ((c = getchar()) != '\n' && c != EOF);
}

// 显示菜单
void showMenu() {
    printf("\n");
    printf("╔════════════════════════════════════════╗\n");
    printf("║        算术表达式求解系统              ║\n");
    printf("╠════════════════════════════════════════╣\n");
    printf("║  1. 输入并求解表达式                   ║\n");
    printf("║  2. 显示使用说明                       ║\n");
    printf("║  3. 退出系统                           ║\n");
    printf("╚════════════════════════════════════════╝\n");
    printf("请选择操作(1-3): ");
}

// 显示使用说明
void showInstructions() {
    printf("\n");
    printf("╔════════════════════════════════════════╗\n");
    printf("║            使用说明                    ║\n");
    printf("╠════════════════════════════════════════╣\n");
    printf("║  支持的运算符: +, -, *, /            ║\n");
    printf("║  支持括号改变运算优先级               ║\n");
    printf("║  支持小数运算                         ║\n");
    printf("║  支持负数（如：-5+3, 5*(-3)）        ║\n");
    printf("║  示例: 3+5*2, (3+5)*2, -3+6          ║\n");
    printf("║  注意: 乘除优先于加减                ║\n");
    printf("╚════════════════════════════════════════╝\n");
}

int main() {
    int choice;
    char expr[MAX_EXPR];
    double result;
    
    printf("\n");
    printf("****************************************\n");
    printf("*      欢迎使用算术表达式求解系统      *\n");
    printf("****************************************\n");
    
    while (1) {
        showMenu();
        
        if (scanf("%d", &choice) != 1) {
            printf("\n输入错误！请输入数字1-3。\n");
            clearInputBuffer();
            continue;
        }
        clearInputBuffer();
        
        switch (choice) {
            case 1: {
                int len, start, end;
                printf("\n请输入算术表达式: ");
                fgets(expr, MAX_EXPR, stdin);
                
                // 去除末尾的换行符
                len = strlen(expr);
                if (len > 0 && expr[len-1] == '\n') {
                    expr[len-1] = '\0';
                    len--;
                }
                
                // 去除表达式前后的空格
                start = 0;
                end = len - 1;
                while (start < len && expr[start] == ' ') start++;
                while (end >= 0 && expr[end] == ' ') end--;
                expr[end + 1] = '\0';
                
                if (start > 0) {
                    memmove(expr, expr + start, end - start + 2);
                }
                
                // 检查空表达式
                if (strlen(expr) == 0) {
                    printf("错误：表达式不能为空！\n");
                    break;
                }
                
                // 检查表达式合法性
                if (!isValidExpression(expr)) {
                    printf("错误：表达式格式不正确！请检查括号是否匹配，运算符是否正确。\n");
                    break;
                }
                
                // 计算表达式
                if (evaluateExpression(expr, &result)) {
                    printf("\n计算成功！\n");
                    printf("表达式: %s\n", expr);
                    printf("结果: %g\n", result);
                } else {
                    printf("错误：表达式计算失败！可能包含除零操作或其他错误。\n");
                }
                
                printf("\n按回车键继续...");
                clearInputBuffer();
                break;
            }
                
            case 2:
                showInstructions();
                printf("\n按回车键继续...");
                clearInputBuffer();
                break;
                
            case 3:
                printf("\n感谢使用算术表达式求解系统，再见！\n");
                return 0;
                
            default:
                printf("\n无效选择！请输入1-3之间的数字。\n");
        }
    }
    
    return 0;
}
