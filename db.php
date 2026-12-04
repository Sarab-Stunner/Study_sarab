<?php
$host = "127.0.0.1";
$user = "root";
$pass = "";
$dbname = "Study_sarab";

$conn = mysqli_connect($host, $user, $pass, $dbname);

if (!$conn) {
    die("Database connection failed: " . mysqli_connect_error());
}
?>