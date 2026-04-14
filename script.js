// ================= SELECTORS =================

const modal = document.querySelector('#modal');
const modalContent = document.querySelector('#modalContent');

const darkBtn = document.querySelector('#darkBtn');
const favPageBtn = document.querySelector('#favBtn');

const search = document.querySelector('#search');
const searchBtn = document.querySelector('#search-btn');
const randomBtn = document.querySelector('#randomBtn');

const mealsContainer = document.querySelector('#meals');
const noResult = document.querySelector('#noResult');
const filtered = document.querySelector('#filter');

const homeBtn = document.querySelector('#homeBtn');
const loader = document.querySelector('#loader');


// ================= LOCAL STORAGE =================

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];


// ================= HELPER FUNCTIONS =================

function showLoader() {
    loader.style.display = "flex";
}

function hideLoader() {
    loader.style.display = "none";
}


// ================= FETCH MEALS =================

async function fetchMeals(query) {
    showLoader();

    let response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`);
    let data = await response.json();

    hideLoader();

    mealsContainer.innerHTML = "";

    if (!data.meals) {
        noResult.style.display = "block";
        return;
    }

    noResult.style.display = "none";

    data.meals.forEach(item => createMealCard(item));
}


// ================= CREATE CARD =================

function createMealCard(item) {
    let div = document.createElement('div');
    div.classList.add('meal-card');

    div.innerHTML = `
        <img src="${item.strMealThumb}" alt="${item.strMeal}">
        <button class="fav-btn">🤍</button>
        <div class="meal-info">
            <h3>${item.strMeal}</h3>
            <p>${item.strArea || ""}</p>
        </div>
    `;

    let favBtn = div.querySelector('.fav-btn');

    if (favorites.some(f => f.idMeal === item.idMeal)) {
        favBtn.innerText = "❤️";
        favBtn.classList.add('active');
    }

    favBtn.addEventListener('click', (e) => {
        e.stopPropagation();

        let index = favorites.findIndex(f => f.idMeal === item.idMeal);

        if (index === -1) {
            favorites.push(item);
            favBtn.innerText = "❤️";
            favBtn.classList.add('active');
        } else {
            favorites.splice(index, 1);
            favBtn.innerText = "🤍";
            favBtn.classList.remove('active');
        }

        localStorage.setItem("favorites", JSON.stringify(favorites));
    });

    div.addEventListener('click', () => showModal(item));

    mealsContainer.appendChild(div);
}


// ================= MODAL =================

function showModal(meal) {
    modal.style.display = "flex";

    modalContent.innerHTML = `
        <span id="closeModal">❌</span>
        <img src="${meal.strMealThumb}">
        <h2>${meal.strMeal}</h2>
        <p><b>Category:</b> ${meal.strCategory}</p>
        <p><b>Area:</b> ${meal.strArea}</p>
        <p>${meal.strInstructions.slice(0, 200)}...</p>
    `;

    document.querySelector('#closeModal').onclick = () => {
        modal.style.display = "none";
    };
}


// ================= SEARCH =================

searchBtn.addEventListener('click', handleSearch);

search.addEventListener('keypress', (e) => {
    if (e.key === "Enter") handleSearch();
});

function handleSearch() {
    let value = search.value.trim();
    if (!value) return;
    fetchMeals(value);
}


// ================= RANDOM =================

randomBtn.addEventListener('click', async () => {
    showLoader();

    let res = await fetch('https://www.themealdb.com/api/json/v1/1/random.php');
    let data = await res.json();

    hideLoader();

    mealsContainer.innerHTML = "";
    noResult.style.display = "none";

    createMealCard(data.meals[0]);
});


// ================= FAVORITES PAGE =================

favPageBtn.addEventListener('click', () => {
    mealsContainer.innerHTML = "";

    if (favorites.length === 0) {
        noResult.style.display = "block";
        return;
    }

    noResult.style.display = "none";

    favorites.forEach(item => createMealCard(item));
});


// ================= FILTER =================

filtered.addEventListener('change', () => {
    let value = filtered.value;

    if (value === 'all') {
        fetchMeals("chicken");
    } else {
        fetchByCategory(value);
    }
});

async function fetchByCategory(category) {
    showLoader();

    let res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`);
    let data = await res.json();

    hideLoader();

    mealsContainer.innerHTML = "";
    noResult.style.display = "none";

    data.meals.forEach(item => {
        let div = document.createElement('div');
        div.classList.add('meal-card');

        div.innerHTML = `
            <img src="${item.strMealThumb}">
            <div class="meal-info">
                <h3>${item.strMeal}</h3>
            </div>
        `;

        div.addEventListener('click', async () => {
            let res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${item.idMeal}`);
            let data = await res.json();
            showModal(data.meals[0]);
        });

        mealsContainer.appendChild(div);
    });
}


// ================= HOME =================

homeBtn.addEventListener('click', () => {
    search.value = "";
    noResult.style.display = "none";
    fetchMeals("chicken");
});


// ================= MODAL CLOSE =================

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});


// ================= DARK MODE =================

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    darkBtn.innerText = "☀️";
} else {
    darkBtn.innerText = "🌙";
}

darkBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark');

    let theme = document.body.classList.contains('dark') ? "dark" : "light";
    localStorage.setItem("theme", theme);

    darkBtn.innerText = theme === "dark" ? "☀️" : "🌙";
});


// ================= INIT =================

fetchMeals("chicken");