import {
  addByRounding,
  divideByFactors,
  divideByFive,
  fractions,
  multiplyByParts,
  multiplyDecimals,
  type MentalMathProblem,
} from "../services/mental-math";

type LocalizedText = { id: string; en: string };

interface Technique {
  title: LocalizedText;
  rule: LocalizedText;
  example: MentalMathProblem;
  pool: MentalMathProblem[];
}

interface Topic {
  title: LocalizedText;
  foundation: LocalizedText;
  techniques: Technique[];
}

const pool = (create: (index: number) => MentalMathProblem) =>
  Array.from({ length: 24 }, (_, index) => create(index));

export const mentalMathTopics: Topic[] = [
  {
    title: { id: "Perkalian 2 digit", en: "2-digit multiplication" },
    foundation: {
      id: "Pahami nilai tempat. Pada 23, angka 2 berarti 20. Gunakan tabel perkalian dasar untuk menghitung tiap bagian.",
      en: "Understand place value. In 23, the 2 represents 20. Use basic multiplication facts to work out each part.",
    },
    techniques: [{
      title: { id: "Pecah puluhan dan satuan", en: "Split tens and ones" },
      rule: {
        id: "Pecah salah satu faktor. Kalikan faktor lainnya dengan tiap bagian, lalu jumlahkan semua hasil.",
        en: "Split one factor. Multiply the other factor by each part, then add all the products.",
      },
      example: multiplyByParts(24, 13),
      pool: pool((i) => multiplyByParts(18 + i, 12 + i % 8)),
    }],
  },
  {
    title: { id: "Perkalian 3 digit", en: "3-digit multiplication" },
    foundation: {
      id: "Kenali ratusan, puluhan, dan satuan. Bagian bernilai nol boleh dilewati saat menghitung.",
      en: "Recognize hundreds, tens, and ones. You can skip any place that has a value of zero.",
    },
    techniques: [{
      title: { id: "Pecah berdasarkan nilai tempat", en: "Split by place value" },
      rule: {
        id: "Pecah faktor yang paling mudah dihitung. Mulai dari ratusan atau puluhan terbesar, lalu jumlahkan hasil perkaliannya.",
        en: "Split the easier factor. Start with the largest hundreds or tens, then add the partial products.",
      },
      example: multiplyByParts(123, 214),
      pool: pool((i) => multiplyByParts(106 + i * 7, i < 12 ? 12 + i : 111 + i * 3)),
    }],
  },
  {
    title: { id: "Pembagian cepat", en: "Fast division" },
    foundation: {
      id: "Pembagian adalah kebalikan perkalian. Cek jawaban dengan mengalikan hasil bagi dan pembagi.",
      en: "Division reverses multiplication. Check by multiplying the quotient by the divisor.",
    },
    techniques: [
      {
        title: { id: "Bagi 5 dengan menggandakan", en: "Divide by 5 by doubling" },
        rule: {
          id: "Mengalikan kedua bilangan dengan 2 mempertahankan hasil bagi. Pembaginya menjadi 10, jadi geser koma satu tempat ke kiri.",
          en: "Doubling both numbers keeps the quotient the same. The divisor becomes 10, so move the decimal point one place left.",
        },
        example: divideByFive(135),
        pool: pool((i) => divideByFive(56 + i * 7)),
      },
      {
        title: { id: "Bagi bertahap dengan faktor", en: "Divide in stages using factors" },
        rule: {
          id: "Pecah pembagi menjadi hasil kali dua faktor. Bagi dengan faktor pertama, lalu bagi hasilnya dengan faktor kedua.",
          en: "Write the divisor as a product of two factors. Divide by the first factor, then divide the result by the second.",
        },
        example: divideByFactors(24, 3, 4),
        pool: pool((i) => divideByFactors(12 + i, 2 + i % 4, 3 + i % 3)),
      },
    ],
  },
  {
    title: { id: "Pecahan", en: "Fractions" },
    foundation: {
      id: "Pembilang menunjukkan jumlah bagian. Penyebut menunjukkan berapa bagian sama besar membentuk satu utuh. Mengalikan atau membagi keduanya dengan angka sama menjaga nilainya.",
      en: "The numerator counts the parts. The denominator tells how many equal parts make a whole. Scaling both by the same factor keeps their value.",
    },
    techniques: [
      {
        title: { id: "Tambah pecahan", en: "Add fractions" },
        rule: {
          id: "Cari kelipatan persekutuan terkecil (KPK) penyebut. Ubah kedua pecahan ke penyebut itu, jumlahkan pembilang, lalu sederhanakan.",
          en: "Find the least common multiple of the denominators. Rewrite both fractions with it, add the numerators, and simplify.",
        },
        example: fractions(1, 4, 1, 6, "+"),
        pool: pool((i) => fractions(1 + i % 3, 4 + Math.floor(i / 3), 1, 3 + i % 4, "+")),
      },
      {
        title: { id: "Kurangi pecahan", en: "Subtract fractions" },
        rule: {
          id: "Samakan penyebut dengan KPK. Kurangi pembilang dalam urutan soal, lalu sederhanakan.",
          en: "Use the least common multiple as the common denominator. Subtract the numerators in the given order, then simplify.",
        },
        example: fractions(3, 4, 1, 6, "−"),
        pool: pool((i) => fractions(3 + i % 3, 6 + Math.floor(i / 3), 1, 6 + i % 4, "−")),
      },
      {
        title: { id: "Kalikan pecahan", en: "Multiply fractions" },
        rule: {
          id: "Kalikan kedua pembilang dan kedua penyebut. Sederhanakan dengan membagi pembilang dan penyebut dengan faktor yang sama.",
          en: "Multiply the numerators and multiply the denominators. Simplify by dividing both by the same factor.",
        },
        example: fractions(2, 3, 3, 8, "×"),
        pool: pool((i) => fractions(1 + i % 3, 4 + Math.floor(i / 3), 2, 3 + i % 4, "×")),
      },
      {
        title: { id: "Bagi pecahan", en: "Divide fractions" },
        rule: {
          id: "Balik pecahan pembagi dengan menukar pembilang dan penyebut, lalu kalikan dan sederhanakan.",
          en: "Take the reciprocal of the divisor by swapping its numerator and denominator. Then multiply and simplify.",
        },
        example: fractions(2, 3, 4, 5, "÷"),
        pool: pool((i) => fractions(1 + i % 3, 4 + Math.floor(i / 3), 2, 3 + i % 4, "÷")),
      },
    ],
  },
  {
    title: { id: "Perkalian koma", en: "Decimal multiplication" },
    foundation: {
      id: "Satu angka di belakang koma berarti per sepuluh. Dua angka di belakang koma berarti per seratus.",
      en: "One decimal place represents tenths. Two decimal places represent hundredths.",
    },
    techniques: [{
      title: { id: "Hitung dulu, tempatkan koma", en: "Multiply, then place the decimal" },
      rule: {
        id: "Kalikan seperti bilangan bulat. Jumlahkan banyak angka di belakang koma dari kedua faktor, lalu gunakan jumlah itu untuk menempatkan koma pada hasil.",
        en: "Multiply as whole numbers. Add the number of decimal places in both factors and use that total to place the decimal point in the product.",
      },
      example: multiplyDecimals(24, 3, 1),
      pool: pool((i) => multiplyDecimals(11 + i, 2 + i % 8, i < 12 ? 1 : 2)),
    }],
  },
  {
    title: { id: "Penjumlahan cepat", en: "Fast addition" },
    foundation: {
      id: "Menambah puluhan bulat seperti 40 biasanya lebih mudah. Hitung selisih pembulatan agar hasil tetap tepat.",
      en: "Adding a round multiple of ten such as 40 is often easier. Track the rounding difference to keep the result exact.",
    },
    techniques: [{
      title: { id: "Bulatkan lalu koreksi", en: "Round and adjust" },
      rule: {
        id: "Bulatkan bilangan kedua ke puluhan berikutnya. Tambahkan angka bulat itu, lalu kurangi kelebihan yang tadi ditambahkan.",
        en: "Round the second number up to the next ten. Add that round number, then subtract the extra amount.",
      },
      example: addByRounding(67, 29),
      pool: pool((i) => addByRounding(42 + i * 9, 20 + 10 * Math.floor(i / 3) + 7 + i % 3)),
    }],
  },
];
