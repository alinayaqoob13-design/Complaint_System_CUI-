-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: campuscare
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `campuscare`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `campuscare` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `campuscare`;

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `activity_logs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `complaint_id` varchar(20) NOT NULL,
  `actor_id` varchar(20) NOT NULL,
  `status` enum('Submitted','In Progress','Resolved','Rejected') NOT NULL,
  `note` varchar(160) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_activity_actor` (`actor_id`),
  KEY `idx_activity_complaint` (`complaint_id`,`id`),
  CONSTRAINT `fk_activity_actor` FOREIGN KEY (`actor_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_activity_complaint` FOREIGN KEY (`complaint_id`) REFERENCES `complaints` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
INSERT INTO `activity_logs` VALUES (1,'CC-2026-001','USR-STU-001','Submitted','Complaint submitted for review.','2026-12-14 11:50:20'),(2,'CC-2026-001','USR-ADM-001','In Progress','AV support has been assigned to inspect the projector.','2026-12-15 11:50:20'),(3,'CC-2026-002','USR-STU-001','Submitted','Complaint submitted for review.','2026-12-16 06:50:20'),(4,'CC-2026-003','USR-STU-001','Submitted','Complaint submitted for review.','2026-12-11 13:50:20'),(5,'CC-2026-003','USR-ADM-001','Resolved','The damaged chair was replaced and the area was checked.','2026-12-13 13:50:20'),(6,'CC-2026-004','USR-STU-002','Submitted','Complaint submitted for review.','2026-12-15 19:50:20'),(7,'CC-2026-005','USR-STU-002','Submitted','Complaint submitted for review.','2026-12-15 05:50:20'),(8,'CC-2026-005','USR-ADM-001','In Progress','Technician visit scheduled for the next lab session.','2026-12-16 01:50:20'),(9,'CC-2026-006','USR-STU-002','Submitted','Complaint submitted for review.','2026-12-12 13:50:20'),(10,'CC-2026-006','USR-ADM-001','Resolved','Faulty light tubes were replaced by the maintenance team.','2026-12-14 17:50:20'),(11,'CC-2026-007','USR-STU-001','Submitted','Complaint submitted for review.','2026-12-16 13:50:29'),(12,'CC-2026-007','USR-ADM-001','In Progress','Maintenance team assigned to inspect the air conditioner.','2026-12-16 13:50:33'),(13,'CC-2026-007','USR-ADM-001','Resolved','Cooling system serviced and verified by the maintenance team.','2026-12-16 13:50:38');
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `complaints`
--

DROP TABLE IF EXISTS `complaints`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `complaints` (
  `id` varchar(20) NOT NULL,
  `student_id` varchar(20) NOT NULL,
  `title` varchar(80) NOT NULL,
  `category` enum('Classroom','Laboratory','Furniture','Electricity','Internet') NOT NULL,
  `location` varchar(100) NOT NULL,
  `description` varchar(600) NOT NULL,
  `priority` enum('Low','Medium','High') NOT NULL,
  `status` enum('Submitted','In Progress','Resolved','Rejected') NOT NULL DEFAULT 'Submitted',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_complaint_student` (`student_id`),
  KEY `idx_complaint_status` (`status`),
  KEY `idx_complaint_category` (`category`),
  CONSTRAINT `fk_complaint_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `complaints`
--

LOCK TABLES `complaints` WRITE;
/*!40000 ALTER TABLE `complaints` DISABLE KEYS */;
INSERT INTO `complaints` VALUES ('CC-2026-001','USR-STU-001','Projector display keeps flickering','Classroom','Room 204, Block B','The projector display flickers every few minutes, making lecture slides difficult to read.','Medium','In Progress','2026-12-14 11:50:20','2026-12-15 11:50:20'),('CC-2026-002','USR-STU-001','Internet connection is unstable','Internet','Software Lab 2','The lab Wi-Fi disconnects repeatedly during practical work and reconnects after several minutes.','High','Submitted','2026-12-16 06:50:20','2026-12-16 06:50:20'),('CC-2026-003','USR-STU-001','Broken chair near last row','Furniture','Room 108, Block A','A chair in the last row has a damaged backrest and is unsafe for students to use.','Low','Resolved','2026-12-11 13:50:20','2026-12-13 13:50:20'),('CC-2026-004','USR-STU-002','Ceiling fan making loud noise','Electricity','Room 301, Block C','The ceiling fan is making a loud rattling sound and its speed fluctuates during operation.','Medium','Submitted','2026-12-15 19:50:20','2026-12-15 19:50:20'),('CC-2026-005','USR-STU-002','Laboratory workstation not starting','Laboratory','Hardware Lab, Desk 12','The workstation does not power on. The power cable and wall socket were checked by the lab attendant.','High','In Progress','2026-12-15 05:50:20','2026-12-16 01:50:20'),('CC-2026-006','USR-STU-002','Lights repaired in study area','Electricity','Library Study Hall','Two ceiling lights were not working in the rear study area, leaving the desks poorly illuminated.','Low','Resolved','2026-12-12 13:50:20','2026-12-14 17:50:20'),('CC-2026-007','USR-STU-001','Air conditioner not cooling in classroom','Classroom','Room 205, Block B','The air conditioner runs continuously but does not cool the classroom, making afternoon lectures uncomfortable for students.','High','Resolved','2026-12-16 13:50:29','2026-12-16 13:50:38');
/*!40000 ALTER TABLE `complaints` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` varchar(20) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `name` varchar(100) NOT NULL,
  `registration_no` varchar(30) NOT NULL,
  `role` enum('student','admin') NOT NULL,
  `department` varchar(100) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('USR-ADM-001','admin','$2y$10$G6ZqxL/ZGLHxl1EucN0MCOBwWf7uiudGqB5M8DdkyP79ZHBEQzrPa','Bilal Ahmed','ADMIN-001','admin','Campus Administration','2026-12-16 13:50:20'),('USR-STU-001','student','$2y$10$qmuNQ64tjjqFkiURKdEStOtcfc50FNXR1BjH7LNQL2sOF/Ee.U/Ja','Alina Yaqqoob','FA23-BSE-013','student','Software Engineering','2026-12-16 13:50:20'),('USR-STU-002','hamza','$2y$10$qmuNQ64tjjqFkiURKdEStOtcfc50FNXR1BjH7LNQL2sOF/Ee.U/Ja','Hamza Ali','FA23-BSE-014','student','Software Engineering','2026-12-16 13:50:20');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-16 18:54:13
