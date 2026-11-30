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

$hostEmail = $member["email"];

$title = trim($_POST["title"] ?? "");
$category = trim($_POST["category"] ?? "");
$startTime = trim($_POST["start_time"] ?? "");
$location = trim($_POST["location"] ?? "");
$description = trim($_POST["description"] ?? "");
$imageUrl = trim($_POST["image_url"] ?? "");


if ($title === "" || $category === "" || $startTime === "" || $location === "" || $description === "") {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Every field except the image is required"]);
    $conn->close();
    exit;
}

$categories = ["Sports", "Clubs", "Study", "Music", "Arts", "Food"];


if (!in_array($category, $categories, true)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Choose a category from the list"]);
    $conn->close();
    exit;
}

if (strlen($title) > 255 || strlen($location) > 255) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "One of the fields is too long"]);
    $conn->close();
    exit;
}

if ($imageUrl !== "" && str_starts_with($imageUrl, "data:")) {
    if (!preg_match('#^data:image/jpeg;base64,[A-Za-z0-9+/=]+$#', $imageUrl)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "That image could not be read"]);
        $conn->close();
        exit;
    }
    if (strlen($imageUrl) > 500000) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "That image is too large"]);
        $conn->close();
        exit;
    }
} elseif (strlen($imageUrl) > 500) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "That image path is too long"]);
    $conn->close();
    exit;
}

$startTime = str_replace("T", " ", $startTime);

if (strlen($startTime) === 16) {
    $startTime .= ":00";
}

$parsed = DateTime::createFromFormat("Y-m-d H:i:s", $startTime);

if (!$parsed || $parsed->format("Y-m-d H:i:s") !== $startTime) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "That start time is not a valid date"]);
    $conn->close();
    exit;
}

$insert = $conn->prepare(
    "INSERT INTO events (title, category, description, image_url, location, start_time, host_email)
     VALUES (?, ?, ?, ?, ?, ?, ?)"
);

$insert->bind_param(
    "sssssss",
    $title,
    $category,
    $description,
    $imageUrl,
    $location,
    $startTime,
    $hostEmail
);

if (!$insert->execute()) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Could not create the event"]);
    $insert->close();
    $conn->close();
    exit;
}

$newId = $insert->insert_id;

$insert->close();
$conn->close();

echo json_encode(["success" => true, "id" => $newId]);