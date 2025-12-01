#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>  // 添加bool类型支持
#define STF stf[i].num,stf[i].name,stf[i].sex,stf[i].age,stf[i].qua,stf[i].sal,stf[i].addr,stf[i].phone
#define LEN sizeof(struct staff)
#define STAFF_MAX 99

struct staff {
	int num;			//编号
	char name[9];		//姓名
	char sex[3];		//性别
	int age;			//年龄
	char qua[9];		//学历
	float sal;			//工资
	char addr[99];		//地址
	long long phone;
} stf[99];

int staff_count = 0;  // 全局变量记录当前职工数量

void menu();			//菜单
void in();				//录入
void _delete();			//删除
void search();			//查询
void modify();			//修改
void ranking();			//排序
void browse();			//浏览
int binary_search(const struct staff *staff, int size, int num);
void load_data();       // 加载数据
void save_data();       // 保存数据

int main() {
	int select;
	system("color b1");
	load_data();  // 程序启动时加载数据
	while (true) {
		system("cls");
		menu();
		scanf("%d", &select);
		switch (select) {
			case 1:
				in();
				break;
			case 2:
				_delete();
				break;
			case 3:
				search();
				break;
			case 4:
				modify();
				break;
			case 5:
				ranking();
				browse();
				break;
			case 6:
				browse();
				break;
			case 0:
				exit(0);
				break;
			default:
				printf("输入错误，请重新选择！\n");
				system("pause");
				break;
		}
	}
	return 0;
}

void menu() {
	puts("\t*欢迎使用职工信息管理系统*");
	puts("\t*请输入需要使用的功能编号*\n");
	puts("\t==========================");
	puts("\t1.职工信息录入");
	puts("\t2.职工信息删除");
	puts("\t3.职工信息查询");
	puts("\t4.职工信息修改");
	puts("\t5.职工信息排序");
	puts("\t6.职工信息浏览");
	puts("\t0.退出");
	puts("\t==========================");
}

// 加载数据函数
void load_data() {
	FILE *fp;
	staff_count = 0;
	if ((fp = fopen("a.txt", "rb")) == NULL) {
		return;  // 文件不存在时返回，不报错
	}
	while (!feof(fp) && staff_count < STAFF_MAX) {
		if (fread(&stf[staff_count], LEN, 1, fp) == 1) {
			staff_count++;
		}
	}
	fclose(fp);
}

// 保存数据函数
void save_data() {
	FILE *fp;
	if ((fp = fopen("a.txt", "wb")) == NULL) {
		puts("保存文件失败！");
		return;
	}
	fwrite(stf, LEN, staff_count, fp);
	fclose(fp);
}

//二分查找函数，用于查找职工编号插入位置
int binary_search(const struct staff *staff, int size, int num) {
	int left = 0, right = size - 1, mid;
	while (left <= right) {
		mid = (left + right) / 2;
		if (staff[mid].num == num) {
			return -1;  // 找到重复编号，返回-1
		} else if (staff[mid].num < num) {
			left = mid + 1;
		} else {
			right = mid - 1;
		}
	}
	return left;  // 返回插入位置
}

void in() {
	struct staff new_staff;

	if (staff_count >= STAFF_MAX) {
		puts("职工信息已达上限，无法添加！");
		system("pause");
		return;
	}

	puts("职工号：");
	scanf("%d", &new_staff.num);

	// 检查编号是否重复
	int pos = binary_search(stf, staff_count, new_staff.num);
	if (pos == -1) {
		puts("职工号已存在，请重新输入！");
		system("pause");
		return;
	}

	puts("姓名：");
	scanf("%s", new_staff.name);
	puts("性别：");
	scanf("%s", new_staff.sex);
	puts("年龄：");
	scanf("%d", &new_staff.age);
	puts("学历：");
	scanf("%s", new_staff.qua);
	puts("工资：");
	scanf("%f", &new_staff.sal);
	puts("住址：");
	scanf("%s", new_staff.addr);
	puts("电话：");
	scanf("%lld", &new_staff.phone);

	// 插入新职工信息到正确位置
	for (int i = staff_count; i > pos; i--) {
		stf[i] = stf[i - 1];
	}
	stf[pos] = new_staff;
	staff_count++;

	save_data();
	puts("录入成功！");
	system("pause");
}

