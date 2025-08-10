// Global variables
const followedPlatforms = new Set()
let materialsUnlocked = false

// DOM elements
const followCount = document.getElementById("follow-count")
const statusIndicator = document.getElementById("status-indicator")
const verifyBtn = document.getElementById("verify-btn")
const materialsLock = document.getElementById("materials-lock")
const materialsContent = document.getElementById("materials-content")

// Initialize the application
document.addEventListener("DOMContentLoaded", () => {
  initializeApp()
  setupEventListeners()
  checkStoredProgress()
})

function initializeApp() {
  // Setup smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault()
      const target = document.querySelector(this.getAttribute("href"))
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      }
    })
  })

  // Setup mobile navigation
  const hamburger = document.querySelector(".hamburger")
  const navMenu = document.querySelector(".nav-menu")

  if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("active")
      navMenu.classList.toggle("active")
    })
  }

  // Setup navbar scroll effect
  window.addEventListener("scroll", () => {
    const navbar = document.querySelector(".navbar")
    if (window.scrollY > 100) {
      navbar.style.background = "rgba(255, 255, 255, 0.98)"
      navbar.style.boxShadow = "0 2px 20px rgba(0,0,0,0.1)"
    } else {
      navbar.style.background = "rgba(255, 255, 255, 0.95)"
      navbar.style.boxShadow = "none"
    }
  })
}

function setupEventListeners() {
  // Social media button click handlers
  document.querySelectorAll(".social-btn").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      const card = this.closest(".social-card")
      const platform = card.dataset.platform

      // Simulate following (in real app, you'd verify this)
      setTimeout(() => {
        markAsFollowed(platform)
      }, 2000)
    })
  })

  // Material buttons
  document.querySelectorAll(".material-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      if (materialsUnlocked) {
        // In a real app, this would open the actual material
        showMaterialModal(this.closest(".material-card"))
      } else {
        alert("Please follow all social media platforms first!")
      }
    })
  })
}

function markAsFollowed(platform) {
  followedPlatforms.add(platform)

  // Update UI
  const card = document.querySelector(`[data-platform="${platform}"]`)
  const checkMark = document.getElementById(`${platform}-check`)

  card.classList.add("followed")
  checkMark.classList.add("show")

  // Update counter
  updateFollowStatus()

  // Store progress
  localStorage.setItem("followedPlatforms", JSON.stringify([...followedPlatforms]))

  // Show success message
  showNotification(`✅ Thanks for following on ${platform.charAt(0).toUpperCase() + platform.slice(1)}!`)
}

function updateFollowStatus() {
  const count = followedPlatforms.size
  followCount.textContent = count

  if (count === 3) {
    statusIndicator.innerHTML = "🎉 All Platforms Followed!"
    statusIndicator.style.color = "#10b981"
    verifyBtn.style.background = "#10b981"
    verifyBtn.textContent = "Unlock Materials"
  }
}

function verifyFollows() {
  if (followedPlatforms.size === 3) {
    unlockMaterials()
  } else {
    const remaining = 3 - followedPlatforms.size
    alert(`Please follow ${remaining} more platform(s) to unlock materials!`)
  }
}

function unlockMaterials() {
  materialsUnlocked = true

  // Hide lock, show materials
  materialsLock.style.display = "none"
  materialsContent.classList.add("unlocked")

  // Store unlock status
  localStorage.setItem("materialsUnlocked", "true")

  // Show success animation
  showNotification("🎉 Materials Unlocked! You now have access to all frontend resources.")

  // Scroll to materials
  setTimeout(() => {
    scrollToSection("materials")
  }, 1000)
}

function showMaterialModal(materialCard) {
  const title = materialCard.querySelector("h3").textContent
  const description = materialCard.querySelector("p").textContent

  // Create modal (simplified version)
  const modal = document.createElement("div")
  modal.className = "material-modal"
  modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>${title}</h2>
                <button class="close-btn" onclick="this.closest('.material-modal').remove()">&times;</button>
            </div>
            <div class="modal-body">
                <p>${description}</p>
                <div class="material-links">
                    <a href="#" class="material-link">📄 Study Guide</a>
                    <a href="#" class="material-link">💻 Code Examples</a>
                    <a href="#" class="material-link">❓ Interview Questions</a>
                    <a href="#" class="material-link">🎥 Video Tutorials</a>
                </div>
            </div>
        </div>
    `

  // Add modal styles
  modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    `

  modal.querySelector(".modal-content").style.cssText = `
        background: white;
        padding: 2rem;
        border-radius: 12px;
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
    `

  document.body.appendChild(modal)
}

function checkStoredProgress() {
  // Check stored followed platforms
  const stored = localStorage.getItem("followedPlatforms")
  if (stored) {
    const platforms = JSON.parse(stored)
    platforms.forEach((platform) => {
      followedPlatforms.add(platform)
      const card = document.querySelector(`[data-platform="${platform}"]`)
      const checkMark = document.getElementById(`${platform}-check`)
      if (card && checkMark) {
        card.classList.add("followed")
        checkMark.classList.add("show")
      }
    })
    updateFollowStatus()
  }

  // Check materials unlock status
  if (localStorage.getItem("materialsUnlocked") === "true") {
    materialsUnlocked = true
    materialsLock.style.display = "none"
    materialsContent.classList.add("unlocked")
  }
}

function scrollToSection(sectionId) {
  const element = document.getElementById(sectionId)
  if (element) {
    element.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }
}

function showNotification(message) {
  // Create notification element
  const notification = document.createElement("div")
  notification.textContent = message
  notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `

  document.body.appendChild(notification)

  // Animate in
  setTimeout(() => {
    notification.style.transform = "translateX(0)"
  }, 100)

  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.transform = "translateX(400px)"
    setTimeout(() => {
      notification.remove()
    }, 300)
  }, 3000)
}

// Add CSS for material modal links
const modalStyles = document.createElement("style")
modalStyles.textContent = `
    .material-links {
        display: grid;
        gap: 1rem;
        margin-top: 1.5rem;
    }
    
    .material-link {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem 1rem;
        background: #f8fafc;
        border-radius: 8px;
        text-decoration: none;
        color: #1e293b;
        font-weight: 500;
        transition: all 0.3s ease;
    }
    
    .material-link:hover {
        background: #6366f1;
        color: white;
        transform: translateX(5px);
    }
    
    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid #e2e8f0;
    }
    
    .close-btn {
        background: none;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        color: #64748b;
    }
    
    .close-btn:hover {
        color: #ef4444;
    }
`

document.head.appendChild(modalStyles)
