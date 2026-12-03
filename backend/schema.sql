/* Ines Taleb */
CREATE DATABASE IF NOT EXISTS `comp-307-db`;
USE `comp-307-db`;

CREATE TABLE IF NOT EXISTS members (
    email VARCHAR(255) NOT NULL,
    pin VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    program VARCHAR(255) NOT NULL DEFAULT '',
    study_year VARCHAR(32) NOT NULL DEFAULT '',
    faculty VARCHAR(128) NOT NULL DEFAULT '',
    pronouns VARCHAR(64) NOT NULL DEFAULT '',
    bio VARCHAR(2000) NOT NULL DEFAULT '',
    interests VARCHAR(1000) NOT NULL DEFAULT '',
    avatar MEDIUMTEXT DEFAULT NULL,
    PRIMARY KEY (email)
);

CREATE TABLE IF NOT EXISTS tickets (
    ticket VARCHAR(64) NOT NULL,
    member_email VARCHAR(255) NOT NULL,
    PRIMARY KEY (ticket)
);

CREATE TABLE IF NOT EXISTS events (
    id INT NOT NULL AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT DEFAULT NULL,
    image_url MEDIUMTEXT DEFAULT NULL,
    location VARCHAR(255) DEFAULT NULL,
    start_time DATETIME NOT NULL,
    host_email VARCHAR(255) DEFAULT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS registrations (
    event_id INT NOT NULL,
    member_email VARCHAR(255) NOT NULL,
    registered_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (event_id, member_email)
);