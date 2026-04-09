//  Inisialisasi Data dari Penyimpanan Browser (LocalStorage)
let dataLaporan = JSON.parse(localStorage.getItem('laporanSampah')) || [];
let dataIuran = JSON.parse(localStorage.getItem('iuranSampah')) || [];

// 1. Navigasi Halaman Tanpa Pindah Tab (Single Page Application)
function navigateTo(targetId) {
    document.querySelectorAll('.spa-section').forEach(sec => {
        sec.classList.remove('active');
    });
    const target = document.getElementById(targetId);
    if(target) target.classList.add('active');

    // Perbarui gaya tampilan tombol navigasi yang sedang aktif
    document.querySelectorAll('.nav-links a, #desktop-nav a, #mobile-nav a').forEach(link => {
        if(link.getAttribute('data-target') === targetId) {
            link.classList.add('active', 'text-primary', 'font-bold');
        } else {
            link.classList.remove('active', 'text-primary', 'font-bold');
        }
    });
}

// Pastikan semua tombol navigasi merespon saat diklik
document.querySelectorAll('a[data-target]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(e.target.getAttribute('data-target'));
    });
});

// 2. Fitur Munculkan Pesan Notifikasi (Toast)
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const alertClass = type === 'success' ? 'alert-success' : (type === 'error' ? 'alert-error' : 'alert-info');
    toast.className = `alert ${alertClass} shadow-lg mb-2 flex flex-row items-center transition-all duration-300`;
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// 3. Fitur Deteksi Lokasi Otomatis (Geolokasi)
function getLocation() {
    const locInput = document.getElementById('lap-lokasi');
    const loading = document.getElementById('lokasi-loading');
    if (navigator.geolocation) {
        loading.classList.remove('hidden');
        navigator.geolocation.getCurrentPosition(
            (position) => {
                loading.classList.add('hidden');
                locInput.value = `Lat: ${position.coords.latitude.toFixed(5)}, Lng: ${position.coords.longitude.toFixed(5)}`;
                showToast('Lokasi berhasil didapatkan!');
            },
            (error) => {
                loading.classList.add('hidden');
                showToast('Gagal memuat lokasi, silakan ketik manual.', 'error');
            }
        );
    } else {
        showToast('Browser tidak mendukung Geolocation.', 'error');
    }
}

// 4. Fitur Pratinjau Gambar Sebelum Diunggah
document.getElementById('lap-foto').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 1.2 * 1024 * 1024) { // Batasan ukuran file maksimal sekitar 1.2MB
        showToast('Ukuran foto terlalu besar (Max 1MB)', 'error');
        this.value = '';
        return;
    }
    const reader = new FileReader();
    reader.onload = function(event) {
        document.getElementById('lap-preview').src = event.target.result;
        document.getElementById('lap-preview-container').classList.remove('hidden');
    };
    reader.readAsDataURL(file);
});

// 5. Fitur Utama Laporan Sampah (Tambah, Tampil, Edit, Hapus)
document.getElementById('form-laporan').addEventListener('submit', function(e) {
    e.preventDefault();
    const photoSrc = document.getElementById('lap-preview').src;
    if (!photoSrc || photoSrc === window.location.href) {
        showToast('Harap pilih foto terlebih dahulu', 'error');
        return;
    }

    const newReport = {
        id: Date.now(),
        nama: document.getElementById('lap-nama').value,
        lokasi: document.getElementById('lap-lokasi').value,
        deskripsi: document.getElementById('lap-deskripsi').value,
        foto: photoSrc, // Menyimpan gambar dalam format teks panjang (base64)
        tanggal: new Date().toLocaleDateString('id-ID')
    };

    dataLaporan.unshift(newReport); // Tambahkan data laporan baru ke urutan paling atas daftar
    localStorage.setItem('laporanSampah', JSON.stringify(dataLaporan));
    

    this.reset();
    document.getElementById('lap-preview-container').classList.add('hidden');
    document.getElementById('lap-preview').src = '';
    
    showToast('Laporan berhasil disimpan!');
    renderLaporan();
    updateDashboard();
});

