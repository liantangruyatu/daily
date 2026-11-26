#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <limits.h>
#include <time.h>
#include <math.h>

// ==================== 数据结构定义 ====================

#define MAX_CITIES 50        // 最大城市数量
#define INF INT_MAX          // 无穷大
#define MAX_NAME 30          // 城市名称最大长度
#define MAX_ROUTES 200       // 最大路线数量

// 城市（站点）结构
typedef struct {
    int id;                  // 城市ID
    char name[MAX_NAME];     // 城市名称
    int x, y;               // 地图坐标（用于可视化）
    int group;              // 配送区域分组（并查集）
} City;

// 边（路线）结构
typedef struct {
    int id;                 // 路线编号
    int src;                // 起点城市ID
    int dest;               // 终点城市ID
    int weight;             // 权重（距离或花费）
    int is_congested;       // 是否拥堵
} Edge;

// 图结构
typedef struct {
    int matrix[MAX_CITIES][MAX_CITIES];  // 邻接矩阵
    int city_count;                      // 城市数量
    City cities[MAX_CITIES];             // 城市列表
    Edge edges[MAX_ROUTES];              // 边列表
    int edge_count;                      // 边的数量
} Graph;

// 并查集结构
typedef struct {
    int parent[MAX_CITIES];
    int rank[MAX_CITIES];
} UnionFind;

// 最小堆结构（用于Prim算法）
typedef struct {
    int vertex;
    int key;
} MinHeapNode;

typedef struct {
    MinHeapNode nodes[MAX_CITIES];
    int size;
    int positions[MAX_CITIES];
} MinHeap;

// 最小生成树边
typedef struct {
    int src;
    int dest;
    int weight;
} MSTEdge;

// 路线结果
typedef struct {
    int path[MAX_CITIES];
    int path_length;
    int total_weight;
} Route;

// ==================== 全局变量 ====================
Graph* graph = NULL;
MSTEdge mst_edges[MAX_CITIES - 1];
int mst_edge_count = 0;
int current_mst_weight = 0;

// ==================== 基础工具函数 ====================

// 清屏函数
void clear_screen() {
    #ifdef _WIN32
        system("cls");
    #else
        system("clear");
    #endif
}

// 暂停等待
void pause_screen() {
    printf("\n按Enter键继续...");
    while(getchar() != '\n');
    getchar();
}

// 获取当前时间字符串
void get_time_string(char* buffer) {
    time_t now = time(NULL);
    strftime(buffer, 30, "%Y-%m-%d %H:%M:%S", localtime(&now));
}

// ==================== 图的操作 ====================

// 初始化图
Graph* init_graph() {
    int i, j;
    Graph* g = (Graph*)malloc(sizeof(Graph));
    g->city_count = 0;
    g->edge_count = 0;
    
    // 初始化邻接矩阵
    for (i = 0; i < MAX_CITIES; i++) {
        for (j = 0; j < MAX_CITIES; j++) {
            g->matrix[i][j] = (i == j) ? 0 : INF;
        }
    }
    
    return g;
}

// 添加城市
int add_city(Graph* g, const char* name, int x, int y) {
    int id;
    if (g->city_count >= MAX_CITIES) {
        printf("错误：已达到最大城市数量！\n");
        return -1;
    }
    
    id = g->city_count;
    g->cities[id].id = id;
    strcpy(g->cities[id].name, name);
    g->cities[id].x = x;
    g->cities[id].y = y;
    g->cities[id].group = id;
    g->city_count++;
    
    printf("成功添加城市：%s (ID: %d)\n", name, id);
    return id;
}

