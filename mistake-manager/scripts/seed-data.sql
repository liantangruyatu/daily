USE mistake_manager;

-- 插入课程数据
INSERT INTO courses (name, description) VALUES
('数学', '数学相关错题'),
('物理', '物理相关错题'),
('化学', '化学相关错题'),
('英语', '英语相关错题');

-- 插入知识点数据
INSERT INTO knowledge_points (course_id, name, description) VALUES
(1, '代数', '代数运算相关'),
(1, '几何', '几何图形相关'),
(1, '函数', '函数相关'),
(2, '力学', '力学相关'),
(2, '电学', '电学相关'),
(3, '有机化学', '有机化学相关'),
(3, '无机化学', '无机化学相关'),
(4, '语法', '英语语法相关'),
(4, '词汇', '英语词汇相关');

-- 插入示例错题
INSERT INTO mistakes (course_id, knowledge_point_id, question, correct_answer, my_answer, explanation, difficulty_level) VALUES
(1, 1, '解方程：2x + 5 = 13', 'x = 4', 'x = 3', '两边同时减5，再除以2', 'easy'),
(1, 2, '计算圆的面积，半径为5', 'π × 5² = 25π', '5π', '圆面积公式为πr²，不是2πr', 'medium'),
(2, 4, '物体从10m高处自由落体，落地时间是多少？', 't = √(2h/g) = √(20/10) = √2 ≈ 1.41s', 't = 2s', '使用自由落体公式 h = ½gt²', 'medium');
