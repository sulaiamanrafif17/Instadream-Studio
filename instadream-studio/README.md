# Instadream Studio

Generator UI interaktif & **VFX Compositor / Motion Tracker** untuk produksi film (`@aninditasafitri`), berjalan 100% di browser tanpa backend eksternal.

## Fitur Utama
- **Layar UI Lengkap**: `Beranda`, `Upload VFX`, `Pop-Up VFX`, `Profil (Grid 4:5)`, `Reels`, `Postingan (Poster Seminar Parenting + QR Upload + Angka Like/Komen/Share di samping ikon)`, `Komentar`, dan `Sutradara Sequence`.
- **✨ Pop-Up VFX**:
  - Notifikasi Love/Komen/Follow, DM Toast, Views Reels, Kartu Follower, Kartu Komentar (1-by-1), **Komentar Muncul & Dorong ke Bawah**, **Komentar Stay Atas & Lanjut ke Bawah**, **Kolom Komentar Full Tanpa Background Feed**, **Pop-Up Profil Akun**, **Pop-Up Postingan Seminar Tersendiri**, dan **Pop-Up Upload Terbaru (0–100%)**.
- **🎥 VFX Studio (Compositor & Motion Tracker)**:
  - Upload footage film (`MP4 / MOV / WebM / PNG / JPG`) dan susun multi-layer grafis langsung dengan kursor.
  - Pengaturan perspektif 3D (`Perspective`, `Rotate X/Y/Z`, `Scale`, `Opacity`).
  - Motion Tracker (`Track #1` & `Track #2`) dengan Keyframe manual + **Auto-Track 25fps**.
  - Pengaturan titik muncul animasi pop-up (`🚀 Titik Muncul`) dan animasi persenan `0→100%` berjalan sesuai durasi untuk grafis Upload.
  - Kustomisasi isi komentar & tema warna grafis langsung di VFX Studio (tersinkron dengan tab Pop-Up VFX) serta ekspor presisi ke **Greenscreen / Bluescreen / Hitam / Alpha**.
- **Render Video 4K · 25fps di Semua Tab**:
  - Pilihan format **MP4 (H.264)** atau **MOV (QuickTime)**, resolusi **`2160×3840` (9:16)**, **`3996×2160` (1.85:1 DCI Flat)**, **`3840×2160`**, **`1920×1080`**, dan **`1846×3996`**, plus tombol salin perintah **FFmpeg ProRes 422 (`.mov`)** & export **PNG 4K**.
- **Simpan Projek & File Repo Terpisah (`project-save.json`)**:
  - Simpan banyak projek di browser (`localStorage` + `IndexedDB`), atau simpan ke file terpisah `project-save.json` lewat server lokal agar ikut terbawa ke GitHub dan bisa dihapus kapan saja.

---

## Cara Menjalankan di Device Lain

### Opsi 1: Online via GitHub Pages (Paling Praktis — Semua Device)
1. Upload / push seluruh isi folder ini ke repositori GitHub Anda.
2. Buka **Settings → Pages** di repo GitHub Anda.
3. Pada **Source**, pilih **Deploy from a branch** → branch **`main`** → folder **`/ (root)`** → **Save**.
4. Tunggu 1–2 menit, lalu buka `https://<username-github-anda>.github.io/<nama-repo>/` di browser pada device mana pun.

### Opsi 2: Offline di Windows (Tanpa Install Apa Pun)
- **Server Lokal (Mendukung `project-save.json`)**: Klik dua kali [`Jalankan-Server-Lokal.bat`](./Jalankan-Server-Lokal.bat) (otomatis membuka `http://127.0.0.1:8790/`).
- **Single-File Portable**: Buka langsung [`Instadream-Studio-Portable.html`](./Instadream-Studio-Portable.html) di Chrome / Edge / Brave.

### Opsi 3: Server Lokal (Mac / Linux / Node / Python)
```bash
# Python 3
python3 -m http.server 8790

# atau Node.js
npx serve -l 8790
```

---

## Cara Menghubungkan & Push ke GitHub
Jika `git` sudah terinstall:
```bash
git init
git add .
git commit -m "Update Instadream Studio: VFX Studio, Pop-Up VFX, 4K 25fps MP4/MOV"
git branch -M main
git remote add origin https://github.com/<username>/<nama-repo>.git
git push -u origin main
```
Atau langsung via browser: buka repo GitHub Anda → **Add file → Upload files**, lalu drag seluruh file di folder ini dan klik **Commit changes**.
