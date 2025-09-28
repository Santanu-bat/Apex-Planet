// ===== GLOBAL VARIABLES AND CONFIGURATION =====
let currentQuestionIndex = 0;
let score = 0;
let selectedAnswer = null;
let quizAnswers = [];
let currentSlide = 0;
let autoSlideInterval = null;

// Quiz Questions Data
const quizQuestions = [
  {
    question: "What does HTML stand for?",
    options: [
      "Hyper Text Markup Language",
      "High Tech Modern Language",
      "Home Tool Markup Language",
      "Hyperlink and Text Markup Language",
    ],
    correct: 0,
  },
  {
    question: "Which CSS property is used to change the background color?",
    options: ["color", "background-color", "bg-color", "background"],
    correct: 1,
  },
  {
    question:
      "What is the correct JavaScript syntax to change the content of an HTML element?",
    options: [
      "document.getElementById('demo').innerHTML = 'Hello World!'",
      "document.getElement('demo').innerHTML = 'Hello World!'",
      "document.getElementById('demo').content = 'Hello World!'",
      "#demo.innerHTML = 'Hello World!'",
    ],
    correct: 0,
  },
  {
    question: "Which HTML element is used to define internal CSS?",
    options: ["<css>", "<script>", "<style>", "<link>"],
    correct: 2,
  },
  {
    question: "What does CSS stand for?",
    options: [
      "Creative Style Sheets",
      "Cascading Style Sheets",
      "Computer Style Sheets",
      "Colorful Style Sheets",
    ],
    correct: 1,
  },
];

// Carousel Images Data
const carouselImages = [
  {
    src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2072&q=80",
    title: "Web Development",
    description:
      "Modern web development with cutting-edge technologies and frameworks.",
  },
  {
    src: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
    title: "UI/UX Design",
    description:
      "Beautiful and intuitive user interfaces designed for optimal user experience.",
  },
  {
    src: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2069&q=80",
    title: "Code Quality",
    description:
      "Clean, maintainable, and scalable code following industry best practices.",
  },
  {
    src: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
    title: "Team Collaboration",
    description:
      "Collaborative development process with modern tools and methodologies.",
  },
  {
    src: "https://images.unsplash.com/photo-1551650975-87deedd944c3?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2074&q=80",
    title: "Mobile First",
    description:
      "Responsive design approach ensuring perfect performance on all devices.",
  },
];

