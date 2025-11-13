export default class FormCatatan extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
    this.remainingChars = this.getAttribute('remaining-chars') || 500
  }

  connectedCallback() {
    this.FormulirInput()
    this.SubmitProses()
  }

  FormulirInput() {
    const form = document.createElement('form')
    form.innerHTML = `
        <label for="title">Input Title Catatan</label><br>
        <input type="text" id="title" name="title" placeholder="Masukkan judul catatan" required minlength="0" maxlength="20" autocomplete="off"><br><br>
        <label for="body">Input Catatan</label><br>
        <textarea id="body" name="body" placeholder="Masukkan isi catatan" rows="1" cols="80" required minlength="0" maxlength="600"></textarea><br>
        <span id="remaining-chars">${this.remainingChars} characters remaining</span><br><br>
        <button type="submit">MASUKKAN CATATAN</button>
        <div id="peringatan"></div> 
    `

    const formStyle = document.createElement('style')
    formStyle.innerText = `
    form {
      background-color: #f1f1f1;
      margin: 0 auto;
      padding: 20px;
      border-radius: 5px;
      box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
      transition: box-shadow 0.3s;
      margin: 30px;
      font-family: Arial, sans-serif;
      color: #007bff;
    }
    
    form:hover {
      box-shadow: 0 0 15px rgba(0, 0, 0, 0.2);
    }
    
    label {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
    }
    
    input[type="text"],
    textarea {
      max-width: 95%;
      width: 100%;
      padding: 8px;
      margin-bottom: 10px;
      border: 1px solid #ccc;
      border-radius: 5px;
      box-sizing: border-box;
      font-family: Arial, sans-serif;
    }
    
    button[type="submit"] {
      display: block;
      width: 100%;
      padding: 10px;
      background-color: #007bff;
      color: #fff;
      border: none;
      border-radius: 5px;
      cursor: pointer;
    }
    
    button[type="submit"]:hover {
      background-color: #0056b3;
    }
    
    #peringatan {
      margin-top: 10px;
      color: tomato;
    }
    
    @media screen and (max-width: 600px) {
      form {
        padding: 10px;
      }
    
      input[type="text"],
      textarea {
        padding: 6px;
      }
    
      button[type="submit"] {
        padding: 8px;
      }
    }
    
    `
    this.shadowRoot.appendChild(formStyle)
    this.shadowRoot.appendChild(form)
  }

  SubmitProses() {
    const form = this.shadowRoot.querySelector('form')
    const peringatan = this.shadowRoot.getElementById('peringatan')
    const remainingCharsSpan = this.shadowRoot.getElementById('remaining-chars')

    form.addEventListener('submit', (event) => {
      event.preventDefault()
      if (form.checkValidity()) {
        const dataFormulir = new FormData(form)
        const title = dataFormulir.get('title')
        const body = dataFormulir.get('body')

        if (!/^[a-zA-Z0-9 ]+$/.test(title)) {
          peringatan.textContent =
            'Maaf hanya boleh berisi karakter alfanumerik dan spasi.'
        } else if (!/^[a-zA-Z0-9 ]+$/.test(body)) {
          peringatan.textContent =
            'Isi catatan hanya boleh berisi karakter alfanumerik dan spasi.'
        } else if (title.length > 10) {
          peringatan.textContent =
            'Maaf title tidak boleh lebih dari 10 karakter.'
        } else if (body.length > 500) {
          peringatan.textContent =
            'Isi catatan tidak boleh lebih dari 500 karakter.'
        } else {
          if (
            window.confirm('Apakah Anda yakin ingin menambahkan catatan ini?')
          ) {
            const eventToAddNote = new CustomEvent('menambahkandataBaru', {
              detail: { title, body },
            })
            document.dispatchEvent(eventToAddNote)

            // Kirim permintaan POST untuk membuat catatan baru
            fetch('https://notes-api.dicoding.dev/v2/notes', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                title: title,
                body: body,
              }),
            })
              .then((response) => {
                if (!response.ok) {
                  throw new Error('Failed to create note')
                }
                return response.json()
              })
              .then((data) => {
                console.log('Catatan baru berhasil dibuat:', data)
                form.reset()
                peringatan.textContent = 'catatan anda sudah dimasukkan'
                remainingCharsSpan.textContent = `${this.remainingChars} characters remaining`

                setTimeout(() => {
                  peringatan.textContent = ''
                  remainingCharsSpan.textContent = `${this.remainingChars} characters remaining`
                }, 2000)
              })
              .catch((error) => {
                console.error('Gagal membuat catatan baru:', error)
                peringatan.textContent = 'Gagal membuat catatan baru.'
                setTimeout(() => {
                  peringatan.textContent = ''
                }, 2000)
              })
          } else {
            peringatan.textContent = 'Catatan gagal ditambahkan.'
            setTimeout(() => {
              peringatan.textContent = ''
            }, 2000)
          }
        }
      } else {
        peringatan.textContent = 'Isi dengan teliti'
      }
    })

    const body = form.querySelector('#body')
    body.addEventListener('input', () => {
      const remainingChars = this.remainingChars - body.value.length
      remainingCharsSpan.textContent = `${remainingChars} characters remaining`
    })

    const title = form.querySelector('#title')
    title.addEventListener('input', () => {
      if (!/^[a-zA-Z0-9 ]+$/.test(title.value)) {
        peringatan.textContent =
          'Maaf jangan biarkan kosong dan hanya boleh berisi karakter alfanumerik dan spasi.'
      } else {
        peringatan.textContent = ''
      }
    })
  }
}

customElements.define('form-catatan', FormCatatan)
