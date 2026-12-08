<?php
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/Contactos.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido.']);
    exit;
}

$usuario = isset($_POST['Usuario']) ? trim($_POST['Usuario']) : '';
$password = isset($_POST['Password']) ? trim($_POST['Password']) : '';

if ($usuario === '' || $password === '') {
    echo json_encode(['success' => false, 'message' => 'Faltan campos obligatorios en el formulario.']);
    exit;
}

$contact = new Contactos(null, $usuario, $password);

if ($contact->addContacto()) {
    echo json_encode(['success' => true, 'message' => 'Datos de la solicitud almacenados, muchas gracias.']);
} else {
    echo json_encode(['success' => false, 'message' => 'No se pudieron guardar los datos.']);
}