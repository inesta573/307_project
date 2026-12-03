<?php
/* Ines Taleb 261148681 */

$env = parse_ini_file(dirname(__DIR__, 2) . "/.env");

$conn = new mysqli(
    "127.0.0.1",
    "cs307-user",
    $env["DB_PASSWORD"],
    "comp-307-db",
    (int) ($env["DB_PORT"] ?? 3307)
);

if ($conn->connect_error) {
    die("Database connection failed");
}