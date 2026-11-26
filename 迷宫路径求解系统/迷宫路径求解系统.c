#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define MAX_ROW 20
#define MAX_COL 20
#define MAX_STACK_SIZE 500

/* 迷宫单元状态 */
typedef enum {
    WALL = 0,      /* 墙体 */
    PATH = 1,      /* 可通行路径 */
    START = 2,     /* 起点 */
    END = 3,       /* 终点 */
    VISITED = 4,   /* 已访问（搜索过程中） */
    DEAD = 5,      /* 死胡同（回溯标记） */
    FINAL = 6      /* 最终有效路径 */
} CellState;

/* 坐标结构 */
typedef struct {
    int row;
    int col;
} Pos;

/* 顺序栈 */
typedef struct {
    Pos data[MAX_STACK_SIZE];
    int top;
} SeqStack;

/* 迷宫结构 */
typedef struct {
    int rows;
    int cols;
    int map[MAX_ROW][MAX_COL];
    Pos start;
    Pos end;
    int has_start;
    int has_end;
} Maze;

/* 全局变量 */
static int path_count = 0;
static int found_path = 0;
static SeqStack finalPath;

/* ---------- 函数声明（解决警告） ---------- */
void initMaze(Maze *m);
void copyMaze(Maze *dest, Maze *src);
void resetMazeState(Maze *m);
int isValid(Maze *m, int row, int col);
void markFinalPath(Maze *m, SeqStack *stack);
void printMaze(Maze *m, int showStatus);
void initStack(SeqStack *s);
int push(SeqStack *s, Pos p);
int pop(SeqStack *s, Pos *p);
int isEmpty(SeqStack *s);
void copyStack(SeqStack *dest, SeqStack *src);

/* ---------- 栈操作 ---------- */
void initStack(SeqStack *s) {
    s->top = -1;
}

int isEmpty(SeqStack *s) {
    return s->top == -1;
}

int isFull(SeqStack *s) {
    return s->top == MAX_STACK_SIZE - 1;
}

int push(SeqStack *s, Pos p) {
    if (isFull(s)) return 0;
    s->data[++(s->top)] = p;
    return 1;
}

int pop(SeqStack *s, Pos *p) {
    if (isEmpty(s)) return 0;
    if (p) *p = s->data[(s->top)--];
    else s->top--;
    return 1;
}

int peek(SeqStack *s, Pos *p) {
    if (isEmpty(s)) return 0;
    *p = s->data[s->top];
    return 1;
}

/* 复制栈 */
void copyStack(SeqStack *dest, SeqStack *src) {
    dest->top = src->top;
    int i;
    for (i = 0; i <= src->top; i++) {
        dest->data[i] = src->data[i];
    }
}

/* 打印路径 */
void printPathFromStack(SeqStack *s) {
    int i;
    if (s->top < 0) {
        printf("路径为空\n");
        return;
    }
    printf("路径坐标 (从起点到终点):\n");
    for (i = 0; i <= s->top; i++) {
        printf("(%d,%d) ", s->data[i].row, s->data[i].col);
        if ((i + 1) % 10 == 0) printf("\n");
    }
    printf("\n");
    printf("路径长度: %d\n", s->top + 1);
}

/* ---------- 迷宫操作 ---------- */
void initMaze(Maze *m) {
    int i, j;
    m->rows = 10;
    m->cols = 10;
    m->has_start = 0;
    m->has_end = 0;
    for (i = 0; i < MAX_ROW; i++) {
        for (j = 0; j < MAX_COL; j++) {
            m->map[i][j] = WALL;
        }
    }
}

/* 复制迷宫 */
void copyMaze(Maze *dest, Maze *src) {
    dest->rows = src->rows;
    dest->cols = src->cols;
    dest->start = src->start;
    dest->end = src->end;
    dest->has_start = src->has_start;
    dest->has_end = src->has_end;
    int i, j;
    for (i = 0; i < src->rows; i++) {
        for (j = 0; j < src->cols; j++) {
            dest->map[i][j] = src->map[i][j];
        }
    }
}

