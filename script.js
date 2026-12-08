// =====================================================
// Indonesian Tourism - Script Interaktif & Transaksi
// Penulis: Anggrillya Salwa Irawan (241011401975)
// =====================================================

const riwayatTransaksi = [];

function formatRupiah(angka) {
  return "Rp " + Math.round(angka).toLocaleString("id-ID");
}

// Fungsi menghitung rincian dan total transaksi secara real-time
function hitungTotalTransaksi() {
  const wisataSelect = document.getElementById("pilihWisataSelect");
  const hotelSelect = document.getElementById("pilihHotelSelect");
  const jumlahOrang = Math.max(1, parseInt(document.getElementById("jumlahOrang").value, 10) || 1);
  const jumlahMalam = Math.max(0, parseInt(document.getElementById("jumlahMalam").value, 10) || 0);

  const hargaWisata = parseInt(wisataSelect.value, 10) || 0;
  const hargaHotel = parseInt(hotelSelect.value, 10) || 0;

  const totalWisata = hargaWisata * jumlahOrang;
  const totalHotel = hargaHotel * jumlahMalam;
  const subtotal = totalWisata + totalHotel;

  // Diskon rombongan 5% jika wisatawan >= 4 orang
  const diskon = jumlahOrang >= 4 ? subtotal * 0.05 : 0;
  const setelahDiskon = subtotal - diskon;
  const biayaLayanan = setelahDiskon * 0.02;
  const grandTotal = setelahDiskon + biayaLayanan;

  document.getElementById("sumOrang").textContent = jumlahOrang;
  document.getElementById("sumMalam").textContent = jumlahMalam;
  document.getElementById("sumBiayaWisata").textContent = formatRupiah(totalWisata);
  document.getElementById("sumBiayaHotel").textContent = formatRupiah(totalHotel);
  document.getElementById("sumLayanan").textContent = formatRupiah(biayaLayanan);
  document.getElementById("sumTotal").textContent = formatRupiah(grandTotal);

  const rowDiskon = document.getElementById("rowDiskon");
  if (diskon > 0) {
    rowDiskon.hidden = false;
    document.getElementById("sumDiskon").textContent = "- " + formatRupiah(diskon);
  } else {
    rowDiskon.hidden = true;
  }

  return {
    namaWisata: wisataSelect.options[wisataSelect.selectedIndex].dataset.name,
    namaHotel: hotelSelect.options[hotelSelect.selectedIndex].dataset.name,
    jumlahOrang,
    jumlahMalam,
    totalWisata,
    totalHotel,
    diskon,
    biayaLayanan,
    grandTotal
  };
}

// Memilih paket wisata langsung dari kartu destinasi
function pilihWisata(nama, harga) {
  const select = document.getElementById("pilihWisataSelect");
  for (let i = 0; i < select.options.length; i++) {
    if (parseInt(select.options[i].value, 10) === harga) {
      select.selectedIndex = i;
      break;
    }
  }
  hitungTotalTransaksi();
  document.getElementById("transaksi").scrollIntoView({ behavior: "smooth" });
}

// Memilih hotel langsung dari kartu daftar hotel
function pilihHotel(nama, harga) {
  const select = document.getElementById("pilihHotelSelect");
  for (let i = 0; i < select.options.length; i++) {
    if (parseInt(select.options[i].value, 10) === harga) {
      select.selectedIndex = i;
      break;
    }
  }
  const malamInput = document.getElementById("jumlahMalam");
  if (parseInt(malamInput.value, 10) === 0) {
    malamInput.value = 1;
  }
  hitungTotalTransaksi();
  document.getElementById("transaksi").scrollIntoView({ behavior: "smooth" });
}

// Fungsi memproses data transaksi saat form dikirim
function prosesTransaksi(event) {
  event.preventDefault();
  const errorBox = document.getElementById("formError");
  const nama = document.getElementById("namaLengkap").value.trim();
  const email = document.getElementById("emailWisatawan").value.trim();
  const noHp = document.getElementById("noHp").value.trim();
  const tanggal = document.getElementById("tanggalKunjungan").value;
  const metode = document.getElementById("metodeBayar").value;

  const rincian = hitungTotalTransaksi();

  if (!nama || !email || !noHp || !tanggal) {
    errorBox.textContent = "Mohon lengkapi nama, email, nomor WhatsApp, dan tanggal kunjungan terlebih dahulu.";
    errorBox.hidden = false;
    return;
  }

  if (rincian.grandTotal <= 0) {
    errorBox.textContent = "Pilih minimal satu paket wisata atau hotel dengan durasi menginap minimal 1 malam.";
    errorBox.hidden = false;
    return;
  }

  errorBox.hidden = true;

  const kodeBooking = "TRK-KRC-" + Math.floor(1000 + Math.random() * 9000);
  const dataTransaksi = {
    kode: kodeBooking,
    nama,
    email,
    noHp,
    tanggal,
    metode,
    ...rincian
  };

  riwayatTransaksi.unshift(dataTransaksi);
  renderRiwayat();
  tampilkanStruk(dataTransaksi);
}

