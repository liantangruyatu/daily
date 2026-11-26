/*
SQLyog Community v13.1.6 (64 bit)
MySQL - 8.0.x : Database - test
*********************************************************************
*/

/*!40101 SET NAMES utf8mb4 */;

/*!40101 SET SQL_MODE='NO_AUTO_VALUE_ON_ZERO'*/;

/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
CREATE DATABASE /*!32312 IF NOT EXISTS*/`test` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */;

/*Table structure for table `marker_admin` */

DROP TABLE IF EXISTS `marker_admin`;

CREATE TABLE `marker_admin` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(32) DEFAULT NULL,
  `password` varchar(32) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `marker_admin` */

insert  into `marker_admin`(`id`,`username`,`password`) values 
(1,'admin','123456'),
(2,'test','123456');

/*Table structure for table `marker_customer` */

DROP TABLE IF EXISTS `marker_customer`;

CREATE TABLE `marker_customer` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `mobile` varchar(11) DEFAULT NULL,
  `name` varchar(16) DEFAULT NULL,
  `score` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `marker_customer` */

insert  into `marker_customer`(`id`,`mobile`,`name`,`score`) values 
(1,'13100002222','张先生',0),
(2,'13711112222','王女士',0),
(3,'13822223333','李先生',44);

/*Table structure for table `marker_goods` */

DROP TABLE IF EXISTS `marker_goods`;

CREATE TABLE `marker_goods` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(64) DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `stock` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `marker_goods` */

insert  into `marker_goods`(`id`,`name`,`price`,`stock`) values 
(1,'可口可乐 瓶装 300ml',3.50,196),
(2,'康师傅红烧牛肉面 袋装 60g',2.50,89),
(3,'光明纯牛奶 盒装 250ml',4.50,148);

/*Table structure for table `marker_record` */

DROP TABLE IF EXISTS `marker_record`;

CREATE TABLE `marker_record` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `mobile` varchar(11) DEFAULT NULL,
  `customer_name` varchar(32) DEFAULT NULL,
  `created_time` datetime DEFAULT NULL,
  `amount` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `marker_record` */

insert  into `marker_record`(`id`,`mobile`,`customer_name`,`created_time`,`amount`) values 
(2,NULL,NULL,'2023-07-10 10:57:34',6.00),
(3,'13822223333','李先生','2023-07-10 10:57:59',12.50);

/*Table structure for table `marker_record_detail` */

DROP TABLE IF EXISTS `marker_record_detail`;

CREATE TABLE `marker_record_detail` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `record_id` int(11) DEFAULT NULL,
  `goods_id` int(11) DEFAULT NULL,
  `goods_name` varchar(32) DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `num` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `marker_record_detail` */

insert  into `marker_record_detail`(`id`,`record_id`,`goods_id`,`goods_name`,`price`,`num`) values 
(1,2,1,'可口可乐 瓶装 300ml',3.50,1),
(2,2,2,'康师傅红烧牛肉面 袋装 60g',2.50,1),
(3,3,3,'光明纯牛奶 盒装 250ml',4.50,2),
(4,3,1,'可口可乐 瓶装 300ml',3.50,1);

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
