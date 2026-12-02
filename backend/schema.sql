CREATE DATABASE IF NOT EXISTS db;
USE db;

CREATE TABLE IF NOT EXISTS members (
  email varchar(255) NOT NULL,
  pin varchar(255) NOT NULL,
  name varchar(255) NOT NULL,
  program varchar(255) NOT NULL DEFAULT '',
  study_year varchar(32) NOT NULL DEFAULT '',
  faculty varchar(128) NOT NULL DEFAULT '',
  pronouns varchar(64) NOT NULL DEFAULT '',
  bio varchar(2000) NOT NULL DEFAULT '',
  interests varchar(1000) NOT NULL DEFAULT '',
  avatar mediumtext NULL,
  PRIMARY KEY (email)
);

CREATE TABLE IF NOT EXISTS tickets (
  ticket varchar(64) NOT NULL,
  member_email varchar(255) NOT NULL,
  PRIMARY KEY (ticket)
);
