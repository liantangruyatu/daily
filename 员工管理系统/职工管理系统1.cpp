#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_EMPLOYEES 500
#define NAME_LENGTH 30
#define STR_LENGTH 50
#define PHONE_LENGTH 20
#define FILE_NAME "employees.csv"

struct Employee {
	int id;                        /* 职工编号 */
	char name[NAME_LENGTH];        /* 姓名 */
	char gender[10];               /* 性别 */
	char birth_date[15];           /* 出生年月 */
	char work_date[15];            /* 参加工作年月 */
	char education[20];            /* 学历 */
	char position[30];             /* 职务 */
	char address[STR_LENGTH];      /* 住址 */
	char phone[PHONE_LENGTH];      /* 电话 */
};

struct Employee employees[MAX_EMPLOYEES];
int total_count = 0;                       /* 当前职工总数 */

void print_menu(void);              /* 打印菜单 */
void load_from_file(void);          /* 从文件读取数据 */
void save_to_file(void);            /* 保存数据到文件 */
void add_new_employee(void);        /* 添加新职工 */
void delete_employee(void);         /* 删除职工 */
void search_employee(void);         /* 查找职工 */
void modify_employee(void);         /* 修改职工信息 */
void sort_by_id(void);              /* 按编号排序 */
void sort_by_name(void);            /* 按姓名排序 */
void show_all_employees(void);      /* 显示所有职工 */
void show_employee_info(struct Employee emp);  /* 显示单个职工信息 */
int find_by_id(int id);             /* 根据编号查找职工 */
int find_by_name(char name[]);      /* 根据姓名查找职工 */
int check_id_exists(int id);        /* 检查编号是否已存在 */
void wait_for_enter(void);          /* 等待用户按回车 */
void clear_screen(void);            /* 清空屏幕 */

/* 主函数 */
int main(void) {
	int choice;  /* 用户选择的菜单项 */

	printf("========================================\n");
	printf("          欢迎使用职工管理系统\n");
	printf("========================================\n");

	load_from_file();

	while (1) {
		print_menu();
		printf("请输入您的选择（1-8）: ");


		if (scanf("%d", &choice) != 1) {
			printf("输入错误，请输入数字！\n");

			while (getchar() != '\n');
			wait_for_enter();
			continue;
		}


		switch (choice) {
			case 1:
				add_new_employee();
				break;
			case 2:
				delete_employee();
				break;
			case 3:
				search_employee();
				break;
			case 4:
				modify_employee();
				break;
			case 5:
				sort_by_id();
				printf("按职工编号排序完成！\n");
				wait_for_enter();
				break;
			case 6:
				sort_by_name();
				printf("按姓名排序完成！\n");
				wait_for_enter();
				break;
			case 7:
				show_all_employees();
				break;
			case 8:
				save_to_file();
				printf("数据已保存，谢谢使用！\n");
				return 0;
			default:
				printf("选择错误，请输入1-8之间的数字！\n");
				wait_for_enter();
		}
	}
}

void print_menu(void) {
	printf("\n");
	printf("┌────────────────────────────────────┐\n");
	printf("│           职工管理系统             │\n");
	printf("├────────────────────────────────────┤\n");
	printf("│  1. 新增职工信息                   │\n");
	printf("│  2. 删除职工信息                   │\n");
	printf("│  3. 查询职工信息                   │\n");
	printf("│  4. 修改职工信息                   │\n");
	printf("│  5. 按编号排序                     │\n");
	printf("│  6. 按姓名排序                     │\n");
	printf("│  7. 显示所有职工                   │\n");
	printf("│  8. 保存并退出                     │\n");
	printf("└────────────────────────────────────┘\n");
	printf("当前共有职工：%d 人\n", total_count);
	printf("────────────────────────────────────\n");
}

