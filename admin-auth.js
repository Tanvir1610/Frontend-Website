// Admin Authentication System
class AdminAuth {
  constructor() {
    this.maxLoginAttempts = 3
    this.lockoutTime = 15 * 60 * 1000 // 15 minutes
    this.sessionTimeout = 60 * 60 * 1000 // 1 hour
    this.init()
  }

  init() {
    this.setupEventListeners()
    this.checkExistingSession()
    this.loadLoginAttempts()
  }

  setupEventListeners() {
    const loginForm = document.getElementById("adminLoginForm")
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => this.handleLogin(e))
    }

    // Auto-clear error messages
    const inputs = document.querySelectorAll("input")
    inputs.forEach((input) => {
      input.addEventListener("input", () => this.clearError())
    })
  }

  async handleLogin(e) {
    e.preventDefault()

    const username = document.getElementById("username").value
    const password = document.getElementById("password").value
    const rememberMe = document.getElementById("rememberMe").checked

    // Check if account is locked
    if (this.isAccountLocked()) {
      this.showError("Account temporarily locked due to multiple failed attempts. Please try again later.")
      return
    }

    this.showLoading(true)

    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1500))

      if (this.validateCredentials(username, password)) {
        this.handleSuccessfulLogin(username, rememberMe)
      } else {
        this.handleFailedLogin()
      }
    } catch (error) {
      this.showError("Login failed. Please try again.")
    } finally {
      this.showLoading(false)
    }
  }

  validateCredentials(username, password) {
    // In a real application, this would be handled by a secure backend
    const validCredentials = [
      { username: "admin", password: "admin123" },
      { username: "codewithtanvir", password: "frontend2024" },
      { username: "superadmin", password: "secure@123" },
    ]

    return validCredentials.some((cred) => cred.username === username && cred.password === password)
  }

  handleSuccessfulLogin(username, rememberMe) {
    // Clear login attempts
    localStorage.removeItem("loginAttempts")
    localStorage.removeItem("lockoutTime")

    // Create session
    const sessionData = {
      username: username,
      loginTime: Date.now(),
      rememberMe: rememberMe,
    }

    if (rememberMe) {
      localStorage.setItem("adminSession", JSON.stringify(sessionData))
    } else {
      sessionStorage.setItem("adminSession", JSON.stringify(sessionData))
    }

    // Show success message
    this.showSuccess("Login successful! Redirecting...")

    // Redirect to dashboard
    setTimeout(() => {
      window.location.href = "admin-dashboard.html"
    }, 1500)
  }

  handleFailedLogin() {
    const attempts = this.incrementLoginAttempts()
    const remaining = this.maxLoginAttempts - attempts

    if (remaining > 0) {
      this.showError(`Invalid credentials. ${remaining} attempt(s) remaining.`)
    } else {
      this.lockAccount()
      this.showError("Account locked due to multiple failed attempts. Please try again in 15 minutes.")
    }
  }

  incrementLoginAttempts() {
    const attempts = Number.parseInt(localStorage.getItem("loginAttempts") || "0") + 1
    localStorage.setItem("loginAttempts", attempts.toString())
    return attempts
  }

  lockAccount() {
    const lockoutTime = Date.now() + this.lockoutTime
    localStorage.setItem("lockoutTime", lockoutTime.toString())
  }

  isAccountLocked() {
    const lockoutTime = Number.parseInt(localStorage.getItem("lockoutTime") || "0")
    return Date.now() < lockoutTime
  }

  loadLoginAttempts() {
    const attempts = Number.parseInt(localStorage.getItem("loginAttempts") || "0")
    if (attempts >= this.maxLoginAttempts && this.isAccountLocked()) {
      const lockoutTime = Number.parseInt(localStorage.getItem("lockoutTime"))
      const remainingTime = Math.ceil((lockoutTime - Date.now()) / 60000)
      this.showError(`Account locked. Try again in ${remainingTime} minutes.`)
    }
  }

  checkExistingSession() {
    const sessionData = this.getSessionData()
    if (sessionData) {
      // Check if session is still valid
      const sessionAge = Date.now() - sessionData.loginTime
      if (sessionAge < this.sessionTimeout) {
        // Redirect to dashboard if already logged in
        window.location.href = "admin-dashboard.html"
      } else {
        // Clear expired session
        this.clearSession()
      }
    }
  }

  getSessionData() {
    const sessionData = localStorage.getItem("adminSession") || sessionStorage.getItem("adminSession")
    return sessionData ? JSON.parse(sessionData) : null
  }

  clearSession() {
    localStorage.removeItem("adminSession")
    sessionStorage.removeItem("adminSession")
  }

  showLoading(show) {
    const loginBtn = document.getElementById("loginBtn")
    const btnText = loginBtn.querySelector(".btn-text")
    const btnLoader = loginBtn.querySelector(".btn-loader")

    if (show) {
      btnText.style.display = "none"
      btnLoader.style.display = "flex"
      loginBtn.disabled = true
    } else {
      btnText.style.display = "block"
      btnLoader.style.display = "none"
      loginBtn.disabled = false
    }
  }

  showError(message) {
    const errorDiv = document.getElementById("loginError")
    const errorMessage = document.getElementById("errorMessage")

    errorMessage.textContent = message
    errorDiv.style.display = "flex"

    // Auto-hide after 5 seconds
    setTimeout(() => {
      errorDiv.style.display = "none"
    }, 5000)
  }

  showSuccess(message) {
    const errorDiv = document.getElementById("loginError")
    const errorMessage = document.getElementById("errorMessage")

    errorDiv.style.background = "#f0fdf4"
    errorDiv.style.color = "#166534"
    errorDiv.style.borderColor = "#bbf7d0"
    errorMessage.textContent = message
    errorDiv.style.display = "flex"
  }

  clearError() {
    const errorDiv = document.getElementById("loginError")
    errorDiv.style.display = "none"
  }
}

// Password toggle functionality
function togglePassword() {
  const passwordInput = document.getElementById("password")
  const toggleIcon = document.getElementById("toggleIcon")

  if (passwordInput.type === "password") {
    passwordInput.type = "text"
    toggleIcon.className = "fas fa-eye-slash"
  } else {
    passwordInput.type = "password"
    toggleIcon.className = "fas fa-eye"
  }
}

// Initialize authentication system
document.addEventListener("DOMContentLoaded", () => {
  new AdminAuth()
})