// 删除城市
int remove_city(Graph* g, int city_id) {
    int i;
    if (city_id < 0 || city_id >= g->city_count) {
        printf("错误：无效的城市ID！\n");
        return -1;
    }
    
    // 删除与该城市相关的所有边
    for (i = 0; i < g->edge_count; i++) {
        if (g->edges[i].src == city_id || g->edges[i].dest == city_id) {
            // 将最后一条边移到当前位置
            g->edges[i] = g->edges[g->edge_count - 1];
            g->edge_count--;
            i--;
        }
    }
    
    // 删除邻接矩阵中的相关数据
    for (i = 0; i < g->city_count; i++) {
        g->matrix[city_id][i] = INF;
        g->matrix[i][city_id] = INF;
    }
    
    // 将最后一个城市移到被删除位置
    {
        int last_id = g->city_count - 1;
        if (city_id != last_id) {
            // 移动城市数据
            g->cities[city_id] = g->cities[last_id];
            g->cities[city_id].id = city_id;
            
            // 更新邻接矩阵
            for (i = 0; i < g->city_count; i++) {
                g->matrix[city_id][i] = g->matrix[last_id][i];
                g->matrix[i][city_id] = g->matrix[i][last_id];
            }
            
            // 更新边信息
            for (i = 0; i < g->edge_count; i++) {
                if (g->edges[i].src == last_id) g->edges[i].src = city_id;
                if (g->edges[i].dest == last_id) g->edges[i].dest = city_id;
            }
        }
    }
    
    g->city_count--;
    printf("成功删除城市：%s\n", g->cities[city_id].name);
    return 0;
}

// 添加路线
int add_route(Graph* g, int src, int dest, int weight) {
    if (src < 0 || src >= g->city_count || 
        dest < 0 || dest >= g->city_count) {
        printf("错误：无效的城市ID！\n");
        return -1;
    }
    
    if (src == dest) {
        printf("错误：不能添加自环！\n");
        return -1;
    }
    
    if (g->edge_count >= MAX_ROUTES) {
        printf("错误：已达到最大路线数量！\n");
        return -1;
    }
    
    // 添加到邻接矩阵
    g->matrix[src][dest] = weight;
    g->matrix[dest][src] = weight;
    
    // 添加到边列表
    g->edges[g->edge_count].id = g->edge_count + 1;  // 路线编号从1开始
    g->edges[g->edge_count].src = src;
    g->edges[g->edge_count].dest = dest;
    g->edges[g->edge_count].weight = weight;
    g->edges[g->edge_count].is_congested = 0;
    g->edge_count++;
    
    printf("成功添加路线：%s -> %s (权重: %d)\n", 
           g->cities[src].name, g->cities[dest].name, weight);
    return 0;
}

// 删除路线（通过路线编号）
int remove_route_by_id(Graph* g, int route_id) {
    int i;
    int edge_index = -1;
    
    // 查找路线编号对应的边索引
    for (i = 0; i < g->edge_count; i++) {
        if (g->edges[i].id == route_id) {
            edge_index = i;
            break;
        }
    }
    
    if (edge_index == -1) {
        printf("错误：无效的路线编号！\n");
        return -1;
    }
    
    int src = g->edges[edge_index].src;
    int dest = g->edges[edge_index].dest;
    
    // 从邻接矩阵中删除
    g->matrix[src][dest] = INF;
    g->matrix[dest][src] = INF;
    
    printf("成功删除路线 %d：%s <-> %s\n", 
           route_id,
           g->cities[src].name, 
           g->cities[dest].name);
    
    // 从边列表中移除
    g->edges[edge_index] = g->edges[g->edge_count - 1];
    g->edge_count--;
    
    return 0;
}

// 删除路线（通过城市ID）
int remove_route(Graph* g, int src, int dest) {
    int i;
    if (src < 0 || src >= g->city_count || 
        dest < 0 || dest >= g->city_count) {
        printf("错误：无效的城市ID！\n");
        return -1;
    }
    
    g->matrix[src][dest] = INF;
    g->matrix[dest][src] = INF;
    
    // 从边列表中移除
    for (i = 0; i < g->edge_count; i++) {
        if ((g->edges[i].src == src && g->edges[i].dest == dest) ||
            (g->edges[i].src == dest && g->edges[i].dest == src)) {
            int route_id = g->edges[i].id;
            g->edges[i] = g->edges[g->edge_count - 1];
            g->edge_count--;
            printf("成功删除路线 %d：%s <-> %s\n", 
                   route_id,
                   g->cities[src].name, 
                   g->cities[dest].name);
            return 0;
        }
    }
    
    printf("未找到该路线！\n");
    return -1;
}

