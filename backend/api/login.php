<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Content-Type: application/json");

require __DIR__ . "/db.php";

$email = strtolower(trim($_POST["email"] ?? ""));
$pin = $_POST["pin"] ?? "";

// Check the member's credentials
$stmt = $conn->prepare("SELECT name FROM members WHERE email = ? AND pin = ?");
$stmt->bind_param("ss", $email, $pin);
$stmt->execute();
$member = $stmt->get_result()->fetch_assoc();

if (!$member) {
    fail(401, "Invalid email or password");
}

// Create a random session ticket and store it
$ticket = bin2hex(random_bytes(32));
$insert = $conn->prepare("INSERT INTO tickets (ticket, member_email) VALUES (?, ?)");
$insert->bind_param("ss", $ticket, $email);
$insert->execute();

echo json_encode(["success" => true, "ticket" => $ticket, "name" => $member["name"]]);