/* 重置迷宫状态 */
void resetMazeState(Maze *m) {
    int i, j;
    for (i = 0; i < m->rows; i++) {
        for (j = 0; j < m->cols; j++) {
            if (m->map[i][j] == VISITED || m->map[i][j] == DEAD || m->map[i][j] == FINAL) {
                m->map[i][j] = PATH;
            }
        }
    }
    if (m->has_start) {
        m->map[m->start.row][m->start.col] = START;
    }
    if (m->has_end) {
        m->map[m->end.row][m->end.col] = END;
    }
}

/* 预设迷宫1：简单通路 */
void presetMaze1(Maze *m) {
    int i, j;
    initMaze(m);
    m->rows = 8;
    m->cols = 8;
    for (i = 0; i < m->rows; i++) {
        for (j = 0; j < m->cols; j++) {
            m->map[i][j] = WALL;
        }
    }
    for (i = 1; i < m->rows - 1; i++) {
        for (j = 1; j < m->cols - 1; j++) {
            m->map[i][j] = PATH;
        }
    }
    m->map[2][3] = WALL;
    m->map[3][3] = WALL;
    m->map[4][3] = WALL;
    m->map[3][5] = WALL;
    m->map[4][5] = WALL;
    m->map[5][5] = WALL;
    m->map[6][3] = WALL;
    m->map[6][4] = WALL;
    m->map[6][5] = WALL;
    
    m->start.row = 1;
    m->start.col = 1;
    m->end.row = 6;
    m->end.col = 6;
    m->map[m->start.row][m->start.col] = START;
    m->map[m->end.row][m->end.col] = END;
    m->has_start = 1;
    m->has_end = 1;
}

/* 预设迷宫2：复杂多路径 */
void presetMaze2(Maze *m) {
    int i, j;
    initMaze(m);
    m->rows = 10;
    m->cols = 10;
    for (i = 0; i < m->rows; i++) {
        for (j = 0; j < m->cols; j++) {
            if (i == 0 || i == m->rows - 1 || j == 0 || j == m->cols - 1)
                m->map[i][j] = WALL;
            else
                m->map[i][j] = PATH;
        }
    }
    m->map[2][3] = WALL; m->map[2][4] = WALL;
    m->map[3][3] = WALL;
    m->map[4][4] = WALL; m->map[4][5] = WALL;
    m->map[5][4] = WALL;
    m->map[6][3] = WALL; m->map[6][4] = WALL;
    m->map[7][5] = WALL; m->map[7][6] = WALL;
    m->map[8][5] = WALL;
    
    m->start.row = 1;
    m->start.col = 1;
    m->end.row = 8;
    m->end.col = 8;
    m->map[m->start.row][m->start.col] = START;
    m->map[m->end.row][m->end.col] = END;
    m->has_start = 1;
    m->has_end = 1;
}

/* 预设迷宫3：无解 */
void presetMaze3(Maze *m) {
    int i, j;
    initMaze(m);
    m->rows = 8;
    m->cols = 8;
    for (i = 0; i < m->rows; i++) {
        for (j = 0; j < m->cols; j++) {
            if (i == 0 || i == m->rows - 1 || j == 0 || j == m->cols - 1)
                m->map[i][j] = WALL;
            else
                m->map[i][j] = PATH;
        }
    }
    for (i = 1; i < m->rows - 1; i++) {
        m->map[i][4] = WALL;
    }
    for (j = 1; j < m->cols - 1; j++) {
        m->map[4][j] = WALL;
    }
    m->start.row = 1;
    m->start.col = 1;
    m->end.row = 6;
    m->end.col = 6;
    m->map[m->start.row][m->start.col] = START;
    m->map[m->end.row][m->end.col] = END;
    m->has_start = 1;
    m->has_end = 1;
}

