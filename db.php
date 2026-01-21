<?php
// db.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");

$host = '162.241.2.141';
$dbname = 'and27542_Banco_teste';
$username = 'and27542_jean';
$password = 'alsan785@';

try {
  $dsn = "mysql:host=$host;dbname=$dbname;charset=utf8mb4";
  $pdo = new PDO($dsn, $username, $password);

  // Set PDO error mode to exception
  $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
  // Set default fetch mode to associative array
  $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

  // Auto-create table if not exists
  $createTableSql = "
    CREATE TABLE IF NOT EXISTS calendar (
      id INT AUTO_INCREMENT PRIMARY KEY,
      dia INT NOT NULL,
      mes INT NOT NULL,
      ano INT NOT NULL,
      descricao TEXT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ";

  $pdo->exec($createTableSql);

} catch (PDOException $e) {
  // In production, log this to a file instead of echoing
  http_response_code(500);
  echo json_encode(["status" => "error", "message" => "Connection failed: " . $e->getMessage()]);
  exit();
}
?>