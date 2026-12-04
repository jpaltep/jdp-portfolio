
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

function addChatAction(message, action) {
  const actions = new Map([
    ["resume", { label: "View résumé", href: "assets/documents/resume.pdf" }],
    ["projects", { label: "See projects", href: "#projects" }],
    ["contact", { label: "Contact Jordan", href: "#contact" }]
  ]);

  const item = actions.get(action);
  if (!item) return;

  const link = document.createElement("a");
  link.className = "chat-action";
  link.textContent = item.label;
  link.href = item.href;

  if (action === "resume") {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.addEventListener("click", () => {
      chatWidget.classList.add("chat-hidden");
    });
  }

  message.appendChild(link);
}

async function getAIResponse() {
  const response = await fetch(CHAT_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(30_000),
    body: JSON.stringify({ messages: conversation.slice(-9) })
  });

  const data = await response.json();

  if (response.status === 429) {
    const seconds = Number(data.retryAfter);
    const message = Number.isFinite(seconds) && seconds > 0
      ? `Chat limit reached. Try again in ${Math.ceil(seconds / 60)} minute(s).`
      : "Chat limit reached. Please try again later.";
    return { error: message };
  }

  if (!response.ok || typeof data.answer !== "string" || !data.answer.trim()) {
    throw new Error("Chat response unavailable.");
  }

return { answer: data.answer.trim(), action: data.action };
}


// Handle visitor messages
if (chatForm && chatInput && chatMessages) {
  chatForm.addEventListener("submit", async event => {
    event.preventDefault();

    const question = chatInput.value.trim();

    if (!question || isChatLoading) return;

      document.getElementById("chat-starters")?.remove();

      document.getElementById("chat-starters")?.remove();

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
        const result = await getAIResponse();
        
        if (result.error) {
          loadingMessage.textContent = result.error;
          conversation.pop();
          return;
        }

const answer = result.answer;
      loadingMessage.textContent = answer;
        addChatAction(loadingMessage, result.action);

      conversation.push({
        role: "assistant",
        content: answer
      });

        if (conversation.length > 10) {
          conversation.splice(0, conversation.length - 10);
        }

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

document.getElementById("chat-starters")?.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button || !chatInput || !chatForm || isChatLoading) return;

  chatInput.value = button.textContent.trim();
  chatForm.requestSubmit();
});
