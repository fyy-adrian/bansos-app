import { useRouter } from "next/router";
import { Fragment, useState, useEffect } from "react";
import Button from "@mui/material/Button";
import classes from "./css/index.module.css";
import Image from "next/image";
import loadingImg from '../src/images/loading.jpg';
import Walikota from '../src/images/walikota_bdl.png'
import WakilWalikota from '../src/images/wakil_walikota_bdl.png'
import Copyright from "../src/Copyright";

function FormResponse() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isEligible, setIsEligible] = useState(false);
  const [score, setScore] = useState(0);
  const [pemohon, setPemohon] = useState(null);

  // Konfigurasi SAW
  const BOBOT = {
    penghasilan: 0.30,
    pekerjaan: 0.20,
    jumlahKeluarga: 0.15,
    kondisiRumah: 0.15,
    alasanBantuan: 0.15,
    umur: 0.05
  };

  const SKOR_PEKERJAAN = {
    'pengangguran': 5,
    'buruh': 4,
    'petani': 4,
    'pedagang': 3,
    'karyawan swasta': 3,
    'pegawai negeri': 1,
    'wiraswasta': 2,
    'lainnya': 3
  };

  const SKOR_RUMAH = {
    'numpang': 5,
    'kontrakan': 4,
    'rumah sendiri': 2,
    'rumah dinas': 1
  };

  const SKOR_ALASAN = {
    1: 5, // Kehilangan pekerjaan - prioritas tinggi
    2: 5, // Kepala keluarga sakit/cacat/meninggal - prioritas tinggi
    3: 5, // Tergolong keluarga miskin - prioritas tinggi
    4: 4, // Terkena bencana alam/kebakaran - prioritas sedang-tinggi
    5: 3, // Biaya pendidikan anak tidak terpenuhi - prioritas sedang
    6: 4, // Penghasilan tidak mencukupi kebutuhan dasar - prioritas sedang-tinggi
    7: 2  // Lainnya - prioritas rendah
  };

  const THRESHOLD = 0.50;

  useEffect(() => {
    const { data } = router.query;

    if (data) {
      try {
        const parsedData = JSON.parse(data);
        setPemohon(parsedData);

        setTimeout(() => {
          const sawScore = hitungSAW(parsedData);
          setScore(sawScore);
          setIsEligible(sawScore >= THRESHOLD);
          setIsLoading(false);
        }, 1500);
      } catch (error) {
        console.error('Error parsing data:', error);
        setIsLoading(false);
      }
    }
  }, [router.query]);

  function hitungSAW(data) {
    const MAX_VALUES = {
      umur: 70,
      jumlahKeluarga: 10,
      pekerjaan: 5,
      rumah: 5,
      alasan: 5
    };

    const MIN_PENGHASILAN = 500000;
    const penghasilan = parseInt(data.penghasilanPerbulan) || 1000000;

    const umur = parseInt(data.umur) || 0;
    const normUmur = umur / MAX_VALUES.umur;

    const jumlahKeluarga = parseInt(data.jumlahAnggotaKeluarga) || 1;
    const normJumlahKeluarga = jumlahKeluarga / MAX_VALUES.jumlahKeluarga;

    const normPenghasilan = Math.min(MIN_PENGHASILAN / penghasilan, 1);

    const pekerjaan = data.pekerjaan?.toLowerCase() || 'lainnya';
    const skorPekerjaan = SKOR_PEKERJAAN[pekerjaan] || SKOR_PEKERJAAN['lainnya'];
    const normPekerjaan = skorPekerjaan / MAX_VALUES.pekerjaan;

    const rumah = data.kondisiRumah?.toLowerCase() || 'rumah sendiri';
    const skorRumah = SKOR_RUMAH[rumah] || SKOR_RUMAH['rumah sendiri'];
    const normRumah = skorRumah / MAX_VALUES.rumah;

    const alasan = parseInt(data.alasanBantuan) || 4;
    const skorAlasan = SKOR_ALASAN[alasan] || SKOR_ALASAN[4];
    const normAlasan = skorAlasan / MAX_VALUES.alasan;

    const nilaiAkhir =
      (BOBOT.umur * normUmur) +
      (BOBOT.jumlahKeluarga * normJumlahKeluarga) +
      (BOBOT.penghasilan * normPenghasilan) +
      (BOBOT.pekerjaan * normPekerjaan) +
      (BOBOT.kondisiRumah * normRumah) +
      (BOBOT.alasanBantuan * normAlasan);

    console.log('=== DETAIL PERHITUNGAN SAW ===');
    console.log('Normalisasi Umur:', normUmur.toFixed(3));
    console.log('Normalisasi Jumlah Keluarga:', normJumlahKeluarga.toFixed(3));
    console.log('Normalisasi Penghasilan:', normPenghasilan.toFixed(3));
    console.log('Normalisasi Pekerjaan:', normPekerjaan.toFixed(3));
    console.log('Normalisasi Rumah:', normRumah.toFixed(3));
    console.log('Normalisasi Alasan:', normAlasan.toFixed(3));
    console.log('NILAI AKHIR SAW:', nilaiAkhir.toFixed(3));

    return nilaiAkhir;
  }

  function goToHome() {
    router.push("/");
  }

  function getNomorRegistrasi() {
    const now = new Date();
    const tahun = now.getFullYear();
    const bulan = String(now.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `REG-${tahun}${bulan}-${random}`;
  }

  function getTanggalVerifikasi() {
    const now = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return now.toLocaleDateString('id-ID', options);
  }

  if (isLoading) {
    return (
      <div className={classes.center}>
        <Image height="300" width="300" src={loadingImg} alt="Loading" />
        <h1 className={classes.text}>
          Silakan tunggu, sedang memproses data...
        </h1>
        <Copyright />
      </div>
    );
  }

  if (!pemohon) {
    return (
      <div className={classes.center}>
        <h2>Data tidak ditemukan</h2>
        <Button variant="contained" onClick={goToHome}>
          Kembali ke Halaman Utama
        </Button>
      </div>
    );
  }

  return (
    <Fragment>
      <div className={classes.center}>
        <div style={{
          maxWidth: '800px',
          width: '100%',
          padding: '40px',
          background: 'white',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          borderRadius: '15px',
          margin: '20px auto'
        }}>
          {/* Header */}
          <div style={{
            textAlign: 'center',
            borderBottom: '3px solid #1976d2',
            paddingBottom: '20px',
            marginBottom: '30px'
          }}>
            <div style={{
              display: "flex",
              flexDirection: "row",
              gap: "18px",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "5px",
                alignItems: "center",
                justifyContent: "center"
              }}>
                <div className={classes.logo}><Image height="50" width="50" src={Walikota} /></div>
              </div>
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "5px",
                alignItems: "center",
                justifyContent: "center"
              }}>
                <div className={classes.logo}><Image height="50" width="50" src={WakilWalikota} /></div>
              </div>
            </div>
            <h1 style={{ margin: '10px 0', color: '#1976d2', fontSize: '24px' }}>
              SISTEM VERIFIKASI PENERIMA BANTUAN SOSIAL
            </h1>
            <p style={{ color: '#666', fontSize: '14px', margin: '5px 0' }}>
              Metode Simple Additive Weighting (SAW)
            </p>
          </div>

          {/* Info Pemohon */}
          <div style={{
            background: '#f8f9fa',
            padding: '20px',
            borderRadius: '10px',
            marginBottom: '25px',
            border: '1px solid #e0e0e0'
          }}>
            <h3 style={{ margin: '0 0 15px 0', color: '#333', fontSize: '18px' }}>
              📋 Data Pemohon
            </h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <tr style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '10px 0', fontWeight: 'bold', width: '200px', textAlign: 'left' }}>Nama Lengkap</td>
                  <td style={{ padding: '10px 0', width: '20px', textAlign: 'center' }}>:</td>
                  <td style={{ padding: '10px 0', textAlign: 'right' }}>{pemohon.nama}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '10px 0', fontWeight: 'bold', textAlign: 'left' }}>NIK</td>
                  <td style={{ padding: '10px 0', textAlign: 'center' }}>:</td>
                  <td style={{ padding: '10px 0', textAlign: 'right' }}>{pemohon.nik}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '10px 0', fontWeight: 'bold', textAlign: 'left' }}>No. KK</td>
                  <td style={{ padding: '10px 0', textAlign: 'center' }}>:</td>
                  <td style={{ padding: '10px 0', textAlign: 'right' }}>{pemohon.kk}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '10px 0', fontWeight: 'bold', textAlign: 'left' }}>No. Registrasi</td>
                  <td style={{ padding: '10px 0', textAlign: 'center' }}>:</td>
                  <td style={{ padding: '10px 0', textAlign: 'right' }}>{getNomorRegistrasi()}</td>
                </tr>
                <tr>
                  <td style={{ padding: '10px 0', fontWeight: 'bold', textAlign: 'left' }}>Tanggal Verifikasi</td>
                  <td style={{ padding: '10px 0', textAlign: 'center' }}>:</td>
                  <td style={{ padding: '10px 0', textAlign: 'right' }}>{getTanggalVerifikasi()}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Hasil Analisis */}
          <div style={{
            background: '#fff3cd',
            padding: '20px',
            borderRadius: '10px',
            marginBottom: '25px',
            border: '2px solid #ffc107'
          }}>
            <h3 style={{ margin: '0 0 15px 0', color: '#856404', fontSize: '18px' }}>
              📊 Hasil Analisis Sistem
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '15px',
              marginBottom: '15px'
            }}>
              <div style={{
                background: 'white',
                padding: '15px',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <p style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#666' }}>Skor SAW</p>
                <p style={{ margin: '0', fontSize: '28px', fontWeight: 'bold', color: '#1976d2' }}>
                  {(score * 100).toFixed(1)}%
                </p>
              </div>
              <div style={{
                background: 'white',
                padding: '15px',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <p style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#666' }}>Batas Minimum</p>
                <p style={{ margin: '0', fontSize: '28px', fontWeight: 'bold', color: '#666' }}>
                  {(THRESHOLD * 100)}%
                </p>
              </div>
            </div>
            <div style={{
              background: 'white',
              padding: '12px',
              borderRadius: '8px',
              textAlign: 'center',
              fontSize: '14px',
              color: '#666'
            }}>
              {isEligible ? (
                <span style={{ color: '#4caf50', fontWeight: 'bold' }}>
                  ✓ Memenuhi syarat minimum ({(score * 100).toFixed(1)}% ≥ {(THRESHOLD * 100)}%)
                </span>
              ) : (
                <span style={{ color: '#f44336', fontWeight: 'bold' }}>
                  ✗ Belum memenuhi syarat minimum ({(score * 100).toFixed(1)}% &lt; {(THRESHOLD * 100)}%)
                </span>
              )}
            </div>
          </div>

          {/* Status Akhir */}
          {isEligible ? (
            <div style={{
              background: 'linear-gradient(135deg, #4caf50 0%, #45a049 100%)',
              color: 'white',
              padding: '30px',
              borderRadius: '10px',
              textAlign: 'center',
              marginBottom: '25px',
              boxShadow: '0 4px 15px rgba(76, 175, 80, 0.3)'
            }}>
              <div style={{ fontSize: '60px', marginBottom: '10px' }}>✅</div>
              <h2 style={{ margin: '0 0 10px 0', fontSize: '24px' }}>
                LAYAK MENERIMA BANTUAN SOSIAL
              </h2>
              <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>
                Selamat! Berdasarkan analisis sistem menggunakan metode SAW,<br />
                data Anda memenuhi kriteria untuk menerima bantuan sosial.
              </p>
              {/* <div style={{
                background: 'rgba(255,255,255,0.2)',
                padding: '15px',
                borderRadius: '8px',
                marginTop: '20px',
                fontSize: '14px'
              }}>
                <p style={{ margin: '0' }}>
                  ℹ️ Data akan diproses lebih lanjut oleh tim verifikasi.<br />
                  Harap simpan nomor registrasi Anda untuk pengecekan status.
                </p>
              </div> */}
            </div>
          ) : (
            <div style={{
              background: 'linear-gradient(135deg, #f44336 0%, #e53935 100%)',
              color: 'white',
              padding: '30px',
              borderRadius: '10px',
              textAlign: 'center',
              marginBottom: '25px',
              boxShadow: '0 4px 15px rgba(244, 67, 54, 0.3)'
            }}>
              <div style={{ fontSize: '60px', marginBottom: '10px' }}>❌</div>
              <h2 style={{ margin: '0 0 10px 0', fontSize: '24px' }}>
                BELUM LAYAK MENERIMA BANTUAN
              </h2>
              <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>
                Mohon maaf, berdasarkan analisis sistem menggunakan metode SAW,<br />
                skor kelayakan belum mencapai batas minimum yang ditetapkan.
              </p>
              {/* <div style={{
                background: 'rgba(255,255,255,0.2)',
                padding: '15px',
                borderRadius: '8px',
                marginTop: '20px',
                fontSize: '14px'
              }}>
                <p style={{ margin: '0' }}>
                  ℹ️ Anda dapat mengajukan kembali jika terjadi perubahan kondisi<br />
                  ekonomi atau data yang dapat meningkatkan skor kelayakan.
                </p>
              </div> */}
            </div>
          )}

          {/* Keterangan Metode */}
          {/* <div style={{
            background: '#e3f2fd',
            padding: '15px',
            borderRadius: '8px',
            fontSize: '13px',
            color: '#1565c0',
            marginBottom: '20px',
            border: '1px solid #90caf9'
          }}>
            <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>
              📌 Tentang Metode Simple Additive Weighting (SAW)
            </p>
            <p style={{ margin: '0', lineHeight: '1.6' }}>
              Sistem ini menggunakan 6 kriteria penilaian: Penghasilan (30%), Pekerjaan (20%),
              Jumlah Anggota Keluarga (15%), Kondisi Rumah (15%), Alasan Bantuan (15%), dan Umur (5%).
              Setiap kriteria dinilai dan dinormalisasi, kemudian dikalikan dengan bobot masing-masing
              untuk menghasilkan skor akhir.
            </p>
          </div> */}

          {/* Tombol */}
          <div style={{ textAlign: 'center' }}>
            <Button
              variant="contained"
              onClick={goToHome}
              size="large"
              style={{
                padding: '12px 40px',
                fontSize: '16px',
                textTransform: 'none',
                borderRadius: '8px'
              }}
            >
              Kembali ke Halaman Utama
            </Button>
          </div>

          {/* Footer */}
          <div style={{
            marginTop: '30px',
            paddingTop: '20px',
            borderTop: '1px solid #e0e0e0',
            textAlign: 'center',
            fontSize: '12px',
            color: '#999'
          }}>
            <p style={{ margin: '0' }}>
              * Hasil ini merupakan analisis awal sistem. Keputusan akhir akan dilakukan
              melalui proses verifikasi dan validasi lebih lanjut oleh petugas terkait.
            </p>
          </div>
        </div>

        <Copyright />
      </div>
    </Fragment>
  );
}

export default FormResponse;