/* 从CSV文件读取数据 */
void load_from_file(void) {
	FILE *file;
	char line[500];  /* 用来存储读取的每一行 */
	int count = 0;

	file = fopen(FILE_NAME, "r");
	if (file == NULL) {
		printf("数据文件不存在，将创建新文件。\n");
		total_count = 0;
		return;
	}

	if (fgets(line, sizeof(line), file) == NULL) {
		printf("文件为空。\n");
		fclose(file);
		return;
	}

	/* 逐行读取职工数据 */
	while (fgets(line, sizeof(line), file) != NULL && count < MAX_EMPLOYEES) {
		char *token = strtok(line, ",");
		if (token != NULL) {
			employees[count].id = atoi(token);  /* 字符串转整数 */
		}

		token = strtok(NULL, ",");
		if (token != NULL) {
			strcpy(employees[count].name, token);
		}

		token = strtok(NULL, ",");
		if (token != NULL) {
			strcpy(employees[count].gender, token);
		}

		token = strtok(NULL, ",");
		if (token != NULL) {
			strcpy(employees[count].birth_date, token);
		}

		token = strtok(NULL, ",");
		if (token != NULL) {
			strcpy(employees[count].work_date, token);
		}

		token = strtok(NULL, ",");
		if (token != NULL) {
			strcpy(employees[count].education, token);
		}

		token = strtok(NULL, ",");
		if (token != NULL) {
			strcpy(employees[count].position, token);
		}

		token = strtok(NULL, ",");
		if (token != NULL) {
			strcpy(employees[count].address, token);
		}

		token = strtok(NULL, ",\n");  /* 最后一个字段，包含换行符 */
		if (token != NULL) {
			strcpy(employees[count].phone, token);
		}

		count++;
	}

	total_count = count;
	fclose(file);
	printf("成功读取 %d 条职工记录。\n", total_count);
}

/* 保存数据到CSV文件 */
void save_to_file(void) {
	FILE *file;
	int i;

	file = fopen(FILE_NAME, "w");
	if (file == NULL) {
		printf("无法创建文件！\n");
		return;
	}

	/* 写入CSV文件标题行 */
	fprintf(file, "编号,姓名,性别,出生年月,参加工作年月,学历,职务,住址,电话\n");

	/* 写入所有职工数据 */
	for (i = 0; i < total_count; i++) {
		fprintf(file, "%d,%s,%s,%s,%s,%s,%s,%s,%s\n",
		        employees[i].id,
		        employees[i].name,
		        employees[i].gender,
		        employees[i].birth_date,
		        employees[i].work_date,
		        employees[i].education,
		        employees[i].position,
		        employees[i].address,
		        employees[i].phone);
	}

	fclose(file);
	printf("数据保存成功！共保存 %d 条记录。\n", total_count);
}

/* 添加新职工 */
void add_new_employee(void) {
	struct Employee new_emp;  /* 新职工信息 */
	int i, insert_pos;

	if (total_count >= MAX_EMPLOYEES) {
		printf("职工数量已满，无法添加！\n");
		wait_for_enter();
		return;
	}

	printf("\n========== 新增职工信息 ==========\n");

	/* 输入职工编号 */
	printf("请输入职工编号: ");
	scanf("%d", &new_emp.id);

	/* 检查编号是否已存在 */
	if (check_id_exists(new_emp.id)) {
		printf("编号 %d 已存在，请重新输入！\n", new_emp.id);
		wait_for_enter();
		return;
	}

	/* 输入其他信息 */
	printf("请输入姓名: ");
	scanf("%s", new_emp.name);

	printf("请输入性别: ");
	scanf("%s", new_emp.gender);

	printf("请输入出生年月 \n例:1990-01: \n");
	scanf("%s", new_emp.birth_date);

	printf("请输入参加工作年月\n例:2005-06: \n");
	scanf("%s", new_emp.work_date);

	printf("请输入学历: ");
	scanf("%s", new_emp.education);

	printf("请输入职务: ");
	scanf("%s", new_emp.position);

	printf("请输入住址: ");
	scanf("%s", new_emp.address);

	printf("请输入电话: ");
	scanf("%s", new_emp.phone);

	/* 按姓名字典序找到插入位置 */
	insert_pos = total_count;  /* 默认插在最后 */
	for (i = 0; i < total_count; i++) {
		if (strcmp(new_emp.name, employees[i].name) < 0) {
			insert_pos = i;
			break;
		}
	}

	/* 把插入位置后面的元素都往后移动一位 */
	for (i = total_count; i > insert_pos; i--) {
		employees[i] = employees[i - 1];
	}

	/* 插入新职工 */
	employees[insert_pos] = new_emp;
	total_count++;

	printf("职工信息添加成功！\n");
	wait_for_enter();
}

