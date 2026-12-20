# Taskly - Full-Stack To-Do List App

Aplikasi manajemen tugas (To-Do List) full-stack yang dibangun menggunakan **Next.js** (frontend) dan **Laravel 11 REST API** (backend) dengan database **MySQL**.

## Tech Stack
- **Frontend:** Next.js, TypeScript, Tailwind CSS
- **Backend:** Laravel 11 (PHP)
- **Database:** MySQL

## Cara Menjalankan Proyek di Lokal

### 1. Backend (`laravel11`)
1. Pastikan **Apache & MySQL (XAMPP)** sudah menyala.
2. Buka terminal dan masuk ke folder `laravel11`:
   ```bash
   cd laravel11
   ```
3. Install dependency:
   ```bash
   composer install
   ```
4. Salin file `.env.example` menjadi `.env`:
   ```bash
   copy .env.example .env
   ```
5. Buat database kosong di phpMyAdmin (misalnya bernama `laravel`), lalu sesuaikan konfigurasi database di file `.env`:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=laravel
   DB_USERNAME=root
   DB_PASSWORD=
   ```
6. Generate app key dan jalankan migrasi tabel:
   ```bash
   php artisan key:generate
   php artisan migrate
   ```
7. Jalankan server Laravel:
   ```bash
   php artisan serve
   ```

### 2. Frontend (`todo-frontend`)
1. Buka terminal baru dan masuk ke folder `todo-frontend`:
   ```bash
   cd todo-frontend
   ```
2. Install dependency:
   ```bash
   npm install
   ```
3. Jalankan aplikasi:
   ```bash
   npm run dev
   ```
4. Buka **`http://localhost:3000`** di browser.