// 模拟路况拥堵
void simulate_congestion(Graph* g) {
    int i;
    int congested_count = 0;
    srand((unsigned)time(NULL));
    
    for (i = 0; i < g->edge_count; i++) {
        // 30%概率发生拥堵
        if (rand() % 100 < 30) {
            double factor;
            int new_weight;
            g->edges[i].is_congested = 1;
            // 增加权重（拥堵系数1.5-2.5）
            factor = 1.5 + (rand() % 100) / 100.0;
            new_weight = (int)(g->edges[i].weight * factor);
            g->matrix[g->edges[i].src][g->edges[i].dest] = new_weight;
            g->matrix[g->edges[i].dest][g->edges[i].src] = new_weight;
            congested_count++;
        } else {
            g->edges[i].is_congested = 0;
            g->matrix[g->edges[i].src][g->edges[i].dest] = g->edges[i].weight;
            g->matrix[g->edges[i].dest][g->edges[i].src] = g->edges[i].weight;
        }
    }
    
    printf("路况模拟完成：%d条路线出现拥堵\n", congested_count);
}

// ==================== 并查集操作 ====================

// 初始化并查集
void uf_init(UnionFind* uf, int n) {
    int i;
    for (i = 0; i < n; i++) {
        uf->parent[i] = i;
        uf->rank[i] = 0;
    }
}

// 查找（路径压缩）
int uf_find(UnionFind* uf, int x) {
    if (uf->parent[x] != x) {
        uf->parent[x] = uf_find(uf, uf->parent[x]);
    }
    return uf->parent[x];
}

// 合并（按秩合并）
void uf_union(UnionFind* uf, int x, int y) {
    int root_x = uf_find(uf, x);
    int root_y = uf_find(uf, y);
    
    if (root_x == root_y) return;
    
    if (uf->rank[root_x] < uf->rank[root_y]) {
        uf->parent[root_x] = root_y;
    } else if (uf->rank[root_x] > uf->rank[root_y]) {
        uf->parent[root_y] = root_x;
    } else {
        uf->parent[root_y] = root_x;
        uf->rank[root_x]++;
    }
}

// ==================== 排序算法（用于Kruskal） ====================

// 快速排序（对边按权重排序）
void quick_sort_edges(Edge* edges, int left, int right) {
    int i, j;
    Edge pivot;
    
    if (left >= right) return;
    
    i = left;
    j = right;
    pivot = edges[left];
    
    while (i < j) {
        while (i < j && edges[j].weight >= pivot.weight) j--;
        if (i < j) {
            edges[i] = edges[j];
            i++;
        }
        
        while (i < j && edges[i].weight <= pivot.weight) i++;
        if (i < j) {
            edges[j] = edges[i];
            j--;
        }
    }
    
    edges[i] = pivot;
    quick_sort_edges(edges, left, i - 1);
    quick_sort_edges(edges, i + 1, right);
}

// ==================== 最小堆操作（用于Prim） ====================

void min_heap_init(MinHeap* heap, int n) {
    int i;
    heap->size = n;
    for (i = 0; i < n; i++) {
        heap->nodes[i].vertex = i;
        heap->nodes[i].key = INF;
        heap->positions[i] = i;
    }
}

void min_heap_swap_nodes(MinHeap* heap, int a, int b) {
    MinHeapNode temp = heap->nodes[a];
    heap->nodes[a] = heap->nodes[b];
    heap->nodes[b] = temp;
    
    heap->positions[heap->nodes[a].vertex] = a;
    heap->positions[heap->nodes[b].vertex] = b;
}

