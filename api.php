<?php
// api.php
require_once 'db.php';

// Handle OPTIONS request for CORS preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'GET':
        handleGet($pdo);
        break;
    case 'POST':
        handlePost($pdo, $input);
        break;
    case 'PUT':
        handlePut($pdo, $input);
        break;
    case 'DELETE':
        handleDelete($pdo, $input);
        break;
    default:
        http_response_code(405);
        echo json_encode(["status" => "error", "message" => "Method not allowed"]);
        break;
}

function handleGet($pdo)
{
    try {
        $stmt = $pdo->prepare("SELECT * FROM calendar ORDER BY id DESC");
        $stmt->execute();
        $result = $stmt->fetchAll();
        echo json_encode($result);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
}

function handlePost($pdo, $data)
{
    if (!isset($data['dia'], $data['mes'], $data['ano'], $data['descricao'])) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Missing required fields"]);
        return;
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO calendar (dia, mes, ano, descricao) VALUES (:dia, :mes, :ano, :descricao)");
        $stmt->bindParam(':dia', $data['dia']);
        $stmt->bindParam(':mes', $data['mes']);
        $stmt->bindParam(':ano', $data['ano']);
        $stmt->bindParam(':descricao', $data['descricao']);

        // Validate date
        if (!checkdate((int) $data['mes'], (int) $data['dia'], (int) $data['ano'])) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Invalid date"]);
            return;
        }

        $stmt->execute();

        http_response_code(201);
        echo json_encode(["status" => "success", "message" => "Record created", "id" => $pdo->lastInsertId()]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
}

function handlePut($pdo, $data)
{
    if (!isset($data['id'])) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Missing ID"]);
        return;
    }

    // Dynamic update query construction
    $fields = [];
    $params = [':id' => $data['id']];

    if (isset($data['dia'])) {
        $fields[] = "dia = :dia";
        $params[':dia'] = $data['dia'];
    }
    if (isset($data['mes'])) {
        $fields[] = "mes = :mes";
        $params[':mes'] = $data['mes'];
    }
    if (isset($data['ano'])) {
        $fields[] = "ano = :ano";
        $params[':ano'] = $data['ano'];
    }
    if (isset($data['descricao'])) {
        $fields[] = "descricao = :descricao";
        $params[':descricao'] = $data['descricao'];
    }

    if (empty($fields)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "No fields to update"]);
        return;
    }

    $sql = "UPDATE calendar SET " . implode(", ", $fields) . " WHERE id = :id";

    try {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        echo json_encode(["status" => "success", "message" => "Record updated"]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
}

function handleDelete($pdo, $data)
{
    // Check if ID is in the query string or body
    $id = $data['id'] ?? $_GET['id'] ?? null;

    if (!$id) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Missing ID"]);
        return;
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM calendar WHERE id = :id");
        $stmt->bindParam(':id', $id);
        $stmt->execute();
        echo json_encode(["status" => "success", "message" => "Record deleted"]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
}
?>