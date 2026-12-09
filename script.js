/* ==========================================================================
   FRAME — Movie Discovery Platform
   Complete Responsive JavaScript (Fail-Safe Preloader + TMDB API + Watchlist)
   ========================================================================== */

const TMDB_API_KEY = "38728bb8256322f5c1a4d6ddd8c10e90";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMG_POSTER = "https://image.tmdb.org/t/p/w500";
const TMDB_IMG_BACKDROP = "https://image.tmdb.org/t/p/original";

const STORAGE_KEYS = {
  USERS: "frame_users_v1",
  SESSION: "frame_current_user_v1",
  WATCHLIST: "frame_watchlist_v1",
  FAVORITES: "frame_favorites_v1"
};

const GENRE_MAP = {
  28: "Action",
  878: "Sci-Fi",
  18: "Drama",
  53: "Thriller",
  27: "Horror",
  9648: "Mystery",
  16: "Animation"
};

const FALLBACK_MOVIES = [
  {
    id: 927342,
    title: "Amaran",
    language: "ta",
    year: "2024",
    rating: "8.5",
    popularity: 99,
    duration: "2h 49m",
    genreIds: [28, 18],
    genres: ["Action", "Drama"],
    director: "Rajkumar Periasamy",
    cast: ["Sivakarthikeyan", "Sai Pallavi"],
    poster: "",
    backdrop: "",
    overview: "A heroic true story of Major Mukund Varadarajan, an Indian Army officer who displayed extraordinary valor."
  },
  {
    id: 743563,
    title: "Vikram",
    language: "ta",
    year: "2022",
    rating: "8.4",
    popularity: 97,
    duration: "2h 54m",
    genreIds: [28, 53],
    genres: ["Action", "Thriller"],
    director: "Lokesh Kanagaraj",
    cast: ["Kamal Haasan", "Vijay Sethupathi", "Fahadh Faasil"],
    poster: "",
    backdrop: "",
    overview: "Once upon a time there lived a ghost, unraveling a covert investigation into high-profile killings and a syndicate."
  },
  {
    id: 949229,
    title: "Leo",
    language: "ta",
    year: "2023",
    rating: "7.6",
    popularity: 96,
    duration: "2h 44m",
    genreIds: [28, 53],
    genres: ["Action", "Thriller"],
    director: "Lokesh Kanagaraj",
    cast: ["Vijay", "Trisha Krishnan", "Sanjay Dutt", "Arjun"],
    poster: "",
    backdrop: "",
    overview: "Parthiban's quiet life is shaken when his past as Leo Das resurfaces amidst a ruthless drug syndicate."
  },
  {
    id: 1096901,
    title: "Maharaja",
    language: "ta",
    year: "2024",
    rating: "8.6",
    popularity: 98,
    duration: "2h 21m",
    genreIds: [53, 9648, 18],
    genres: ["Thriller", "Mystery", "Drama"],
    director: "Nithilan Saminathan",
    cast: ["Vijay Sethupathi", "Anurag Kashyap", "Mamta Mohandas"],
    poster: "",
    backdrop: "",
    overview: "A barber in Chennai approaches the police seeking vengeance after his home is burglarized and his Lakshmi goes missing."
  },
  {
    id: 693134,
    title: "Dune: Part Two",
    language: "en",
    year: "2024",
    rating: "8.6",
    popularity: 95,
    duration: "2h 46m",
    genreIds: [878, 28, 18],
    genres: ["Sci-Fi", "Action", "Drama"],
    director: "Denis Villeneuve",
    cast: ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson"],
    poster: "",
    backdrop: "",
    overview: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family."
  },
  {
    id: 872585,
    title: "Oppenheimer",
    language: "en",
    year: "2023",
    rating: "8.5",
    popularity: 93,
    duration: "3h 00m",
    genreIds: [18, 53],
    genres: ["Drama", "Thriller"],
    director: "Christopher Nolan",
    cast: ["Cillian Murphy", "Emily Blunt", "Robert Downey Jr."],
    poster: "",
    backdrop: "",
    overview: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb."
  },
  {
    id: 27205,
    title: "Inception",
    language: "en",
    year: "2010",
    rating: "8.8",
    popularity: 91,
    duration: "2h 28m",
    genreIds: [28, 878, 53],
    genres: ["Action", "Sci-Fi", "Thriller"],
    director: "Christopher Nolan",
    cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Elliot Page"],
    poster: "",
    backdrop: "",
    overview: "A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea."
  },
  {
    id: 569094,
    title: "Spider-Man: Across the Spider-Verse",
    language: "en",
    year: "2023",
    rating: "8.7",
    popularity: 92,
    duration: "2h 20m",
    genreIds: [16, 28, 878],
    genres: ["Animation", "Action", "Sci-Fi"],
    director: "Joaquim Dos Santos",
    cast: ["Shameik Moore", "Hailee Steinfeld", "Oscar Isaac"],
    poster: "",
    backdrop: "",
    overview: "Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its existence."
  }
];

