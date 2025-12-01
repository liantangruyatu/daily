#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <limits.h>
#include <ctype.h>

#define MAX_NODES 20
#define MAX_NAME_LEN 30
#define INF INT_MAX

// 图结构定义
typedef struct {
	char name[MAX_NAME_LEN];    // 地点名称
	int id;                     // 地点ID
} Node;

typedef struct {
	int adj_matrix[MAX_NODES][MAX_NODES];  // 邻接矩阵
	Node nodes[MAX_NODES];                 // 节点数组
	int node_count;                        // 节点数量
} Graph;

// 路径记录结构
typedef struct {
	int path[MAX_NODES];    // 路径数组
	int length;             // 路径长度
	int distance;           // 总距离
} PathResult;

// 全局变量
Graph campus_graph;

// 函数声明
void init_graph();
void clear_screen();
void print_header();
void print_menu();
int add_location(const char *name);
int find_location(const char *name);
void add_path();
void display_locations();
void display_paths();
int dijkstra(int start, int end, PathResult *result);
void query_shortest_path();
void print_path_result(const PathResult *result);
int get_valid_input(char *buffer, int size);
int is_valid_distance(const char *str);
void trim_string(char *str);
void safe_input(char *buffer, int size);

// 初始化图
void init_graph() {
	campus_graph.node_count = 0;
	for (int i = 0; i < MAX_NODES; i++) {
		strcpy(campus_graph.nodes[i].name, "");
		campus_graph.nodes[i].id = -1;
		for (int j = 0; j < MAX_NODES; j++) {
			campus_graph.adj_matrix[i][j] = (i == j) ? 0 : INF;
		}
	}
}

// 清屏函数
void clear_screen() {
#ifdef _WIN32
	system("cls");
#else
	system("clear");
#endif
}

// 打印系统标题
void print_header() {
	printf("\n");
	printf("╔══════════════════════════════════════════════════════════════╗\n");
	printf("║                    校园最短路径导航系统                      ║\n");
	printf("║                  Campus Navigation System                    ║\n");
	printf("╚══════════════════════════════════════════════════════════════╝\n");
	printf("\n");
}

// 打印主菜单
void print_menu() {
	printf("┌──────────────────────────────────────────────────────────────┐\n");
	printf("│                          主菜单                             │\n");
	printf("├──────────────────────────────────────────────────────────────┤\n");
	printf("│  1. 添加校园地点                                            │\n");
	printf("│  2. 添加路径连接                                            │\n");
	printf("│  3. 查看所有地点                                            │\n");
	printf("│  4. 查看所有路径                                            │\n");
	printf("│  5. 查询最短路径                                            │\n");
	printf("│  6. 退出系统                                                │\n");
	printf("└──────────────────────────────────────────────────────────────┘\n");
	printf("\n请选择操作 (1-6): ");
}

// 安全输入函数
void safe_input(char *buffer, int size) {
	if (fgets(buffer, size, stdin) != NULL) {
		// 移除换行符
		size_t len = strlen(buffer);
		if (len > 0 && buffer[len - 1] == '\n') {
			buffer[len - 1] = '\0';
		}
		// 清除剩余输入
		if (len == size - 1 && buffer[len - 1] != '\n') {
			int c;
			while ((c = getchar()) != '\n' && c != EOF);
		}
	}
}

// 字符串去空格
void trim_string(char *str) {
	char *start = str;
	char *end = str + strlen(str) - 1;

	// 去除前导空格
	while (isspace(*start))
		start++;

	// 去除尾随空格
	while (end > start && isspace(*end))
		end--;

	// 移动字符串
	int len = end - start + 1;
	memmove(str, start, len);
	str[len] = '\0';
}

// 验证距离输入
int is_valid_distance(const char *str) {
	if (str == NULL || strlen(str) == 0)
		return 0;

	for (int i = 0; str[i] != '\0'; i++) {
		if (!isdigit(str[i]))
			return 0;
	}

	int distance = atoi(str);
	return distance > 0 && distance < 10000;
}

