// ===============================
// REGISTER PLUGIN DATALABELS
// ===============================
Chart.register(ChartDataLabels);

let chartInstance = null;

document.getElementById('processBtn').addEventListener('click', processFile);
document.getElementById('clearBtn').addEventListener('click', clearData);
document.getElementById('pdfBtn').addEventListener('click', exportPDF);

// ===============================
function processFile() {
  const file = document.getElementById('fileInput').files[0];

  if (!file) {
    alert('Silakan upload file terlebih dahulu.');
    return;
  }
  // VALIDASI FORMAT FILE
  // ===============================
  const allowedExtensions = ['xls', 'xlsx', 'csv'];
  const fileName = file.name.toLowerCase();
  const fileExtension = fileName.split('.').pop();

  if (!allowedExtensions.includes(fileExtension)) {
    alert(
      'Format file tidak didukung!\nSilakan upload file Excel (.xls, .xlsx) atau CSV.'
    );
    fileInput.value = ''; // reset input
    return;
  }

  const reader = new FileReader();

  reader.onload = function (e) {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: 'array' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    const today = new Date().getFullYear();
    let year2 = today - 2000;
    let total = 0;
    let above39 = 0;
    let age17to39 = 0;

    // Mulai dari baris ke-10 (index 9)
    for (let i = 9; i < rows.length; i++) {
      let nik = rows[i][2]; // Kolom C
      let ttl = rows[i][3]; // Kolom D

      if (!nik && !ttl) continue;

      let year = null;

      // Prioritas ambil dari NIK
      if (nik && nik.toString().length >= 12) {
        let yy = nik.toString().substring(10, 12);

        year = yy > year2 ? 1900 + Number(yy) : 2000 + Number(yy);
      }

      // Jika NIK tidak valid, ambil dari TTL
      else if (ttl) {
        let text = ttl.toString();
        year = parseInt(text.slice(-4));
      }

      if (year && !isNaN(year)) {
        let age = today - year;
        total++;

        if (age >= 40) {
          above39++;
        } else if (age >= 17) {
          age17to39++;
        }
      }
    }
    animateCounter('totalData', total);

    // ===============================
    // CEK TARGET PETANI MILENIAL > 23%
    // ===============================
    const targetCard = document.getElementById('targetCard');
    const targetStatus = document.getElementById('targetStatus');
    if (total > 0 && targetCard && targetStatus) {
      const milenialPercentage = (age17to39 / total) * 100;
      const targetPercent = 23;
      const minimalMilenial = Math.ceil((targetPercent / 100) * total);

      if (milenialPercentage >= targetPercent) {
        targetStatus.innerHTML = `Target Tercapai ✅ (${milenialPercentage.toFixed(
          2
        )}%)`;

        targetCard.classList.remove('warning');
        targetCard.classList.add('success');
      } else {
        const kurang = minimalMilenial - age17to39;

        targetStatus.innerHTML = `Target Belum Tercapai ⚠ (${milenialPercentage.toFixed(
          2
        )}%)<br>
       Kurang <b>${kurang}</b> Petani Milenial`;

        targetCard.classList.remove('success');
        targetCard.classList.add('warning');
      }
    }

    // Hapus chart lama kalau ada
    if (chartInstance) {
      chartInstance.destroy();
    }

    // ===============================
    // BUAT CHART DENGAN PERSENTASE
    // ===============================
    chartInstance = new Chart(document.getElementById('chart'), {
      type: 'doughnut',
      data: {
        labels: ['17 - 39 Tahun', 'Di atas 39 Tahun'],
        datasets: [
          {
            data: [age17to39, above39],
            backgroundColor: ['#4CAF50', '#FF9800'],
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          animateScale: true,
        },
        plugins: {
          legend: {
            position: 'top',
          },
          datalabels: {
            color: '#ffffff',
            font: {
              weight: 'bold',
              size: 20,
            },
            textStrokeColor: '#000',
            textStrokeWidth: 3,
            formatter: function (value, context) {
              const dataArr = context.chart.data.datasets[0].data;
              const total = dataArr.reduce((a, b) => a + b, 0);
              if (total === 0) return '0%';
              const percentage = Math.round((value / total) * 100);
              return percentage + '%';
            },
          },
        },
      },
    });
  };

  reader.readAsArrayBuffer(file);
}
// ===============================

function clearData() {
  document.getElementById('fileInput').value = '';
  document.getElementById('totalData').innerText = '0';
  if (chartInstance) chartInstance.destroy();

  const targetCard = document.getElementById('targetCard');
  const targetStatus = document.getElementById('targetStatus');

  if (targetCard && targetStatus) {
    targetCard.classList.remove('success', 'warning');
    targetStatus.innerHTML = '-';
  }
}

function exportPDF() {
  const element = document.getElementById('printArea');

  if (!element) {
    alert('Area cetak tidak ditemukan!');
    return;
  }

  const opt = {
    margin: 10,
    filename: 'Laporan_Klasifikasi_Umur.pdf',
    image: { type: 'pnh', quality: 1 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
  };

  html2pdf().set(opt).from(element).save();
}

function animateCounter(id, target) {
  let element = document.getElementById(id);
  let start = 0;
  let duration = 800;
  let increment = target / (duration / 16);

  let counter = setInterval(() => {
    start += increment;
    if (start >= target) {
      start = target;
      clearInterval(counter);
    }
    element.innerText = Math.floor(start);
  }, 16);
}
