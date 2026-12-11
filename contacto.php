<?php
/*
 * Envío del formulario de contacto del portafolio.
 * Funciona en Hostinger (PHP con mail() habilitado). Solo responde JSON.
 *
 * CONFIGURA estas dos líneas:
 *   DESTINO:  el correo donde quieres recibir los mensajes.
 *   REMITENTE: un correo de TU dominio (p. ej. contacto@tudominio.com). Si lo dejas vacío
 *              se usa no-reply@<tu dominio>. Hostinger rechaza o manda a spam los correos
 *              cuyo remitente no es del dominio, por eso el visitante va en Reply-To.
 */
const DESTINO   = 'LIS22111240@irapuato.tecnm.mx';
const REMITENTE = '';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function responder(int $codigo, array $datos): void {
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    responder(405, ['ok' => false, 'error' => 'Método no permitido.']);
}

// Trampa para bots: un campo oculto que una persona nunca llena
if (!empty($_POST['sitio'])) {
    responder(200, ['ok' => true]);
}

// Limpieza: sin saltos de línea en nombre y correo (evita inyección de cabeceras)
$nombre  = trim(preg_replace('/[\r\n]+/', ' ', (string)($_POST['nombre'] ?? '')));
$correo  = trim(preg_replace('/[\r\n]+/', '', (string)($_POST['correo'] ?? '')));
$mensaje = trim((string)($_POST['mensaje'] ?? ''));

if (mb_strlen($nombre) < 3 || mb_strlen($nombre) > 80) {
    responder(422, ['ok' => false, 'error' => 'Escribe tu nombre completo (mínimo 3 caracteres).']);
}
if (!filter_var($correo, FILTER_VALIDATE_EMAIL) || mb_strlen($correo) > 120) {
    responder(422, ['ok' => false, 'error' => 'Escribe un correo válido, por ejemplo nombre@dominio.com.']);
}
if (mb_strlen($mensaje) < 10 || mb_strlen($mensaje) > 500) {
    responder(422, ['ok' => false, 'error' => 'El mensaje debe tener entre 10 y 500 caracteres.']);
}

// Límite: un mensaje por minuto por dirección IP
$ip      = $_SERVER['REMOTE_ADDR'] ?? 'desconocida';
$marca   = sys_get_temp_dir() . '/contacto_' . hash('sha256', $ip);
if (is_file($marca) && time() - (int)@file_get_contents($marca) < 60) {
    responder(429, ['ok' => false, 'error' => 'Ya enviaste un mensaje hace poco. Espera un minuto e intenta de nuevo.']);
}

$dominio   = preg_replace('/^www\./', '', preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? 'localhost'));
$remitente = REMITENTE !== '' ? REMITENTE : 'no-reply@' . $dominio;

$asunto  = '=?UTF-8?B?' . base64_encode('Contacto desde tu portafolio: ' . $nombre) . '?=';
$cuerpo  = "Nuevo mensaje desde el formulario del portafolio\n\n"
         . "Nombre: $nombre\n"
         . "Correo: $correo\n"
         . "Fecha:  " . date('Y-m-d H:i') . "\n\n"
         . "Mensaje:\n$mensaje\n";
$cabeceras = implode("\r\n", [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: Portafolio <' . $remitente . '>',
    'Reply-To: ' . $correo,
    'X-Mailer: PHP/' . phpversion(),
]);

if (!@mail(DESTINO, $asunto, $cuerpo, $cabeceras, '-f' . $remitente)) {
    responder(500, ['ok' => false, 'error' => 'El servidor no pudo enviar el correo. Escríbeme directo a ' . DESTINO . '.']);
}

@file_put_contents($marca, (string)time());
responder(200, ['ok' => true]);