/* 手动搭建迷宫 */
void buildMazeManual(Maze *m) {
    int i, j, val;
    initMaze(m);
    printf("\n========== 手动搭建迷宫 ==========\n");
    printf("请输入迷宫行数 (3~%d): ", MAX_ROW - 1);
    scanf("%d", &m->rows);
    while (m->rows < 3 || m->rows >= MAX_ROW) {
        printf("行数无效，请重新输入 (3~%d): ", MAX_ROW - 1);
        scanf("%d", &m->rows);
    }
    printf("请输入迷宫列数 (3~%d): ", MAX_COL - 1);
    scanf("%d", &m->cols);
    while (m->cols < 3 || m->cols >= MAX_COL) {
        printf("列数无效，请重新输入 (3~%d): ", MAX_COL - 1);
        scanf("%d", &m->cols);
    }
    for (i = 0; i < m->rows; i++) {
        for (j = 0; j < m->cols; j++) {
            m->map[i][j] = WALL;
        }
    }
    printf("\n现在开始设置迷宫单元 (0=墙, 1=路, 2=起点, 3=终点)\n");
    printf("注意：边界建议设置为墙，起点和终点各只能设置一个\n");
    for (i = 0; i < m->rows; i++) {
        for (j = 0; j < m->cols; j++) {
            printf("map[%d][%d] = ", i, j);
            scanf("%d", &val);
            while (val < 0 || val > 3) {
                printf("输入错误，请输入 0~3: ");
                scanf("%d", &val);
            }
            if (val == START) {
                if (m->has_start) {
                    printf("起点已存在，请重新输入 (0/1/3): ");
                    j--;
                    continue;
                }
                m->start.row = i;
                m->start.col = j;
                m->has_start = 1;
            } else if (val == END) {
                if (m->has_end) {
                    printf("终点已存在，请重新输入 (0/1/2): ");
                    j--;
                    continue;
                }
                m->end.row = i;
                m->end.col = j;
                m->has_end = 1;
            }
            m->map[i][j] = val;
        }
    }
    if (!m->has_start || !m->has_end) {
        printf("警告：起点或终点未设置，将使用默认 (1,1) 和 (rows-2,cols-2)\n");
        if (!m->has_start) {
            m->start.row = 1;
            m->start.col = 1;
            m->map[1][1] = START;
            m->has_start = 1;
        }
        if (!m->has_end) {
            m->end.row = m->rows - 2;
            m->end.col = m->cols - 2;
            m->map[m->end.row][m->end.col] = END;
            m->has_end = 1;
        }
    }
}

/* 打印迷宫 */
void printMaze(Maze *m, int showStatus) {
    int i, j;
    printf("\n   ");
    for (j = 0; j < m->cols; j++) {
        printf("%2d ", j);
    }
    printf("\n");
    for (i = 0; i < m->rows; i++) {
        printf("%2d ", i);
        for (j = 0; j < m->cols; j++) {
            switch (m->map[i][j]) {
                case WALL:    printf("██ "); break;
                case PATH:    printf("   "); break;
                case START:   printf(" S "); break;
                case END:     printf(" E "); break;
                case VISITED: printf(" . "); break;
                case DEAD:    printf(" x "); break;
                case FINAL:   printf(" * "); break;
                default:      printf(" ? "); break;
            }
        }
        printf("\n");
    }
    printf("\n");
}

/* 保存迷宫到文件 */
int saveMazeToFile(Maze *m, const char *filename) {
    FILE *fp = fopen(filename, "w");
    if (!fp) {
        printf("无法打开文件 %s 进行写入\n", filename);
        return 0;
    }
    Maze temp;
    copyMaze(&temp, m);
    resetMazeState(&temp);
    
    fprintf(fp, "%d %d\n", temp.rows, temp.cols);
    fprintf(fp, "%d %d\n", temp.start.row, temp.start.col);
    fprintf(fp, "%d %d\n", temp.end.row, temp.end.col);
    fprintf(fp, "%d %d\n", temp.has_start, temp.has_end);
    int i, j;
    for (i = 0; i < temp.rows; i++) {
        for (j = 0; j < temp.cols; j++) {
            fprintf(fp, "%d ", temp.map[i][j]);
        }
        fprintf(fp, "\n");
    }
    fclose(fp);
    printf("迷宫已保存到 %s\n", filename);
    return 1;
}

/* 从文件读取迷宫 */
int loadMazeFromFile(Maze *m, const char *filename) {
    FILE *fp = fopen(filename, "r");
    if (!fp) {
        printf("无法打开文件 %s 进行读取\n", filename);
        return 0;
    }
    int i, j;
    fscanf(fp, "%d %d", &m->rows, &m->cols);
    fscanf(fp, "%d %d", &m->start.row, &m->start.col);
    fscanf(fp, "%d %d", &m->end.row, &m->end.col);
    fscanf(fp, "%d %d", &m->has_start, &m->has_end);
    for (i = 0; i < m->rows; i++) {
        for (j = 0; j < m->cols; j++) {
            fscanf(fp, "%d", &m->map[i][j]);
        }
    }
    fclose(fp);
    printf("迷宫已从 %s 加载\n", filename);
    return 1;
}

