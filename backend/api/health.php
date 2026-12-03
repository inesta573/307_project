<?php
/* Ines Taleb 261148681*/
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5173");

echo json_encode([
    "status" => "ok",
    "message" => "CampusConnect API is running"
]);