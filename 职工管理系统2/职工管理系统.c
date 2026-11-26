#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_EMPLOYEE 100
#define FILENAME "employee.dat"

// 职工结构体定义
typedef struct {
    int id;                 // 职工编号
    char name[20];         // 姓名
    char sex[4];           // 性别
    char birth[12];        // 出生年月
    char work_start[12];   // 参加工作年月
    char education[20];    // 学历
    char position[30];     // 职务
    char address[50];      // 住址
    char phone[15];        // 电话
} Employee;

// 全局变量
Employee emp[MAX_EMPLOYEE];
int emp_count = 0;

// 函数声明
void loadFile();
void saveFile();
void addEmployee();
void deleteEmployee();
void queryEmployee();
void modifyEmployee();
void sortEmployee();
void displayAll();
void mainMenu();
int findById(int id);
int findByName(char *name);
void inputEmployee(Employee *e);
void displayEmployee(Employee e);

// 从文件加载数据
void loadFile() {
    FILE *fp = fopen(FILENAME, "rb");
    if (fp == NULL) {
        emp_count = 0;
        return;
    }
    emp_count = fread(emp, sizeof(Employee), MAX_EMPLOYEE, fp);
    fclose(fp);
}

// 保存数据到文件
void saveFile() {
    FILE *fp = fopen(FILENAME, "wb");
    if (fp == NULL) {
        printf("文件打开失败！\n");
        return;
    }
    fwrite(emp, sizeof(Employee), emp_count, fp);
    fclose(fp);
}

// 按编号查找，返回下标，未找到返回-1
int findById(int id) {
    int i;
    for (i = 0; i < emp_count; i++) {
        if (emp[i].id == id) {
            return i;
        }
    }
    return -1;
}

// 按姓名查找，返回下标，未找到返回-1
int findByName(char *name) {
    int i;
    for (i = 0; i < emp_count; i++) {
        if (strcmp(emp[i].name, name) == 0) {
            return i;
        }
    }
    return -1;
}

// 输入职工信息
void inputEmployee(Employee *e) {
    printf("请输入职工编号：");
    scanf("%d", &e->id);
    getchar(); // 清除缓冲区
    
    printf("请输入姓名：");
    scanf("%s", e->name);
    getchar();
    
    printf("请输入性别：");
    scanf("%s", e->sex);
    getchar();
    
    printf("请输入出生年月(YYYYMM)：");
    scanf("%s", e->birth);
    getchar();
    
    printf("请输入参加工作年月(YYYYMM)：");
    scanf("%s", e->work_start);
    getchar();
    
    printf("请输入学历：");
    scanf("%s", e->education);
    getchar();
    
    printf("请输入职务：");
    scanf("%s", e->position);
    getchar();
    
    printf("请输入住址：");
    scanf("%s", e->address);
    getchar();
    
    printf("请输入电话：");
    scanf("%s", e->phone);
    getchar();
}

// 显示单个职工信息
void displayEmployee(Employee e) {
    printf("职工编号：%d\n", e.id);
    printf("姓名：%s\n", e.name);
    printf("性别：%s\n", e.sex);
    printf("出生年月：%s\n", e.birth);
    printf("参加工作年月：%s\n", e.work_start);
    printf("学历：%s\n", e.education);
    printf("职务：%s\n", e.position);
    printf("住址：%s\n", e.address);
    printf("电话：%s\n", e.phone);
    printf("------------------------\n");
}

// 新增职工信息（按姓名字典序插入）
void addEmployee() {
    int insert_pos, i;
    Employee new_emp;
    
    if (emp_count >= MAX_EMPLOYEE) {
        printf("职工数量已达上限，无法添加！\n");
        return;
    }
    
    inputEmployee(&new_emp);
    
    // 检查编号是否重复
    if (findById(new_emp.id) != -1) {
        printf("职工编号已存在，添加失败！\n");
        return;
    }
    
    // 查找插入位置（按姓名字典序）
    insert_pos = 0;
    while (insert_pos < emp_count && 
           strcmp(emp[insert_pos].name, new_emp.name) < 0) {
        insert_pos++;
    }
    
    // 后移元素
    for (i = emp_count; i > insert_pos; i--) {
        emp[i] = emp[i-1];
    }
    
    // 插入新职工
    emp[insert_pos] = new_emp;
    emp_count++;
    
    saveFile();
    printf("职工信息添加成功！\n");
}

// 删除职工信息
void deleteEmployee() {
    int choice, pos, i, id;
    char name[20];
    
    if (emp_count == 0) {
        printf("没有职工信息可删除！\n");
        return;
    }
    
    printf("请选择删除方式：\n");
    printf("1. 按职工编号删除\n");
    printf("2. 按姓名删除\n");
    printf("请选择：");
    scanf("%d", &choice);
    getchar();
    
    pos = -1;
    
    if (choice == 1) {
        printf("请输入要删除的职工编号：");
        scanf("%d", &id);
        getchar();
        pos = findById(id);
    } else if (choice == 2) {
        printf("请输入要删除的职工姓名：");
        scanf("%s", name);
        getchar();
        pos = findByName(name);
    } else {
        printf("无效选择！\n");
        return;
    }
    
    if (pos == -1) {
        printf("未找到该职工！\n");
        return;
    }
    
    // 前移后续元素
    for (i = pos; i < emp_count - 1; i++) {
        emp[i] = emp[i+1];
    }
    
    emp_count--;
    saveFile();
    printf("职工信息删除成功！\n");
}