/* Fail-safe preloader removal so screen NEVER gets stuck */
function hidePreloaderNow() {
  const preloader = document.getElementById("preloader");
  if (preloader) {
    preloader.classList.add("fade-out");
    setTimeout(() => {
      preloader.style.display = "none";
    }, 350);
  }
}

setTimeout(hidePreloaderNow, 400);

function showToast(message, icon = "fa-circle-check") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(20px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 2600);
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION) || "null");
  } catch {
    return null;
  }
}

function setCurrentUser(user) {
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

function getWatchlist() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.WATCHLIST) || "[]");
  } catch {
    return [];
  }
}

function saveWatchlist(list) {
  localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(list));
}

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) || "[]");
  } catch {
    return [];
  }
}

function saveFavorites(favs) {
  localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favs));
}

/* ==========================================================================
   LOGIN / SIGNUP PAGE (index.html)
   ========================================================================== */
function initLoginPage() {
  const authForm = document.getElementById("auth-form");
  if (!authForm) return;

  hidePreloaderNow();

  if (getCurrentUser()) {
    window.location.href = "home.html";
    return;
  }

  let mode = "login";
  const tabLogin = document.getElementById("tab-login");
  const tabSignup = document.getElementById("tab-signup");
  const nameGroup = document.getElementById("name-field-group");
  const authHeading = document.getElementById("auth-heading");
  const authSubtext = document.getElementById("auth-subtext");
  const submitBtn = document.getElementById("auth-submit-btn");
  const errorEl = document.getElementById("auth-error");
  const togglePwBtn = document.getElementById("toggle-password");
  const passwordInput = document.getElementById("auth-password");
  const demoLoginBtn = document.getElementById("demo-login-btn");

  function setMode(newMode) {
    mode = newMode;
    errorEl?.classList.add("hidden");

    if (mode === "login") {
      tabLogin?.classList.add("active");
      tabSignup?.classList.remove("active");
      nameGroup?.classList.add("hidden");
      if (authHeading) authHeading.textContent = "Welcome Back";
      if (authSubtext) authSubtext.textContent = "Sign in to access your personal watchlist and curated recommendations.";
      if (submitBtn) submitBtn.innerHTML = `<i class="fa-solid fa-film"></i> Enter Screening Room`;
    } else {
      tabSignup?.classList.add("active");
      tabLogin?.classList.remove("active");
      nameGroup?.classList.remove("hidden");
      if (authHeading) authHeading.textContent = "Join SCREENX";
      if (authSubtext) authSubtext.textContent = "Create your member profile to save films and build your watchlist.";
      if (submitBtn) submitBtn.innerHTML = `<i class="fa-solid fa-user-plus"></i> Create Account`;
    }
  }

  tabLogin?.addEventListener("click", () => setMode("login"));
  tabSignup?.addEventListener("click", () => setMode("signup"));

  togglePwBtn?.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    togglePwBtn.innerHTML = `<i class="fa-regular ${isPassword ? "fa-eye-slash" : "fa-eye"}"></i>`;
  });

  function showAuthError(msg) {
    if (!errorEl) return;
    errorEl.textContent = msg;
    errorEl.classList.remove("hidden");
  }

  authForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("auth-name")?.value.trim() || "";
    const email = document.getElementById("auth-email")?.value.trim().toLowerCase() || "";
    const password = passwordInput?.value || "";

    if (!email || !email.includes("@")) {
      showAuthError("Please enter a valid email address.");
      return;
    }
    if (password.length < 4) {
      showAuthError("Password must be at least 4 characters.");
      return;
    }

    const users = getUsers();

    if (mode === "signup") {
      if (name.length < 2) {
        showAuthError("Please enter your full name.");
        return;
      }
      if (users.some((u) => u.email === email)) {
        showAuthError("An account with this email already exists. Please Sign In.");
        return;
      }
      const newUser = { name, email, password };
      users.push(newUser);
      saveUsers(users);
      setCurrentUser({ name: newUser.name, email: newUser.email });
      window.location.href = "home.html";
    } else {
      const matched = users.find((u) => u.email === email && u.password === password);
      if (!matched) {
        showAuthError("Invalid email or password. Try 'Continue with Guest Pass' or create an account.");
        return;
      }
      setCurrentUser({ name: matched.name, email: matched.email });
      window.location.href = "home.html";
    }
  });

  demoLoginBtn?.addEventListener("click", () => {
    setCurrentUser({ name: "Guest Cinephile", email: "guest@frame.io" });
    window.location.href = "home.html";
  });
}

