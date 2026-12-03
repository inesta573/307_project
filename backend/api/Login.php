<?php
/* Ines Taleb 261148681*/
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Content-Type: application/json");

require __DIR__ . "/db.php";

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed"]);
    exit;
}

$email = $_POST["email"] ?? "";
$pin = $_POST["pin"] ?? "";

$stmt = $conn->prepare(
    "SELECT name FROM members WHERE email = ? AND pin = ?"
);

$stmt->bind_param("ss", $email, $pin);
$stmt->execute();

$row = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$row) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Invalid email or PIN"
    ]);
    exit;
}

$ticket = bin2hex(random_bytes(32));

$insert = $conn->prepare(
    "INSERT INTO tickets (ticket, member_email) VALUES (?, ?)"
);

$insert->bind_param("ss", $ticket, $email);

if (!$insert->execute()) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Could not create session"
    ]);
    exit;
}

$insert->close();
$conn->close();

echo json_encode([
    "success" => true,
    "ticket" => $ticket,
    "name" => $row["name"]
]);