function renderRiwayat() {
  const container = document.getElementById("riwayatList");
  if (riwayatTransaksi.length === 0) {
    container.className = "history-empty";
    container.textContent = "Belum ada transaksi yang diproses.";
    return;
  }

  container.className = "";
  container.innerHTML = riwayatTransaksi
    .map(
      (item) => `
      <div class="history-item">
        <strong>${item.kode} &bull; ${item.nama}</strong>
        <span>${item.namaWisata} (${item.jumlahOrang} org)</span><br>
        <span>${item.namaHotel} (${item.jumlahMalam} mlm) &bull; <b>${formatRupiah(item.grandTotal)}</b></span>
      </div>`
    )
    .join("");
}

function tampilkanStruk(data) {
  const content = document.getElementById("receiptContent");
  content.innerHTML = `
    <div class="receipt-row"><span>Kode Booking</span><strong>${data.kode}</strong></div>
    <div class="receipt-row"><span>Nama Wisatawan</span><strong>${data.nama}</strong></div>
    <div class="receipt-row"><span>Tanggal Kunjungan</span><strong>${data.tanggal}</strong></div>
    <div class="receipt-row"><span>Paket Wisata</span><span>${data.namaWisata} (${data.jumlahOrang} org)</span></div>
    <div class="receipt-row"><span>Hotel</span><span>${data.namaHotel} (${data.jumlahMalam} mlm)</span></div>
    <div class="receipt-row"><span>Metode Bayar</span><span>${data.metode}</span></div>
    <hr class="divider">
    <div class="receipt-row"><strong>Total Dibayar</strong><strong>${formatRupiah(data.grandTotal)}</strong></div>
  `;
  document.getElementById("receiptModal").hidden = false;
}

function tutupModal() {
  document.getElementById("receiptModal").hidden = true;
}

// Inisialisasi saat halaman dimuat
document.addEventListener("DOMContentLoaded", () => {
  // Set tanggal default ke besok
  const dateInput = document.getElementById("tanggalKunjungan");
  const besok = new Date();
  besok.setDate(besok.getDate() + 1);
  dateInput.value = besok.toISOString().split("T")[0];

  // Navigasi mobile
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      document.querySelectorAll(".nav-link").forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
    });
  });

  // Filter tempat wisata
  const filterBtns = document.querySelectorAll(".filter-btn");
  const wisataCards = document.querySelectorAll(".wisata-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      wisataCards.forEach((card) => {
        card.style.display = filter === "all" || card.dataset.category === filter ? "flex" : "none";
      });
    });
  });

  // Listener perubahan form biaya
  ["pilihWisataSelect", "pilihHotelSelect", "jumlahOrang", "jumlahMalam"].forEach((id) => {
    document.getElementById(id).addEventListener("input", hitungTotalTransaksi);
    document.getElementById(id).addEventListener("change", hitungTotalTransaksi);
  });

  // Submit form transaksi
  document.getElementById("bookingForm").addEventListener("submit", prosesTransaksi);

  // Modal close
  document.getElementById("closeModalBtn").addEventListener("click", tutupModal);
  document.getElementById("okModalBtn").addEventListener("click", tutupModal);
  document.getElementById("receiptModal").addEventListener("click", (e) => {
    if (e.target.id === "receiptModal") tutupModal();
  });


  // Tombol pilih wisata & hotel dari kartu
  document.querySelectorAll("[data-pilih-wisata]").forEach((btn) => {
    btn.addEventListener("click", () => {
      pilihWisata("", parseInt(btn.dataset.pilihWisata, 10));
    });
  });
  document.querySelectorAll("[data-pilih-hotel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      pilihHotel("", parseInt(btn.dataset.pilihHotel, 10));
    });
  });

  hitungTotalTransaksi();
});
