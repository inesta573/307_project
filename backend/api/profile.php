<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Content-Type: application/json");

require __DIR__ . "/db.php";

$ticket = $_POST["ticket"] ?? "";

// Find the logged-in member from their ticket
$select = $conn->prepare(
    "SELECT m.email, m.name, m.program, m.study_year, m.faculty, m.pronouns, m.bio, m.interests, m.avatar
     FROM tickets t
     JOIN members m ON m.email = t.member_email
     WHERE t.ticket = ?"
);
$select->bind_param("s", $ticket);
$select->execute();
$member = $select->get_result()->fetch_assoc();

if (!$member) {
    fail(401, "Not logged in");
}

if (($_POST["action"] ?? "get") === "save") {
    $years = ["", "U0", "U1", "U2", "U3", "U4", "Masters", "PhD"];
    $faculties = ["", "Arts", "Science", "Engineering", "Management", "Law", "Medicine and Health Sciences",
        "Education", "Agricultural and Environmental Sciences", "Music", "Dental Medicine"];

    $member["program"] = trim($_POST["program"] ?? "");
    $member["study_year"] = trim($_POST["studyYear"] ?? "");
    $member["faculty"] = trim($_POST["faculty"] ?? "");
    $member["pronouns"] = trim($_POST["pronouns"] ?? "");
    $member["bio"] = trim($_POST["bio"] ?? "");
    $member["avatar"] = $_POST["avatar"] ?? "";
    $interests = json_decode($_POST["interests"] ?? "[]", true);

    if (!in_array($member["study_year"], $years, true) || !in_array($member["faculty"], $faculties, true)) {
        fail(400, "Choose a year and faculty from the list");
    }
    if ($member["avatar"] !== "" && !preg_match('#^data:image/jpeg;base64,[A-Za-z0-9+/=]+$#', $member["avatar"])) {
        fail(400, "The profile picture must be an image");
    }
    if (strlen($member["avatar"]) > 300000) {
        fail(400, "That picture is too large");
    }
    if (strlen($member["program"]) > 80 || strlen($member["pronouns"]) > 40 || strlen($member["bio"]) > 500) {
        fail(400, "One of the fields is too long");
    }

    // Keep at most 12 non-empty interests of up to 40 characters
    $interests = is_array($interests) ? $interests : [];
    $interests = array_map(fn($item) => trim((string) $item), $interests);
    $interests = array_filter($interests, fn($item) => $item !== "" && strlen($item) <= 40);
    $member["interests"] = json_encode(array_slice(array_values($interests), 0, 12));

    $update = $conn->prepare(
        "UPDATE members SET program = ?, study_year = ?, faculty = ?, pronouns = ?, bio = ?, interests = ?, avatar = ?
         WHERE email = ?"
    );
    $update->bind_param("ssssssss", $member["program"], $member["study_year"], $member["faculty"],
        $member["pronouns"], $member["bio"], $member["interests"], $member["avatar"], $member["email"]);

    if (!$update->execute()) {
        fail(500, "Could not save your profile");
    }
}

echo json_encode([
    "success" => true,
    "profile" => [
        "email" => $member["email"],
        "name" => $member["name"],
        "program" => $member["program"],
        "studyYear" => $member["study_year"],
        "faculty" => $member["faculty"],
        "pronouns" => $member["pronouns"],
        "bio" => $member["bio"],
        "interests" => json_decode($member["interests"] ?: "[]", true) ?: [],
        "avatar" => $member["avatar"] ?? "",
    ],
]);