function renderLaporan() {
    const list = document.getElementById('laporan-list');
    const empty = document.getElementById('laporan-empty');
    
    list.innerHTML = '';
    if (dataLaporan.length === 0) {
        list.classList.add('hidden');
        empty.classList.remove('hidden');
        empty.classList.add('flex');
    } else {
        list.classList.remove('hidden');
        empty.classList.add('hidden');
        empty.classList.remove('flex');
        
        dataLaporan.forEach(laporan => {
            const card = document.createElement('div');
            card.className = "card bg-base-100 shadow-md border border-base-200 mt-2";
            card.innerHTML = `
                <figure class="px-4 pt-4">
                    <img src="${laporan.foto}" alt="Foto Laporan" class="rounded-xl h-48 w-full object-cover" />
                </figure>
                <div class="card-body p-5">
                    <h2 class="card-title text-lg">${laporan.nama}</h2>
                    <p class="text-xs text-base-content/60 mb-2">📅 ${laporan.tanggal} | 📍 ${laporan.lokasi}</p>
                    <p class="text-sm line-clamp-2">${laporan.deskripsi}</p>
                    <div class="card-actions justify-end mt-4">
                        <button class="btn btn-sm btn-outline btn-info" onclick="editLaporan(${laporan.id})">Edit</button>
                        <button class="btn btn-sm btn-outline btn-error" onclick="deleteLaporan(${laporan.id})">Hapus</button>
                    </div>
                </div>
            `;
            list.appendChild(card);
        });
    }
}

function deleteLaporan(id) {
    if(confirm('Yakin ingin menghapus laporan ini?')) {
        dataLaporan = dataLaporan.filter(item => item.id !== id);
        localStorage.setItem('laporanSampah', JSON.stringify(dataLaporan));
        showToast('Laporan berhasil dihapus');
        renderLaporan();
        updateDashboard();
    }
}

function editLaporan(id) {
    const item = dataLaporan.find(l => l.id === id);
    if (!item) return;
    
    document.getElementById('edit-lap-id').value = item.id;
    document.getElementById('edit-lap-nama').value = item.nama;
    document.getElementById('edit-lap-lokasi').value = item.lokasi;
    document.getElementById('edit-lap-deskripsi').value = item.deskripsi;
    
    document.getElementById('modal_edit_laporan').showModal();
}

document.getElementById('form-edit-laporan').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById('edit-lap-id').value);
    const itemIndex = dataLaporan.findIndex(l => l.id === id);
    
    if (itemIndex > -1) {
        dataLaporan[itemIndex].nama = document.getElementById('edit-lap-nama').value;
        dataLaporan[itemIndex].lokasi = document.getElementById('edit-lap-lokasi').value;
        dataLaporan[itemIndex].deskripsi = document.getElementById('edit-lap-deskripsi').value;
        
        localStorage.setItem('laporanSampah', JSON.stringify(dataLaporan));
        document.getElementById('modal_edit_laporan').close();
        showToast('Laporan berhasil diperbarui!');
        renderLaporan();
    }
});

// 6. Fitur Pendataan Iuran (Tambah, Tampil, Edit, Hapus) beserta Perhitungan Dendanya
document.getElementById('form-iuran').addEventListener('submit', function(e) {
    e.preventDefault();
    const newIuran = {
        id: Date.now(),
        nama: document.getElementById('iur-nama').value,
        bulan: document.getElementById('iur-bulan').value,
        jatuhTempo: document.getElementById('iur-jatuhtempo').value,
        status: document.getElementById('iur-status').value
    };
    
    dataIuran.unshift(newIuran);
    localStorage.setItem('iuranSampah', JSON.stringify(dataIuran));
    
    this.reset();
    showToast('Data Iuran berhasil disimpan!');
    renderIuran();
    updateDashboard();
});

function calculateDenda(jatuhTempoStr, status) {
    if (status === 'Lunas') return { textStatus: 'Lunas', denda: 0, hari: 0 };
    
    const today = new Date();
    today.setHours(0,0,0,0);
    const due = new Date(jatuhTempoStr);
    due.setHours(0,0,0,0);
    
    if (today > due) {
        const diffTime = Math.abs(today - due);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return { textStatus: 'Nunggak', denda: diffDays * 2000, hari: diffDays };
    }
    return { textStatus: 'Belum', denda: 0, hari: 0 };
}

