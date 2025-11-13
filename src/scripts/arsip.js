export default class Arsip extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
    this.dataArsip = []
  }

  connectedCallback() {
    this.ambilDanTampilkanDataArsip()
  }

  ambilDanTampilkanDataArsip() {
    this.prosesloaded() // Tampilkan loading indicator
    console.log('Mengambil data arsip...')
    fetch('https://notes-api.dicoding.dev/v2/notes/archived')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Maaf, gagal mengambil data arsip')
        }
        return response.json()
      })
      .then((data) => {
        console.log('Data arsip berhasil diambil:', data)
        this.dataArsip = data.data
        this.tampilkanDataArsip()
      })
      .catch((error) => {
        console.error('Terjadi kesalahan saat mengambil data arsip:', error)
      })
  }

  unarchiveCatatan(noteId) {
    console.log(
      'Mengirim permintaan unarchive untuk catatan dengan ID:',
      noteId,
    )
    fetch(`https://notes-api.dicoding.dev/v2/notes/${noteId}/unarchive`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Maaf, gagal unarchive catatan')
        }
        return response.json()
      })
      .then(() => {
        console.log('Catatan berhasil diunarchive dengan ID:', noteId)
        // Menggunakan SweetAlert2 untuk menampilkan pesan berhasil
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: 'Catatan berhasil diunarchive! Silahkan klik tombol reset pada header untuk menampilkan ke daftar unarchive',
        })
        // Update data arsip setelah unarchive berhasil
        this.dataArsip = this.dataArsip.filter((data) => data.id !== noteId)
        this.tampilkanDataArsip()
      })
      .catch((error) => {
        console.error('Terjadi kesalahan saat unarchive catatan:', error)
      })
  }

  sinkronDataArsip() {
    this.dataArsip = []
    this.ambilDanTampilkanDataArsip()
  }

  tampilkanDataArsip() {
    const kontainerCatatan = document.createElement('div')
    kontainerCatatan.id = 'kontainer'

    // Header data arsip catatan
    const headerArsip = document.createElement('h2')
    headerArsip.textContent = 'Data Arsip Catatan'
    headerArsip.style.textAlign = 'center' // Posisi teks menjadi di tengah
    headerArsip.style.color = '#007bff' // Warna teks biru
    headerArsip.style.fontFamily = 'Arial, sans-serif'
    kontainerCatatan.appendChild(headerArsip)

    this.dataArsip.forEach((data) => {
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
                          <button class="tombolUnarchive" data-note-id="${data.id}">Unarchive</button>
                        </div>
                      `
      kontainerCatatan.appendChild(elemenCatatan)
    })

    const tombolSinkron = document.createElement('button')
    tombolSinkron.textContent = 'Sinkron'
    tombolSinkron.classList.add('tombolUnarchive') // Tambahkan kelas yang sama dengan tombol unarchive
    tombolSinkron.addEventListener('click', () => {
      this.sinkronDataArsip()
    })

    const tombolSinkronWrapper = document.createElement('div')
    tombolSinkronWrapper.appendChild(tombolSinkron)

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

                        .tombolUnarchive {
                            background-color: #f9f9f9;
                            color:  #007bff;
                            padding: 10px 20px;
                            border: 1px solid #ccc;
                            border-radius: 5px;
                            cursor: pointer;
                            transition: background-color 0.3s, color 0.3s;
                          }

                          .tombolUnarchive:hover {
                            background-color: #e0e0e0;
                          }
                    `

    this.shadowRoot.innerHTML = ''
    this.shadowRoot.appendChild(style)
    this.shadowRoot.appendChild(headerArsip)
    this.shadowRoot.appendChild(tombolSinkronWrapper)
    this.shadowRoot.appendChild(kontainerCatatan)

    kontainerCatatan.querySelectorAll('.tombolUnarchive').forEach((button) => {
      button.addEventListener('click', () => {
        const noteId = button.getAttribute('data-note-id')
        this.unarchiveCatatan(noteId)
      })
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
  }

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
}

customElements.define('arsip-catatan', Arsip)
