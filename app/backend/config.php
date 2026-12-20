<?php
declare(strict_types=1);

const DB_NAME = 'campuscare';

function database(): PDO
{
    static $connection = null;
    if ($connection instanceof PDO) {
        return $connection;
    }

    $host = getenv('CAMPUSCARE_DB_HOST') ?: '127.0.0.1';
    $port = getenv('CAMPUSCARE_DB_PORT') ?: '3306';
    $user = getenv('CAMPUSCARE_DB_USER') ?: 'root';
    $password = getenv('CAMPUSCARE_DB_PASSWORD') ?: '';
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    $server = new PDO("mysql:host=$host;port=$port;charset=utf8mb4", $user, $password, $options);
    $server->exec('CREATE DATABASE IF NOT EXISTS campuscare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    $connection = new PDO("mysql:host=$host;port=$port;dbname=campuscare;charset=utf8mb4", $user, $password, $options);
    $connection->exec("SET time_zone = '+00:00'");
    $connection->exec(file_get_contents(__DIR__ . '/schema.sql'));
    return $connection;
}

function respond(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function request_body(): array
{
    $input = json_decode(file_get_contents('php://input') ?: '', true);
    if (!is_array($input)) {
        respond(['error' => 'Request body must be valid JSON.'], 400);
    }
    return $input;
}

function start_app_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('campuscare_session');
    session_set_cookie_params([
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => false,
        'path' => '/',
    ]);
    session_start();
}

function utc_iso(string $value): string
{
    $date = DateTime::createFromFormat('Y-m-d H:i:s', $value, new DateTimeZone('UTC'));
    return $date ? $date->format('Y-m-d\TH:i:s.000\Z') : $value;
}

function user_payload(array $row): array
{
    return [
        'id' => $row['id'],
        'username' => $row['username'],
        'name' => $row['name'],
        'registrationNo' => $row['registration_no'],
        'role' => $row['role'],
        'department' => $row['department'],
    ];
}

function find_user(string $id): ?array
{
    $statement = database()->prepare('SELECT * FROM users WHERE id = ?');
    $statement->execute([$id]);
    $user = $statement->fetch();
    return $user ?: null;
}

function current_user(): ?array
{
    start_app_session();
    $id = $_SESSION['user_id'] ?? null;
    return is_string($id) ? find_user($id) : null;
}

function require_user(?string $role = null): array
{
    $user = current_user();
    if (!$user) {
        respond(['error' => 'Authentication required.'], 401);
    }
    if ($role !== null && $user['role'] !== $role) {
        respond(['error' => 'You do not have permission for this action.'], 403);
    }
    return $user;
}

function complaint_payload(array $row): array
{
    return [
        'id' => $row['id'],
        'studentId' => $row['student_id'],
        'studentName' => $row['student_name'],
        'registrationNo' => $row['registration_no'],
        'title' => $row['title'],
        'category' => $row['category'],
        'location' => $row['location'],
        'description' => $row['description'],
        'priority' => $row['priority'],
        'status' => $row['status'],
        'createdAt' => utc_iso($row['created_at']),
        'updatedAt' => utc_iso($row['updated_at']),
    ];
}

function complaint_select_sql(): string
{
    return 'SELECT c.*, u.name AS student_name, u.registration_no
            FROM complaints c JOIN users u ON u.id = c.student_id';
}

function get_complaints(array $user): array
{
    $sql = complaint_select_sql();
    $parameters = [];
    if ($user['role'] === 'student') {
        $sql .= ' WHERE c.student_id = ?';
        $parameters[] = $user['id'];
    }
    $sql .= ' ORDER BY c.updated_at DESC, c.id DESC';
    $statement = database()->prepare($sql);
    $statement->execute($parameters);
    return array_map('complaint_payload', $statement->fetchAll());
}

function get_activity_logs(array $user): array
{
    $sql = 'SELECT a.*, u.name AS actor_name FROM activity_logs a
            JOIN users u ON u.id = a.actor_id';
    $parameters = [];
    if ($user['role'] === 'student') {
        $sql .= ' JOIN complaints c ON c.id = a.complaint_id WHERE c.student_id = ?';
        $parameters[] = $user['id'];
    }
    $sql .= ' ORDER BY a.id ASC';
    $statement = database()->prepare($sql);
    $statement->execute($parameters);
    return array_map(static fn(array $row): array => [
        'id' => (string) $row['id'],
        'complaintId' => $row['complaint_id'],
        'status' => $row['status'],
        'note' => $row['note'],
        'actorName' => $row['actor_name'],
        'createdAt' => utc_iso($row['created_at']),
    ], $statement->fetchAll());
}

function create_database_export(): array
{
    $pdo = database();
    $users = $pdo->query('SELECT * FROM users ORDER BY id')->fetchAll();
    $complaints = array_map('complaint_payload', $pdo->query(complaint_select_sql() . ' ORDER BY c.id')->fetchAll());
    $logs = get_activity_logs(['role' => 'admin']);
    return [
        'database' => DB_NAME,
        'databaseType' => 'MySQL / MariaDB (XAMPP)',
        'version' => 2,
        'exportedAt' => gmdate('c'),
        'users' => array_map('user_payload', $users),
        'complaints' => $complaints,
        'activityLogs' => $logs,
    ];
}
