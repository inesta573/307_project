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
$action = $_POST["action"] ?? "register";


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


$email = $member["email"];


if (!ctype_digit((string) $id)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid event id"]);
    $conn->close();
    exit;
}


$check = $conn->prepare("SELECT id FROM events WHERE id = ?");
$check->bind_param("i", $id);
$check->execute();
$exists = $check->get_result()->fetch_assoc();
$check->close();


if (!$exists) {
    http_response_code(404);
    echo json_encode(["success" => false, "message" => "Event not found"]);
    $conn->close();
    exit;
}


if ($action === "unregister") {
    $remove = $conn->prepare(
        "DELETE FROM registrations WHERE event_id = ? AND member_email = ?"
    );

    $remove->bind_param("is", $id, $email);
    $remove->execute();
    $remove->close();
    $registered = false;
} else {

    $already = $conn->prepare(
        "SELECT event_id FROM registrations WHERE event_id = ? AND member_email = ?"
    );

    $already->bind_param("is", $id, $email);
    $already->execute();
    $found = $already->get_result()->fetch_assoc();
    $already->close();

    if (!$found) {
        $add = $conn->prepare(
            "INSERT INTO registrations (event_id, member_email) VALUES (?, ?)"
        );

        $add->bind_param("is", $id, $email);

        if (!$add->execute()) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Could not register for this event"]);
            $add->close();
            $conn->close();
            exit;

        }

        $add->close();

    }

    $registered = true;

}


$total = $conn->prepare("SELECT COUNT(*) AS attendees FROM registrations WHERE event_id = ?");
$total->bind_param("i", $id);
$total->execute();
$count = $total->get_result()->fetch_assoc();
$total->close();

$conn->close();


echo json_encode([
    "success" => true,
    "registered" => $registered,
    "attendees" => (int) $count["attendees"]
]);