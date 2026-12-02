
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

/* =========================================
   JDP AI CHATBOT
========================================= */

const chatToggle = document.getElementById("chat-toggle");
const chatWidget = document.getElementById("chat-widget");
const chatClose = document.getElementById("chat-close");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");

// Replace this with your deployed Vercel API URL
const CHAT_API_URL = "https://jdp-portfolio-red.vercel.app/api/chat";

// Conversation history
const conversation = [];

let isChatLoading = false;

// Open and close chatbot
if (chatToggle && chatWidget) {
  chatToggle.addEventListener("click", () => {
    chatWidget.classList.toggle("chat-hidden");
  });
}

if (chatClose && chatWidget) {
  chatClose.addEventListener("click", () => {
    chatWidget.classList.add("chat-hidden");
  });
}

// Add message to chat
function addMessage(text, sender) {
  const message = document.createElement("div");

  message.className = `message ${sender}`;
  message.textContent = text;

  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  return message;
}

// Send message to AI backend

async function getAIResponse() {
  try {
    const response = await fetch(CHAT_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: conversation
      })
    });

    const responseText = await response.text();

    console.log("API Status:", response.status);
    console.log("API Response:", responseText);

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error("The API returned an invalid response.");
    }

    if (!response.ok) {
      throw new Error(data.error || `API Error: ${response.status}`);
    }

    return data.answer;

  } catch (error) {
    console.error("Chatbot API Error:", error);
    throw error;
  }
}


// Handle visitor messages
if (chatForm && chatInput && chatMessages) {
  chatForm.addEventListener("submit", async event => {
    event.preventDefault();

    const question = chatInput.value.trim();

    if (!question || isChatLoading) return;

    // Show visitor message
    addMessage(question, "user");

    // Save question to conversation
    conversation.push({
      role: "user",
      content: question
    });

    chatInput.value = "";
    isChatLoading = true;

    // Show temporary loading message
    const loadingMessage = addMessage(
      "Thinking...",
      "bot"
    );

    try {
      const answer = await getAIResponse();

      loadingMessage.textContent = answer;

      conversation.push({
        role: "assistant",
        content: answer
      });

    } catch (error) {
      loadingMessage.textContent =
        "Sorry, I couldn't connect right now. Please try again.";

      console.error("Chatbot error:", error);

      // Remove the failed question from conversation
      conversation.pop();

    } finally {
      isChatLoading = false;
      chatInput.focus();
    }
  });
}