void min_heap_heapify(MinHeap* heap, int idx) {
    int smallest = idx;
    int left = 2 * idx + 1;
    int right = 2 * idx + 2;
    
    if (left < heap->size && 
        heap->nodes[left].key < heap->nodes[smallest].key)
        smallest = left;
    
    if (right < heap->size && 
        heap->nodes[right].key < heap->nodes[smallest].key)
        smallest = right;
    
    if (smallest != idx) {
        min_heap_swap_nodes(heap, smallest, idx);
        min_heap_heapify(heap, smallest);
    }
}

MinHeapNode min_heap_extract_min(MinHeap* heap) {
    MinHeapNode root = heap->nodes[0];
    MinHeapNode last = heap->nodes[heap->size - 1];
    heap->nodes[0] = last;
    heap->positions[last.vertex] = 0;
    heap->size--;
    min_heap_heapify(heap, 0);
    return root;
}

void min_heap_decrease_key(MinHeap* heap, int vertex, int key) {
    int i = heap->positions[vertex];
    heap->nodes[i].key = key;
    
    while (i && heap->nodes[i].key < heap->nodes[(i - 1) / 2].key) {
        min_heap_swap_nodes(heap, i, (i - 1) / 2);
        i = (i - 1) / 2;
    }
}

// ==================== 最小生成树算法 ====================

// Prim算法
void prim_mst(Graph* g) {
    int parent[MAX_CITIES];
    MinHeap heap;
    int u, v;
    
    if (g->city_count == 0) {
        printf("没有城市，无法计算最小生成树！\n");
        return;
    }
    
    min_heap_init(&heap, g->city_count);
    
    // 从第一个城市开始
    min_heap_decrease_key(&heap, 0, 0);
    parent[0] = -1;
    
    mst_edge_count = 0;
    current_mst_weight = 0;
    
    while (heap.size > 0) {
        MinHeapNode node = min_heap_extract_min(&heap);
        u = node.vertex;
        
        if (parent[u] != -1) {
            mst_edges[mst_edge_count].src = parent[u];
            mst_edges[mst_edge_count].dest = u;
            mst_edges[mst_edge_count].weight = 
                g->matrix[u][parent[u]];
            current_mst_weight += mst_edges[mst_edge_count].weight;
            mst_edge_count++;
        }
        
        for (v = 0; v < g->city_count; v++) {
            if (g->matrix[u][v] != INF && g->matrix[u][v] != 0) {
                int pos = heap.positions[v];
                if (pos < heap.size && g->matrix[u][v] < heap.nodes[pos].key) {
                    parent[v] = u;
                    min_heap_decrease_key(&heap, v, g->matrix[u][v]);
                }
            }
        }
    }
    
    printf("Prim算法完成：找到%d条边，总权重：%d\n", 
           mst_edge_count, current_mst_weight);
}

// Kruskal算法
void kruskal_mst(Graph* g) {
    Edge edges[MAX_ROUTES];
    int edge_num = 0;
    int i;
    UnionFind uf;
    
    if (g->city_count == 0) {
        printf("没有城市，无法计算最小生成树！\n");
        return;
    }
    
    // 复制所有边
    for (i = 0; i < g->edge_count; i++) {
        edges[edge_num++] = g->edges[i];
    }
    
    // 按权重排序
    quick_sort_edges(edges, 0, edge_num - 1);
    
    uf_init(&uf, g->city_count);
    
    mst_edge_count = 0;
    current_mst_weight = 0;
    
    for (i = 0; i < edge_num && mst_edge_count < g->city_count - 1; i++) {
        int src = edges[i].src;
        int dest = edges[i].dest;
        
        if (uf_find(&uf, src) != uf_find(&uf, dest)) {
            mst_edges[mst_edge_count].src = src;
            mst_edges[mst_edge_count].dest = dest;
            mst_edges[mst_edge_count].weight = edges[i].weight;
            current_mst_weight += edges[i].weight;
            mst_edge_count++;
            
            uf_union(&uf, src, dest);
        }
    }
    
    printf("Kruskal算法完成：找到%d条边，总权重：%d\n", 
           mst_edge_count, current_mst_weight);
}

