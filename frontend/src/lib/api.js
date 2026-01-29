const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000"

export const apiClient = {
  /* ---------------- Start Exercise (optional, future use) ---------------- */
  async startExercise(exerciseText, duration = 5) {
    const res = await fetch(`${API_BASE_URL}/api/exercise/start`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        exercise_text: exerciseText,
        duration,
      }),
    })

    if (!res.ok) {
      throw new Error("Failed to start exercise")
    }

    return res.json()
  },

  /* ---------------- Submit Audio (USED IN YOUR CODE) ---------------- */
  async submitAudio(audioBlob, exerciseText) {
    const formData = new FormData()
    formData.append("audio", audioBlob, "recording.wav")
    formData.append("exercise_text", exerciseText)

    const res = await fetch(`${API_BASE_URL}/api/exercise/submit`, {
      method: "POST",
      body: formData,
    })

    if (!res.ok) {
      throw new Error("Failed to submit audio")
    }

    return res.json()
  },

  /* ---------------- Generate Custom Exercises (USED) ---------------- */
  async generateCustomExercises(type, count = 5) {
    const res = await fetch(
      `${API_BASE_URL}/api/exercises/generate?type=${type}&count=${count}`,
      {
        method: "GET",
      }
    )

    if (!res.ok) {
      throw new Error("Failed to generate exercises")
    }

    return res.json()
  },

  /* ---------------- Optional: session history ---------------- */
  async getSessionHistory() {
    const res = await fetch(`${API_BASE_URL}/api/sessions/history`)

    if (!res.ok) {
      throw new Error("Failed to fetch session history")
    }

    return res.json()
  },

  /* ---------------- Optional: save progress ---------------- */
  async saveProgress() {
    const res = await fetch(`${API_BASE_URL}/api/sessions/save`, {
      method: "POST",
    })

    if (!res.ok) {
      throw new Error("Failed to save progress")
    }

    return res.json()
  },

  /* ---------------- Contact Us (send message) ---------------- */
  async sendContactMessage(payload) {
    const res = await fetch(`${API_BASE_URL}/api/contact/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      throw new Error("Failed to send message")
    }

    return res.json()
  },

  /* ---------------- Chat with Mr. Whiskers ---------------- */
  async chatWithWhiskers(message) {
    const res = await fetch(`${API_BASE_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    })

    if (!res.ok) {
      throw new Error("Failed to chat with Mr. Whiskers")
    }

    return res.json()
  },
}
