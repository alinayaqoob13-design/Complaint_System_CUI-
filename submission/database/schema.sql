CREATE DATABASE IF NOT EXISTS campuscare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campuscare;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(20) PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  registration_no VARCHAR(30) NOT NULL,
  role ENUM('student', 'admin') NOT NULL,
  department VARCHAR(100) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS complaints (
  id VARCHAR(20) PRIMARY KEY,
  student_id VARCHAR(20) NOT NULL,
  title VARCHAR(80) NOT NULL,
  category ENUM('Classroom', 'Laboratory', 'Furniture', 'Electricity', 'Internet') NOT NULL,
  location VARCHAR(100) NOT NULL,
  description VARCHAR(600) NOT NULL,
  priority ENUM('Low', 'Medium', 'High') NOT NULL,
  status ENUM('Submitted', 'In Progress', 'Resolved', 'Rejected') NOT NULL DEFAULT 'Submitted',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_complaint_student FOREIGN KEY (student_id) REFERENCES users(id),
  INDEX idx_complaint_student (student_id),
  INDEX idx_complaint_status (status),
  INDEX idx_complaint_category (category)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS activity_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  complaint_id VARCHAR(20) NOT NULL,
  actor_id VARCHAR(20) NOT NULL,
  status ENUM('Submitted', 'In Progress', 'Resolved', 'Rejected') NOT NULL,
  note VARCHAR(160) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_activity_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
  CONSTRAINT fk_activity_actor FOREIGN KEY (actor_id) REFERENCES users(id),
  INDEX idx_activity_complaint (complaint_id, id)
) ENGINE=InnoDB;

INSERT IGNORE INTO users (id, username, password_hash, name, registration_no, role, department) VALUES
('USR-STU-001', 'student', '$2y$10$qmuNQ64tjjqFkiURKdEStOtcfc50FNXR1BjH7LNQL2sOF/Ee.U/Ja', 'Alina Yaqqoob', 'FA23-BSE-013', 'student', 'Software Engineering'),
('USR-STU-002', 'hamza', '$2y$10$qmuNQ64tjjqFkiURKdEStOtcfc50FNXR1BjH7LNQL2sOF/Ee.U/Ja', 'Hamza Ali', 'FA23-BSE-014', 'student', 'Software Engineering'),
('USR-ADM-001', 'admin', '$2y$10$G6ZqxL/ZGLHxl1EucN0MCOBwWf7uiudGqB5M8DdkyP79ZHBEQzrPa', 'Bilal Ahmed', 'ADMIN-001', 'admin', 'Campus Administration');

INSERT IGNORE INTO complaints (id, student_id, title, category, location, description, priority, status, created_at, updated_at) VALUES
('CC-2026-001', 'USR-STU-001', 'Projector display keeps flickering', 'Classroom', 'Room 204, Block B', 'The projector display flickers every few minutes, making lecture slides difficult to read.', 'Medium', 'In Progress', UTC_TIMESTAMP() - INTERVAL 50 HOUR, UTC_TIMESTAMP() - INTERVAL 26 HOUR),
('CC-2026-002', 'USR-STU-001', 'Internet connection is unstable', 'Internet', 'Software Lab 2', 'The lab Wi-Fi disconnects repeatedly during practical work and reconnects after several minutes.', 'High', 'Submitted', UTC_TIMESTAMP() - INTERVAL 7 HOUR, UTC_TIMESTAMP() - INTERVAL 7 HOUR),
('CC-2026-003', 'USR-STU-001', 'Broken chair near last row', 'Furniture', 'Room 108, Block A', 'A chair in the last row has a damaged backrest and is unsafe for students to use.', 'Low', 'Resolved', UTC_TIMESTAMP() - INTERVAL 120 HOUR, UTC_TIMESTAMP() - INTERVAL 72 HOUR),
('CC-2026-004', 'USR-STU-002', 'Ceiling fan making loud noise', 'Electricity', 'Room 301, Block C', 'The ceiling fan is making a loud rattling sound and its speed fluctuates during operation.', 'Medium', 'Submitted', UTC_TIMESTAMP() - INTERVAL 18 HOUR, UTC_TIMESTAMP() - INTERVAL 18 HOUR),
('CC-2026-005', 'USR-STU-002', 'Laboratory workstation not starting', 'Laboratory', 'Hardware Lab, Desk 12', 'The workstation does not power on. The power cable and wall socket were checked by the lab attendant.', 'High', 'In Progress', UTC_TIMESTAMP() - INTERVAL 32 HOUR, UTC_TIMESTAMP() - INTERVAL 12 HOUR),
('CC-2026-006', 'USR-STU-002', 'Lights repaired in study area', 'Electricity', 'Library Study Hall', 'Two ceiling lights were not working in the rear study area, leaving the desks poorly illuminated.', 'Low', 'Resolved', UTC_TIMESTAMP() - INTERVAL 96 HOUR, UTC_TIMESTAMP() - INTERVAL 44 HOUR);

INSERT IGNORE INTO activity_logs (id, complaint_id, actor_id, status, note, created_at) VALUES
(1, 'CC-2026-001', 'USR-STU-001', 'Submitted', 'Complaint submitted for review.', UTC_TIMESTAMP() - INTERVAL 50 HOUR),
(2, 'CC-2026-001', 'USR-ADM-001', 'In Progress', 'AV support has been assigned to inspect the projector.', UTC_TIMESTAMP() - INTERVAL 26 HOUR),
(3, 'CC-2026-002', 'USR-STU-001', 'Submitted', 'Complaint submitted for review.', UTC_TIMESTAMP() - INTERVAL 7 HOUR),
(4, 'CC-2026-003', 'USR-STU-001', 'Submitted', 'Complaint submitted for review.', UTC_TIMESTAMP() - INTERVAL 120 HOUR),
(5, 'CC-2026-003', 'USR-ADM-001', 'Resolved', 'The damaged chair was replaced and the area was checked.', UTC_TIMESTAMP() - INTERVAL 72 HOUR),
(6, 'CC-2026-004', 'USR-STU-002', 'Submitted', 'Complaint submitted for review.', UTC_TIMESTAMP() - INTERVAL 18 HOUR),
(7, 'CC-2026-005', 'USR-STU-002', 'Submitted', 'Complaint submitted for review.', UTC_TIMESTAMP() - INTERVAL 32 HOUR),
(8, 'CC-2026-005', 'USR-ADM-001', 'In Progress', 'Technician visit scheduled for the next lab session.', UTC_TIMESTAMP() - INTERVAL 12 HOUR),
(9, 'CC-2026-006', 'USR-STU-002', 'Submitted', 'Complaint submitted for review.', UTC_TIMESTAMP() - INTERVAL 96 HOUR),
(10, 'CC-2026-006', 'USR-ADM-001', 'Resolved', 'Faulty light tubes were replaced by the maintenance team.', UTC_TIMESTAMP() - INTERVAL 44 HOUR);