// ==================== 配送区域划分 ====================

// 使用并查集划分配送区域
void divide_delivery_areas(Graph* g, int max_distance) {
    int i, j;
    int group_count[MAX_CITIES];
    UnionFind uf;
    
    if (g->city_count == 0) {
        printf("没有城市，无法划分配送区域！\n");
        return;
    }
    
    uf_init(&uf, g->city_count);
    
    // 根据城市间距离合并配送区域
    for (i = 0; i < g->city_count; i++) {
        for (j = i + 1; j < g->city_count; j++) {
            if (g->matrix[i][j] != INF && g->matrix[i][j] <= max_distance) {
                uf_union(&uf, i, j);
            }
        }
    }
    
    // 更新城市分组
    for (i = 0; i < g->city_count; i++) {
        g->cities[i].group = uf_find(&uf, i);
    }
    
    // 初始化统计数组
    for (i = 0; i < MAX_CITIES; i++) {
        group_count[i] = 0;
    }
    
    // 统计每个组的城市数量
    for (i = 0; i < g->city_count; i++) {
        group_count[g->cities[i].group]++;
    }
    
    printf("\n===== 配送区域划分结果 =====\n");
    printf("划分标准：最大配送距离 %d\n\n", max_distance);
    
    for (i = 0; i < g->city_count; i++) {
        if (group_count[g->cities[i].group] > 0) {
            printf("配送区域 %d（%d个站点）：\n", 
                   g->cities[i].group + 1, 
                   group_count[g->cities[i].group]);
            
            for (j = 0; j < g->city_count; j++) {
                if (g->cities[j].group == g->cities[i].group) {
                    printf("  - %s (坐标: %d,%d)\n", 
                           g->cities[j].name, 
                           g->cities[j].x, 
                           g->cities[j].y);
                }
            }
            
            group_count[g->cities[i].group] = 0; // 标记已显示
            printf("\n");
        }
    }
}

// ==================== 最短路径算法 ====================

// Dijkstra算法（用于提供备选路线）
void dijkstra(Graph* g, int src, int dest, Route* routes, int* route_count) {
    int dist[MAX_CITIES];
    int visited[MAX_CITIES];
    int parent[MAX_CITIES];
    int i, count, u, v;
    
    for (i = 0; i < g->city_count; i++) {
        dist[i] = INF;
        visited[i] = 0;
        parent[i] = -1;
    }
    
    dist[src] = 0;
    
    for (count = 0; count < g->city_count; count++) {
        int min_dist = INF;
        u = -1;
        
        for (i = 0; i < g->city_count; i++) {
            if (!visited[i] && dist[i] < min_dist) {
                min_dist = dist[i];
                u = i;
            }
        }
        
        if (u == -1) break;
        visited[u] = 1;
        
        if (u == dest) break;
        
        for (v = 0; v < g->city_count; v++) {
            if (!visited[v] && g->matrix[u][v] != INF && 
                dist[u] + g->matrix[u][v] < dist[v]) {
                dist[v] = dist[u] + g->matrix[u][v];
                parent[v] = u;
            }
        }
    }
    
    // 存储最短路径
    if (dist[dest] != INF) {
        Route* route = &routes[*route_count];
        int current, temp_path[MAX_CITIES];
        
        route->total_weight = dist[dest];
        
        // 回溯路径
        current = dest;
        route->path_length = 0;
        
        while (current != -1) {
            temp_path[route->path_length++] = current;
            current = parent[current];
        }
        
        // 反转路径
        for (i = 0; i < route->path_length; i++) {
            route->path[i] = temp_path[route->path_length - 1 - i];
        }
        
        (*route_count)++;
    }
}

// ==================== 可视化函数 ====================