void _delete() {
	if (staff_count == 0) {
		puts("无职工信息！");
		system("pause");
		return;
	}

	browse();
	char dx[99];
	puts("输入删除的职工号或者姓名：");
	scanf("%s", dx);

	bool found = false;
	for (int i = 0; i < staff_count; i++) {
		if (atoi(dx) == stf[i].num || strcmp(dx, stf[i].name) == 0) {
			// 删除找到的职工信息
			for (int j = i; j < staff_count - 1; j++) {  // 修复循环变量错误
				stf[j] = stf[j + 1];
			}
			staff_count--;
			found = true;
			puts("删除成功！");
			break;  // 找到后退出循环
		}
	}

	if (!found) {
		puts("未找到该职工信息！");
	} else {
		save_data();
	}
	system("pause");
}

void search() {
	if (staff_count == 0) {
		puts("无职工信息！");
		system("pause");
		return;
	}

	char dx[99];
	puts("输入查找条件：");
	scanf("%s", dx);

	puts("职工号   姓名             性别 年龄 学历  工资     住址               电话");
	bool found = false;
	for (int i = 0; i < staff_count; i++) {
		if (atoi(dx) == stf[i].num || strcmp(dx, stf[i].name) == 0 || strcmp(dx, stf[i].sex) == 0
		        || atoi(dx) == stf[i].age || strcmp(dx, stf[i].qua) == 0 || (int)stf[i].sal == atoi(dx)
		        || strcmp(dx, stf[i].addr) == 0 || stf[i].phone == atoll(dx)) {  // 修复电话号码比较
			printf("%-8d %-15s %-4s %-4d %-6s %-8.2f %-18s %lld\n", STF);
			found = true;
		}
	}

	if (!found) {
		puts("未找到匹配的职工信息！");
	}
	system("pause");
}

void ranking() {
	if (staff_count == 0) {
		puts("无职工信息！");
		system("pause");
		return;
	}

	struct staff temp;
	// 按职工号排序（冒泡排序）
	for (int i = 0; i < staff_count - 1; i++) {
		for (int j = 0; j < staff_count - 1 - i; j++) {
			if (stf[j].num > stf[j + 1].num) {
				temp = stf[j];
				stf[j] = stf[j + 1];
				stf[j + 1] = temp;
			}
		}
	}
	save_data();
	puts("排序完成！");
}

void modify() {
	if (staff_count == 0) {
		puts("无职工信息！");
		system("pause");
		return;
	}

	char dx[99];
	puts("输入修改的职工号：");
	scanf("%s", dx);

	bool found = false;
	for (int i = 0; i < staff_count; i++) {
		if (atoi(dx) == stf[i].num) {
			found = true;
			puts("你要修改什么：");
			puts("1.职工号 2.姓名 3.性别 4.年龄 5.学历 6.工资 7.住址 8.电话");
			int choice;
			scanf("%d", &choice);
			puts("请输入修改后的数据：");

			switch (choice) {
				case 1:
					scanf("%d", &stf[i].num);
					break;
				case 2:
					scanf("%s", stf[i].name);
					break;
				case 3:
					scanf("%s", stf[i].sex);
					break;
				case 4:
					scanf("%d", &stf[i].age);
					break;
				case 5:
					scanf("%s", stf[i].qua);
					break;
				case 6:
					scanf("%f", &stf[i].sal);  // 修复：原来错误地使用了name
					break;
				case 7:
					scanf("%s", stf[i].addr);
					break;
				case 8:
					scanf("%lld", &stf[i].phone);
					break;
				default:
					puts("输入错误！");
					system("pause");
					return;
			}
			save_data();
			puts("修改成功！");
			break;
		}
	}

	if (!found) {
		puts("未找到该职工号！");
	}
	system("pause");
}

void browse() {
	if (staff_count == 0) {
		puts("无职工信息！");
		system("pause");
		return;
	}

	puts("职工号   姓名            性别 年龄 学历   工资     住址               电话");
	for (int i = 0; i < staff_count; i++) {
		printf("%-8d %-15s %-4s %-4d %-6s %-8.2f %-18s %lld\n", STF);
	}
	system("pause");
}