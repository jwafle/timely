import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["colorInput", "colorPreview"]

  connect() {
    this.updatePreview()
  }

  updatePreview() {
    const color = this.colorInputTarget.value
    
    if (this.isValidHexColor(color)) {
      this.colorPreviewTarget.style.backgroundColor = color
      this.colorPreviewTarget.classList.remove("border-error")
      this.colorPreviewTarget.classList.add("border-neutral-300")
    } else {
      this.colorPreviewTarget.classList.add("border-error")
      this.colorPreviewTarget.classList.remove("border-neutral-300")
    }
  }

  isValidHexColor(color) {
    return /^#[0-9A-Fa-f]{6}$/.test(color)
  }
}