// 显示地图
void display_map(Graph* g) {
    char map[20][40];
    int i, j;
    
    printf("\n╔════════════════════════════════════════════╗\n");
    printf("║           快递配送网络地图                ║\n");
    printf("╠════════════════════════════════════════════╣\n");
    
    // 创建简单的ASCII地图
    for (i = 0; i < 20; i++) {
        for (j = 0; j < 40; j++) {
            map[i][j] = ' ';
        }
    }
    
    // 在城市位置标记
    for (i = 0; i < g->city_count; i++) {
        int row = g->cities[i].y * 19 / 100;
        int col = g->cities[i].x * 39 / 100;
        
        if (row >= 0 && row < 20 && col >= 0 && col < 40) {
            map[row][col] = 'C'; // C表示城市
        }
    }
    
    // 绘制连接线（简化）
    for (i = 0; i < g->city_count; i++) {
        for (j = i + 1; j < g->city_count; j++) {
            if (g->matrix[i][j] != INF && g->matrix[i][j] != 0) {
                int x1 = g->cities[i].x * 39 / 100;
                int y1 = g->cities[i].y * 19 / 100;
                int x2 = g->cities[j].x * 39 / 100;
                int y2 = g->cities[j].y * 19 / 100;
                
                // 简化的Bresenham画线算法
                int dx = abs(x2 - x1);
                int dy = abs(y2 - y1);
                int sx = (x1 < x2) ? 1 : -1;
                int sy = (y1 < y2) ? 1 : -1;
                int err = dx - dy;
                int x = x1, y = y1;
                
                while (x != x2 || y != y2) {
                    if (x >= 0 && x < 40 && y >= 0 && y < 20) {
                        if (map[y][x] == ' ') map[y][x] = '.';
                    }
                    int e2 = 2 * err;
                    if (e2 > -dy) { err -= dy; x += sx; }
                    if (e2 < dx) { err += dx; y += sy; }
                }
            }
        }
    }
    
    // 打印地图
    for (i = 0; i < 20; i++) {
        printf("║  ");
        for (j = 0; j < 40; j++) {
            printf("%c", map[i][j]);
        }
        printf("  ║\n");
    }
    
    printf("╚════════════════════════════════════════════╝\n");
    printf("图例: C=城市  .=路线\n\n");
}

// 显示最小生成树
void display_mst(Graph* g) {
    int i;
    printf("\n===== 最优配送路线（最小生成树） =====\n");
    printf("总路线长度/花费：%d\n\n", current_mst_weight);
    
    for (i = 0; i < mst_edge_count; i++) {
        printf("路线 %d: %s <-> %s (权重: %d)\n",
               i + 1,
               g->cities[mst_edges[i].src].name,
               g->cities[mst_edges[i].dest].name,
               mst_edges[i].weight);
    }
}

// 显示城市列表
void display_cities(Graph* g) {
    int i;
    printf("\n===== 城市/站点列表 =====\n");
    printf("%-5s %-20s %-10s %-10s %-10s\n", "ID", "名称", "X坐标", "Y坐标", "配送区域");
    printf("----------------------------------------------------\n");
    
    for (i = 0; i < g->city_count; i++) {
        printf("%-5d %-20s %-10d %-10d %-10d\n",
               g->cities[i].id,
               g->cities[i].name,
               g->cities[i].x,
               g->cities[i].y,
               g->cities[i].group + 1);
    }
}

// 显示路线列表
void display_routes(Graph* g) {
    int i;
    printf("\n===== 路线列表 =====\n");
    printf("%-5s %-20s %-20s %-10s %-10s\n", 
           "编号", "起点", "终点", "权重", "状态");
    printf("--------------------------------------------------------------\n");
    
    for (i = 0; i < g->edge_count; i++) {
        printf("%-5d %-20s %-20s %-10d %-10s\n",
               g->edges[i].id,
               g->cities[g->edges[i].src].name,
               g->cities[g->edges[i].dest].name,
               g->edges[i].weight,
               g->edges[i].is_congested ? "拥堵" : "正常");
    }
}

