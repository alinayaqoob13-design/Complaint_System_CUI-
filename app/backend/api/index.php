<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config.php';
ini_set('display_errors', '0');

set_exception_handler(static function (Throwable $error): void {
    error_log((string) $error);
    respond(['error' => 'The server could not complete the request. Check that MySQL is running in XAMPP.'], 500);
});

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$path = rtrim(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/', '/');
if ($method === 'OPTIONS') {
    respond([], 204);
}

function text_length(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value) : strlen($value);
}

if ($path === '/api/health' && $method === 'GET') {
    $status = database()->query('SELECT DATABASE() AS db, VERSION() AS version')->fetch();
    $tables = database()->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
    respond(['status' => 'ok', 'database' => $status['db'], 'engine' => 'XAMPP MySQL / MariaDB', 'version' => $status['version'], 'tables' => $tables]);
}

if ($path === '/api/login' && $method === 'POST') {
    $body = request_body();
    $username = strtolower(trim((string) ($body['username'] ?? '')));
    $password = (string) ($body['password'] ?? '');
    if ($username === '' || $password === '') {
        respond(['error' => 'Username and password are required.'], 422);
    }
    $statement = database()->prepare('SELECT * FROM users WHERE username = ?');
    $statement->execute([$username]);
    $user = $statement->fetch();
    if (!$user || !password_verify($password, $user['password_hash'])) {
        respond(['error' => 'Invalid credentials.'], 401);
    }
    start_app_session();
    session_regenerate_id(true);
    $_SESSION['user_id'] = $user['id'];
    respond(['user' => user_payload($user)]);
}

if ($path === '/api/logout' && $method === 'POST') {
    start_app_session();
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $parameters = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $parameters['path'], '', false, true);
    }
    session_destroy();
    respond(['success' => true]);
}

if ($path === '/api/me' && $method === 'GET') {
    $user = current_user();
    if (!$user) {
        respond(['user' => null]);
    }
    respond(['user' => user_payload($user)]);
}

if ($path === '/api/bootstrap' && $method === 'GET') {
    $user = require_user();
    respond([
        'user' => user_payload($user),
        'complaints' => get_complaints($user),
        'activityLogs' => get_activity_logs($user),
    ]);
}

if ($path === '/api/complaints' && $method === 'GET') {
    $user = require_user();
    respond(['complaints' => get_complaints($user)]);
}

if ($path === '/api/complaints' && $method === 'POST') {
    $user = require_user('student');
    $body = request_body();
    $title = trim((string) ($body['title'] ?? ''));
    $category = (string) ($body['category'] ?? '');
    $location = trim((string) ($body['location'] ?? ''));
    $description = trim((string) ($body['description'] ?? ''));
    $priority = (string) ($body['priority'] ?? 'Medium');

    $errors = [];
    if (text_length($title) < 5 || text_length($title) > 80) $errors['title'] = 'Title must contain 5 to 80 characters.';
    if (!in_array($category, ['Classroom', 'Laboratory', 'Furniture', 'Electricity', 'Internet'], true)) $errors['category'] = 'Select a valid category.';
    if ($location === '' || text_length($location) > 100) $errors['location'] = 'Location is required and must not exceed 100 characters.';
    if (text_length($description) < 20 || text_length($description) > 600) $errors['description'] = 'Description must contain 20 to 600 characters.';
    if (!in_array($priority, ['Low', 'Medium', 'High'], true)) $errors['priority'] = 'Select a valid priority.';
    if ($errors) respond(['error' => 'Please correct the complaint details.', 'fields' => $errors], 422);

    $pdo = database();
    $pdo->beginTransaction();
    $latest = $pdo->query("SELECT id FROM complaints ORDER BY CAST(SUBSTRING_INDEX(id, '-', -1) AS UNSIGNED) DESC LIMIT 1 FOR UPDATE")->fetch();
    $idParts = $latest ? explode('-', $latest['id']) : [];
    $next = $idParts ? ((int) end($idParts)) + 1 : 1;
    $id = sprintf('CC-%s-%03d', gmdate('Y'), $next);
    $insert = $pdo->prepare('INSERT INTO complaints (id, student_id, title, category, location, description, priority, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, "Submitted", UTC_TIMESTAMP(), UTC_TIMESTAMP())');
    $insert->execute([$id, $user['id'], $title, $category, $location, $description, $priority]);
    $log = $pdo->prepare('INSERT INTO activity_logs (complaint_id, actor_id, status, note, created_at) VALUES (?, ?, "Submitted", "Complaint submitted for review.", UTC_TIMESTAMP())');
    $log->execute([$id, $user['id']]);
    $pdo->commit();

    $statement = $pdo->prepare(complaint_select_sql() . ' WHERE c.id = ?');
    $statement->execute([$id]);
    respond(['complaint' => complaint_payload($statement->fetch())], 201);
}

if ($path === '/api/complaints' && $method === 'PATCH') {
    $user = require_user('admin');
    $id = (string) ($_GET['id'] ?? '');
    $body = request_body();
    $status = (string) ($body['status'] ?? '');
    $note = trim((string) ($body['note'] ?? ''));
    if (!in_array($status, ['Submitted', 'In Progress', 'Resolved', 'Rejected'], true)) {
        respond(['error' => 'Select a valid complaint status.'], 422);
    }
    if (text_length($note) > 160) respond(['error' => 'Progress note must not exceed 160 characters.'], 422);

    $pdo = database();
    $pdo->beginTransaction();
    $statement = $pdo->prepare('SELECT * FROM complaints WHERE id = ? FOR UPDATE');
    $statement->execute([$id]);
    $complaint = $statement->fetch();
    if (!$complaint) {
        $pdo->rollBack();
        respond(['error' => 'Complaint not found.'], 404);
    }
    if ($complaint['status'] === $status && $note === '') {
        $pdo->rollBack();
        respond(['error' => 'Change the status or add a progress note.'], 422);
    }
    $update = $pdo->prepare('UPDATE complaints SET status = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?');
    $update->execute([$status, $id]);
    $log = $pdo->prepare('INSERT INTO activity_logs (complaint_id, actor_id, status, note, created_at) VALUES (?, ?, ?, ?, UTC_TIMESTAMP())');
    $log->execute([$id, $user['id'], $status, $note !== '' ? $note : "Status updated to $status."]);
    $pdo->commit();

    $statement = $pdo->prepare(complaint_select_sql() . ' WHERE c.id = ?');
    $statement->execute([$id]);
    respond(['complaint' => complaint_payload($statement->fetch())]);
}

if ($path === '/api/export' && $method === 'GET') {
    require_user('admin');
    respond(create_database_export());
}

respond(['error' => 'API endpoint not found.'], 404);
