# anatomimudah

Simulasi tentamen anatomi blok neurosensori. Pengguna cukup membuka link, tanpa login. Admin masuk lewat "Masuk admin" di bagian bawah halaman.

## Mengaktifkan bagian admin (sekali saja)

Sebelum dipasang, web tetap jalan dengan soal bawaan, dan halaman admin terbuka dalam mode coba.

1. **Buat project** di supabase.com (paket Free).
2. **Siapkan database.** Buka SQL Editor, tempel seluruh isi `supabase/setup.sql`, lalu Run.
3. **Buat akun admin.** Buka Authentication, Users, Add user. Isi email dan kata sandi, lalu centang Auto Confirm User. Setelah itu jalankan di SQL Editor (ganti emailnya):
   ```sql
   insert into public.admin select id from auth.users where email = 'emailmu@contoh.com';
   ```
   Ulangi untuk menambah admin lain. Matikan pendaftaran akun baru di pengaturan Authentication.
4. **Sambungkan web.** Isi `config.js` dengan Project URL dan publishable key. Jangan pakai secret key atau service_role key.
5. **Pindahkan soal.** Masuk sebagai admin, lalu tekan "Pindahkan soal bawaan".

## Catatan

- Project Supabase gratis dijeda kalau seminggu tidak ada aktivitas. Selama dijeda, pengguna memakai salinan soal terakhir atau soal bawaan.
- Kunci jawaban bisa dilihat orang yang membuka kode halaman. Cocok untuk latihan, bukan ujian.
- Foto preparat milik Departemen Anatomi FK UII, dipakai dengan izin. Label dari catatan praktikum Nayla Zahra.
