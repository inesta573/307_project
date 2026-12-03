<?php
/* Ines Taleb 261148681*/

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Content-Type: application/json");

require __DIR__ . "/db.php";

function sendError($code, $message)
{
    http_response_code($code);
    echo json_encode([
        "success" => false,
        "message" => $message
    ]);
    exit;
}

function profile_row($row)
{
    $interests = json_decode($row["interests"] ?? "[]", true);

    return [
        "email" => $row["email"],
        "name" => $row["name"],
        "program" => $row["program"],
        "studyYear" => $row["study_year"],
        "faculty" => $row["faculty"],
        "pronouns" => $row["pronouns"],
        "bio" => $row["bio"],
        "interests" => is_array($interests) ? array_values($interests) : [],
        "avatar" => $row["avatar"] ?? ""
    ];
}

if ($conn->connect_error) {
    sendError(500, "Database connection failed");
}

$ticket = $_POST["ticket"] ?? "";

if ($ticket === "") {
    sendError(401, "Not logged in");
}

$select = $conn->prepare(
    "SELECT m.email, m.name, m.program, m.study_year,
            m.faculty, m.pronouns, m.bio, m.interests, m.avatar
     FROM tickets t
     JOIN members m ON m.email = t.member_email
     WHERE t.ticket = ?"
);

$select->bind_param("s", $ticket);
$select->execute();
$member = $select->get_result()->fetch_assoc();
$select->close();

if (!$member) {
    sendError(401, "Not logged in");
}

$action = $_POST["action"] ?? "get";

if ($action === "get") {
    echo json_encode([
        "success" => true,
        "profile" => profile_row($member)
    ]);
    $conn->close();
    exit;
}

if ($action !== "save") {
    sendError(400, "Invalid action");
}

$years = ["", "U0", "U1", "U2", "U3", "U4", "Masters", "PhD"];

$faculties = [
    "",
    "Arts",
    "Science",
    "Engineering",
    "Management",
    "Law",
    "Medicine and Health Sciences",
    "Education",
    "Agricultural and Environmental Sciences",
    "Music",
    "Dental Medicine"
];

$program = trim($_POST["program"] ?? "");
$studyYear = trim($_POST["studyYear"] ?? "");
$faculty = trim($_POST["faculty"] ?? "");
$pronouns = trim($_POST["pronouns"] ?? "");
$bio = trim($_POST["bio"] ?? "");
$avatar = $_POST["avatar"] ?? "";

if (!in_array($studyYear, $years, true) ||
    !in_array($faculty, $faculties, true)) {
    sendError(400, "Invalid year or faculty");
}

if (strlen($program) > 80 ||
    strlen($pronouns) > 40 ||
    strlen($bio) > 500) {
    sendError(400, "One of the fields is too long");
}

if (strlen($avatar) > 300000) {
    sendError(400, "That picture is too large");
}

if ($avatar !== "" &&
    !preg_match('#^data:image/jpeg;base64,[A-Za-z0-9+/=]+$#', $avatar)) {
    sendError(400, "Invalid profile picture");
}

$rawInterests = json_decode($_POST["interests"] ?? "[]", true);
$interests = [];

if (is_array($rawInterests)) {
    foreach ($rawInterests as $interest) {
        if (!is_string($interest)) {
            continue;
        }

        $interest = trim($interest);

        if ($interest !== "" &&
            strlen($interest) <= 40 &&
            count($interests) < 12) {
            $interests[] = $interest;
        }
    }
}

$interestsJson = json_encode($interests);
$email = $member["email"];

$update = $conn->prepare(
    "UPDATE members
     SET program = ?, study_year = ?, faculty = ?,
         pronouns = ?, bio = ?, interests = ?, avatar = ?
     WHERE email = ?"
);

$update->bind_param(
    "ssssssss",
    $program,
    $studyYear,
    $faculty,
    $pronouns,
    $bio,
    $interestsJson,
    $avatar,
    $email
);

if (!$update->execute()) {
    sendError(500, "Could not save your profile");
}

$update->close();
$conn->close();

$member["program"] = $program;
$member["study_year"] = $studyYear;
$member["faculty"] = $faculty;
$member["pronouns"] = $pronouns;
$member["bio"] = $bio;
$member["interests"] = $interestsJson;
$member["avatar"] = $avatar;

echo json_encode([
    "success" => true,
    "profile" => profile_row($member)
]);