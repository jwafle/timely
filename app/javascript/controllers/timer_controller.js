import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = [
    "nameInput",
    "projectSelect",
    "startButton",
    "stopButton",
    "timerDisplay",
    "form",
    "activityName"
  ]

  static values = {
    active: Boolean,
    startTime: Number
  }

  timerInterval = null

  connect() {
    if (this.hasNameInputTarget && this.hasStartButtonTarget) {
      this.validate()
    }
    
    if (this.activeValue) {
      this.startTimerInterval()
    }
  }

  disconnect() {
    this.stopTimerInterval()
  }

  validate() {
    const name = this.nameInputTarget.value.trim()
    this.startButtonTarget.disabled = name.length === 0
  }

  startActivity(event) {
    event.preventDefault()
    
    const name = this.nameInputTarget.value.trim()
    if (!name) {
      alert("Please enter an activity name")
      return
    }

    const formData = new FormData()
    formData.append("activity[name]", name)
    
    const projectId = this.projectSelectTarget.value
    if (projectId) {
      formData.append("activity[project_id]", projectId)
    }

    fetch("/activities", {
      method: "POST",
      headers: {
        "X-CSRF-Token": this.getMetaValue("csrf-token"),
        "Accept": "application/json"
      },
      body: formData
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        window.location.reload()
      } else {
        alert("Error creating activity: " + (data.errors || "Unknown error"))
      }
    })
    .catch(error => {
      alert("Error creating activity: " + error.message)
    })
  }

  stopActivity(event) {
    event.preventDefault()
    
    const button = event.target
    const activityId = button.dataset.activityId

    button.disabled = true
    button.textContent = "Stopping..."

    const formData = new FormData()
    formData.append("stop_activity", "true")

    fetch(`/activities/${activityId}`, {
      method: "PATCH",
      headers: {
        "X-CSRF-Token": this.getMetaValue("csrf-token"),
        "Accept": "application/json"
      },
      body: formData
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        window.location.reload()
      } else {
        alert("Error stopping activity: " + (data.errors || "Unknown error"))
        button.disabled = false
        button.textContent = "Stop"
      }
    })
    .catch(error => {
      alert("Error stopping activity: " + error.message)
      button.disabled = false
      button.textContent = "Stop"
    })
  }

  startTimerInterval() {
    this.stopTimerInterval()
    this.updateTimerDisplay()
    
    this.timerInterval = setInterval(() => {
      this.updateTimerDisplay()
    }, 1000)
  }

  stopTimerInterval() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval)
      this.timerInterval = null
    }
  }

  updateTimerDisplay() {
    const timerElement = this.timerDisplayTarget
    const startTime = this.getStartTime()
    
    if (!startTime) {
      timerElement.textContent = "00:00:00"
      return
    }

    const elapsed = Math.floor((Date.now() - startTime) / 1000)
    timerElement.textContent = this.formatElapsedTime(elapsed)
  }

  getStartTime() {
    if (this.hasStartTimeValue) {
      return this.startTimeValue * 1000
    }
    return null
  }

  formatElapsedTime(seconds) {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    return [
      String(hours).padStart(2, '0'),
      String(minutes).padStart(2, '0'),
      String(secs).padStart(2, '0')
    ].join(':')
  }

  getMetaValue(name) {
    const element = document.head.querySelector(`meta[name="${name}"]`)
    return element ? element.getAttribute("content") : null
  }
}
