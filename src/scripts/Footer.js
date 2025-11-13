export default class ElemenFooter extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }
  connectedCallback() {
    this.render()
  }

  render() {
    this.shadowRoot.innerHTML = `
              <footer>
                  <p>YOHAN PERMANA FEBE F-06</p>
              </footer>
          `
  }
}

customElements.define('elemen-footer', ElemenFooter)
