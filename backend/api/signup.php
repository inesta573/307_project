<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Content-Type: application/json");

require __DIR__ . "/db.php";

$name = trim($_POST["name"] ?? "");
$email = strtolower(trim($_POST["email"] ?? ""));
$pin = $_POST["pin"] ?? "";

if ($name === "" || $email === "" || $pin === "") {
    fail(400, "Name, email, and password are required");
}

if (!preg_match('/^[^\s@]+@mail\.mcgill\.ca$/', $email)) {
    fail(400, "Email must be a mail.mcgill.ca address");
}

// email is the primary key, so the insert fails if the account already exists
$insert = $conn->prepare("INSERT INTO members (email, pin, name) VALUES (?, ?, ?)");
$insert->bind_param("sss", $email, $pin, $name);

if (!$insert->execute()) {
    fail(409, "An account with this email already exists");
}

echo json_encode(["success" => true]);
