# Museum Lukisan Sejarah (Galeri Silinder)
Simulasi Edukasi Berbasis Grafika Komputer — Three.js (r134, tanpa Blender, tanpa build tool)

Ruangan berbentuk **silinder penuh** (jalan muter 360°), dengan 6 lukisan
bertema sejarah Indonesia menempel rata di dinding melingkar, masing-masing
disorot spotlight + efek sparkle.

## Cara Menjalankan
1. Jalankan via local server (XAMPP / Live Server), **jangan** double-click index.html langsung
   (browser akan blokir loading file lokal karena CORS).
2. Buka `index.html` lewat `http://localhost/.../museum-edukasi-sejarah/index.html`
3. Klik "MULAI JELAJAH" untuk lock pointer mouse.
4. Kontrol:
   - **W A S D** — berjalan muter di dalam ruangan
   - **Mouse** — lihat sekeliling
   - **E** — buka/tutup keterangan sejarah saat dekat lukisan
   - **ESC** — keluar dari pointer lock

## Struktur Folder
```
museum-edukasi-sejarah/
├── index.html          <- file utama, buka ini di browser
├── textures/            <- GANTI file di sini dengan tekstur/lukisan asli kamu
│   ├── floor.jpg
│   ├── wall.jpg
│   ├── ceiling.jpg
│   ├── pedestal.jpg     <- dipakai juga untuk bingkai lukisan & pilar
│   ├── plaque.jpg
│   ├── lukisan1.jpg     <- Proklamasi Kemerdekaan
│   ├── lukisan2.jpg     <- Kejayaan Majapahit
│   ├── lukisan3.jpg     <- Perang Diponegoro
│   ├── lukisan4.jpg     <- Pembangunan Borobudur
│   ├── lukisan5.jpg     <- Sumpah Pemuda
│   └── lukisan6.jpg     <- Jalur Rempah Nusantara
└── js/
    ├── config.js        <- data 6 lukisan + posisi melingkar otomatis
    ├── sky.js            <- shader gradient ambience
    ├── textures.js       <- loader tekstur terpusat + fallback warna
    ├── room.js           <- lantai, dinding silinder, pilar, lighting
    ├── artifacts.js      <- bingkai + kanvas lukisan + plakat
    ├── particles.js      <- sparkle di depan tiap lukisan
    ├── player.js          <- kontrol FPS (WASD + mouse look + collision lingkaran)
    ├── ui.js              <- HUD: info panel, minimap bundar, compass, GUI settings
    └── main.js            <- entry point, render loop
```

## Cara Upload Lukisan / Tekstur Sendiri
Saat ini folder `textures/` berisi **placeholder gradient warna** dengan
rasio aspek berbeda-beda (landscape, persegi, potret) untuk membuktikan
bahwa ukuran lukisan menyesuaikan otomatis ke gambar aslinya.

**Ukuran lukisan sekarang 100% presisi mengikuti gambar:**
Sistem membaca lebar & tinggi asli tiap file (`TextureManager.getAspectRatio`)
lalu menghitung ukuran plane 3D dengan rasio yang **sama persis** — jadi
gambar tidak akan pernah gepeng atau stretch, apa pun bentuk aslinya
(landscape, potret, atau persegi). Ukuran di-fit ke dalam batas maksimum
`CONFIG.paintingWidth` x `CONFIG.paintingHeight` (2.2m x 1.6m) di `config.js`,
supaya keenam lukisan tetap serasi besarnya di galeri.

Untuk pakai lukisan asli:
1. Siapkan gambar lukisan (format .jpg/.png) — **rasio aspek bebas**, tidak
   perlu dipotong/diatur dulu, sistem akan menyesuaikan otomatis. Disarankan
   minimal 1024px di sisi terpanjang agar tidak pecah.
2. **Replace / timpa** file `lukisan1.jpg` s/d `lukisan6.jpg` di folder
   `textures/` dengan gambar barumu — nama harus sama persis (boleh ganti
   ekstensi di `js/textures.js` bagian `TEXTURE_LIST` jika pakai .png).
3. Kalau mau ganti urutan/topik lukisan, edit `PAINTING_TOPICS` di
   `js/config.js` — posisi melingkar akan otomatis mengikuti tanpa perlu
   hitung koordinat manual.
4. Refresh browser. Tidak perlu ubah kode lain.

Jika suatu file tekstur tidak ditemukan / gagal dimuat, sistem otomatis
fallback ke warna solid (tidak akan error/crash).

## Menambah / Mengurangi Jumlah Lukisan
Karena posisi dihitung otomatis secara melingkar (`360° / jumlah lukisan`),
kamu cukup tambah/hapus entri di array `PAINTING_TOPICS` pada `js/config.js`
beserta tekstur barunya di `js/textures.js` — semua lukisan akan otomatis
re-spasi merata mengelilingi dinding.

## Pemenuhan Spesifikasi Soal
| No | Spesifikasi | Implementasi |
|----|-------------|---------------|
| a | Objek 2D/3D | Ruangan silinder 3D + 6 lukisan (plane bertekstur) + bingkai 3D |
| b | Texture mapping | `textures.js` — load tekstur lokal ke lantai, dinding, lukisan, bingkai |
| c | Lighting | Ambient + Hemisphere + SpotLight per lukisan + PointLight pusat (`room.js`) |
| d | Kontrol keyboard/mouse | WASD + mouse look (PointerLockControls) + tombol E (`player.js`) |
| e | GUI konfigurasi | Panel kecerahan, toggle partikel, volume langkah (`ui.js`) |
| f | Particle system | Sparkle melayang di depan tiap lukisan (`particles.js`) |
| g | Physics engine | *(opsional sesuai soal — belum diimplementasi)* |
| h | Pathfinding | *(opsional sesuai soal — tidak relevan untuk galeri statis ini)* |

> Soal menyatakan poin g dan h "apabila diperlukan sesuai kebutuhan proyek".
> Untuk galeri lukisan yang sifatnya eksploratif (bukan game dengan
> NPC/musuh), physics engine dan pathfinding tidak esensial. Kalau dosen
> tetap mewajibkan keduanya ada, kabari saya — bisa ditambahkan physics
> ringan (lampu gantung berayun dengan gravitasi) atau NPC pemandu yang
> berjalan otomatis mengelilingi galeri dengan pathfinding sederhana.

## Mengapa Bentuk Lukisan Lebih Rapi Dibanding Versi Artefak 3D
Versi sebelumnya (artefak keris/guci/arca dsb dari primitif Three.js)
rawan terlihat "ngaco" karena geometri harus dibentuk manual dari
box/cylinder/lathe — hasilnya sangat tergantung ketelitian parameter.
Lukisan di versi ini cukup berupa **plane datar bertekstur**, sehingga
tampilan akhirnya 100% ditentukan oleh kualitas gambar yang kamu upload,
bukan oleh kerumitan geometri — jauh lebih mudah terlihat rapi dan profesional.

Selain itu, **ukuran plane dihitung otomatis dari rasio aspek asli gambar**
(bukan ukuran tetap), sehingga gambar landscape, potret, maupun persegi
semuanya tampil presisi sesuai proporsi aslinya — tidak ada lagi gambar
yang gepeng atau ter-stretch.

