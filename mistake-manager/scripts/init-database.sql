-- 创建数据库
CREATE DATABASE IF NOT EXISTS mistake_manager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE mistake_manager;

-- 课程表
CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 知识点表
CREATE TABLE IF NOT EXISTS knowledge_points (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- 错题表
CREATE TABLE IF NOT EXISTS mistakes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  knowledge_point_id INT NOT NULL,
  question TEXT NOT NULL,
  correct_answer TEXT NOT NULL,
  my_answer TEXT,
  explanation TEXT,
  difficulty_level ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
  mastery_level INT DEFAULT 0,
  practice_count INT DEFAULT 0,
  last_practiced TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (knowledge_point_id) REFERENCES knowledge_points(id) ON DELETE CASCADE
);

-- 练习记录表
CREATE TABLE IF NOT EXISTS practice_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mistake_id INT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  time_spent INT, -- 秒
  practiced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (mistake_id) REFERENCES mistakes(id) ON DELETE CASCADE
);