/* 保存路径到文件 */
int savePathToFile(SeqStack *s, const char *filename) {
    if (s->top < 0) {
        printf("路径为空，无法保存\n");
        return 0;
    }
    FILE *fp = fopen(filename, "w");
    if (!fp) {
        printf("无法打开文件 %s 进行写入\n", filename);
        return 0;
    }
    fprintf(fp, "路径长度: %d\n", s->top + 1);
    int i;
    for (i = 0; i <= s->top; i++) {
        fprintf(fp, "(%d,%d) ", s->data[i].row, s->data[i].col);
        if ((i + 1) % 10 == 0) fprintf(fp, "\n");
    }
    fprintf(fp, "\n");
    fclose(fp);
    printf("路径已保存到 %s\n", filename);
    return 1;
}

/* 检查位置是否可走 */
int isValid(Maze *m, int row, int col) {
    if (row < 0 || row >= m->rows || col < 0 || col >= m->cols)
        return 0;
    int cell = m->map[row][col];
    return (cell == PATH || cell == END || cell == START);
}

/* 标记最终路径 */
void markFinalPath(Maze *m, SeqStack *stack) {
    int i;
    for (i = 0; i <= stack->top; i++) {
        int r = stack->data[i].row;
        int c = stack->data[i].col;
        if (m->map[r][c] != START && m->map[r][c] != END) {
            m->map[r][c] = FINAL;
        }
    }
}

/* 非递归DFS搜索 */
int dfsSearchIterative(Maze *m, SeqStack *stack) {
    Pos current = m->start;
    push(stack, current);
    
    int dr[4] = {-1, 1, 0, 0};
    int dc[4] = {0, 0, -1, 1};
    int dirIndex[MAX_ROW][MAX_COL] = {0};
    
    while (!isEmpty(stack)) {
        Pos *top = &stack->data[stack->top];
        int r = top->row;
        int c = top->col;
        
        if (r == m->end.row && c == m->end.col) {
            return 1;
        }
        
        if (m->map[r][c] != START && m->map[r][c] != END) {
            m->map[r][c] = VISITED;
        }
        
        int found = 0;
        int dir = dirIndex[r][c];
        
        while (dir < 4) {
            int nr = r + dr[dir];
            int nc = c + dc[dir];
            dirIndex[r][c] = dir + 1;
            
            if (isValid(m, nr, nc)) {
                Pos next = {nr, nc};
                push(stack, next);
                found = 1;
                break;
            }
            dir++;
        }
        
        if (!found) {
            if (m->map[r][c] != START && m->map[r][c] != END) {
                m->map[r][c] = DEAD;
            }
            pop(stack, NULL);
        }
    }
    
    return 0;
}

/* 检查多条路径（递归，限制深度） */
int countPaths(Maze *m, Pos current, int depth) {
    if (depth > 100) return 0;
    
    if (current.row == m->end.row && current.col == m->end.col) {
        path_count++;
        return 1;
    }
    
    int r = current.row;
    int c = current.col;
    if (m->map[r][c] != START && m->map[r][c] != END) {
        m->map[r][c] = VISITED;
    }
    
    int dr[4] = {-1, 1, 0, 0};
    int dc[4] = {0, 0, -1, 1};
    int i, found = 0;
    
    for (i = 0; i < 4; i++) {
        int nr = r + dr[i];
        int nc = c + dc[i];
        if (isValid(m, nr, nc)) {
            Pos next = {nr, nc};
            if (countPaths(m, next, depth + 1)) {
                found = 1;
            }
        }
    }
    
    if (m->map[r][c] != START && m->map[r][c] != END) {
        m->map[r][c] = DEAD;
    }
    return found;
}

