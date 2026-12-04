<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

include "db.php";

$fullname   = $_POST['fullname'] ?? '';
$email      = $_POST['email'] ?? '';
$phone      = $_POST['phone'] ?? '';
$college    = $_POST['college'] ?? '';
$department = $_POST['department'] ?? '';
$year       = $_POST['year'] ?? '';
$password   = $_POST['password'] ?? '';
$confirm    = $_POST['confirm-password'] ?? '';

if ($email == "" || $password == "") {
    echo "<script>alert('Please fill all required fields'); window.location.href='register.html';</script>";
    exit();
}

if ($password !== $confirm) {
    echo "<script>alert('Passwords do not match'); window.location.href='register.html';</script>";
    exit();
}

$sql = "INSERT INTO users (fullname, email, phone, college, department, year, password)
        VALUES (?, ?, ?, ?, ?, ?, ?)";

$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "sssssss", $fullname, $email, $phone, $college, $department, $year, $password);

if (mysqli_stmt_execute($stmt)) {
    echo "<script>alert('Account created successfully'); window.location.href='login.html';</script>";
} else {
    echo "<script>alert('Email already exists or error saving'); window.location.href='register.html';</script>";
}
?>