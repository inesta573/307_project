
<?php
// Finn Denton - 261134745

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

$email = $member["email"];

// takes the member's email as its only parameter
function fetchEvents($conn, $sql, $email) {
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    $rows = [];
    while ($row = $result->fetch_assoc()) {
        $rows[] = $row;
    }

    $stmt->close();
    return $rows;
}

// Events registered for split by prev and upcoming
$registered = fetchEvents(
    $conn,
    "SELECT e.*
     FROM events e
     JOIN registrations r ON r.event_id = e.id
     WHERE r.member_email = ?
     ORDER BY e.start_time ASC",
    $email
);

// past and future, with attendee counts
$hosted = fetchEvents(
    $conn,
    "SELECT e.*,
            (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS attendees
     FROM events e
     WHERE e.host_email = ?
     ORDER BY e.start_time DESC",
    $email
);

$conn->close();

echo json_encode([
    "success" => true,
    "registered" => $registered,
    "hosted" => $hosted
]);