// 显示标题
void show_title() {
    printf("\n");
    printf("╔════════════════════════════════════════════╗\n");
    printf("║     快递配送路径优化系统 v1.0            ║\n");
    printf("║     Express Delivery Route Optimizer      ║\n");
    printf("╚════════════════════════════════════════════╝\n");
}

// 显示主菜单
void show_menu() {
    printf("\n");
    printf("═══════ 主菜单 ═══════\n");
    printf("1.  添加城市/站点\n");
    printf("2.  删除城市/站点\n");
    printf("3.  添加路线\n");
    printf("4.  删除路线\n");
    printf("5.  显示所有城市\n");
    printf("6.  显示所有路线\n");
    printf("7.  显示地图\n");
    printf("8.  计算最小生成树 (Prim算法)\n");
    printf("9.  计算最小生成树 (Kruskal算法)\n");
    printf("10. 划分配送区域 (并查集)\n");
    printf("11. 模拟路况拥堵\n");
    printf("12. 查找最短路径\n");
    printf("13. 显示最优路线方案\n");
    printf("0.  退出系统\n");
    printf("══════════════════════\n");
    printf("请选择操作: ");
}

// ==================== 初始化示例数据 ====================

void init_sample_data(Graph* g) {
    // 添加示例城市
    add_city(g, "北京中心站", 45, 30);
    add_city(g, "上海配送站", 70, 50);
    add_city(g, "广州快递点", 55, 75);
    add_city(g, "深圳分拣中心", 60, 80);
    add_city(g, "杭州仓储中心", 65, 55);
    add_city(g, "成都物流园", 30, 55);
    add_city(g, "武汉配送中心", 50, 50);
    add_city(g, "南京快递站", 60, 45);
    add_city(g, "重庆分拨中心", 35, 60);
    add_city(g, "西安仓储站", 25, 40);
    
    // 添加路线
    add_route(g, 0, 1, 1200);
    add_route(g, 0, 7, 900);
    add_route(g, 0, 9, 1000);
    add_route(g, 1, 2, 1300);
    add_route(g, 1, 4, 200);
    add_route(g, 1, 7, 300);
    add_route(g, 2, 3, 150);
    add_route(g, 2, 5, 1500);
    add_route(g, 2, 6, 1000);
    add_route(g, 3, 4, 1200);
    add_route(g, 4, 7, 280);
    add_route(g, 5, 6, 1100);
    add_route(g, 5, 8, 300);
    add_route(g, 5, 9, 700);
    add_route(g, 6, 7, 500);
    add_route(g, 6, 8, 800);
    add_route(g, 8, 9, 700);
}

// ==================== 主程序 ====================

