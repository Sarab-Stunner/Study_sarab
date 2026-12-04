<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

session_start();
include "db.php";

$email = trim($_POST['email'] ?? '');
$password = trim($_POST['password'] ?? '');

$loginOk = false;

if ($email === "sarabesh@example.com" && $password === "FSD_123sarab") {
    $loginOk = true;
}

$sql = "SELECT * FROM users WHERE email = ? AND password = ?";
$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "ss", $email, $password);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

if ($result && mysqli_num_rows($result) === 1) {
    $loginOk = true;
}

if ($loginOk) {
    $_SESSION['user'] = $email;
    header("Location: index.html");
    exit();
} else {
    echo "<script>alert('Invalid email or password'); window.location.href='login.html';</script>";
}
?>