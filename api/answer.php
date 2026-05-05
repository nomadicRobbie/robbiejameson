<?php
// api/answer.php
// Receives a visitor's answer to a question and stores it.
// No auth. Simple. Just captures intent.

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!$data || empty($data['question']) || empty($data['answer'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields']);
    exit;
}

$question  = substr(trim($data['question']), 0, 500);
$answer    = substr(trim($data['answer']), 0, 1000);
$visitorId = substr(trim($data['visitorId'] ?? 'unknown'), 0, 64);

// SQLite — no server needed, just a file on disk
$dbPath = __DIR__ . '/../data/answers.db';

// Ensure data directory exists
if (!is_dir(dirname($dbPath))) {
    mkdir(dirname($dbPath), 0755, true);
}

try {
    $db = new PDO('sqlite:' . $dbPath);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Create table if not exists
    $db->exec("
        CREATE TABLE IF NOT EXISTS answers (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            visitor_id TEXT    NOT NULL,
            question   TEXT    NOT NULL,
            answer     TEXT    NOT NULL,
            created_at TEXT    NOT NULL DEFAULT (datetime('now'))
        )
    ");

    $stmt = $db->prepare("
        INSERT INTO answers (visitor_id, question, answer)
        VALUES (:vid, :q, :a)
    ");

    $stmt->execute([
        ':vid' => $visitorId,
        ':q'   => $question,
        ':a'   => $answer,
    ]);

    echo json_encode(['ok' => true, 'id' => $db->lastInsertId()]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error', 'detail' => $e->getMessage()]);
}
