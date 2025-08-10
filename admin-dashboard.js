// Admin Dashboard Management System
class AdminDashboard {
  constructor() {
    this.currentSection = "dashboard"
    this.materials = []
    this.users = []
    this.uploadedFiles = []
    this.init()
  }

  init() {
    this.checkAuthentication()
    this.setupEventListeners()
    this.loadDashboardData()
    this.setupFileUpload()
    this.loadMaterials()
    this.loadUsers()
  }

  checkAuthentication() {
    const sessionData = this.getSessionData()
    if (!sessionData) {
      window.location.href = "admin-login.html"
      return
    }

    // Check session timeout
    const sessionAge = Date.now() - sessionData.loginTime
    if (sessionAge > 60 * 60 * 1000) {
      // 1 hour
      this.logout()
      return
    }

    // Display admin info
    document.getElementById("adminName").textContent = sessionData.username
  }

  getSessionData() {
    const sessionData = localStorage.getItem("adminSession") || sessionStorage.getItem("adminSession")
    return sessionData ? JSON.parse(sessionData) : null
  }

  setupEventListeners() {
    // Navigation
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault()
        const section = link.dataset.section
        this.showSection(section)
      })
    })

    // Upload form
    const uploadForm = document.getElementById("uploadForm")
    if (uploadForm) {
      uploadForm.addEventListener("submit", (e) => this.handleUpload(e))
    }

    // Settings forms
    document.querySelectorAll(".settings-form").forEach((form) => {
      form.addEventListener("submit", (e) => this.handleSettingsUpdate(e))
    })
  }

  showSection(sectionName) {
    // Update navigation
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.remove("active")
    })
    document.querySelector(`[data-section="${sectionName}"]`).closest(".nav-item").classList.add("active")

    // Update content
    document.querySelectorAll(".content-section").forEach((section) => {
      section.classList.remove("active")
    })
    document.getElementById(`${sectionName}-section`).classList.add("active")

    // Update page title
    const titles = {
      dashboard: "Dashboard",
      materials: "Materials Management",
      upload: "Upload Material",
      users: "User Management",
      settings: "Settings",
    }
    document.getElementById("pageTitle").textContent = titles[sectionName]

    this.currentSection = sectionName

    // Load section-specific data
    if (sectionName === "materials") {
      this.loadMaterials()
    } else if (sectionName === "users") {
      this.loadUsers()
    }
  }

  loadDashboardData() {
    // Simulate loading dashboard statistics
    const stats = {
      totalMaterials: 156,
      totalDownloads: 2847,
      activeUsers: 1234,
      growthRate: "+12%",
    }

    document.getElementById("totalMaterials").textContent = stats.totalMaterials
    document.getElementById("totalDownloads").textContent = stats.totalDownloads.toLocaleString()
    document.getElementById("activeUsers").textContent = stats.activeUsers.toLocaleString()
    document.getElementById("growthRate").textContent = stats.growthRate

    // Load recent activity
    this.loadRecentActivity()
  }

  loadRecentActivity() {
    const activities = [
      {
        icon: "fas fa-upload",
        title: "New material uploaded",
        description: "React Hooks Guide.pdf",
        time: "2 minutes ago",
      },
      {
        icon: "fas fa-user-plus",
        title: "New user registered",
        description: "User completed social media follow",
        time: "15 minutes ago",
      },
      {
        icon: "fas fa-download",
        title: "Material downloaded",
        description: "JavaScript Essentials.pdf",
        time: "1 hour ago",
      },
      { icon: "fas fa-edit", title: "Material updated", description: "CSS Grid Tutorial.mp4", time: "3 hours ago" },
      { icon: "fas fa-trash", title: "Material deleted", description: "Old HTML guide removed", time: "1 day ago" },
    ]

    const activityContainer = document.getElementById("recentActivity")
    activityContainer.innerHTML = activities
      .map(
        (activity) => `
      <div class="activity-item">
        <div class="activity-icon">
          <i class="${activity.icon}"></i>
        </div>
        <div class="activity-info">
          <h4>${activity.title}</h4>
          <p>${activity.description} • ${activity.time}</p>
        </div>
      </div>
    `,
      )
      .join("")
  }

  setupFileUpload() {
    const fileDropZone = document.getElementById("fileDropZone")
    const fileInput = document.getElementById("fileInput")
    const filePreview = document.getElementById("filePreview")

    // Drag and drop functionality
    fileDropZone.addEventListener("dragover", (e) => {
      e.preventDefault()
      fileDropZone.classList.add("dragover")
    })

    fileDropZone.addEventListener("dragleave", () => {
      fileDropZone.classList.remove("dragover")
    })

    fileDropZone.addEventListener("drop", (e) => {
      e.preventDefault()
      fileDropZone.classList.remove("dragover")
      const files = Array.from(e.dataTransfer.files)
      this.handleFileSelection(files)
    })

    // File input change
    fileInput.addEventListener("change", (e) => {
      const files = Array.from(e.target.files)
      this.handleFileSelection(files)
    })
  }

  handleFileSelection(files) {
    const validTypes = ["application/pdf", "image/jpeg", "image/png", "image/gif", "video/mp4", "video/webm"]
    const maxSize = 50 * 1024 * 1024 // 50MB

    files.forEach((file) => {
      if (!validTypes.includes(file.type)) {
        this.showNotification(`Invalid file type: ${file.name}`, "error")
        return
      }

      if (file.size > maxSize) {
        this.showNotification(`File too large: ${file.name}`, "error")
        return
      }

      this.uploadedFiles.push(file)
      this.addFilePreview(file)
    })
  }

  addFilePreview(file) {
    const filePreview = document.getElementById("filePreview")
    const fileItem = document.createElement("div")
    fileItem.className = "file-preview-item"
    fileItem.dataset.fileName = file.name

    let previewContent = ""
    if (file.type.startsWith("image/")) {
      const imageUrl = URL.createObjectURL(file)
      previewContent = `<img src="${imageUrl}" alt="${file.name}">`
    } else {
      const iconClass = this.getFileIcon(file.type)
      previewContent = `<div class="file-icon"><i class="${iconClass}"></i></div>`
    }

    fileItem.innerHTML = `
      ${previewContent}
      <div class="file-name">${file.name}</div>
      <button class="remove-file" onclick="adminDashboard.removeFile('${file.name}')">×</button>
    `

    filePreview.appendChild(fileItem)
  }

  removeFile(fileName) {
    this.uploadedFiles = this.uploadedFiles.filter((file) => file.name !== fileName)
    const fileItem = document.querySelector(`[data-file-name="${fileName}"]`)
    if (fileItem) {
      fileItem.remove()
    }
  }

  getFileIcon(fileType) {
    const iconMap = {
      "application/pdf": "fas fa-file-pdf",
      "video/mp4": "fas fa-file-video",
      "video/webm": "fas fa-file-video",
      "image/gif": "fas fa-file-image",
    }
    return iconMap[fileType] || "fas fa-file"
  }

  async handleUpload(e) {
    e.preventDefault()

    const formData = new FormData(e.target)
    const title = formData.get("title")
    const category = formData.get("category")
    const description = formData.get("description")
    const tags = formData.get("tags")

    if (this.uploadedFiles.length === 0) {
      this.showNotification("Please select at least one file to upload", "error")
      return
    }

    const uploadBtn = document.getElementById("uploadBtn")
    const originalText = uploadBtn.innerHTML

    try {
      uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...'
      uploadBtn.disabled = true

      // Simulate upload process
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Create material object
      const material = {
        id: Date.now(),
        title,
        category,
        description,
        tags: tags.split(",").map((tag) => tag.trim()),
        files: this.uploadedFiles.map((file) => ({
          name: file.name,
          type: file.type,
          size: file.size,
          url: URL.createObjectURL(file),
        })),
        uploadDate: new Date().toISOString(),
        downloads: 0,
      }

      // Save material (in real app, this would be sent to server)
      this.materials.push(material)
      localStorage.setItem("adminMaterials", JSON.stringify(this.materials))

      this.showNotification("Material uploaded successfully!", "success")
      this.resetUploadForm()
      this.showSection("materials")
    } catch (error) {
      this.showNotification("Upload failed. Please try again.", "error")
    } finally {
      uploadBtn.innerHTML = originalText
      uploadBtn.disabled = false
    }
  }

  resetUploadForm() {
    document.getElementById("uploadForm").reset()
    document.getElementById("filePreview").innerHTML = ""
    this.uploadedFiles = []
  }

  loadMaterials() {
    // Load materials from localStorage (in real app, from server)
    const savedMaterials = localStorage.getItem("adminMaterials")
    if (savedMaterials) {
      this.materials = JSON.parse(savedMaterials)
    } else {
      // Sample materials
      this.materials = [
        {
          id: 1,
          title: "HTML Essentials Guide",
          category: "html",
          description: "Complete guide to HTML fundamentals",
          tags: ["html", "basics", "web"],
          files: [{ name: "html-guide.pdf", type: "application/pdf", size: 2048000 }],
          uploadDate: "2024-01-15T10:00:00Z",
          downloads: 245,
        },
        {
          id: 2,
          title: "CSS Grid Tutorial",
          category: "css",
          description: "Master CSS Grid layout system",
          tags: ["css", "grid", "layout"],
          files: [{ name: "css-grid.mp4", type: "video/mp4", size: 15728640 }],
          uploadDate: "2024-01-14T15:30:00Z",
          downloads: 189,
        },
      ]
    }

    this.renderMaterials()
  }

  renderMaterials() {
    const materialsGrid = document.getElementById("materialsGrid")

    if (this.materials.length === 0) {
      materialsGrid.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-folder-open"></i>
          <h3>No materials found</h3>
          <p>Upload your first material to get started</p>
        </div>
      `
      return
    }

    materialsGrid.innerHTML = this.materials
      .map(
        (material) => `
      <div class="material-item" data-id="${material.id}">
        <div class="material-preview">
          <i class="${this.getCategoryIcon(material.category)}"></i>
        </div>
        <div class="material-info">
          <h3>${material.title}</h3>
          <p>${material.description}</p>
          <div class="material-meta">
            <span>${material.category.toUpperCase()}</span>
            <span>${material.downloads} downloads</span>
          </div>
          <div class="material-actions">
            <button class="action-btn edit-btn" onclick="adminDashboard.editMaterial(${material.id})">
              <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete-btn" onclick="adminDashboard.deleteMaterial(${material.id})">
              <i class="fas fa-trash"></i>
            </button>
            <button class="action-btn download-btn" onclick="adminDashboard.downloadMaterial(${material.id})">
              <i class="fas fa-download"></i>
            </button>
          </div>
        </div>
      </div>
    `,
      )
      .join("")
  }

  getCategoryIcon(category) {
    const iconMap = {
      html: "fab fa-html5",
      css: "fab fa-css3-alt",
      javascript: "fab fa-js",
      react: "fab fa-react",
      "ui-ux": "fas fa-palette",
      responsive: "fas fa-mobile-alt",
    }
    return iconMap[category] || "fas fa-file"
  }

  filterMaterials() {
    const categoryFilter = document.getElementById("categoryFilter").value
    const typeFilter = document.getElementById("typeFilter").value

    let filtered = this.materials

    if (categoryFilter) {
      filtered = filtered.filter((material) => material.category === categoryFilter)
    }

    if (typeFilter) {
      filtered = filtered.filter((material) => material.files.some((file) => file.type.includes(typeFilter)))
    }

    this.renderFilteredMaterials(filtered)
  }

  searchMaterials() {
    const searchTerm = document.getElementById("materialSearch").value.toLowerCase()

    const filtered = this.materials.filter(
      (material) =>
        material.title.toLowerCase().includes(searchTerm) ||
        material.description.toLowerCase().includes(searchTerm) ||
        material.tags.some((tag) => tag.toLowerCase().includes(searchTerm)),
    )

    this.renderFilteredMaterials(filtered)
  }

  renderFilteredMaterials(materials) {
    const materialsGrid = document.getElementById("materialsGrid")

    if (materials.length === 0) {
      materialsGrid.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-search"></i>
          <h3>No materials found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      `
      return
    }

    materialsGrid.innerHTML = materials
      .map(
        (material) => `
      <div class="material-item" data-id="${material.id}">
        <div class="material-preview">
          <i class="${this.getCategoryIcon(material.category)}"></i>
        </div>
        <div class="material-info">
          <h3>${material.title}</h3>
          <p>${material.description}</p>
          <div class="material-meta">
            <span>${material.category.toUpperCase()}</span>
            <span>${material.downloads} downloads</span>
          </div>
          <div class="material-actions">
            <button class="action-btn edit-btn" onclick="adminDashboard.editMaterial(${material.id})">
              <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete-btn" onclick="adminDashboard.deleteMaterial(${material.id})">
              <i class="fas fa-trash"></i>
            </button>
            <button class="action-btn download-btn" onclick="adminDashboard.downloadMaterial(${material.id})">
              <i class="fas fa-download"></i>
            </button>
          </div>
        </div>
      </div>
    `,
      )
      .join("")
  }

  editMaterial(id) {
    const material = this.materials.find((m) => m.id === id)
    if (!material) return

    // Pre-fill upload form with material data
    document.getElementById("materialTitle").value = material.title
    document.getElementById("materialCategory").value = material.category
    document.getElementById("materialDescription").value = material.description
    document.getElementById("materialTags").value = material.tags.join(", ")

    // Switch to upload section
    this.showSection("upload")

    // Store editing material ID
    this.editingMaterialId = id

    // Update form button
    const uploadBtn = document.getElementById("uploadBtn")
    uploadBtn.innerHTML = '<i class="fas fa-save"></i> Update Material'
  }

  deleteMaterial(id) {
    if (!confirm("Are you sure you want to delete this material?")) return

    this.materials = this.materials.filter((m) => m.id !== id)
    localStorage.setItem("adminMaterials", JSON.stringify(this.materials))

    this.renderMaterials()
    this.showNotification("Material deleted successfully", "success")
  }

  downloadMaterial(id) {
    const material = this.materials.find((m) => m.id === id)
    if (!material) return

    // Increment download count
    material.downloads++
    localStorage.setItem("adminMaterials", JSON.stringify(this.materials))

    // In a real app, this would trigger actual file download
    this.showNotification(`Downloaded: ${material.title}`, "success")
    this.renderMaterials()
  }

  loadUsers() {
    // Sample user data (in real app, from server)
    this.users = [
      {
        id: 1,
        followStatus: "Complete",
        materialsUnlocked: true,
        lastActive: "2024-01-15T10:30:00Z",
        followedPlatforms: ["instagram", "telegram", "youtube"],
      },
      {
        id: 2,
        followStatus: "Partial",
        materialsUnlocked: false,
        lastActive: "2024-01-15T09:15:00Z",
        followedPlatforms: ["instagram", "telegram"],
      },
      {
        id: 3,
        followStatus: "Complete",
        materialsUnlocked: true,
        lastActive: "2024-01-14T16:45:00Z",
        followedPlatforms: ["instagram", "telegram", "youtube"],
      },
    ]

    this.renderUsers()
  }

  renderUsers() {
    const usersTableBody = document.getElementById("usersTableBody")

    usersTableBody.innerHTML = this.users
      .map(
        (user) => `
      <tr>
        <td>USER_${user.id.toString().padStart(4, "0")}</td>
        <td>
          <span class="status-badge ${user.followStatus === "Complete" ? "active" : "inactive"}">
            ${user.followStatus} (${user.followedPlatforms.length}/3)
          </span>
        </td>
        <td>
          <span class="status-badge ${user.materialsUnlocked ? "active" : "inactive"}">
            ${user.materialsUnlocked ? "Yes" : "No"}
          </span>
        </td>
        <td>${this.formatDate(user.lastActive)}</td>
        <td>
          <button class="action-btn edit-btn" onclick="adminDashboard.viewUserDetails(${user.id})">
            <i class="fas fa-eye"></i>
          </button>
        </td>
      </tr>
    `,
      )
      .join("")
  }

  viewUserDetails(id) {
    const user = this.users.find((u) => u.id === id)
    if (!user) return

    alert(
      `User Details:\nID: USER_${id.toString().padStart(4, "0")}\nFollowed Platforms: ${user.followedPlatforms.join(", ")}\nMaterials Unlocked: ${user.materialsUnlocked ? "Yes" : "No"}\nLast Active: ${this.formatDate(user.lastActive)}`,
    )
  }

  handleSettingsUpdate(e) {
    e.preventDefault()

    const formData = new FormData(e.target)
    const formType = e.target.closest(".settings-card").querySelector("h3").textContent

    if (formType.includes("Social Media")) {
      // Update social media links
      const links = {
        instagram: formData.get("instagramLink") || document.getElementById("instagramLink").value,
        telegram: formData.get("telegramLink") || document.getElementById("telegramLink").value,
        youtube: formData.get("youtubeLink") || document.getElementById("youtubeLink").value,
      }

      localStorage.setItem("socialMediaLinks", JSON.stringify(links))
      this.showNotification("Social media links updated successfully", "success")
    } else if (formType.includes("Security")) {
      // Handle password change
      const currentPassword = formData.get("currentPassword") || document.getElementById("currentPassword").value
      const newPassword = formData.get("newPassword") || document.getElementById("newPassword").value
      const confirmPassword = formData.get("confirmPassword") || document.getElementById("confirmPassword").value

      if (!currentPassword || !newPassword || !confirmPassword) {
        this.showNotification("Please fill in all password fields", "error")
        return
      }

      if (newPassword !== confirmPassword) {
        this.showNotification("New passwords do not match", "error")
        return
      }

      if (newPassword.length < 6) {
        this.showNotification("Password must be at least 6 characters long", "error")
        return
      }

      // In a real app, this would be handled securely on the server
      this.showNotification("Password updated successfully", "success")
      e.target.reset()
    }
  }

  formatDate(dateString) {
    const date = new Date(dateString)
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  showNotification(message, type = "info") {
    const notification = document.createElement("div")
    notification.className = `notification ${type}`
    notification.innerHTML = `
      <i class="fas fa-${type === "success" ? "check-circle" : type === "error" ? "exclamation-triangle" : "info-circle"}"></i>
      <span>${message}</span>
      <button onclick="this.parentElement.remove()">×</button>
    `

    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === "success" ? "#10b981" : type === "error" ? "#ef4444" : "#6366f1"};
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      max-width: 400px;
      animation: slideIn 0.3s ease;
    `

    document.body.appendChild(notification)

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove()
      }
    }, 5000)
  }

  logout() {
    if (confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("adminSession")
      sessionStorage.removeItem("adminSession")
      window.location.href = "admin-login.html"
    }
  }
}

// Global functions
function showSection(sectionName) {
  adminDashboard.showSection(sectionName)
}

function toggleSidebar() {
  const sidebar = document.querySelector(".admin-sidebar")
  sidebar.classList.toggle("open")
}

function logout() {
  adminDashboard.logout()
}

function resetUploadForm() {
  adminDashboard.resetUploadForm()
}

function filterMaterials() {
  adminDashboard.filterMaterials()
}

function searchMaterials() {
  adminDashboard.searchMaterials()
}

// Add notification styles
const notificationStyles = document.createElement("style")
notificationStyles.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  .notification button {
    background: none;
    border: none;
    color: white;
    font-size: 1.2rem;
    cursor: pointer;
    padding: 0;
    margin-left: auto;
  }
  
  .empty-state {
    grid-column: 1 / -1;
    text-align: center;
    padding: 4rem 2rem;
    color: #6b7280;
  }
  
  .empty-state i {
    font-size: 4rem;
    margin-bottom: 1rem;
    opacity: 0.5;
  }
  
  .empty-state h3 {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
  }
`

document.head.appendChild(notificationStyles)

// Initialize dashboard
let adminDashboard
document.addEventListener("DOMContentLoaded", () => {
  adminDashboard = new AdminDashboard()
})