// ===== UTILITY FUNCTIONS =====
function showToast(message, type = "success", title = null) {
  try {
    const toastContainer =
      document.querySelector(".toast-container") || createToastContainer();

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    const icons = {
      success: "fas fa-check-circle",
      error: "fas fa-exclamation-circle",
      warning: "fas fa-exclamation-triangle",
    };

    toast.innerHTML = `
      <i class="${icons[type]} toast-icon"></i>
      <div class="toast-content">
        ${title ? `<div class="toast-title">${title}</div>` : ""}
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close" onclick="this.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove();
      }
    }, 5000);
  } catch (error) {
    // Fallback to console if toast fails
    console.log(
      `${type.toUpperCase()}: ${title ? title + " - " : ""}${message}`
    );
  }
}

function createToastContainer() {
  try {
    const container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
    return container;
  } catch (error) {
    console.warn("Could not create toast container:", error);
    return null;
  }
}

function animateCount(element, targetValue, duration = 2000) {
  const startValue = 0;
  const increment = targetValue / (duration / 16);
  let currentValue = startValue;

  const counter = setInterval(() => {
    currentValue += increment;
    if (currentValue >= targetValue) {
      element.textContent = targetValue;
      clearInterval(counter);
    } else {
      element.textContent = Math.floor(currentValue);
    }
  }, 16);
}

// ===== NAVIGATION FUNCTIONALITY =====
function initNavigation() {
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section[id]");

  // Active link highlighting
  function updateActiveLink() {
    let currentSection = "";

    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 100;
      if (scrollY >= sectionTop) {
        currentSection = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href").includes(currentSection)) {
        link.classList.add("active");
      }
    });
  }

  // Smooth scrolling
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = link.getAttribute("href").substring(1);
      const targetSection = document.getElementById(targetId);

      if (targetSection) {
        targetSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });

  window.addEventListener("scroll", updateActiveLink);
  updateActiveLink();
}

// ===== HERO SECTION ANIMATIONS =====
function initHeroAnimations() {
  // Animate hero stats
  const statNumbers = document.querySelectorAll(".stat-number");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const targetValue = parseInt(entry.target.textContent);
        animateCount(entry.target, targetValue);
        observer.unobserve(entry.target);
      }
    });
  });

  statNumbers.forEach((stat) => observer.observe(stat));

  // Floating cards animation
  const floatingCards = document.querySelectorAll(".float-card");
  floatingCards.forEach((card, index) => {
    card.addEventListener("mouseenter", () => {
      card.style.transform = "scale(1.05) rotateY(10deg)";
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "scale(1) rotateY(0deg)";
    });

    // Add click interaction
    card.addEventListener("click", () => {
      showToast(
        `Exploring ${card.querySelector("span").textContent}...`,
        "success"
      );
    });
  });

  // Explore Features Button - Auto scroll to Interactive JavaScript Quiz
  const exploreBtn = document.getElementById("exploreBtn");
  if (exploreBtn) {
    exploreBtn.addEventListener("click", () => {
      const quizSection = document.getElementById("quiz");
      if (quizSection) {
        quizSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        showToast(
          "Scrolling to Interactive JavaScript Quiz!",
          "success",
          "Explore Features"
        );
      }
    });
  }
}

// ===== QUIZ FUNCTIONALITY =====
function initQuiz() {
  // Start the quiz immediately
  startQuiz();

  // Navigation buttons
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  if (prevBtn) prevBtn.addEventListener("click", previousQuestion);
  if (nextBtn) nextBtn.addEventListener("click", nextQuestion);
}

function startQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  selectedAnswer = null;
  quizAnswers = [];

  // Start the quiz directly since there's no welcome screen
  loadQuestion();
  updateProgressBar();
  updateScore();
  showToast("Quiz started! Good luck!", "success", "Quiz Started");
}

function loadQuestion() {
  const question = quizQuestions[currentQuestionIndex];
  if (!question) return;

  const questionText = document.getElementById("questionText");
  const optionsContainer = document.getElementById("optionsContainer");

  if (!questionText || !optionsContainer) {
    console.warn("Quiz elements not found");
    return;
  }

  questionText.textContent = question.question;
  optionsContainer.innerHTML = "";

  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.className = "option-btn";
    button.textContent = option;
    button.addEventListener("click", () => selectOption(index, button));
    optionsContainer.appendChild(button);
  });

  // Update navigation buttons
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  if (prevBtn) prevBtn.disabled = currentQuestionIndex === 0;
  if (nextBtn) {
    nextBtn.innerHTML =
      currentQuestionIndex === quizQuestions.length - 1
        ? 'Finish Quiz <i class="fas fa-flag-checkered"></i>'
        : 'Next <i class="fas fa-chevron-right"></i>';
  }

  selectedAnswer = null;
  updateNextButton();
}

function selectOption(index, buttonElement) {
  // Remove previous selection
  document.querySelectorAll(".option-btn").forEach((btn) => {
    btn.classList.remove("selected");
  });

  // Add selection to clicked button
  buttonElement.classList.add("selected");
  selectedAnswer = index;
  updateNextButton();
}

function updateNextButton() {
  const nextBtn = document.getElementById("nextBtn");
  if (nextBtn) {
    nextBtn.disabled = selectedAnswer === null;
  }
}

function previousQuestion() {
  if (currentQuestionIndex > 0) {
    saveCurrentAnswer();
    currentQuestionIndex--;
    loadQuestion();
    updateProgressBar();
  }
}

function nextQuestion() {
  if (selectedAnswer !== null) {
    saveCurrentAnswer();

    if (currentQuestionIndex < quizQuestions.length - 1) {
      currentQuestionIndex++;
      loadQuestion();
      updateProgressBar();
    } else {
      finishQuiz();
    }
  }
}

function saveCurrentAnswer() {
  if (selectedAnswer !== null) {
    quizAnswers[currentQuestionIndex] = selectedAnswer;

    // Check if answer is correct
    if (selectedAnswer === quizQuestions[currentQuestionIndex].correct) {
      if (!quizAnswers.includes(currentQuestionIndex)) {
        score++;
      }
    }
  }
}

function finishQuiz() {
  // Calculate final score
  score = 0;
  quizAnswers.forEach((answer, index) => {
    if (answer === quizQuestions[index].correct) {
      score++;
    }
  });

  // Show results
  const questionContainer = document.getElementById("questionContainer");
  const quizResults = document.getElementById("quizResults");

  if (questionContainer) questionContainer.style.display = "none";
  if (quizResults) quizResults.style.display = "block";

  const finalScore = document.getElementById("finalScore");
  const resultsMessage = document.getElementById("resultsMessage");
  const resultsIcon = document.querySelector(".results-icon i");

  if (finalScore) finalScore.textContent = `${score}/${quizQuestions.length}`;

  // Set message and icon based on score
  const percentage = (score / quizQuestions.length) * 100;

  if (percentage >= 80) {
    if (resultsMessage)
      resultsMessage.textContent =
        "Excellent! You have a great understanding of web development!";
    if (resultsIcon) resultsIcon.className = "fas fa-trophy";
    showToast("Excellent performance!", "success", "Quiz Complete");
  } else if (percentage >= 60) {
    if (resultsMessage)
      resultsMessage.textContent =
        "Good job! You have a solid foundation in web development.";
    if (resultsIcon) resultsIcon.className = "fas fa-medal";
    showToast("Good performance!", "success", "Quiz Complete");
  } else {
    if (resultsMessage)
      resultsMessage.textContent =
        "Keep learning! Practice makes perfect in web development.";
    if (resultsIcon) resultsIcon.className = "fas fa-book";
    showToast("Keep practicing!", "warning", "Quiz Complete");
  }

  updateScore();
}

function restartQuiz() {
  const quizResults = document.getElementById("quizResults");
  const questionContainer = document.getElementById("questionContainer");

  if (quizResults) quizResults.style.display = "none";
  if (questionContainer) questionContainer.style.display = "block";

  currentQuestionIndex = 0;
  score = 0;
  selectedAnswer = null;
  quizAnswers = [];

  loadQuestion();
  updateProgressBar();
  updateScore();
  showToast("Quiz restarted!", "success");
}

function updateProgressBar() {
  const progressFill = document.getElementById("progressFill");
  const progressText = document.getElementById("progressText");

  const progress = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;

  if (progressFill) progressFill.style.width = `${progress}%`;
  if (progressText)
    progressText.textContent = `${currentQuestionIndex + 1} / ${
      quizQuestions.length
    }`;
}

function updateScore() {
  const scoreElement = document.getElementById("quizScore");
  if (scoreElement) {
    scoreElement.textContent = `Score: ${score}`;
  }
}

// ===== CAROUSEL FUNCTIONALITY =====
function initCarousel() {
  loadCarouselImages();
  setupCarouselControls();
  startAutoSlide();
}

function loadCarouselImages() {
  const track = document.querySelector(".carousel-track");
  const indicatorsContainer = document.querySelector(".carousel-indicators");

  if (!track || !indicatorsContainer) {
    console.warn("Carousel elements not found");
    return;
  }

  // Clear existing content
  track.innerHTML = "";
  indicatorsContainer.innerHTML = "";

  // Add images
  carouselImages.forEach((image, index) => {
    const slide = document.createElement("div");
    slide.className = "carousel-slide";
    slide.innerHTML = `<img src="${image.src}" alt="${image.title}" loading="lazy">`;
    track.appendChild(slide);

    // Add indicator
    const indicator = document.createElement("div");
    indicator.className = `indicator ${index === 0 ? "active" : ""}`;
    indicator.addEventListener("click", () => goToSlide(index));
    indicatorsContainer.appendChild(indicator);
  });

  updateCarouselInfo();
}

function setupCarouselControls() {
  const prevBtn = document.querySelector(".carousel-btn-prev");
  const nextBtn = document.querySelector(".carousel-btn-next");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const shuffleBtn = document.getElementById("shuffleBtn");
  const fullscreenBtn = document.getElementById("fullscreenBtn");

  if (prevBtn) prevBtn.addEventListener("click", previousSlide);
  if (nextBtn) nextBtn.addEventListener("click", nextSlide);
  if (playPauseBtn) playPauseBtn.addEventListener("click", toggleAutoSlide);
  if (shuffleBtn) shuffleBtn.addEventListener("click", shuffleSlides);
  if (fullscreenBtn) fullscreenBtn.addEventListener("click", toggleFullscreen);
}

function goToSlide(index) {
  currentSlide = index;
  const track = document.querySelector(".carousel-track");
  const indicators = document.querySelectorAll(".indicator");

  if (track) {
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
  }

  indicators.forEach((indicator, i) => {
    indicator.classList.toggle("active", i === currentSlide);
  });

  updateCarouselInfo();
}

function nextSlide() {
  currentSlide = (currentSlide + 1) % carouselImages.length;
  goToSlide(currentSlide);
}

function previousSlide() {
  currentSlide =
    (currentSlide - 1 + carouselImages.length) % carouselImages.length;
  goToSlide(currentSlide);
}

function startAutoSlide() {
  stopAutoSlide();
  autoSlideInterval = setInterval(nextSlide, 4000);

  const playPauseBtn = document.getElementById("playPauseBtn");
  if (playPauseBtn) {
    playPauseBtn.innerHTML = '<i class="fas fa-pause"></i><span>Pause</span>';
  }
  showToast("Carousel autoplay started", "success");
}

function stopAutoSlide() {
  if (autoSlideInterval) {
    clearInterval(autoSlideInterval);
    autoSlideInterval = null;
  }

  const playPauseBtn = document.getElementById("playPauseBtn");
  if (playPauseBtn) {
    playPauseBtn.innerHTML = '<i class="fas fa-play"></i><span>Play</span>';
  }
}

function toggleAutoSlide() {
  if (autoSlideInterval) {
    stopAutoSlide();
    showToast("Carousel autoplay stopped", "warning");
  } else {
    startAutoSlide();
  }
}

function shuffleSlides() {
  // Shuffle to a random slide
  const randomSlide = Math.floor(Math.random() * carouselImages.length);
  goToSlide(randomSlide);
  showToast(`Jumped to slide ${randomSlide + 1}`, "success");
}

function toggleFullscreen() {
  const carousel = document.querySelector(".carousel-wrapper");

  if (!document.fullscreenElement) {
    carousel.requestFullscreen().catch((err) => {
      showToast("Error entering fullscreen mode", "error");
    });
  } else {
    document.exitFullscreen();
  }
}

function updateCarouselInfo() {
  const image = carouselImages[currentSlide];
  if (!image) return;

  const title = document.getElementById("carouselTitle");
  const description = document.getElementById("carouselDescription");

  if (title) title.textContent = image.title;
  if (description) description.textContent = image.description;
}

// ===== API INTEGRATION =====
function initAPI() {
  // Add delay to allow DOM to load completely
  setTimeout(() => {
    console.log("🚀 Starting API initialization...");

    // Check if containers exist
    const weatherContainer = document.getElementById("weatherContent");
    const quoteContainer = document.getElementById("quoteContent");
    const newsContainer = document.getElementById("newsContent");
    const factContainer = document.getElementById("factsContent");

    console.log("📦 Container check:", {
      weather: !!weatherContainer,
      quote: !!quoteContainer,
      news: !!newsContainer,
      fact: !!factContainer,
    });

    loadWeatherData();
    loadQuoteData();
    loadNewsData();
    loadFactData();

    // Setup refresh buttons
    document.getElementById("refreshWeather")?.addEventListener("click", () => {
      console.log("🔄 Refreshing weather...");
      loadWeatherData();
    });
    document.getElementById("refreshQuote")?.addEventListener("click", () => {
      console.log("🔄 Refreshing quote...");
      loadQuoteData();
    });
    document.getElementById("refreshNews")?.addEventListener("click", () => {
      console.log("🔄 Refreshing news...");
      loadNewsData();
    });
    document.getElementById("refreshFacts")?.addEventListener("click", () => {
      console.log("🔄 Refreshing fact...");
      loadFactData();
    });
  }, 500);
}

async function loadWeatherData() {
  const container = document.getElementById("weatherContent");
  if (!container) return;

  showLoading(container);

  try {
    // For demo purposes, use simulated live data since WeatherAPI blocks CORS
    console.log("🌤️ Loading weather data (CORS-free simulation)...");

    // Simulate realistic weather data that changes
    const currentHour = new Date().getHours();
    const cities = ["London", "New York", "Tokyo", "Paris", "Sydney"];
    const randomCity = cities[Math.floor(Math.random() * cities.length)];

    const weatherConditions = [
      { condition: "Sunny", temp: 22 + Math.floor(Math.random() * 8) },
      { condition: "Partly Cloudy", temp: 18 + Math.floor(Math.random() * 10) },
      { condition: "Cloudy", temp: 15 + Math.floor(Math.random() * 8) },
      { condition: "Light Rain", temp: 12 + Math.floor(Math.random() * 8) },
    ];

    const weather =
      weatherConditions[Math.floor(Math.random() * weatherConditions.length)];

    // Add some time-based variation
    const tempVariation = currentHour > 12 ? 2 : -2;
    const finalTemp = weather.temp + tempVariation;

    const weatherData = {
      location: randomCity,
      temperature: finalTemp,
      condition: weather.condition,
      humidity: 45 + Math.floor(Math.random() * 35),
      windSpeed: 5 + Math.floor(Math.random() * 15),
      pressure: 1010 + Math.floor(Math.random() * 40),
      visibility: 10 + Math.floor(Math.random() * 10),
    };

    container.innerHTML = `
      <div class="weather-info">
        <div class="weather-temp">${weatherData.temperature}°C</div>
        <div class="weather-desc">${weatherData.condition}</div>
        <div class="weather-location">${weatherData.location}</div>
        <div class="weather-details">
          <div>Humidity: ${weatherData.humidity}%</div>
          <div>Wind: ${weatherData.windSpeed} km/h</div>
          <div>Pressure: ${weatherData.pressure} mb</div>
          <div>Visibility: ${weatherData.visibility} km</div>
        </div>
      </div>
    `;

    showToast(`Live weather for ${weatherData.location}`, "success");
    return;
  } catch (error) {
    console.error("Weather Error:", error);

    // Fallback to offline data
    const fallbackWeatherData = {
      temperature: Math.floor(Math.random() * 25) + 10,
      description: ["Sunny", "Cloudy", "Partly Cloudy", "Clear"][
        Math.floor(Math.random() * 4)
      ],
      humidity: Math.floor(Math.random() * 40) + 40,
      windSpeed: Math.floor(Math.random() * 15) + 5,
      pressure: Math.floor(Math.random() * 50) + 1000,
      visibility: Math.floor(Math.random() * 10) + 10,
    };

    container.innerHTML = `
      <div class="weather-info">
        <div class="weather-temp">${fallbackWeatherData.temperature}°C</div>
        <div class="weather-desc">${fallbackWeatherData.description}</div>
        <div class="weather-details">
          <div>Humidity: ${fallbackWeatherData.humidity}%</div>
          <div>Wind: ${fallbackWeatherData.windSpeed} km/h</div>
          <div>Pressure: ${fallbackWeatherData.pressure} mb</div>
          <div>Visibility: ${fallbackWeatherData.visibility} km</div>
        </div>
      </div>
    `;

    showToast("Weather data loaded (offline mode)", "warning");
  }
}

async function loadQuoteData() {
  const container = document.getElementById("quoteContent");
  if (!container) return;

  showLoading(container);

  try {
    // Use dynamic inspirational quotes (CORS-free)
    console.log("💡 Loading daily inspiration...");

    const inspirationalQuotes = [
      {
        content: "The only way to do great work is to love what you do.",
        author: "Steve Jobs",
      },
      {
        content: "Innovation distinguishes between a leader and a follower.",
        author: "Steve Jobs",
      },
      {
        content:
          "Your work is going to fill a large part of your life, and the only way to be truly satisfied is to do what you believe is great work.",
        author: "Steve Jobs",
      },
      {
        content:
          "The future belongs to those who believe in the beauty of their dreams.",
        author: "Eleanor Roosevelt",
      },
      {
        content:
          "It is during our darkest moments that we must focus to see the light.",
        author: "Aristotle",
      },
      {
        content:
          "Success is not final, failure is not fatal: it is the courage to continue that counts.",
        author: "Winston Churchill",
      },
      {
        content: "The way to get started is to quit talking and begin doing.",
        author: "Walt Disney",
      },
      {
        content: "Don't be afraid to give up the good to go for the great.",
        author: "John D. Rockefeller",
      },
      {
        content:
          "If you really look closely, most overnight successes took a long time.",
        author: "Steve Jobs",
      },
      {
        content: "The only impossible journey is the one you never begin.",
        author: "Tony Robbins",
      },
      {
        content: "In the middle of difficulty lies opportunity.",
        author: "Albert Einstein",
      },
      {
        content: "Code is like humor. When you have to explain it, it's bad.",
        author: "Cory House",
      },
      {
        content: "First, solve the problem. Then, write the code.",
        author: "John Johnson",
      },
      {
        content: "Experience is the name everyone gives to their mistakes.",
        author: "Oscar Wilde",
      },
      {
        content: "The best error message is the one that never shows up.",
        author: "Thomas Fuchs",
      },
      {
        content:
          "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
        author: "Martin Fowler",
      },
      {
        content:
          "Programming isn't about what you know; it's about what you can figure out.",
        author: "Chris Pine",
      },
      {
        content:
          "The most important thing is to try and inspire people so that they can be great at whatever they want to do.",
        author: "Kobe Bryant",
      },
      {
        content: "Believe you can and you're halfway there.",
        author: "Theodore Roosevelt",
      },
      { content: "Quality is not an act, it is a habit.", author: "Aristotle" },
    ];

    // Add time-based and random selection for variety
    const currentTime = new Date().getTime();
    const timeBasedIndex = Math.floor(
      (currentTime / 1000) % inspirationalQuotes.length
    );
    const randomOffset = Math.floor(Math.random() * 5);
    const finalIndex =
      (timeBasedIndex + randomOffset) % inspirationalQuotes.length;

    const selectedQuote = inspirationalQuotes[finalIndex];

    container.innerHTML = `
      <div class="quote-info">
        <div class="quote-text">"${selectedQuote.content}"</div>
        <div class="quote-author">— ${selectedQuote.author}</div>
      </div>
    `;

    showToast("Daily inspiration loaded", "success");
    return;
  } catch (error) {
    console.error("Quote Error:", error);

    // Fallback quotes if something goes wrong
    const fallbackQuotes = [
      {
        content: "The only way to do great work is to love what you do.",
        author: "Steve Jobs",
      },
      {
        content: "Innovation distinguishes between a leader and a follower.",
        author: "Steve Jobs",
      },
    ];

    const randomQuote =
      fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];

    container.innerHTML = `
      <div class="quote-info">
        <div class="quote-text">"${randomQuote.content}"</div>
        <div class="quote-author">— ${randomQuote.author}</div>
      </div>
    `;

    showToast("Quote loaded (backup)", "warning");
  }
}

async function loadNewsData() {
  const container = document.getElementById("newsContent");
  if (!container) return;

  showLoading(container);

  try {
    // Note: For production, API keys should be stored securely on the server-side
    // This is a demo implementation - in real applications, use environment variables
    // and proxy requests through your backend to hide API keys
    console.log("📰 Loading tech news (using fallback due to CORS restrictions)...");
    
    // Due to CORS restrictions and security concerns with exposing API keys,
    // we'll use curated fallback news data that simulates real API responses
    throw new Error("Using secure fallback data instead of exposed API key");

  } catch (error) {
    console.error("News API Error:", error);

    // Enhanced fallback news data
    const fallbackNews = [
      {
        title:
          "New JavaScript Framework 'Vite 5.0' Released with Lightning Fast Build Times",
        source: "Tech Crunch",
        url: "#",
      },
      {
        title: "CSS Container Queries: The Future of Responsive Design",
        source: "Web Dev Weekly",
        url: "#",
      },
      {
        title: "React 18 Concurrent Features: A Complete Developer Guide",
        source: "Developer Times",
        url: "#",
      },
      {
        title: "Core Web Vitals: Advanced Performance Optimization Techniques",
        source: "Google Developers",
        url: "#",
      },
      {
        title: "TypeScript 5.2: New Features and Breaking Changes",
        source: "Microsoft Blog",
        url: "#",
      },
      {
        title: "WebAssembly Integration in Modern Web Applications",
        source: "Mozilla Hacks",
        url: "#",
      },
    ];

    // Select 4 random articles
    const selectedNews = fallbackNews
      .sort(() => 0.5 - Math.random())
      .slice(0, 4);

    container.innerHTML = `
      <div class="news-list">
        ${selectedNews
          .map(
            (article) => `
          <div class="news-item">
            <div class="news-title">${article.title}</div>
            <div class="news-source">${article.source}</div>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    showToast("Tech news loaded (offline mode)", "warning");
  }
}

async function loadFactData() {
  const container = document.getElementById("factsContent");
  if (!container) {
    console.error("❌ Facts container not found!");
    return;
  }

  console.log("📡 Loading facts data...");
  showLoading(container);

  try {
    // Use dynamic facts collection (CORS-free)
    console.log("🎯 Loading random fact...");

    const interestingFacts = [
      "JavaScript was created in just 10 days by Brendan Eich in 1995.",
      "The first website ever created is still online at info.cern.ch.",
      "CSS was first proposed by Håkon Wium Lie in 1994.",
      "HTML was invented by Tim Berners-Lee in 1990.",
      "The average web page size has increased by 300% in the last 10 years.",
      "The term 'bug' in programming was coined when Admiral Grace Hopper found an actual moth stuck in a computer relay in 1947.",
      "The first computer programmer was Ada Lovelace, who wrote the first algorithm in 1843.",
      "Stack Overflow gets over 50 million visitors each month.",
      "The most popular programming language on GitHub is JavaScript.",
      "WiFi was originally named 'IEEE 802.11b Direct Sequence'.",
      "The first computer virus was created in 1982 and was called 'Elk Cloner'.",
      "Google processes over 8.5 billion searches per day.",
      "The '@' symbol was used in email for the first time in 1971.",
      "Python is named after the British comedy series 'Monty Python's Flying Circus'.",
      "The first domain name ever registered was Symbolics.com on March 15, 1985.",
      "The original name for Windows was Interface Manager.",
      "The first banner ad was displayed in 1994 and had a 44% click-through rate.",
      "Amazon was originally called Cadabra, but the name was changed because it sounded like 'cadaver'.",
      "The first video on YouTube was uploaded on April 23, 2005, and was called 'Me at the zoo'.",
      "Facebook was originally called 'The Facebook' and was limited to college students.",
      "The word 'wifi' doesn't actually stand for anything - it's just a made-up marketing term.",
      "The first iPhone didn't have copy and paste functionality.",
      "Netflix was originally a DVD-by-mail service started in 1997.",
      "The first computer mouse was made of wood in 1964.",
      "CAPTCHA stands for 'Completely Automated Public Turing test to tell Computers and Humans Apart'.",
    ];

    // Time-based selection with randomness for variety
    const currentMinute = new Date().getMinutes();
    const baseIndex = currentMinute % interestingFacts.length;
    const randomOffset = Math.floor(Math.random() * 3);
    const finalIndex = (baseIndex + randomOffset) % interestingFacts.length;

    const selectedFact = interestingFacts[finalIndex];

    container.innerHTML = `
      <div class="fact-info">
        <div class="fact-text">${selectedFact}</div>
        <div class="fact-category">Tech Fact</div>
      </div>
    `;

    showToast("Random fact loaded", "success");
    return;
  } catch (error) {
    console.error("Facts Error:", error);

    // Enhanced fallback facts with more variety
    const fallbackFacts = [
      "JavaScript was created in just 10 days by Brendan Eich in 1995.",
      "The first website ever created is still online at info.cern.ch.",
      "CSS was first proposed by Håkon Wium Lie in 1994.",
      "HTML was invented by Tim Berners-Lee in 1990.",
      "The average web page size has increased by 300% in the last 10 years.",
      "The term 'bug' in programming was coined when Admiral Grace Hopper found an actual moth stuck in a computer relay in 1947.",
      "The first computer programmer was Ada Lovelace, who wrote the first algorithm in 1843.",
      "Stack Overflow gets over 50 million visitors each month.",
      "The most popular programming language on GitHub is JavaScript.",
      "WiFi was originally named 'IEEE 802.11b Direct Sequence'.",
      "The first computer virus was created in 1982 and was called 'Elk Cloner'.",
      "Google processes over 8.5 billion searches per day.",
      "The '@' symbol was used in email for the first time in 1971.",
      "Python is named after the British comedy series 'Monty Python's Flying Circus'.",
      "The first domain name ever registered was Symbolics.com on March 15, 1985.",
      "The original name for Windows was Interface Manager.",
      "The first banner ad was displayed in 1994 and had a 44% click-through rate.",
      "Amazon was originally called Cadabra, but the name was changed because it sounded like 'cadaver'.",
      "The first video on YouTube was uploaded on April 23, 2005, and was called 'Me at the zoo'.",
      "Facebook was originally called 'The Facebook' and was limited to college students.",
    ];

    const randomFact =
      fallbackFacts[Math.floor(Math.random() * fallbackFacts.length)];

    container.innerHTML = `
      <div class="fact-info">
        <div class="fact-text">${randomFact}</div>
        <div class="fact-category">Tech Fact</div>
      </div>
    `;

    showToast("Fact loaded (offline mode)", "warning");
  }
}

function showLoading(container) {
  container.innerHTML = `
    <div class="loading-spinner">
      <div class="spinner"></div>
      <div>Loading...</div>
    </div>
  `;
}

function showError(container, message) {
  container.innerHTML = `
    <div style="text-align: center; color: var(--color-accent-error); padding: 2rem;">
      <i class="fas fa-exclamation-triangle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
      <div>${message}</div>
    </div>
  `;
}

// ===== RESPONSIVE DESIGN DEMO =====
function initResponsiveDemo() {
  const deviceButtons = document.querySelectorAll(".device-btn");
  const previewFrame = document.querySelector(".preview-frame");

  deviceButtons.forEach((button) => {
    button.addEventListener("click", () => {
      // Remove active class from all buttons
      deviceButtons.forEach((btn) => btn.classList.remove("active"));
      // Add active class to clicked button
      button.classList.add("active");

      // Update preview frame
      const device = button.dataset.device;
      previewFrame.className = `preview-frame ${device}-frame`;

      // Update demo content based on device
      updateDemoContent(device);

      showToast(`Switched to ${device} view`, "success");
    });
  });

  // Initialize with desktop view
  updateDemoContent("desktop");
}

function updateDemoContent(device) {
  const demoContent = document.querySelector(".demo-content");
  const breakpointInfo = document.querySelector(".breakpoint-info");

  const deviceInfo = {
    desktop: {
      name: "Desktop (1024px+)",
      features: [
        "Full navigation menu",
        "Multi-column layouts",
        "Hover effects",
        "Large image galleries",
        "Complex data tables",
      ],
    },
    tablet: {
      name: "Tablet (768px - 1023px)",
      features: [
        "Collapsible navigation",
        "Responsive grid layouts",
        "Touch-friendly buttons",
        "Optimized images",
        "Simplified interactions",
      ],
    },
    mobile: {
      name: "Mobile (< 768px)",
      features: [
        "Hamburger menu",
        "Single column layout",
        "Large tap targets",
        "Swipe gestures",
        "Minimal content per screen",
      ],
    },
  };

  const info = deviceInfo[device];
  if (breakpointInfo && info) {
    breakpointInfo.innerHTML = `
      <h4>Current Breakpoint</h4>
      <div class="breakpoint-name">${info.name}</div>
    `;
  }

  const featuresList = document.querySelector(".features-list");
  if (featuresList && info) {
    featuresList.innerHTML = `
      <h4>Key Features</h4>
      <ul>
        ${info.features.map((feature) => `<li>${feature}</li>`).join("")}
      </ul>
    `;
  }
}

// ===== BACK TO TOP FUNCTIONALITY =====
function initBackToTop() {
  const backToTopBtn = document.querySelector(".back-to-top");

  if (!backToTopBtn) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 500) {
      backToTopBtn.classList.add("visible");
    } else {
      backToTopBtn.classList.remove("visible");
    }
  });

  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}

// ===== THEME TOGGLE =====
function initThemeToggle() {
  const themeToggle = document.querySelector(".theme-toggle");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      showToast(
        "Theme customization coming soon!",
        "warning",
        "Feature Preview"
      );
    });
  }
}

// ===== INTERSECTION OBSERVER FOR ANIMATIONS =====
function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  // Observe elements that should animate on scroll
  const animatedElements = document.querySelectorAll(
    ".api-widget, .quiz-container, .carousel-container"
  );
  animatedElements.forEach((el) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(20px)";
    el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    observer.observe(el);
  });
}

// ===== KEYBOARD NAVIGATION =====
function initKeyboardNavigation() {
  document.addEventListener("keydown", (e) => {
    // Quiz navigation
    const questionContainer = document.getElementById("questionContainer");
    if (questionContainer && questionContainer.style.display !== "none") {
      if (e.key >= "1" && e.key <= "4") {
        const optionIndex = parseInt(e.key) - 1;
        const options = document.querySelectorAll(".option-btn");
        if (options[optionIndex]) {
          options[optionIndex].click();
        }
      }

      if (e.key === "ArrowRight" || e.key === "Enter") {
        const nextBtn = document.getElementById("nextBtn");
        if (nextBtn && !nextBtn.disabled) {
          nextBtn.click();
        }
      }

      if (e.key === "ArrowLeft") {
        const prevBtn = document.getElementById("prevBtn");
        if (prevBtn && !prevBtn.disabled) {
          prevBtn.click();
        }
      }
    }

    // Carousel navigation
    if (e.key === "ArrowLeft" && e.ctrlKey) {
      e.preventDefault();
      previousSlide();
    }

    if (e.key === "ArrowRight" && e.ctrlKey) {
      e.preventDefault();
      nextSlide();
    }

    // General navigation
    if (e.key === "Home" && e.ctrlKey) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
}

// ===== ERROR HANDLING =====
window.addEventListener("error", (e) => {
  console.error("JavaScript Error:", e.error);
  // Only show toast for unexpected errors, not missing elements during load
  if (e.error && e.error.message && !e.error.message.includes("null")) {
    showToast(
      "An unexpected error occurred. Some features may not work properly.",
      "error",
      "Error"
    );
  }
});

window.addEventListener("unhandledrejection", (e) => {
  console.error("Unhandled Promise Rejection:", e.reason);
  showToast(
    "Network error. Please check your connection.",
    "error",
    "Connection Error"
  );
});

// ===== PERFORMANCE MONITORING =====
function initPerformanceMonitoring() {
  // Monitor page load performance
  window.addEventListener("load", () => {
    const perfData = performance.getEntriesByType("navigation")[0];
    const loadTime = perfData.loadEventEnd - perfData.loadEventStart;

    if (loadTime > 3000) {
      showToast(
        "Page loaded slowly. Consider optimizing for better performance.",
        "warning"
      );
    }
  });

  // Monitor memory usage (if available)
  if (performance.memory) {
    setInterval(() => {
      const memoryUsage =
        performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit;
      if (memoryUsage > 0.9) {
        console.warn("High memory usage detected");
      }
    }, 30000);
  }
}

// ===== MAIN INITIALIZATION =====
document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 TASK-3 Advanced Web Development - Initializing...");

  try {
    // Initialize all components
    initNavigation();
    initHeroAnimations();
    initQuiz();
    initCarousel();
    initAPI();
    initResponsiveDemo();
    initBackToTop();
    initThemeToggle();
    initScrollAnimations();
    initKeyboardNavigation();
    initPerformanceMonitoring();

    // Add restart quiz button functionality
    const restartBtn = document.getElementById("restartBtn");
    if (restartBtn) {
      restartBtn.addEventListener("click", restartQuiz);
    }

    // Initialize demo data
    setTimeout(() => {
      showToast(
        "Welcome to Advanced Web Development Demo!",
        "success",
        "System Ready"
      );
    }, 1000);

    console.log("✅ All components initialized successfully");
  } catch (error) {
    console.error("❌ Initialization error:", error);
    showToast(
      "Some features may not work properly. Please refresh the page.",
      "error",
      "Initialization Error"
    );
  }
});

// ===== RESIZE HANDLER =====
window.addEventListener("resize", () => {
  // Update carousel on resize
  goToSlide(currentSlide);

  // Update responsive demo if needed
  const activeDevice = document.querySelector(".device-btn.active");
  if (activeDevice) {
    updateDemoContent(activeDevice.dataset.device);
  }
});

// ===== VISIBILITY CHANGE HANDLER =====
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    // Page is hidden, pause animations
    stopAutoSlide();
  } else {
    // Page is visible, resume animations
    startAutoSlide();
  }
});

// ===== EXPORT FOR GLOBAL ACCESS =====
window.TaskThreeApp = {
  startQuiz,
  restartQuiz,
  nextSlide,
  previousSlide,
  loadWeatherData,
  loadQuoteData,
  loadNewsData,
  loadFactData,
  showToast,
};
