export default class TampilkanCatatan extends HTMLElement {
  constructor() {
    super()
    this.catatan = []
    this.attachShadow({ mode: 'open' })
  }

  // Dipanggil saat elemen ditambahkan ke DOM
  connectedCallback() {
    // Menambahkan event listener untuk event khusus
    document.addEventListener(
      'menambahkandataBaru',
      this.HandlingCatatanBaru.bind(this),
    )
    // Memanggil prosesloaded() dan ambilData() setelah 1,5 detik
    this.prosesloaded()
    setTimeout(() => {
      this.ambilData()
    }, 1500)
  }

  // Mengambil data dari API

  ambilData() {
    fetch('https://notes-api.dicoding.dev/v2/notes')
      .then((Response) => {
        if (!Response.ok) {
          throw new Error('Maaf Fetch Gagal')
        }
        return Response.json()
      })
      .then((data) => {
        this.catatan = data.data
        this.DataCatatan()
      })
      .catch((error) => {
        console.error('Terjadi eror fetch berupa:', error)
        this.penangananEror()
      })
  }

  dataBasedOnid(noteId) {
    return fetch(`https://notes-api.dicoding.dev/v2/notes/${noteId}`)
      .then((Response) => {
        if (!Response.ok) {
          throw new Error('gagal melakukan fetch berdasarkan id')
        }
        return Response.json()
      })
      .then((data) => {
        if (!data.data) {
          throw new Error('data catatan null')
        }
        return data.data
      })
  }

  // ! Render Catatan
  DataCatatan() {
    const kontainerCatatan = document.createElement('div')
    kontainerCatatan.id = 'kontainer'

    // Header data unarchive catatan
    const headerUnarchive = document.createElement('h2')
    headerUnarchive.textContent = 'Data Unarchive '
    headerUnarchive.style.textAlign = 'center'
    headerUnarchive.style.color = '#007bff'
    headerUnarchive.style.fontFamily = 'Arial, sans-serif'
    kontainerCatatan.appendChild(headerUnarchive)

    this.catatan.forEach((data) => {
      const elemenCatatan = document.createElement('div')
      elemenCatatan.classList.add('card')

      elemenCatatan.innerHTML = `
          <div class="catatan">
            <h3>${data.title}</h3>
            <p>${data.body}</p>
            <hr>
            <p>Created at: ${data.createdAt}</p>
            <hr> 
            <p>Archived: ${data.archived}</p>
            <button class="tombolCroscek" data-note-id="${data.id}">Croscek</button>
            <button class="tombolHapus" data-note-id="${data.id}">Hapus</button>
            <button class="tombolArsipkan" data-note-id="${data.id}">Arsipkan</button>
          </div>
        `
      kontainerCatatan.appendChild(elemenCatatan)
    })

    const style = document.createElement('style')
    style.textContent = `
    /* CSS styling untuk elemen catatan */
    #kontainer {
      display: grid;
      grid-template-columns: repeat(1, minmax(400px, 1fr));
      gap: 20px;
      padding: 20px;
      justify-content: space-between;
      max-height: 800px;
      overflow-y: auto;
    }
    
    .card {
      background-color: #f9f9f9;
      border-radius: 10px;
      padding: 20px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease;
    }
    
    .card:hover {
      transform: translateY(-5px);
    }
    
    .catatan {
      font-family: Arial, sans-serif;
      background-color: #f1f1f1;
      color: #333;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      padding: 20px;
      box-sizing: border-box;
      font-family: Arial, sans-serif;
      font-size: 14px;
      line-height: 1.5;
    }
    
    .catatan h3 {
      color: #007bff;
      font-size: 18px;
      margin-bottom: 10px;
    }
    
    .catatan hr {
      margin: 10px 0;
      border: none;
      border-top: 1px solid #ccc;
    }

    .tombolHapus, .tombolCroscek, .tombolArsipkan  {
      background-color: #f9f9f9;
      color:  #007bff;
      padding: 10px 20px;
      border: 1px solid #ccc;
      border-radius: 5px;
      cursor: pointer;
      transition: background-color 0.3s, color 0.3s;
    }
  
    .tombolHapus:hover {
      background-color: #e0e0e0;
    }
    .tombolCroscek:hover {
      background-color: #e0e0e0;
    }
    .tombolArsipkan:hover {
      background-color: #e0e0e0;
    }
  
    .tombolHapus:active {
      background-color: #d4d4d4;
    }

    @media (max-width: 1100px) {
      #kontainer {
        grid-template-columns: 1fr;
      }
    }
    @media (max-width: 768px) {
      #kontainer {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 480px) {

      #kontainer {
        grid-template-columns: 1fr;
        padding: 0 10px;
      }
    }
    `

    this.shadowRoot.innerHTML = ''
    this.shadowRoot.appendChild(style)
    this.shadowRoot.appendChild(headerUnarchive)
    this.shadowRoot.appendChild(kontainerCatatan)

    kontainerCatatan.querySelectorAll('.tombolHapus').forEach((button) => {
      button.addEventListener('click', this.HandlingHapusCatatan.bind(this))
    })

    kontainerCatatan.querySelectorAll('.tombolArsipkan').forEach((button) => {
      button.addEventListener('click', this.HandlingArsipkanCatatan.bind(this))
    })

    // Menambahkan animasi easeOutExpo

    kontainerCatatan.childNodes.forEach((elemenCatatan, index) => {
      anime({
        targets: elemenCatatan,
        translateY: [-50, 0],
        opacity: [0, 1],
        delay: index * 100, // Delay setiap elemen untuk efek cascading
        duration: 500,
        easing: 'easeOutExpo',
      })
    })

    kontainerCatatan
      .querySelectorAll('.tombolCroscek')
      .forEach((detailButton) => {
        detailButton.addEventListener('click', this.handlingCroscek.bind(this))
      })
  }

