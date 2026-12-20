-- EventHub Online Event Registration System
-- Database Setup File
-- Participant and admin records excluded for privacy.

CREATE DATABASE IF NOT EXISTS event_registration_db;

USE event_registration_db;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS registrations;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS events;

SET FOREIGN_KEY_CHECKS = 1;


-- ==========================================
-- 1. ADMINS TABLE
-- ==========================================

CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- 2. EVENTS TABLE
-- ==========================================

CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50),
    event_date DATE NOT NULL,
    event_time TIME NOT NULL,
    venue VARCHAR(200) NOT NULL,
    description TEXT,
    organizer VARCHAR(150),
    price DECIMAL(10,2) DEFAULT 0,
    total_seats INT NOT NULL,
    available_seats INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- 3. REGISTRATIONS TABLE
-- ==========================================

CREATE TABLE registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    mobile VARCHAR(20) NOT NULL,
    college VARCHAR(150) NOT NULL,
    event_id INT NOT NULL,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('confirmed', 'cancelled') DEFAULT 'confirmed',

    UNIQUE KEY unique_event_email (event_id, email),

    FOREIGN KEY (event_id)
    REFERENCES events(id)
    ON DELETE CASCADE
);


-- ==========================================
-- 4. INSERT EVENT DATA
-- ==========================================

INSERT INTO events
(id, name, category, event_date, event_time, venue,
description, organizer, price, total_seats, available_seats, created_at)
VALUES

(1,'Mumbai Music Festival','Music','2027-01-14','18:00:00','BKC, Mumbai','An evening featuring live music and performances.','EventHub',499.00,200,200,'2026-12-16 10:07:18'),

(2,'Indie Music Night','Music','2027-01-20','19:00:00','Phoenix Marketcity, Mumbai','Enjoy independent artists and live performances.','EventHub',299.00,150,150,'2026-12-16 10:07:18'),

(3,'Tech Innovation Summit','Technology','2027-02-05','10:00:00','Jio World Convention Centre, Mumbai','A technology event covering innovation and emerging trends.','EventHub',799.00,250,250,'2026-12-16 10:07:18'),

(4,'Web Development Workshop','Technology','2027-02-10','11:00:00','Somaiya Vidyavihar, Mumbai','A practical workshop covering modern web development.','EventHub',199.00,100,100,'2026-12-16 10:07:18'),

(5,'Creative Skills Workshop','Workshops','2027-02-15','12:00:00','Worli, Mumbai','Explore creativity through interactive activities.','EventHub',149.00,80,80,'2026-12-16 10:07:18'),

(6,'Photography Workshop','Workshops','2027-02-20','14:00:00','Fort, Mumbai','Learn photography techniques and composition.','EventHub',249.00,60,60,'2026-12-16 10:07:18'),

(7,'Startup Networking Meet','Business','2027-03-01','10:30:00','Lower Parel, Mumbai','Connect with entrepreneurs and business professionals.','EventHub',399.00,120,120,'2026-12-16 10:07:18'),

(8,'Young Entrepreneurs Meetup','Business','2027-03-05','16:00:00','Andheri, Mumbai','A networking event for students and young entrepreneurs.','EventHub',199.00,100,100,'2026-12-16 10:07:18'),

(9,'AI Technology Meetup','Technology','2027-04-10','11:00:00','Worli, Mumbai','A meetup exploring Artificial Intelligence.','EventHub',299.00,100,100,'2026-12-16 10:12:47'),

(10,'Rock the Night Festival','Music','2027-04-15','18:00:00','Bandra, Mumbai','An energetic evening of rock music.','EventHub',499.00,200,200,'2026-12-17 07:18:09'),

(11,'Acoustic Sunset Session','Music','2027-04-20','17:00:00','Marine Drive, Mumbai','Enjoy live acoustic performances.','EventHub',199.00,100,100,'2026-12-17 07:18:09'),

(12,'EDM Beats Night','Music','2027-04-25','19:00:00','Lower Parel, Mumbai','A night of electronic dance music.','EventHub',599.00,250,250,'2026-12-17 07:18:09'),

(13,'Jazz and Blues Evening','Music','2027-05-02','18:30:00','Fort, Mumbai','Experience live jazz and blues.','EventHub',349.00,120,120,'2026-12-17 07:18:09'),