/* ==========================================================================
   MAIN MOVIE DISCOVERY PAGE (home.html)
   ========================================================================== */
function initHomePage() {
  const discoverGrid = document.getElementById("discover-grid");
  if (!discoverGrid) return;

  hidePreloaderNow();

  let currentUser = getCurrentUser();
  if (!currentUser) {
    currentUser = { name: "Guest Cinephile", email: "guest@SCREENX.io" };
    setCurrentUser(currentUser);
  }

  const userDisplayName = document.getElementById("user-display-name");
  if (userDisplayName) {
    userDisplayName.textContent = currentUser.name.split(" ")[0];
  }

  let allMovies = [...FALLBACK_MOVIES];
  let activeLanguage = "all";
  let activeGenre = "all";
  let activeSort = "popularity";
  let searchQuery = "";

  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    navbar?.classList.toggle("scrolled", window.scrollY > 40);
  });

  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const navMenu = document.getElementById("nav-menu");
  mobileMenuBtn?.addEventListener("click", () => {
    navMenu?.classList.toggle("open");
  });
  navMenu?.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => navMenu.classList.remove("open"));
  });

  document.getElementById("logout-btn")?.addEventListener("click", () => {
    clearCurrentUser();
    window.location.href = "index.html";
  });

  function normalizeTmdbMovie(m) {
    const genreIds = m.genre_ids || [];
    const genres = genreIds.map((id) => GENRE_MAP[id]).filter(Boolean);
    return {
      id: m.id,
      title: m.title || m.original_title || "Untitled",
      language: m.original_language || "en",
      year: (m.release_date || "").slice(0, 4) || "2024",
      rating: m.vote_average ? Number(m.vote_average).toFixed(1) : "7.5",
      popularity: m.popularity || 50,
      duration: "2h 25m",
      genreIds,
      genres: genres.length ? genres : ["Cinema"],
      director: "Featured Director",
      cast: ["Ensemble Cast"],
      poster: m.poster_path ? `${TMDB_IMG_POSTER}${m.poster_path}` : "",
      backdrop: m.backdrop_path ? `${TMDB_IMG_BACKDROP}${m.backdrop_path}` : "",
      overview: m.overview || "Synopsis unavailable on TMDB."
    };
  }

  async function loadMovies() {
    renderAllSections();

    if (!TMDB_API_KEY) return;

    try {
      const [tamilRes, trendingRes, popularRes, amaranSearch, vikramSearch, leoSearch, maharajaSearch] =
        await Promise.all([
          fetch(`${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&with_original_language=ta&sort_by=popularity.desc&page=1`),
          fetch(`${TMDB_BASE_URL}/trending/movie/week?api_key=${TMDB_API_KEY}`),
          fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&language=en-US&page=1`),
          fetch(`${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=Amaran&year=2024`),
          fetch(`${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=Vikram&year=2022`),
          fetch(`${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=Leo&year=2023`),
          fetch(`${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=Maharaja&year=2024`)
        ]);

      const tamilData = tamilRes.ok ? await tamilRes.json() : { results: [] };
      const trendingData = trendingRes.ok ? await trendingRes.json() : { results: [] };
      const popularData = popularRes.ok ? await popularRes.json() : { results: [] };
      const amaranData = amaranSearch.ok ? await amaranSearch.json() : { results: [] };
      const vikramData = vikramSearch.ok ? await vikramSearch.json() : { results: [] };
      const leoData = leoSearch.ok ? await leoSearch.json() : { results: [] };
      const maharajaData = maharajaSearch.ok ? await maharajaSearch.json() : { results: [] };

      const spotlightTamil = [
        ...(amaranData.results || []).filter((m) => m.original_language === "ta").slice(0, 1),
        ...(vikramData.results || []).filter((m) => m.original_language === "ta").slice(0, 1),
        ...(leoData.results || []).filter((m) => m.original_language === "ta").slice(0, 1),
        ...(maharajaData.results || []).filter((m) => m.original_language === "ta").slice(0, 1)
      ];

      const combinedMap = new Map();
      [
        ...spotlightTamil,
        ...(tamilData.results || []),
        ...(trendingData.results || []),
        ...(popularData.results || [])
      ].forEach((item) => {
        if (item && item.poster_path && !combinedMap.has(item.id)) {
          combinedMap.set(item.id, normalizeTmdbMovie(item));
        }
      });

      const fetched = Array.from(combinedMap.values());
      if (fetched.length > 0) {
        allMovies = fetched;
        renderAllSections();
        showToast("Loaded official TMDB posters & Tamil catalog");
      }
    } catch (err) {
      console.warn("Using fallback catalog:", err.message);
    }
  }

  function renderHero(movie) {
    if (!movie) return;
    const backdrop = document.getElementById("hero-backdrop");
    if (backdrop) {
      backdrop.style.backgroundImage = movie.backdrop
        ? `url("${movie.backdrop}")`
        : "radial-gradient(circle at 75% 30%, rgba(212, 175, 55, 0.22), #0a0a0c 70%)";
    }
    const heroTitle = document.getElementById("hero-title");
    const heroRating = document.getElementById("hero-rating");
    const heroYear = document.getElementById("hero-year");
    const heroGenres = document.getElementById("hero-genres");
    const heroDesc = document.getElementById("hero-description");

    if (heroTitle) heroTitle.textContent = movie.title;
    if (heroRating) heroRating.innerHTML = `<i class="fa-solid fa-star"></i> ${movie.rating}`;
    if (heroYear) heroYear.textContent = movie.year;
    if (heroGenres) heroGenres.textContent = movie.genres.join(" • ");
    if (heroDesc) heroDesc.textContent = movie.overview;

    const detailsBtn = document.getElementById("hero-details-btn");
    if (detailsBtn) {
      detailsBtn.onclick = () => openMovieModal(movie.id);
    }
  }

  window.buildFallbackPosterHTML = function (movieId) {
    const m = allMovies.find((item) => item.id === movieId);
    if (!m) return "";
    const langLabel = m.language === "ta" ? "TAMIL CINEMA" : "FEATURE FILM";
    return `
      <div class="cinema-fallback-poster">
        <span class="fallback-lang-tag">${langLabel}</span>
        <div class="fallback-SCREENX-mark">[SCREENX]</div>
        <h4 class="fallback-poster-title">${m.title}</h4>
        <p class="fallback-poster-desc">${m.overview}</p>
      </div>
    `;
  };

  function renderPosterMedia(movie) {
    if (movie.poster) {
      return `
        <img
          src="${movie.poster}"
          alt="${movie.title} poster"
          loading="lazy"
          onerror="this.parentElement.innerHTML = buildFallbackPosterHTML(${movie.id});"
        />
      `;
    }
    return buildFallbackPosterHTML(movie.id);
  }

  function createMovieCard(movie) {
    const watchlist = getWatchlist();
    const favorites = getFavorites();
    const inWatchlist = watchlist.some((m) => m.id === movie.id);
    const isFav = favorites.includes(movie.id);

    const card = document.createElement("article");
    card.className = "movie-card";
    card.innerHTML = `
      <div class="poster-box" data-id="${movie.id}">
        ${renderPosterMedia(movie)}
        <span class="card-rating-badge"><i class="fa-solid fa-star"></i> ${movie.rating}</span>
        <button
          type="button"
          class="card-fav-btn ${isFav ? "active" : ""}"
          aria-label="Favorite ${movie.title}"
          title="Favorite"
        >
          <i class="${isFav ? "fa-solid" : "fa-regular"} fa-heart"></i>
        </button>
      </div>
      <div class="card-body">
        <div>
          <h3 class="card-title" data-id="${movie.id}">${movie.title}</h3>
          <p class="card-sub">${movie.year} • ${movie.language === "ta" ? "Tamil" : movie.genres[0] || "Cinema"}</p>
          <p class="card-desc">${movie.overview}</p>
        </div>
        <button
          type="button"
          class="card-watchlist-btn ${inWatchlist ? "in-watchlist" : ""}"
        >
          <i class="fa-solid ${inWatchlist ? "fa-check" : "fa-plus"}"></i>
          ${inWatchlist ? "In Watchlist" : "Watchlist"}
        </button>
      </div>
    `;

    card.querySelectorAll("[data-id]").forEach((el) => {
      el.addEventListener("click", () => openMovieModal(movie.id));
    });

    card.querySelector(".card-fav-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(movie);
    });

    card.querySelector(".card-watchlist-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleWatchlist(movie);
    });

    return card;
  }

  function toggleWatchlist(movie) {
    const list = getWatchlist();
    const exists = list.some((m) => m.id === movie.id);
    const updated = exists ? list.filter((m) => m.id !== movie.id) : [...list, movie];

    saveWatchlist(updated);
    showToast(
      exists ? `Removed "${movie.title}" from Watchlist` : `Added "${movie.title}" to Watchlist`,
      "fa-bookmark"
    );
    renderAllSections();
    syncModalButtons(movie.id);
  }

  function toggleFavorite(movie) {
    const favs = getFavorites();
    const exists = favs.includes(movie.id);
    const updated = exists ? favs.filter((id) => id !== movie.id) : [...favs, movie.id];

    saveFavorites(updated);
    showToast(
      exists ? `Removed "${movie.title}" from Favorites` : `Favorited "${movie.title}"`,
      "fa-heart"
    );
    renderAllSections();
    syncModalButtons(movie.id);
  }

  function getFilteredMovies() {
    let list = [...allMovies];

    if (activeLanguage !== "all") {
      list = list.filter((m) => m.language === activeLanguage);
    }

    if (activeGenre !== "all") {
      const genreIdNum = Number(activeGenre);
      list = list.filter((m) => m.genreIds.includes(genreIdNum));
    }

    if (searchQuery.trim() !== "") {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter((m) => m.title.toLowerCase().includes(q));
    }

    if (activeSort === "rating-desc") {
      list.sort((a, b) => Number(b.rating) - Number(a.rating));
    } else if (activeSort === "year-desc") {
      list.sort((a, b) => Number(b.year) - Number(a.year));
    } else if (activeSort === "year-asc") {
      list.sort((a, b) => Number(a.year) - Number(b.year));
    } else {
      list.sort((a, b) => Number(b.popularity) - Number(a.popularity));
    }

    return list;
  }

  function renderRecommendations() {
    const recGrid = document.getElementById("recommended-grid");
    const recSubtitle = document.getElementById("rec-subtitle");
    if (!recGrid) return;

    const watchlist = getWatchlist();
    const favs = getFavorites();
    const preferredGenreIds = new Set();

    watchlist.forEach((m) => m.genreIds?.forEach((id) => preferredGenreIds.add(id)));
    allMovies
      .filter((m) => favs.includes(m.id))
      .forEach((m) => m.genreIds?.forEach((id) => preferredGenreIds.add(id)));

    let recs;
    if (preferredGenreIds.size > 0) {
      if (recSubtitle) recSubtitle.textContent = "BASED ON YOUR SAVED TASTE";
      recs = allMovies.filter((m) => m.genreIds?.some((id) => preferredGenreIds.has(id)));
    } else {
      if (recSubtitle) recSubtitle.textContent = "CRITICALLY ACCLAIMED PICKS";
      recs = [...allMovies].sort((a, b) => Number(b.rating) - Number(a.rating));
    }

    recGrid.innerHTML = "";
    recs.slice(0, 6).forEach((m) => recGrid.appendChild(createMovieCard(m)));
  }

  function renderWatchlistSection() {
    const list = getWatchlist();
    const grid = document.getElementById("watchlist-grid");
    const emptyEl = document.getElementById("empty-watchlist");
    const badgeEl = document.getElementById("watchlist-badge");
    const clearBtn = document.getElementById("clear-watchlist-btn");

    if (badgeEl) badgeEl.textContent = list.length;
    if (!grid || !emptyEl) return;

    grid.innerHTML = "";
    if (list.length === 0) {
      emptyEl.classList.remove("hidden");
      clearBtn?.classList.add("hidden");
    } else {
      emptyEl.classList.add("hidden");
      clearBtn?.classList.remove("hidden");
      list.forEach((m) => grid.appendChild(createMovieCard(m)));
    }
  }

  function renderAllSections() {
    renderHero(allMovies[0]);

    const trendingGrid = document.getElementById("trending-grid");
    if (trendingGrid) {
      trendingGrid.innerHTML = "";
      allMovies.slice(0, 10).forEach((m) => trendingGrid.appendChild(createMovieCard(m)));
    }

    const filtered = getFilteredMovies();
    const resultsCount = document.getElementById("results-count");
    const resetBtn = document.getElementById("reset-filters-btn");
    const hasFilter = activeLanguage !== "all" || activeGenre !== "all" || searchQuery.trim() !== "";

    if (resultsCount) {
      resultsCount.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "movie" : "movies"}`;
    }
    resetBtn?.classList.toggle("hidden", !hasFilter);

    discoverGrid.innerHTML = "";
    if (filtered.length === 0) {
      discoverGrid.innerHTML = `<p style="color: var(--text-secondary);">No movies match your current filter.</p>`;
    } else {
      filtered.forEach((m) => discoverGrid.appendChild(createMovieCard(m)));
    }

    const popularGrid = document.getElementById("popular-grid");
    if (popularGrid) {
      popularGrid.innerHTML = "";
      const popularSorted = [...allMovies].sort((a, b) => Number(b.popularity) - Number(a.popularity));
      popularSorted.slice(0, 6).forEach((m) => popularGrid.appendChild(createMovieCard(m)));
    }

    renderRecommendations();
    renderWatchlistSection();
  }

  document.querySelectorAll(".lang-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".lang-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeLanguage = pill.dataset.lang;
      renderAllSections();
    });
  });

  document.querySelectorAll("#genre-filters .genre-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll("#genre-filters .genre-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeGenre = pill.dataset.genre;
      renderAllSections();
    });
  });

  document.getElementById("sort-select")?.addEventListener("change", (e) => {
    activeSort = e.target.value;
    renderAllSections();
  });

  document.getElementById("reset-filters-btn")?.addEventListener("click", () => {
    activeLanguage = "all";
    activeGenre = "all";
    searchQuery = "";
    const searchInput = document.getElementById("nav-search-input");
    if (searchInput) searchInput.value = "";
    document.getElementById("clear-search-btn")?.classList.add("hidden");

    document.querySelectorAll(".lang-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.lang === "all");
    });
    document.querySelectorAll("#genre-filters .genre-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.genre === "all");
    });
    renderAllSections();
  });

  document.getElementById("clear-watchlist-btn")?.addEventListener("click", () => {
    saveWatchlist([]);
    showToast("Cleared your Watchlist", "fa-trash-can");
    renderAllSections();
  });

  document.querySelectorAll(".scroll-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      const dir = Number(btn.dataset.dir);
      target?.scrollBy({ left: dir * 500, behavior: "smooth" });
    });
  });

  const searchInput = document.getElementById("nav-search-input");
  const clearSearchBtn = document.getElementById("clear-search-btn");
  const suggestionsBox = document.getElementById("search-suggestions");

  searchInput?.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    clearSearchBtn?.classList.toggle("hidden", searchQuery.length === 0);
    renderAllSections();

    const q = searchQuery.trim().toLowerCase();
    if (!q || !suggestionsBox) {
      suggestionsBox?.classList.add("hidden");
      return;
    }

    const matches = allMovies.filter((m) => m.title.toLowerCase().includes(q)).slice(0, 5);
    if (matches.length === 0) {
      suggestionsBox.classList.add("hidden");
      return;
    }

    suggestionsBox.innerHTML = matches
      .map(
        (m) => `
        <div class="suggestion-item" data-id="${m.id}">
          <div class="suggestion-info">
            <h5>${m.title}</h5>
            <span>${m.year} • ★ ${m.rating} • ${m.language === "ta" ? "Tamil" : "English"}</span>
          </div>
        </div>
      `
      )
      .join("");

    suggestionsBox.classList.remove("hidden");
    suggestionsBox.querySelectorAll(".suggestion-item").forEach((item) => {
      item.addEventListener("click", () => {
        openMovieModal(Number(item.dataset.id));
        suggestionsBox.classList.add("hidden");
      });
    });
  });

  clearSearchBtn?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.classList.add("hidden");
    suggestionsBox?.classList.add("hidden");
    renderAllSections();
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrapper")) {
      suggestionsBox?.classList.add("hidden");
    }
  });

  let activeModalMovie = null;
  const modal = document.getElementById("movie-modal");

  function syncModalButtons(movieId) {
    if (!activeModalMovie || activeModalMovie.id !== movieId) return;
    const inWatchlist = getWatchlist().some((m) => m.id === movieId);
    const isFav = getFavorites().includes(movieId);

    const wlBtn = document.getElementById("modal-watchlist-btn");
    const favBtn = document.getElementById("modal-fav-btn");

    if (wlBtn) {
      wlBtn.innerHTML = inWatchlist
        ? `<i class="fa-solid fa-check"></i> In Watchlist`
        : `<i class="fa-solid fa-plus"></i> Add to Watchlist`;
    }

    if (favBtn) {
      favBtn.innerHTML = isFav
        ? `<i class="fa-solid fa-heart" style="color:#ef4444"></i> Favorited`
        : `<i class="fa-regular fa-heart"></i> Favorite`;
    }
  }

  async function openMovieModal(movieId) {
    const movie = allMovies.find((m) => m.id === movieId);
    if (!movie || !modal) return;

    activeModalMovie = movie;
    const modalBanner = document.getElementById("modal-banner");
    if (modalBanner) {
      modalBanner.style.backgroundImage = movie.backdrop
        ? `url("${movie.backdrop}")`
        : "linear-gradient(135deg, rgba(212, 175, 55, 0.25), #121216)";
    }

    const modalPoster = document.getElementById("modal-poster");
    if (modalPoster) {
      modalPoster.src = movie.poster || "";
      modalPoster.style.display = movie.poster ? "block" : "none";
    }

    document.getElementById("modal-title").textContent = movie.title;
    document.getElementById("modal-rating").innerHTML = `<i class="fa-solid fa-star"></i> ${movie.rating}`;
    document.getElementById("modal-year").textContent = movie.year;
    document.getElementById("modal-duration").textContent = movie.duration;
    document.getElementById("modal-overview").textContent = movie.overview;
    document.getElementById("modal-director").textContent = movie.director;
    document.getElementById("modal-cast").textContent = movie.cast.join(", ");

    const genresContainer = document.getElementById("modal-genres");
    genresContainer.innerHTML = movie.genres
      .map((g) => `<span class="genre-tag">${g}</span>`)
      .join("");

    if (TMDB_API_KEY) {
      try {
        const res = await fetch(
          `${TMDB_BASE_URL}/movie/${movie.id}?api_key=${TMDB_API_KEY}&append_to_response=credits`
        );
        if (res.ok) {
          const details = await res.json();
          if (details.runtime) {
            const hrs = Math.floor(details.runtime / 60);
            const mins = details.runtime % 60;
            document.getElementById("modal-duration").textContent = `${hrs}h ${mins}m`;
          }
          const dir = details.credits?.crew?.find((c) => c.job === "Director");
          if (dir) document.getElementById("modal-director").textContent = dir.name;

          const topCast = details.credits?.cast?.slice(0, 3).map((c) => c.name);
          if (topCast?.length) document.getElementById("modal-cast").textContent = topCast.join(", ");
        }
      } catch (e) {
        // Keep fallback credits
      }
    }

    const similarGrid = document.getElementById("modal-similar-grid");
    const similarMovies = allMovies
      .filter((m) => m.id !== movie.id && m.genreIds?.some((id) => movie.genreIds?.includes(id)))
      .slice(0, 4);

    similarGrid.innerHTML = (similarMovies.length ? similarMovies : allMovies.filter((m) => m.id !== movie.id).slice(0, 4))
      .map(
        (sim) => `
        <div class="movie-card" data-sim-id="${sim.id}" style="cursor:pointer">
          <div class="poster-box">
            ${renderPosterMedia(sim)}
            <span class="card-rating-badge"><i class="fa-solid fa-star"></i> ${sim.rating}</span>
          </div>
          <div class="card-body">
            <h4 class="card-title">${sim.title}</h4>
            <p class="card-desc">${sim.overview}</p>
          </div>
        </div>
      `
      )
      .join("");

    similarGrid.querySelectorAll("[data-sim-id]").forEach((el) => {
      el.addEventListener("click", () => openMovieModal(Number(el.dataset.simId)));
    });

    syncModalButtons(movie.id);
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeMovieModal() {
    modal?.classList.add("hidden");
    document.body.style.overflow = "";
    activeModalMovie = null;
  }

  document.getElementById("close-modal-btn")?.addEventListener("click", closeMovieModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeMovieModal();
  });

  document.getElementById("modal-watchlist-btn")?.addEventListener("click", () => {
    if (activeModalMovie) toggleWatchlist(activeModalMovie);
  });

  document.getElementById("modal-fav-btn")?.addEventListener("click", () => {
    if (activeModalMovie) toggleFavorite(activeModalMovie);
  });

  loadMovies();
}