/* 删除职工 */
void delete_employee(void) {
	int id, index, i;
	char confirm;

	if (total_count == 0) {
		printf("目前没有职工记录！\n");
		wait_for_enter();
		return;
	}

	printf("\n========== 删除职工信息 ==========\n");
	printf("请输入要删除的职工编号: ");
	scanf("%d", &id);

	/* 查找职工 */
	index = find_by_id(id);
	if (index == -1) {
		printf("没有找到编号为 %d 的职工！\n", id);
		wait_for_enter();
		return;
	}

	/* 显示找到的职工信息 */
	printf("\n找到的职工信息：\n");
	show_employee_info(employees[index]);

	/* 确认删除 */
	printf("\n确定要删除这个职工吗？(y/n): ");
	scanf(" %c", &confirm);  /* 注意空格，用来跳过前面的换行符 */

	if (confirm == 'y' || confirm == 'Y') {
		/* 删除：把后面的元素都往前移动一位 */
		for (i = index; i < total_count - 1; i++) {
			employees[i] = employees[i + 1];
		}
		total_count--;
		printf("删除成功！\n");
	} else {
		printf("取消删除。\n");
	}

	wait_for_enter();
}

/* 查询职工 */
void search_employee(void) {
	int choice, id, index;
	char name[NAME_LENGTH];

	if (total_count == 0) {
		printf("目前没有职工记录！\n");
		wait_for_enter();
		return;
	}

	printf("\n========== 查询职工信息 ==========\n");
	printf("1. 按编号查询\n");
	printf("2. 按姓名查询\n");
	printf("请选择查询方式: ");
	scanf("%d", &choice);

	if (choice == 1) {
		printf("请输入职工编号: ");
		scanf("%d", &id);

		index = find_by_id(id);
		if (index == -1) {
			printf("没有找到编号为 %d 的职工！\n", id);
		} else {
			printf("\n查询结果：\n");
			show_employee_info(employees[index]);
		}
	} else if (choice == 2) {
		printf("请输入职工姓名: ");
		scanf("%s", name);

		index = find_by_name(name);
		if (index == -1) {
			printf("没有找到姓名为 %s 的职工！\n", name);
		} else {
			printf("\n查询结果：\n");
			show_employee_info(employees[index]);
		}
	} else {
		printf("选择错误！\n");
	}

	wait_for_enter();
}

/* 修改职工信息 */
void modify_employee(void) {
	int id, index, choice;

	if (total_count == 0) {
		printf("目前没有职工记录！\n");
		wait_for_enter();
		return;
	}

	printf("\n========== 修改职工信息 ==========\n");
	printf("请输入要修改的职工编号: ");
	scanf("%d", &id);

	index = find_by_id(id);
	if (index == -1) {
		printf("没有找到编号为 %d 的职工！\n", id);
		wait_for_enter();
		return;
	}

	printf("\n当前职工信息：\n");
	show_employee_info(employees[index]);

	printf("\n请选择要修改的项目：\n");
	printf("1. 姓名     2. 性别     3. 出生年月\n");
	printf("4. 工作年月 5. 学历     6. 职务\n");
	printf("7. 住址     8. 电话     0. 取消\n");
	printf("请选择: ");
	scanf("%d", &choice);

	switch (choice) {
		case 1:
			printf("请输入新姓名: ");
			scanf("%s", employees[index].name);
			printf("姓名修改成功！\n");
			break;
		case 2:
			printf("请输入新性别: ");
			scanf("%s", employees[index].gender);
			printf("性别修改成功！\n");
			break;
		case 3:
			printf("请输入新出生年月: ");
			scanf("%s", employees[index].birth_date);
			printf("出生年月修改成功！\n");
			break;
		case 4:
			printf("请输入新工作年月: ");
			scanf("%s", employees[index].work_date);
			printf("工作年月修改成功！\n");
			break;
		case 5:
			printf("请输入新学历: ");
			scanf("%s", employees[index].education);
			printf("学历修改成功！\n");
			break;
		case 6:
			printf("请输入新职务: ");
			scanf("%s", employees[index].position);
			printf("职务修改成功！\n");
			break;
		case 7:
			printf("请输入新住址: ");
			scanf("%s", employees[index].address);
			printf("住址修改成功！\n");
			break;
		case 8:
			printf("请输入新电话: ");
			scanf("%s", employees[index].phone);
			printf("电话修改成功！\n");
			break;
		case 0:
			printf("取消修改。\n");
			break;
		default:
			printf("选择错误！\n");
	}

	wait_for_enter();
}

