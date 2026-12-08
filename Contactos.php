<?php
require_once __DIR__ . '/Database.php';

class Contactos {
    private $id;
    private $user;
    private $passwd;

    public function __construct($id = null, $Usuario = null, $Password = null) {
        $this->id = $id;
        $this->user = $Usuario;
        $this->passwd = $Password;
    }

    public function addContacto() {
        try {
            $db = DB::conectar();
            $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

            $passwordHash = password_hash($this->passwd, PASSWORD_DEFAULT);

            $stm = $db->prepare(
                'INSERT INTO form_humano (user, passwd, fecha_envio) VALUES (:user, :passwd, NOW())'
            );

            return $stm->execute([
                ':user'   => $this->user,
                ':passwd' => $passwordHash
            ]);
        } catch (PDOException $e) {
            error_log('Error en addContacto: ' . $e->getMessage());
            return false;
        }
    }
}