  penangananEror() {
    const kontainerEror = document.createElement('div')
    kontainerEror.textContent =
      'Maaf proses pengambildan data dari server belum berhasil cek koneksi internet'
    this.shadowRoot.appendChild(kontainerEror)
  }

  // ! render loading
  prosesloaded() {
    const indikatorloading = document.createElement('div')
    indikatorloading.id = 'indikatorloading'
    indikatorloading.innerHTML = `
      <div class="loadingstyle">
        <div class="box"></div>
        <div class="box"></div>
        <div class="box"></div>
        <div class="box"></div>
      </div>
    `
    this.shadowRoot.appendChild(indikatorloading)

    const style = document.createElement('style')
    style.textContent = `
    .loadingstyle {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100px;
      height: 100px;
      margin: auto;
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
    }

    .box {
      width: 20px;
      height: 20px;
      background-color: #3498db; /* Ubah warna kotak */
      margin: 0 10px;
      border-radius: 5px; /* Tambahkan border-radius untuk sudut yang lebih lembut */
      animation: bounce 1s infinite; /* Tambahkan animasi bounce */
    }

    @keyframes bounce {
      0%, 20%, 50%, 80%, 100% {
        transform: translateY(0);
      }
      40% {
        transform: translateY(-20px); /* Perbesar pergerakan kotak */
      }
      60% {
        transform: translateY(-10px); /* Perbesar pergerakan kotak */
      }
    }
    `
    this.shadowRoot.appendChild(style)
  }

  // !! Penanganan Menambahkan Catatan

  HandlingCatatanBaru(event) {
    const { title, body } = event.detail
    const CatatanBaru = {
      title,
      body,
      createdAt: new Date().toISOString(),
      archived: false,
    }
    this.catatan.unshift(CatatanBaru)
    this.DataCatatan()
  }

