<?php

class DB {
    public static function conectar(){
        return new PDO('mysql:host=127.0.0.1;dbname=mysql_src', 'root', 'TeLbAf88$');
    }
}

?>