int main() {
    int choice;
    char name[MAX_NAME];
    int x, y;
    char time_str[30];
    char load_sample;
    
    graph = init_graph();
    
    // 初始化示例数据
    printf("是否加载示例数据？(y/n): ");
    scanf("%c", &load_sample);
    getchar();
    
    if (load_sample == 'y' || load_sample == 'Y') {
        init_sample_data(graph);
        printf("示例数据加载完成！\n");
        pause_screen();
    }
    
    while (1) {
        clear_screen();
        get_time_string(time_str);
        printf("当前时间: %s", time_str);
        show_title();
        show_menu();
        
        scanf("%d", &choice);
        getchar();
        
        switch (choice) {
            case 1: // 添加城市
                printf("请输入城市名称: ");
                scanf("%s", name);
                printf("请输入X坐标 (0-100): ");
                scanf("%d", &x);
                printf("请输入Y坐标 (0-100): ");
                scanf("%d", &y);
                getchar();
                add_city(graph, name, x, y);
                pause_screen();
                break;
                
            case 2: // 删除城市
                {
                    int city_id;
                    display_cities(graph);
                    if (graph->city_count == 0) {
                        printf("当前没有城市可以删除。\n");
                        pause_screen();
                        break;
                    }
                    printf("请输入要删除的城市ID: ");
                    scanf("%d", &city_id);
                    getchar();
                    remove_city(graph, city_id);
                    pause_screen();
                }
                break;
                
            case 3: // 添加路线
                {
                    int src, dest, weight;
                    display_cities(graph);
                    if (graph->city_count < 2) {
                        printf("至少需要2个城市才能添加路线！\n");
                        pause_screen();
                        break;
                    }
                    printf("\n请输入起点城市ID: ");
                    scanf("%d", &src);
                    printf("请输入终点城市ID: ");
                    scanf("%d", &dest);
                    printf("请输入路线权重（距离/花费）: ");
                    scanf("%d", &weight);
                    getchar();
                    add_route(graph, src, dest, weight);
                    pause_screen();
                }
                break;
                
            case 4: // 删除路线
                {
                    int route_id;
                    display_routes(graph);
                    if (graph->edge_count == 0) {
                        printf("当前没有路线可以删除。\n");
                        pause_screen();
                        break;
                    }
                    printf("\n请输入要删除的路线编号: ");
                    scanf("%d", &route_id);
                    getchar();
                    remove_route_by_id(graph, route_id);
                    pause_screen();
                }
                break;
                
            case 5: // 显示城市
                display_cities(graph);
                pause_screen();
                break;
                
            case 6: // 显示路线
                display_routes(graph);
                pause_screen();
                break;
                
            case 7: // 显示地图
                display_map(graph);
                pause_screen();
                break;
                
            case 8: // Prim算法
                if (graph->city_count < 2) {
                    printf("至少需要2个城市才能计算最小生成树！\n");
                } else {
                    prim_mst(graph);
                    display_mst(graph);
                }
                pause_screen();
                break;
                
            case 9: // Kruskal算法
                if (graph->city_count < 2) {
                    printf("至少需要2个城市才能计算最小生成树！\n");
                } else {
                    kruskal_mst(graph);
                    display_mst(graph);
                }
                pause_screen();
                break;
                
            case 10: // 划分配送区域
                {
                    int max_dist;
                    printf("请输入最大配送距离: ");
                    scanf("%d", &max_dist);
                    getchar();
                    divide_delivery_areas(graph, max_dist);
                }
                pause_screen();
                break;
                
            case 11: // 模拟路况
                simulate_congestion(graph);
                display_routes(graph);
                pause_screen();
                break;
                
            case 12: // 查找最短路径
                {
                    int src, dest;
                    display_cities(graph);
                    if (graph->city_count < 2) {
                        printf("至少需要2个城市才能查找路径！\n");
                        pause_screen();
                        break;
                    }
                    printf("请输入起点城市ID: ");
                    scanf("%d", &src);
                    printf("请输入终点城市ID: ");
                    scanf("%d", &dest);
                    getchar();
                    
                    if (src >= 0 && src < graph->city_count && 
                        dest >= 0 && dest < graph->city_count &&
                        src != dest) {
                        Route routes[5];
                        int route_count = 0;
                        int i;
                        dijkstra(graph, src, dest, routes, &route_count);
                        
                        if (route_count > 0) {
                            printf("\n找到最短路径:\n");
                            printf("总权重: %d\n", routes[0].total_weight);
                            printf("路径: ");
                            for (i = 0; i < routes[0].path_length; i++) {
                                printf("%s", graph->cities[routes[0].path[i]].name);
                                if (i < routes[0].path_length - 1) printf(" -> ");
                            }
                            printf("\n");
                        } else {
                            printf("未找到路径！\n");
                        }
                    } else {
                        printf("无效的城市ID或起点终点相同！\n");
                    }
                }
                pause_screen();
                break;
                
            case 13: // 显示最优路线
                if (mst_edge_count > 0) {
                    display_mst(graph);
                } else {
                    printf("请先计算最小生成树（选项8或9）！\n");
                }
                pause_screen();
                break;
                
            case 0: // 退出
                printf("\n感谢使用快递配送路径优化系统！\n");
                free(graph);
                return 0;
                
            default:
                printf("无效选择，请重新输入！\n");
                pause_screen();
        }
    }
    
    return 0;
}
