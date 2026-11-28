<?php
// Kshiraj Mahtani (261174170)


header("Access-Control-Allow-Origin: http://localhost:5173");
header("Content-Type: application/json");

require __DIR__ . "/db.php";


if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

$ticket = $_POST["ticket"] ?? "";
$id = $_POST["id"] ?? "";


if ($ticket === "") {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Not logged in"]);
    $conn->close();
    exit;
}

$who = $conn->prepare(
    "SELECT m.email
     FROM tickets t
     JOIN members m ON m.email = t.member_email
     WHERE t.ticket = ?"
);

$who->bind_param("s", $ticket);
$who->execute();
$member = $who->get_result()->fetch_assoc();
$who->close();


if (!$member) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Not logged in"]);
    $conn->close();
    exit;
}


if (!ctype_digit((string) $id)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid event id"]);
    $conn->close();
    exit;
}

$stmt = $conn->prepare(
    "SELECT id, title, category, description, image_url, location, start_time, host_email
     FROM events
     WHERE id = ?"
);

$stmt->bind_param("i", $id);
$stmt->execute();
$event = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$event) {
    http_response_code(404);
    echo json_encode(["success" => false, "message" => "Event not found"]);
    $conn->close();
    exit;
}

$conn->close();

echo json_encode(["success" => true, "event" => $event]);