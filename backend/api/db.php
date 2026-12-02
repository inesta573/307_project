<?php

// Send a JSON error response and stop the script
function fail(int $status, string $message): never
{
    http_response_code($status);
    echo json_encode(["success" => false, "message" => $message]);
    exit;
}

// Load DB_PASSWORD (and any other KEY=value lines) from the project's .env file
$envFile = dirname(__DIR__, 2) . "/.env";
if (is_readable($envFile)) {
    foreach (file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        if (str_starts_with(trim($line), "#") || !str_contains($line, "=")) {
            continue;
        }
        [$name, $value] = array_map("trim", explode("=", $line, 2));
        putenv($name . "=" . trim($value, "\"'"));
    }
}

// Report connection errors through $conn->connect_error instead of throwing
mysqli_report(MYSQLI_REPORT_OFF);

$conn = new mysqli("127.0.0.1", "cs307-user", getenv("DB_PASSWORD") ?: "", "comp-307-db", 3307);

if ($conn->connect_error) {
    fail(500, "Database connection failed");
}
