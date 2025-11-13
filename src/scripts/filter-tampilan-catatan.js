export default class FilterTampilanCatatan extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
    this.menampilkanCatatan = document.querySelector('menampilkan-catatan')
  }

  connectedCallback() {
    this.render()
  }

  render() {
    const filterContainer = document.createElement('div')
    filterContainer.innerHTML = `
      <label for="urutan">Urutkan Unarchive berdasarkan:</label><br>
      <select id="urutan" name="urutan">
        <option value="terbaru">Terbaru</option>
        <option value="terlama">Terlama</option>
      </select>
      <button type="button" id="reset">Reset</button>
    `
    filterContainer.addEventListener('change', (event) => {
      this.sortNotes(event.target.value)
    })

    const resetButton = filterContainer.querySelector('#reset')
    resetButton.addEventListener('click', () => {
      this.resetFilter()
    })

    this.shadowRoot.appendChild(filterContainer)

    const style = document.createElement('style')
    style.textContent = `

    div {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
      font-family: Arial, sans-serif;
    }
  
    label {
      font-weight: bold;
      margin-right: 10px;
      flex: 1;
    }
  
    select {
      padding: 8px;
      border: 1px solid #ccc;
      border-radius: 5px;
      background-color: #f8f9fa;
      cursor: pointer;
      width: 150px;
    }
  
    select:hover {
      background-color: #e9ecef;
    }
  
    button {
      padding: 8px 15px;
      border: none;
      border-radius: 5px;
      background-color: #f9f9f9;
      color: black;
      cursor: pointer;
      margin-left:10px;
    }
  
    button:hover {
      background-color: #0056b3;
    }

    @media screen and (max-width: 1024px) {
      div {
        margin-right: 50px;
      }
    }
    @media screen and (max-width: 599px) {
      div {
        flex-direction: column;
        max-width: 500px; /* Sesuaikan dengan kebutuhan */
        padding: 0 10px; /* Tambahkan padding di sisi kanan dan kiri */
      }
    
      label {
        flex: none; 
        width: 100%;
        margin-bottom: 10px;
      }
    
      select {
        width: 100%;
        margin-bottom: 10px;
      }
    
      button {
        margin-left: 0;
        width: 100%;
      }
    }
    `

    this.shadowRoot.appendChild(style)
  }

  sortNotes(sortBy) {
    fetch('https://notes-api.dicoding.dev/v2/notes')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to fetch notes')
        }
        return response.json()
      })
      .then((data) => {
        const sortedNotes = data.data.slice().sort((a, b) => {
          if (sortBy === 'terbaru') {
            return new Date(b.createdAt) - new Date(a.createdAt)
          } else if (sortBy === 'terlama') {
            return new Date(a.createdAt) - new Date(b.createdAt)
          }
        })

        this.menampilkanCatatan.catatan = sortedNotes
        this.menampilkanCatatan.DataCatatan()
      })
      .catch((error) => {
        console.error('Error fetching notes:', error)
      })
  }

  resetFilter() {
    this.menampilkanCatatan.ambilData()
  }
}

customElements.define('filter-tampilan-catatan', FilterTampilanCatatan)