/* ---------- 主菜单 ---------- */
void showMenu() {
    printf("\n========== 迷宫自动寻路系统 ==========\n");
    printf("1. 加载预设迷宫 (简单通路)\n");
    printf("2. 加载预设迷宫 (复杂多路径)\n");
    printf("3. 加载预设迷宫 (无解)\n");
    printf("4. 手动搭建迷宫\n");
    printf("5. 从文件加载迷宫\n");
    printf("6. 求解迷宫 (DFS)\n");
    printf("7. 显示当前迷宫\n");
    printf("8. 保存迷宫到文件\n");
    printf("9. 保存路径到文件\n");
    printf("0. 退出\n");
    printf("=======================================\n");
    printf("请选择: ");
}

int main() {
    Maze maze, mazeBackup;
    SeqStack stack;
    int choice, solved = 0;
    char filename[100];
    
    initMaze(&maze);
    initMaze(&mazeBackup);
    initStack(&stack);
    initStack(&finalPath);
    
    while (1) {
        showMenu();
        scanf("%d", &choice);
        getchar();
        
        switch (choice) {
            case 1:
                presetMaze1(&maze);
                copyMaze(&mazeBackup, &maze);
                solved = 0;
                initStack(&stack);
                printf("预设迷宫1 (简单通路) 已加载\n");
                printMaze(&maze, 0);
                break;
                
            case 2:
                presetMaze2(&maze);
                copyMaze(&mazeBackup, &maze);
                solved = 0;
                initStack(&stack);
                printf("预设迷宫2 (复杂多路径) 已加载\n");
                printMaze(&maze, 0);
                break;
                
            case 3:
                presetMaze3(&maze);
                copyMaze(&mazeBackup, &maze);
                solved = 0;
                initStack(&stack);
                printf("预设迷宫3 (无解) 已加载\n");
                printMaze(&maze, 0);
                break;
                
            case 4:
                buildMazeManual(&maze);
                copyMaze(&mazeBackup, &maze);
                solved = 0;
                initStack(&stack);
                printf("手动迷宫搭建完成\n");
                printMaze(&maze, 0);
                break;
                
            case 5:
                printf("请输入迷宫文件名: ");
                scanf("%s", filename);
                if (loadMazeFromFile(&maze, filename)) {
                    resetMazeState(&maze);
                    copyMaze(&mazeBackup, &maze);
                    solved = 0;
                    initStack(&stack);
                    printMaze(&maze, 0);
                }
                break;
                
            case 6: {
                if (!maze.has_start || !maze.has_end) {
                    printf("错误：迷宫缺少起点或终点，请先设置迷宫！\n");
                    break;
                }
                
                copyMaze(&maze, &mazeBackup);
                resetMazeState(&maze);
                initStack(&stack);
                solved = 0;
                path_count = 0;
                
                printf("\n正在搜索路径...\n");
                
                if (dfsSearchIterative(&maze, &stack)) {
                    solved = 1;
                    printf("\n====== 找到路径！ ======\n");
                    printPathFromStack(&stack);
                    
                    copyStack(&finalPath, &stack);
                    markFinalPath(&maze, &stack);
                    printf("最终路径标记为 '*' \n");
                    printMaze(&maze, 1);
                    
                    Maze tempMaze;
                    copyMaze(&tempMaze, &mazeBackup);
                    resetMazeState(&tempMaze);
                    path_count = 0;
                    countPaths(&tempMaze, tempMaze.start, 0);
                    
                    if (path_count > 1) {
                        printf("结果判断: 迷宫有解，且存在多条路径 (共 %d 条)\n", path_count);
                    } else {
                        printf("结果判断: 迷宫有解，路径唯一\n");
                    }
                } else {
                    solved = 0;
                    printf("\n====== 未找到路径 ======\n");
                    printf("结果判断: 迷宫无解\n");
                    printMaze(&maze, 1);
                }
                
                copyMaze(&mazeBackup, &maze);
                break;
            }
                
            case 7:
                printMaze(&maze, 0);
                break;
                
            case 8:
                printf("请输入保存迷宫的文件名: ");
                scanf("%s", filename);
                saveMazeToFile(&maze, filename);
                break;
                
            case 9:
                if (!solved || stack.top < 0) {
                    printf("请先求解迷宫！\n");
                    break;
                }
                printf("请输入保存路径的文件名: ");
                scanf("%s", filename);
                savePathToFile(&stack, filename);
                break;
                
            case 0:
                printf("感谢使用，再见！\n");
                return 0;
                
            default:
                printf("无效选项，请重新选择。\n");
                break;
        }
    }
    return 0;
}