document.addEventListener("DOMContentLoaded", () => {
  initLoginPage();
  initHomePage();
});
// Guest / User Profile & Logout Handler
const userProfilePill = document.querySelector(".user-profile-pill");
const userDisplayName = document.getElementById("user-display-name");
const logoutBtn = document.getElementById("logout-btn");

function updateUserBadge() {
  const sessionRaw = localStorage.getItem("frame_current_user_v1");
  let activeName = "Guest";

  if (sessionRaw) {
    try {
      const parsed = JSON.parse(sessionRaw);
      if (parsed && parsed.name) activeName = parsed.name;
    } catch {
      if (sessionRaw.trim()) activeName = sessionRaw.trim();
    }
  }

  if (userDisplayName) {
    userDisplayName.textContent = activeName;
  }
}

userProfilePill?.addEventListener("click", () => {
  const current = userDisplayName?.textContent?.trim() || "Guest";
  const newName = prompt("Enter your display name (or leave as Guest):", current === "Guest" ? "" : current);

  if (newName === null) return;

  const cleanName = newName.trim() || "Guest";
  localStorage.setItem("frame_current_user_v1", JSON.stringify({ name: cleanName }));
  updateUserBadge();

  if (typeof showToast === "function") {
    showToast(`Active profile: ${cleanName}`, "fa-user-check");
  }
});

logoutBtn?.addEventListener("click", () => {
  localStorage.removeItem("frame_current_user_v1");
  updateUserBadge();

  if (typeof showToast === "function") {
    showToast("Switched back to Guest mode", "fa-right-from-bracket");
  }
});

// Page load aagumpodhu badge sync pannum
updateUserBadge();