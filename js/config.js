// ============================================================
// CONFIG.JS - Pengaturan global & data artefak museum.
// VERSI 2 LANTAI PENUH: lantai dasar (6 lukisan) + mezzanine
// (6 lukisan), dihubungkan tangga spiral mengikuti kelengkungan
// dinding silinder. Total 7 slot sudut per lantai: 1 untuk tangga,
// 6 sisanya terisi penuh lukisan (tidak ada dinding kosong).
// ============================================================

const CONFIG = {
  roomRadius: 13,
  floorHeight: 4.5,
  floor2BaseY: 4.5,
  walkSpeed: 6.0,
  lookSensitivity: 1.0,
  interactDistance: 4.5,
  playerHeight: 1.7,
  paintingWidth: 2.2,
  paintingHeight: 1.6,
  paintingWallOffset: 0.06,

  mezzanineInnerRadius: 6.5,
  mezzanineOuterRadius: 13,
  stairWidth: 1.4,
  stairAngleSpan: Math.PI / 2.2,
};

const TOTAL_SLOTS = 7;
const STAIR_SLOT = 0;

// ---------- LANTAI 1 (DASAR) - 6 lukisan, slot 1-6 ----------
const PAINTING_TOPICS_FLOOR1 = [
  {
    id: "proklamasi",
    name: "Proklamasi Kemerdekaan",
    period: "17 Agustus 1945",
    description:
      "Lukisan ini menggambarkan momen pembacaan teks proklamasi kemerdekaan Indonesia di Jalan Pegangsaan Timur, Jakarta. Peristiwa ini menjadi titik awal lahirnya bangsa Indonesia sebagai negara merdeka dan berdaulat.",
    textureFile: "lukisan1.jpg",
    floor: 1,
    slot: 1,
  },
  {
    id: "majapahit",
    name: "Kejayaan Majapahit",
    period: "Abad ke-14 Masehi",
    description:
      "Menggambarkan masa keemasan Kerajaan Majapahit di bawah pemerintahan Hayam Wuruk dan Patih Gajah Mada, ketika wilayah kekuasaannya membentang luas di Nusantara melalui Sumpah Palapa.",
    textureFile: "lukisan2.jpg",
    floor: 1,
    slot: 2,
  },
  {
    id: "sriwijaya",
    name: "Kerajaan Sriwijaya",
    period: "Abad ke-7 - 13 Masehi",
    description:
      "Menggambarkan kejayaan Kerajaan Sriwijaya sebagai kekuatan maritim dan pusat pembelajaran agama Buddha terbesar di Asia Tenggara, menguasai jalur pelayaran dan perdagangan di Selat Malaka selama berabad-abad.",
    textureFile: "lukisan7.jpg",
    floor: 1,
    slot: 3,
  },
  {
    id: "diponegoro",
    name: "Perang Diponegoro",
    period: "1825 - 1830 Masehi",
    description:
      "Lukisan ini merekam perlawanan Pangeran Diponegoro terhadap kolonial Belanda dalam Perang Jawa, salah satu perang terbesar dan terlama dalam sejarah perlawanan terhadap penjajahan di Nusantara.",
    textureFile: "lukisan3.jpg",
    floor: 1,
    slot: 4,
  },
  {
    id: "prambanan",
    name: "Candi Prambanan",
    period: "Abad ke-9 Masehi",
    description:
      "Menggambarkan kemegahan Candi Prambanan, kompleks candi Hindu terbesar di Indonesia yang dipersembahkan untuk Trimurti, dibangun pada masa Kerajaan Mataram Kuno sebagai mahakarya arsitektur dan seni pahat klasik.",
    textureFile: "lukisan8.jpg",
    floor: 1,
    slot: 5,
  },
  {
    id: "voc",
    name: "VOC dan Tanam Paksa",
    period: "Abad ke-17 - 19 Masehi",
    description:
      "Menggambarkan dominasi ekonomi VOC (Vereenigde Oostindische Compagnie) dan sistem tanam paksa (cultuurstelsel) yang diterapkan pemerintah kolonial, memaksa rakyat menanam komoditas ekspor demi keuntungan Belanda.",
    textureFile: "lukisan9.jpg",
    floor: 1,
    slot: 6,
  },
];

