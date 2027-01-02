# histologigainhal
semangat semua

Web latihan soal histologi. Pengguna cukup membuka link, tanpa login. Admin mengelola soal di `/admin/`.

## Memasang halaman admin (sekali saja)

Sebelum dipasang, web tetap jalan dengan soal bawaan, dan `/admin/` terbuka dalam mode coba.

1. **Buat project** di supabase.com (paket Free). Kata sandi database dibuat dan disimpan sendiri.
2. **Siapkan database.** Buka SQL Editor, tempel seluruh isi `supabase/setup.sql`, lalu Run.
3. **Buat akun admin.** Buka Authentication, Users, Add user, lalu isi email dan kata sandi, dan centang Auto Confirm User. Setelah itu jalankan ini di SQL Editor (ganti emailnya):
   ```sql
   insert into public.admin select id from auth.users where email = 'emailmu@contoh.com';
   ```
   Untuk menambah admin lain, ulangi langkah ini. Di pengaturan Authentication, matikan pendaftaran akun baru.
4. **Sambungkan web.** Isi `config.js` dengan Project URL dan publishable key (atau anon key) dari Supabase. Jangan pakai secret key atau service_role key.
5. **Pindahkan soal.** Buka `/admin/`, masuk, lalu tekan "Pindahkan soal bawaan".

## Hal yang perlu diketahui

- Project Supabase gratis dijeda kalau seminggu tidak ada aktivitas. Selama dijeda, pengguna melihat salinan soal terakhir di browsernya atau soal bawaan. Aktifkan lagi lewat dashboard Supabase.
- Kunci jawaban bisa dilihat orang yang membuka kode halaman. Cocok untuk latihan, bukan untuk ujian.
- "Per bagian" (`bagian/data.js`) dan "Materi PDF" (`materi/daftar.js`) masih diubah lewat file.
- Kalau semua soal satu praktikum dihapus atau disembunyikan, soal bawaannya muncul lagi.
