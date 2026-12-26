// TMDB "API Read Access Token" (themoviedb.org > Settings > API)
const TOKEN = "YOUR_TMDB_API_READ_ACCESS_TOKEN";
const API = "https://api.themoviedb.org/3";
const IMAGE = "https://image.tmdb.org/t/p/w500";

const grid = document.querySelector(".movies");

// Request data from TMDB and turn the JSON into an object
const getJSON = async (path) => {
    const response = await fetch(`${API}${path}`, {
        headers: { Authorization: `Bearer ${TOKEN}` }
    });
    if (!response.ok) throw new Error(`TMDB error: ${response.status}`);
    return response.json();
};

// Genre id -> genre name
const getGenreName = (id, genres) => {
    const genre = genres.find((item) => item.id === id);
    return genre ? genre.name : "Unknown";
};

// Prepare one card's data (no DOM here)
const toCardData = (movie, genres) => {
    return {
        title: movie.title,
        genres: movie.genre_ids.slice(0, 2).map((id) => getGenreName(id, genres)).join(" / ") || "Unknown",
        rating: movie.vote_average.toFixed(1),
        poster: movie.poster_path ? `${IMAGE}${movie.poster_path}` : "images/card-images/Poster.png"
    };
};

// Keep quotes or < > in a title from breaking the HTML
const escapeHTML = (text) =>
    text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

// Card data -> HTML string
const createCard = (card) => {
    const title = escapeHTML(card.title);
    return `
        <article class="movie-card">
            <img src="${card.poster}" alt="${title} poster">
            <div class="info">
                <h2 class="title">${title}</h2>
                <p class="genres">${card.genres}</p>
                <div class="bottom">
                    <p class="rating"><span class="star">★</span>${card.rating}</p>
                    <button class="btn" type="button">View Info</button>
                </div>
            </div>
        </article>
    `;
};

const showMovies = async () => {
    grid.innerHTML = `<p class="message">Loading...</p>`;
    try {
        const popular = await getJSON("/movie/popular?page=1");
        const genreData = await getJSON("/genre/movie/list");
        grid.innerHTML = popular.results
            .map((movie) => createCard(toCardData(movie, genreData.genres)))
            .join("");
    } catch (error) {
        console.error(error);
        grid.innerHTML = `<p class="message">Could not load movies. Check your token and connection.</p>`;
    }
};

showMovies();