// 添加地点
int add_location(const char *name) {
	if (campus_graph.node_count >= MAX_NODES) {
		return -1; // 节点数量已满
	}

	// 检查是否已存在
	for (int i = 0; i < campus_graph.node_count; i++) {
		if (strcmp(campus_graph.nodes[i].name, name) == 0) {
			return i; // 已存在，返回现有ID
		}
	}

	// 添加新节点
	int id = campus_graph.node_count;
	strcpy(campus_graph.nodes[id].name, name);
	campus_graph.nodes[id].id = id;
	campus_graph.node_count++;

	return id;
}

// 查找地点
int find_location(const char *name) {
	for (int i = 0; i < campus_graph.node_count; i++) {
		if (strcmp(campus_graph.nodes[i].name, name) == 0) {
			return i;
		}
	}
	return -1;
}

// 添加路径
void add_path() {
	char location1[MAX_NAME_LEN], location2[MAX_NAME_LEN];
	char distance_str[20];
	int distance;

	printf("\n");
	printf("┌──────────────────────────────────────────────────────────────┐\n");
	printf("│                        添加路径连接                          │\n");
	printf("└──────────────────────────────────────────────────────────────┘\n");

	if (campus_graph.node_count < 2) {
		printf("错误：至少需要两个地点才能添加路径\n");
		printf("请先添加更多地点。\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	printf("请输入起始地点: ");
	safe_input(location1, sizeof(location1));
	trim_string(location1);

	if (strlen(location1) == 0) {
		printf("错误：地点名称不能为空\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	printf("请输入目标地点: ");
	safe_input(location2, sizeof(location2));
	trim_string(location2);

	if (strlen(location2) == 0) {
		printf("错误：地点名称不能为空\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	if (strcmp(location1, location2) == 0) {
		printf("错误：起始地点和目标地点不能相同\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	printf("请输入距离 (米): ");
	safe_input(distance_str, sizeof(distance_str));
	trim_string(distance_str);

	if (!is_valid_distance(distance_str)) {
		printf("错误：请输入有效的距离（1-9999米的正整数）\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	distance = atoi(distance_str);

	int id1 = find_location(location1);
	int id2 = find_location(location2);

	if (id1 == -1) {
		printf("错误：地点 '%s' 不存在\n", location1);
		printf("提示：请先添加该地点。\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	if (id2 == -1) {
		printf("错误：地点 '%s' 不存在\n", location2);
		printf("提示：请先添加该地点。\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	// 添加双向路径
	campus_graph.adj_matrix[id1][id2] = distance;
	campus_graph.adj_matrix[id2][id1] = distance;

	printf("成功添加路径：%s ? %s (%d米)\n\n", location1, location2, distance);
	printf("按Enter键继续...");
	getchar();
}

// 显示所有地点
void display_locations() {
	printf("\n");
	printf("┌──────────────────────────────────────────────────────────────┐\n");
	printf("│                        校园地点列表                          │\n");
	printf("└──────────────────────────────────────────────────────────────┘\n");

	if (campus_graph.node_count == 0) {
		printf("暂无地点信息\n");
		printf("提示：请先添加地点\n\n");
	} else {
		printf("当前共有 %d 个地点：\n\n", campus_graph.node_count);
		for (int i = 0; i < campus_graph.node_count; i++) {
			printf("   %d. %s\n", i + 1, campus_graph.nodes[i].name);
		}
		printf("\n");
	}

	printf("按Enter键继续...");
	getchar();
}

// 显示所有路径
void display_paths() {
	printf("\n");
	printf("┌──────────────────────────────────────────────────────────────┐\n");
	printf("│                        路径连接列表                          │\n");
	printf("└──────────────────────────────────────────────────────────────┘\n");

	int path_count = 0;

	for (int i = 0; i < campus_graph.node_count; i++) {
		for (int j = i + 1; j < campus_graph.node_count; j++) {
			if (campus_graph.adj_matrix[i][j] != INF) {
				printf("%s ? %s : %d米\n",
				       campus_graph.nodes[i].name,
				       campus_graph.nodes[j].name,
				       campus_graph.adj_matrix[i][j]);
				path_count++;
			}
		}
	}

	if (path_count == 0) {
		printf("暂无路径连接\n");
		printf("提示：请先添加路径连接。\n");
	} else {
		printf("\n总计 %d 条路径连接\n", path_count);
	}

	printf("\n按Enter键继续...");
	getchar();
}

// Dijkstra算法实现
int dijkstra(int start, int end, PathResult *result) {
	if (start < 0 || start >= campus_graph.node_count ||
	        end < 0 || end >= campus_graph.node_count) {
		return 0;
	}

	int dist[MAX_NODES];        // 最短距离数组
	int visited[MAX_NODES];     // 访问标记数组
	int parent[MAX_NODES];      // 前驱节点数组

	// 初始化
	for (int i = 0; i < campus_graph.node_count; i++) {
		dist[i] = INF;
		visited[i] = 0;
		parent[i] = -1;
	}

	dist[start] = 0;

	// Dijkstra主循环
	for (int count = 0; count < campus_graph.node_count - 1; count++) {
		int u = -1;

		// 找到未访问节点中距离最小的节点
		for (int i = 0; i < campus_graph.node_count; i++) {
			if (!visited[i] && (u == -1 || dist[i] < dist[u])) {
				u = i;
			}
		}

		if (u == -1 || dist[u] == INF)
			break;

		visited[u] = 1;

		// 更新相邻节点的距离
		for (int v = 0; v < campus_graph.node_count; v++) {
			if (!visited[v] && campus_graph.adj_matrix[u][v] != INF) {
				int new_dist = dist[u] + campus_graph.adj_matrix[u][v];
				if (new_dist < dist[v]) {
					dist[v] = new_dist;
					parent[v] = u;
				}
			}
		}
	}

	// 检查是否存在路径
	if (dist[end] == INF) {
		return 0; // 无路径
	}

	// 构造路径
	int path[MAX_NODES];
	int path_len = 0;
	int current = end;

	while (current != -1) {
		path[path_len++] = current;
		current = parent[current];
	}

	// 反转路径
	for (int i = 0; i < path_len; i++) {
		result->path[i] = path[path_len - 1 - i];
	}

	result->length = path_len;
	result->distance = dist[end];

	return 1; // 找到路径
}

// 打印路径结果
void print_path_result(const PathResult *result) {
	printf("最短路径：");

	for (int i = 0; i < result->length; i++) {
		printf("%s", campus_graph.nodes[result->path[i]].name);
		if (i < result->length - 1) {
			printf(" → ");
		}
	}

	printf("\n总距离：%d 米\n", result->distance);

	if (result->length > 2) {
		printf("?详细路线：\n");
		for (int i = 0; i < result->length - 1; i++) {
			int from = result->path[i];
			int to = result->path[i + 1];
			int segment_distance = campus_graph.adj_matrix[from][to];
			printf("   %d. 从 %s 到 %s：%d 米\n",
			       i + 1,
			       campus_graph.nodes[from].name,
			       campus_graph.nodes[to].name,
			       segment_distance);
		}
	}
}

// 查询最短路径
void query_shortest_path() {
	char start_name[MAX_NAME_LEN], end_name[MAX_NAME_LEN];

	printf("\n");
	printf("┌──────────────────────────────────────────────────────────────┐\n");
	printf("│                        查询最短路径                          │\n");
	printf("└──────────────────────────────────────────────────────────────┘\n");

	if (campus_graph.node_count < 2) {
		printf("错误：至少需要两个地点才能查询路径\n");
		printf("请先添加更多地点和路径连接。\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	printf("请输入起始地点: ");
	safe_input(start_name, sizeof(start_name));
	trim_string(start_name);

	if (strlen(start_name) == 0) {
		printf("错误：起始地点不能为空\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	printf("请输入目标地点: ");
	safe_input(end_name, sizeof(end_name));
	trim_string(end_name);

	if (strlen(end_name) == 0) {
		printf("错误：目标地点不能为空\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	if (strcmp(start_name, end_name) == 0) {
		printf("错误：起始地点和目标地点不能相同\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	int start_id = find_location(start_name);
	int end_id = find_location(end_name);

	if (start_id == -1) {
		printf("错误：起始地点 '%s' 不存在\n", start_name);
		printf("提示：请检查地点名称是否正确。\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	if (end_id == -1) {
		printf("错误：目标地点 '%s' 不存在\n", end_name);
		printf("提示：请检查地点名称是否正确。\n\n");
		printf("按Enter键继续...");
		getchar();
		return;
	}

	PathResult result;

	printf("\n正在计算最短路径...\n\n");

	if (dijkstra(start_id, end_id, &result)) {
		printf("查询成功！\n\n");
		print_path_result(&result);
	} else {
		printf("未找到从 '%s' 到 '%s' 的路径！\n", start_name, end_name);
		printf("提示：请检查两地点之间是否存在连接路径。\n");
	}

	printf("\n按Enter键继续...");
	getchar();
}

// 获取有效输入
int get_valid_input(char *buffer, int size) {
	safe_input(buffer, size);
	trim_string(buffer);
	return strlen(buffer) > 0;
}

// 主函数
int main() {
	char choice[10];
	char location_name[MAX_NAME_LEN];

	// 初始化图
	init_graph();

	// 预设一些校园地点和路径用于演示
	add_location("图书馆");
	add_location("教学楼A");
	add_location("教学楼B");
	add_location("食堂");
	add_location("宿舍楼1");
	add_location("宿舍楼2");
	add_location("体育馆");
	add_location("校门");

	// 预设路径
	campus_graph.adj_matrix[0][1] = 200;  // 图书馆 - 教学楼A
	campus_graph.adj_matrix[1][0] = 200;
	campus_graph.adj_matrix[1][2] = 150;  // 教学楼A - 教学楼B
	campus_graph.adj_matrix[2][1] = 150;
	campus_graph.adj_matrix[1][3] = 300;  // 教学楼A - 食堂
	campus_graph.adj_matrix[3][1] = 300;
	campus_graph.adj_matrix[3][4] = 250;  // 食堂 - 宿舍楼1
	campus_graph.adj_matrix[4][3] = 250;
	campus_graph.adj_matrix[4][5] = 100;  // 宿舍楼1 - 宿舍楼2
	campus_graph.adj_matrix[5][4] = 100;
	campus_graph.adj_matrix[2][6] = 400;  // 教学楼B - 体育馆
	campus_graph.adj_matrix[6][2] = 400;
	campus_graph.adj_matrix[0][7] = 500;  // 图书馆 - 校门
	campus_graph.adj_matrix[7][0] = 500;

	while (1) {
		clear_screen();
		print_header();
		print_menu();

		safe_input(choice, sizeof(choice));
		trim_string(choice);

		if (strlen(choice) != 1) {
			printf("\n错误：请输入1-6之间的数字\n\n");
			printf("按Enter键继续...");
			getchar();
			continue;
		}

		switch (choice[0]) {
			case '1':
				printf("\n");
				printf("┌──────────────────────────────────────────────────────────────┐\n");
				printf("│                        添加校园地点                          │\n");
				printf("└──────────────────────────────────────────────────────────────┘\n");

				if (campus_graph.node_count >= MAX_NODES) {
					printf(" 错误：地点数量已达上限（%d个）\n\n", MAX_NODES);
					printf("按Enter键继续...");
					getchar();
					break;
				}

				printf("请输入地点名称: ");
				safe_input(location_name, sizeof(location_name));
				trim_string(location_name);

				if (strlen(location_name) == 0) {
					printf("地点名称不能为空\n\n");
					printf("按Enter键继续...");
					getchar();
					break;
				}

				if (find_location(location_name) != -1) {
					printf("地点 '%s' 已存在\n\n", location_name);
					printf("按Enter键继续...");
					getchar();
					break;
				}

				if (add_location(location_name) != -1) {
					printf("成功添加地点：%s\n\n", location_name);
				} else {
					printf("添加地点失败！\n\n");
				}

				printf("按Enter键继续...");
				getchar();
				break;

			case '2':
				add_path();
				break;

			case '3':
				display_locations();
				break;

			case '4':
				display_paths();
				break;

			case '5':
				query_shortest_path();
				break;

			case '6':
				printf("\n");
				printf("┌──────────────────────────────────────────────────────────────┐\n");
				printf("│                        感谢使用！                            │\n");
				printf("│                  校园最短路径导航系统                        │\n");
				printf("│                      程序已退出                             │\n");
				printf("└──────────────────────────────────────────────────────────────┘\n");
				printf("\n");
				return 0;

			default:
				printf("\n? 错误：请输入1-6之间的数字！\n\n");
				printf("按Enter键继续...");
				getchar();
				break;
		}
	}

	return 0;
}