CREATE DATABASE IF NOT EXISTS demo DEFAULT CHARACTER SET utf8mb4;
USE demo;

DROP TABLE IF EXISTS user_detail;
DROP TABLE IF EXISTS `order`;
DROP TABLE IF EXISTS user;

CREATE TABLE user_detail (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  age INT,
  address VARCHAR(255)
);

CREATE TABLE user (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  detail_id BIGINT,
  CONSTRAINT fk_user_detail FOREIGN KEY (detail_id) REFERENCES user_detail(id)
);

CREATE TABLE `order` (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_order_user FOREIGN KEY (user_id) REFERENCES user(id)
);

INSERT INTO user_detail (age, address) VALUES (30, 'Shanghai'), (25, 'Beijing');
INSERT INTO user (name, detail_id) VALUES ('Alice', 1), ('Bob', 2);
INSERT INTO `order` (user_id, amount) VALUES (1, 199.99), (1, 88.00), (2, 20.00);