/* 按职工编号排序（从小到大） */
void sort_by_id(void) {
	int i, j;
	struct Employee temp;

	if (total_count <= 1) {
		return;  /* 不需要排序 */
	}

	/* 使用冒泡排序法 */
	for (i = 0; i < total_count - 1; i++) {
		for (j = 0; j < total_count - 1 - i; j++) {
			if (employees[j].id > employees[j + 1].id) {
				/* 交换两个职工的位置 */
				temp = employees[j];
				employees[j] = employees[j + 1];
				employees[j + 1] = temp;
			}
		}
	}
}

/* 按姓名排序（字典序 */
void sort_by_name(void) {
	int i, j;
	struct Employee temp;

	if (total_count <= 1) {
		return;  /* 不需要排序 */
	}

	/* 使用冒泡排序法 */
	for (i = 0; i < total_count - 1; i++) {
		for (j = 0; j < total_count - 1 - i; j++) {
			if (strcmp(employees[j].name, employees[j + 1].name) > 0) {
				/*交换两个职工的位置*/
				temp = employees[j];
				employees[j] = employees[j + 1];
				employees[j + 1] = temp;
			}
		}
	}
}

/* 显示所有职工信息 */
void show_all_employees(void) {
	int i;

	if (total_count == 0) {
		printf("目前没有职工记录！\n");
		wait_for_enter();
		return;
	}

	printf("\n========== 所有职工信息 ==========\n");
	for (i = 0; i < total_count; i++) {
		printf("\n第 %d 个职工：\n", i + 1);
		show_employee_info(employees[i]);
		printf("────────────────────────────\n");
	}

	wait_for_enter();
}

/* 显示单个职工的详细信息 */
void show_employee_info(struct Employee emp) {
	printf("编号：%d\n", emp.id);
	printf("姓名：%s\n", emp.name);
	printf("性别：%s\n", emp.gender);
	printf("出生年月：%s\n", emp.birth_date);
	printf("参加工作年月：%s\n", emp.work_date);
	printf("学历：%s\n", emp.education);
	printf("职务：%s\n", emp.position);
	printf("住址：%s\n", emp.address);
	printf("电话：%s\n", emp.phone);
}

/* 根据编号查找职工，返回数组下标，找不到返回-1 */
int find_by_id(int id) {
	int i;
	for (i = 0; i < total_count; i++) {
		if (employees[i].id == id) {
			return i;  /* 找到了，返回下标 */
		}
	}
	return -1;  /* 没找到 */
}

/* 根据姓名查找职工，返回数组下标，找不到返回-1 */
int find_by_name(char name[]) {
	int i;
	for (i = 0; i < total_count; i++) {
		if (strcmp(employees[i].name, name) == 0) {
			return i;  /* 找到了，返回下标 */
		}
	}
	return -1;  /* 没找到 */
}

/* 检查编号是否已经存在，存在返回1，不存在返回0 */
int check_id_exists(int id) {
	int i;
	for (i = 0; i < total_count; i++) {
		if (employees[i].id == id) {
			return 1;  /* 已存在 */
		}
	}
	return 0;  /* 不存在 */
}

/* 等待用户按回车键 */
void wait_for_enter(void) {
	printf("\n按回车键继续...");
	getchar();  /* 读取前面输入留下的换行符 */
	getchar();  /* 等待用户按回车 */
}