// 查询职工信息
void queryEmployee() {
    int choice, pos, id;
    char name[20];
    
    if (emp_count == 0) {
        printf("没有职工信息！\n");
        return;
    }
    
    printf("请选择查询方式：\n");
    printf("1. 按职工编号查询\n");
    printf("2. 按姓名查询\n");
    printf("请选择：");
    scanf("%d", &choice);
    getchar();
    
    pos = -1;
    
    if (choice == 1) {
        printf("请输入要查询的职工编号：");
        scanf("%d", &id);
        getchar();
        pos = findById(id);
    } else if (choice == 2) {
        printf("请输入要查询的职工姓名：");
        scanf("%s", name);
        getchar();
        pos = findByName(name);
    } else {
        printf("无效选择！\n");
        return;
    }
    
    if (pos == -1) {
        printf("未找到该职工！\n");
    } else {
        printf("查询结果：\n");
        displayEmployee(emp[pos]);
    }
}

// 修改职工信息
void modifyEmployee() {
    int id, pos, choice;
    
    if (emp_count == 0) {
        printf("没有职工信息可修改！\n");
        return;
    }
    
    printf("请输入要修改的职工编号：");
    scanf("%d", &id);
    getchar();
    
    pos = findById(id);
    if (pos == -1) {
        printf("未找到该职工！\n");
        return;
    }
    
    printf("当前职工信息：\n");
    displayEmployee(emp[pos]);
    
    do {
        printf("\n请选择要修改的字段：\n");
        printf("1. 职工编号\n");
        printf("2. 姓名\n");
        printf("3. 性别\n");
        printf("4. 出生年月\n");
        printf("5. 参加工作年月\n");
        printf("6. 学历\n");
        printf("7. 职务\n");
        printf("8. 住址\n");
        printf("9. 电话\n");
        printf("0. 完成修改\n");
        printf("请选择：");
        scanf("%d", &choice);
        getchar();
        
        switch (choice) {
            case 1:
                printf("请输入新的职工编号：");
                scanf("%d", &emp[pos].id);
                getchar();
                break;
            case 2:
                printf("请输入新的姓名：");
                scanf("%s", emp[pos].name);
                getchar();
                break;
            case 3:
                printf("请输入新的性别：");
                scanf("%s", emp[pos].sex);
                getchar();
                break;
            case 4:
                printf("请输入新的出生年月：");
                scanf("%s", emp[pos].birth);
                getchar();
                break;
            case 5:
                printf("请输入新的参加工作年月：");
                scanf("%s", emp[pos].work_start);
                getchar();
                break;
            case 6:
                printf("请输入新的学历：");
                scanf("%s", emp[pos].education);
                getchar();
                break;
            case 7:
                printf("请输入新的职务：");
                scanf("%s", emp[pos].position);
                getchar();
                break;
            case 8:
                printf("请输入新的住址：");
                scanf("%s", emp[pos].address);
                getchar();
                break;
            case 9:
                printf("请输入新的电话：");
                scanf("%s", emp[pos].phone);
                getchar();
                break;
            case 0:
                break;
            default:
                printf("无效选择！\n");
        }
    } while (choice != 0);
    
    saveFile();
    printf("修改完成！\n");
}

// 按职工号排序（冒泡排序）
void sortEmployee() {
    int i, j;
    
    if (emp_count <= 1) {
        printf("职工数量不足，无需排序！\n");
        return;
    }
    
    for (i = 0; i < emp_count - 1; i++) {
        for (j = 0; j < emp_count - 1 - i; j++) {
            if (emp[j].id > emp[j+1].id) {
                Employee temp = emp[j];
                emp[j] = emp[j+1];
                emp[j+1] = temp;
            }
        }
    }
    
    saveFile();
    printf("排序完成！\n");
}

// 遍历显示所有职工
void displayAll() {
    int i;
    
    if (emp_count == 0) {
        printf("没有职工信息！\n");
        return;
    }
    
    printf("\n========== 职工信息列表 ==========\n");
    printf("共有 %d 名职工\n\n", emp_count);
    for (i = 0; i < emp_count; i++) {
        printf("序号：%d\n", i + 1);
        displayEmployee(emp[i]);
    }
}

// 主菜单
void mainMenu() {
    int choice;
    
    do {
        printf("\n========== 职工管理系统 ==========\n");
        printf("1. 新增职工信息\n");
        printf("2. 删除职工信息\n");
        printf("3. 查询职工信息\n");
        printf("4. 修改职工信息\n");
        printf("5. 排序（按职工号）\n");
        printf("6. 显示所有职工\n");
        printf("0. 退出系统\n");
        printf("================================\n");
        printf("请选择：");
        scanf("%d", &choice);
        getchar();
        
        switch (choice) {
            case 1:
                addEmployee();
                break;
            case 2:
                deleteEmployee();
                break;
            case 3:
                queryEmployee();
                break;
            case 4:
                modifyEmployee();
                break;
            case 5:
                sortEmployee();
                break;
            case 6:
                displayAll();
                break;
            case 0:
                printf("感谢使用，再见！\n");
                break;
            default:
                printf("无效选择，请重新输入！\n");
        }
    } while (choice != 0);
}

// 主函数
int main() {
    loadFile();  // 启动时加载数据
    mainMenu();  // 进入主菜单
    return 0;
}