function renderIuran() {
    const tbody = document.getElementById('iuran-table-body');
    const empty = document.getElementById('iuran-empty');
    
    tbody.innerHTML = '';
    if (dataIuran.length === 0) {
        empty.classList.remove('hidden');
        empty.classList.add('flex');
    } else {
        empty.classList.add('hidden');
        empty.classList.remove('flex');
        
        dataIuran.forEach(iuran => {
            const { textStatus, denda, hari } = calculateDenda(iuran.jatuhTempo, iuran.status);
            
            let statusBadge = '';
            if (textStatus === 'Lunas') statusBadge = '<span class="badge badge-success badge-sm">Lunas</span>';
            else if (textStatus === 'Nunggak') statusBadge = `<span class="badge badge-error badge-sm tooltip" data-tip="Telat ${hari} hari">Nunggak</span>`;
            else statusBadge = '<span class="badge badge-warning badge-sm">Belum Lunas</span>';
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="font-medium min-w-[150px]">${iuran.nama}</td>
                <td>${iuran.bulan}</td>
                <td class="min-w-[110px]">${iuran.jatuhTempo}</td>
                <td>${statusBadge}</td>
                <td class="${denda > 0 ? 'text-error font-bold' : ''}">Rp ${denda.toLocaleString('id-ID')}</td>
                <td class="text-right min-w-[140px]">
                    <button class="btn btn-xs btn-outline btn-info mb-1 sm:mb-0 sm:mr-1" onclick="editIuran(${iuran.id})">Edit</button>
                    <button class="btn btn-xs btn-outline btn-error" onclick="deleteIuran(${iuran.id})">Hapus</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
}

function deleteIuran(id) {
    if(confirm('Yakin menghapus data iuran ini?')) {
        dataIuran = dataIuran.filter(item => item.id !== id);
        localStorage.setItem('iuranSampah', JSON.stringify(dataIuran));
        showToast('Data iuran dihapus');
        renderIuran();
        updateDashboard();
    }
}

function editIuran(id) {
    const item = dataIuran.find(i => i.id === id);
    if (!item) return;
    
    document.getElementById('edit-iur-id').value = item.id;
    document.getElementById('edit-iur-nama').value = item.nama;
    document.getElementById('edit-iur-bulan').value = item.bulan;
    document.getElementById('edit-iur-jatuhtempo').value = item.jatuhTempo;
    document.getElementById('edit-iur-status').value = item.status;
    
    document.getElementById('modal_edit_iuran').showModal();
}

document.getElementById('form-edit-iuran').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById('edit-iur-id').value);
    const itemIndex = dataIuran.findIndex(i => i.id === id);
    
    if (itemIndex > -1) {
        dataIuran[itemIndex].nama = document.getElementById('edit-iur-nama').value;
        dataIuran[itemIndex].bulan = document.getElementById('edit-iur-bulan').value;
        dataIuran[itemIndex].jatuhTempo = document.getElementById('edit-iur-jatuhtempo').value;
        dataIuran[itemIndex].status = document.getElementById('edit-iur-status').value;
        
        localStorage.setItem('iuranSampah', JSON.stringify(dataIuran));
        document.getElementById('modal_edit_iuran').close();
        showToast('Data iuran diperbarui!');
        renderIuran();
    }
});

// 7. Perbarui Angka Statistik di Halaman Beranda (Dashboard)
function updateDashboard() {
    document.getElementById('dashboard-laporan-count').innerText = dataLaporan.length;
    document.getElementById('dashboard-iuran-count').innerText = dataIuran.length;
}

// 8. Menjalankan Fungsi Awal Saat Website Pertama Kali Dibuka
window.addEventListener('DOMContentLoaded', () => {
    // Memastikan tampilan memuat data yang ada dari penyimpanan browser
    renderLaporan();
    renderIuran();
    updateDashboard();
});