(14,'Bollywood Music Night','Music','2027-05-08','19:00:00','Andheri, Mumbai','Celebrate Bollywood music and performances.','EventHub',399.00,180,180,'2026-12-17 07:18:09'),

(15,'College Music Carnival','Music','2027-05-15','16:00:00','Somaiya Vidyavihar, Mumbai','A music carnival featuring student artists.','EventHub',149.00,150,150,'2026-12-17 07:18:09'),

(16,'AI and Machine Learning Workshop','Technology','2027-05-20','10:00:00','BKC, Mumbai','Explore AI and machine learning concepts.','EventHub',299.00,100,100,'2026-12-17 07:18:09'),

(17,'Cybersecurity Awareness Summit','Technology','2027-05-25','11:00:00','Powai, Mumbai','Learn about cybersecurity and online safety.','EventHub',399.00,150,150,'2026-12-17 07:18:09'),

(18,'Cloud Computing Conference','Technology','2027-06-02','10:30:00','Andheri, Mumbai','Discover cloud technologies and services.','EventHub',499.00,200,200,'2026-12-17 07:18:09'),

(19,'Future of Web Development','Technology','2027-06-08','12:00:00','Somaiya Vidyavihar, Mumbai','Explore modern web development trends.','EventHub',249.00,100,100,'2026-12-17 07:18:09'),

(20,'Student Tech Innovation Expo','Technology','2027-06-15','10:00:00','Worli, Mumbai','Showcase innovative student technology projects.','EventHub',199.00,180,180,'2026-12-17 07:18:09'),

(21,'UI UX Design Workshop','Workshops','2027-06-20','11:00:00','Bandra, Mumbai','Learn the fundamentals of UI and UX design.','EventHub',249.00,80,80,'2026-12-17 07:18:09'),

(22,'Mobile Photography Masterclass','Workshops','2027-06-25','14:00:00','Marine Drive, Mumbai','Improve your mobile photography skills.','EventHub',199.00,60,60,'2026-12-17 07:18:09'),

(23,'Public Speaking Workshop','Workshops','2027-07-02','10:00:00','Dadar, Mumbai','Build confidence and communication skills.','EventHub',149.00,100,100,'2026-12-17 07:18:09'),

(24,'Digital Marketing Workshop','Workshops','2027-07-08','11:30:00','Lower Parel, Mumbai','Learn digital marketing fundamentals.','EventHub',299.00,90,90,'2026-12-17 07:18:09'),

(25,'Creative Writing Workshop','Workshops','2027-07-15','13:00:00','Fort, Mumbai','Explore storytelling and creative writing.','EventHub',149.00,50,50,'2026-12-17 07:18:09'),

(26,'Video Editing Masterclass','Workshops','2027-07-22','12:00:00','Andheri, Mumbai','Learn video editing techniques.','EventHub',249.00,80,80,'2026-12-17 07:18:09'),

(27,'Entrepreneurship Bootcamp','Business','2027-07-28','10:00:00','BKC, Mumbai','Learn how to develop a startup idea.','EventHub',399.00,120,120,'2026-12-17 07:18:09'),

(28,'Digital Business Growth Summit','Business','2027-08-02','11:00:00','Lower Parel, Mumbai','Explore strategies for business growth.','EventHub',499.00,150,150,'2026-12-17 07:18:09'),

(29,'Startup Pitch Competition','Business','2027-08-08','14:00:00','Powai, Mumbai','Present innovative startup ideas.','EventHub',199.00,100,100,'2026-12-17 07:18:09'),

(30,'Young Leaders Networking Event','Business','2027-08-15','16:00:00','Andheri, Mumbai','Connect with young professionals.','EventHub',249.00,120,120,'2026-12-17 07:18:09'),

(31,'Marketing and Branding Conference','Business','2027-08-22','10:30:00','Worli, Mumbai','Discover modern branding strategies.','EventHub',349.00,180,180,'2026-12-17 07:18:09'),

(32,'Business Strategy Meetup Mumbai','Business','2027-08-30','15:00:00','Fort, Mumbai','Discuss business planning and strategy.','EventHub',599.00,100,100,'2026-12-17 07:18:09');


-- ==========================================
-- 5. ADMIN AND REGISTRATION DATA
-- ==========================================

-- Admin account is not included.
-- Create the admin account separately using createAdmin.js.

-- Participant registration records are not included
-- to protect personal information.

-- ==========================================
-- DATABASE SETUP COMPLETED
-- ==========================================