// ---------- LANTAI 2 (MEZZANINE) - 6 lukisan, slot 1-6 ----------
const PAINTING_TOPICS_FLOOR2 = [
  {
    id: "borobudur",
    name: "Pembangunan Borobudur",
    period: "Abad ke-8 - 9 Masehi",
    description:
      "Menggambarkan proses pembangunan Candi Borobudur pada masa Dinasti Syailendra, salah satu monumen Buddha terbesar di dunia yang menjadi mahakarya arsitektur dan seni pahat Nusantara kuno.",
    textureFile: "lukisan4.jpg",
    floor: 2,
    slot: 1,
  },
  {
    id: "sumpahpemuda",
    name: "Sumpah Pemuda",
    period: "28 Oktober 1928",
    description:
      "Lukisan ini menampilkan momen Kongres Pemuda II yang melahirkan ikrar Sumpah Pemuda, tonggak penting persatuan bangsa yang menyatukan tekad pemuda dari berbagai daerah untuk satu tanah air, bangsa, dan bahasa.",
    textureFile: "lukisan5.jpg",
    floor: 2,
    slot: 2,
  },
  {
    id: "surabaya",
    name: "Pertempuran Surabaya",
    period: "10 November 1945",
    description:
      "Menggambarkan perjuangan heroik arek-arek Surabaya melawan pasukan Sekutu dan NICA, pertempuran besar pertama pasca-proklamasi yang kemudian diperingati sebagai Hari Pahlawan Nasional.",
    textureFile: "lukisan10.jpg",
    floor: 2,
    slot: 3,
  },
  {
    id: "rempah",
    name: "Jalur Rempah Nusantara",
    period: "Abad ke-15 - 17 Masehi",
    description:
      "Menggambarkan ramainya aktivitas perdagangan rempah-rempah di pelabuhan Nusantara yang menarik pedagang dari Eropa, Timur Tengah, India, hingga Tiongkok, menjadikan kawasan ini pusat jalur dagang dunia.",
    textureFile: "lukisan6.jpg",
    floor: 2,
    slot: 4,
  },
  {
    id: "kaa",
    name: "Konferensi Asia Afrika",
    period: "18 - 24 April 1955",
    description:
      "Menggambarkan momen bersejarah Konferensi Asia Afrika di Bandung, di mana Indonesia memimpin solidaritas negara-negara Asia dan Afrika dalam menentang kolonialisme dan memperjuangkan perdamaian dunia.",
    textureFile: "lukisan11.jpg",
    floor: 2,
    slot: 5,
  },
  {
    id: "reformasi",
    name: "Reformasi 1998",
    period: "Mei 1998",
    description:
      "Menggambarkan gerakan mahasiswa dan rakyat yang menuntut reformasi total, mengakhiri tiga dekade pemerintahan Orde Baru dan membuka babak baru demokrasi serta kebebasan pers di Indonesia.",
    textureFile: "lukisan12.jpg",
    floor: 2,
    slot: 6,
  },
];

function computePaintingTransform(topic) {
  const angle = (topic.slot / TOTAL_SLOTS) * Math.PI * 2;
  const r = CONFIG.roomRadius - CONFIG.paintingWallOffset;

  const x = Math.sin(angle) * r;
  const z = -Math.cos(angle) * r;

  const facingX = -x;
  const facingZ = -z;
  const rotationY = Math.atan2(facingX, facingZ);

  const baseY = topic.floor === 2 ? CONFIG.floor2BaseY : 0;

  return Object.assign({}, topic, {
    position: { x: x, z: z },
    rotationY: rotationY,
    wallAngle: angle,
    baseY: baseY,
  });
}

const ARTIFACTS_DATA = PAINTING_TOPICS_FLOOR1
  .concat(PAINTING_TOPICS_FLOOR2)
  .map(computePaintingTransform);

const STAIR_CENTER_ANGLE = (STAIR_SLOT / TOTAL_SLOTS) * Math.PI * 2;