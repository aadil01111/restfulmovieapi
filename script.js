const API_URL = 'http://localhost:3000/movies';
const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = [];

// Render movies safely using addEventListener instead of onclick attributes
function renderMovies(moviesToDisplay) {
    movieListDiv.innerHTML = "";

    if (moviesToDisplay.length === 0) {
        movieListDiv.innerHTML = "<p>No movies found.</p>";
        return;
    }

    moviesToDisplay.forEach(movie => {
        const div = document.createElement("div");
        div.classList.add("movie-item");

        // Safe HTML — no onclick=""
        div.innerHTML = `
            <p><strong>${movie.title}</strong> (${movie.year}) - ${movie.genre}</p>
            <button class="edit-btn" data-id="${movie.id}">Edit</button>
            <button class="delete-btn" data-id="${movie.id}">Delete</button>
        `;

        movieListDiv.appendChild(div);
    });

    attachButtonListeners();
}

// Attach event listeners AFTER rendering
function attachButtonListeners() {
    document.querySelectorAll(".edit-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = btn.dataset.id;
            const movie = allMovies.find(m => m.id == id);

            const newTitle = prompt("Enter new title:", movie.title);
            const newYear = prompt("Enter new year:", movie.year);
            const newGenre = prompt("Enter new genre:", movie.genre);

            if (newTitle && newYear && newGenre) {
                updateMovie(id, {
                    id: Number(id),
                    title: newTitle,
                    year: Number(newYear),
                    genre: newGenre
                });
            }
        });
    });

    document.querySelectorAll(".delete-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = btn.dataset.id;
            deleteMovie(id);
        });
    });
}

// Fetch movies
function fetchMovies() {
    fetch(API_URL)
        .then(res => res.json())
        .then(movies => {
            allMovies = movies;
            renderMovies(movies);
        });
}

fetchMovies();

// Search
searchInput.addEventListener("input", () => {
    const term = searchInput.value.toLowerCase();
    const filtered = allMovies.filter(m =>
        m.title.toLowerCase().includes(term) ||
        m.genre.toLowerCase().includes(term)
    );
    renderMovies(filtered);
});

// Create movie
form.addEventListener("submit", e => {
    e.preventDefault();

    const newMovie = {
        title: document.getElementById("title").value,
        genre: document.getElementById("genre").value,
        year: Number(document.getElementById("year").value)
    };

    fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMovie)
    })
        .then(res => res.json())
        .then(() => {
            form.reset();
            fetchMovies();
        });
});

// Update movie
function updateMovie(id, data) {
    fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    }).then(() => fetchMovies());
}

// Delete movie
function deleteMovie(id) {
    fetch(`${API_URL}/${id}`, { method: "DELETE" })
        .then(() => fetchMovies());
}