  // !! Penanganan menghapus catatan
  HandlingHapusCatatan(event) {
    const noteId = event.target.dataset.noteId
    fetch(`https://notes-api.dicoding.dev/v2/notes/${noteId}`, {
      method: 'DELETE',
    })
      .then((Response) => {
        if (!Response.ok) {
          throw new Error('Gagal hapus Catatan')
        }
        return Response.json()
      })
      .then((data) => {
        // Mengubah teks tombol konfirmasi pada SweetAlert
        Swal.fire({
          icon: 'success',
          title: 'Anda Berhasil',
          text: 'Menghapus catatan',
          confirmButtonText: 'Lanjut', // Ubah teks tombol konfirmasi menjadi "Lanjut"
        })

        // Menentukan apakah catatan ada dalam array lokal sebelum menghapus
        const existingNote = this.catatan.find((note) => note.id === noteId)
        if (existingNote) {
          // Menghapus catatan dari tampilan lokal jika berhasil dihapus dari server
          this.catatan = this.catatan.filter((note) => note.id !== noteId)
          this.DataCatatan()
          console.log('Catatan yang berhasil dihapus:', data)
        } else {
          // Menampilkan pesan kesalahan jika catatan tidak ada dalam array lokal
          throw new Error('Catatan tidak ditemukan dalam array lokal')
        }
      })
      .catch((error) => {
        console.error('Catatan yang gagal dihapus:', error)
        Swal.fire({
          icon: 'error',
          title: 'Gagal',
          text: 'Gagal menghapus, silahkan cross cek dan update',
        })
      })
  }

  // ! Handling CrosCek
  handlingCroscek(event) {
    const noteId = event.target.dataset.noteId
    this.dataBasedOnid(noteId)
      .then((note) => {
        const { title, body, createdAt, archived } = note
        console.log('Hasil cros cek:', note)
        alert(`
          Title Catatan: ${title}
          Isi Catatan: ${body}
          Created at: ${createdAt}
          Archived: ${archived}
          Keterangan : Data catatan sudah updated dan sinkron dengan server
        `)
      })
      .catch((error) => {
        console.error('gagal ambildata databasedonID:', error)
        const confirmUpdate = confirm(
          'Data catatan belum sinkron dengan server. apakah anda ingin melakukan update?',
        )
        if (confirmUpdate) {
          console.log('Updating data...')
          location.reload()
        }
      })
  }

  HandlingArsipkanCatatan(event) {
    const noteId = event.target.dataset.noteId
    fetch(`https://notes-api.dicoding.dev/v2/notes/${noteId}/archive`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        archived: true,
      }),
    })
      .then((Response) => {
        if (!Response.ok) {
          throw new Error('Gagal mengarsipkan Catatan')
        }
        return Response.json()
      })
      .then((data) => {
        const existingNote = this.catatan.find((note) => note.id === noteId)
        if (existingNote) {
          existingNote.archived = true
          console.log('Catatan yang berhasil diarsipkan:', data)
        } else {
          throw new Error('Catatan tidak ditemukan dalam array lokal')
        }

        // Menampilkan peringatan berhasil setelah mengarsipkan catatan
        Swal.fire({
          icon: 'success',
          title: 'Anda Berhasil',
          text: 'Mengarsipkan catatan silahkan klik tombol sinkron untuk menampilkan pada data archive',
          confirmButtonText: 'Lanjut', // Ubah teks tombol konfirmasi menjadi "Lanjut"
        }).then(() => {
          // Mengambil data baru dari server dan merender ulang daftar catatan setelah peringatan muncul
          this.ambilData()
          this.DataCatatan()
        })
      })
      .catch((error) => {
        console.error('Catatan yang gagal diarsipkan:', error)
        Swal.fire({
          icon: 'error',
          title: 'Gagal',
          text: 'Gagal mengarsipkan, silahkan cross cek dan update',
        })
      })
  }
}
customElements.define('menampilkan-catatan', TampilkanCatatan)
