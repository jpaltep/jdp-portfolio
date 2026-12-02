
// =========================================
// JDP PORTFOLIO
// Main JavaScript
// =========================================

// Mobile Navigation
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Close menu after selecting a link
    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });

    // Close menu when clicking outside
    document.addEventListener("click", event => {
        const clickedInsideMenu = navLinks.contains(event.target);
        const clickedToggle = menuToggle.contains(event.target);

        if (!clickedInsideMenu && !clickedToggle) {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });
}


// Dark / Light Theme
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");

const savedTheme = localStorage.getItem("jdp-theme");

if (savedTheme) {
    document.documentElement.setAttribute("data-theme", savedTheme);
} else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
    document.documentElement.setAttribute("data-theme", "light");
}

function updateThemeIcon() {
    const currentTheme =
        document.documentElement.getAttribute("data-theme");

    if (themeIcon) {
        themeIcon.textContent =
            currentTheme === "light" ? "☾" : "☀";
    }
}

updateThemeIcon();

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const currentTheme =
            document.documentElement.getAttribute("data-theme");

        const newTheme =
            currentTheme === "light" ? "dark" : "light";

        if (newTheme === "dark") {
            document.documentElement.removeAttribute("data-theme");
        } else {
            document.documentElement.setAttribute("data-theme", newTheme);
        }

        localStorage.setItem("jdp-theme", newTheme);
        updateThemeIcon();
    });
}


// Scroll Reveal Animation
const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("active");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.12
        }
    );

    revealElements.forEach(element => {
        observer.observe(element);
    });
} else {
    revealElements.forEach(element => {
        element.classList.add("active");
    });
}


// Automatic Footer Year
const currentYear = document.getElementById("current-year");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

// Chatbot's Logic

const chatToggle = document.getElementById("chat-toggle");
const chatWidget = document.getElementById("chat-widget");
const chatClose = document.getElementById("chat-close");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");

// Open and close the chatbot
chatToggle.addEventListener("click", () => {
  chatWidget.classList.toggle("chat-hidden");
});

chatClose.addEventListener("click", () => {
  chatWidget.classList.add("chat-hidden");
});

// Add a message to the conversation
function addMessage(text, sender) {
  const message = document.createElement("div");

  message.className = `message ${sender}`;
  message.textContent = text;

  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Get a response based on the visitor's question
function getResponse(question) {
  const q = question.toLowerCase();

  if (q.includes("hello") || q.includes("hi")) {
    return "Hello! Welcome to Jordan's portfolio.";
  }

  if (q.includes("skill") || q.includes("technology")) {
    return "Jordan works with HTML, CSS, JavaScript, React Native, and software development. He also has experience in technical support.";
  }

  if (q.includes("project")) {
    return "Jordan is building software projects, including a mini-grocery POS application. Check out the Projects section of the portfolio!";
  }

  if (q.includes("service") || q.includes("hire")) {
    return "Jordan is interested in website development, landing pages, and automation. What kind of project do you have in mind?";
  }

  if (q.includes("contact") || q.includes("email")) {
    return "You can reach Jordan through the contact section of this portfolio.";
  }

  if (q.includes("about") || q.includes("who")) {
    return "Jordan is a software developer with a background in Computer Science and technical support.";
  }

  return "I'm not sure about that yet. Try asking about Jordan's skills, projects, services, or contact information.";
}

// Handle submitted messages
chatForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const question = chatInput.value.trim();

  if (!question) return;

  addMessage(question, "user");
  chatInput.value = "";

  const answer = getResponse(question);

  addMessage(answer, "bot");
});
