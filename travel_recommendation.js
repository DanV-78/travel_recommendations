const btnSearch = document.getElementById("btnSearch");
const btnClear = document.getElementById("btnClear");
const searchInput = document.getElementById("travelLocation");
const resultContainer = document.getElementById("resultContainer");
const resultHeading = document.querySelector(".result-text");
const heroTitle = document.querySelector(".landscapeHero");
const heroNote = document.querySelector(".landpageNote");

function searchRecommendations() {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) return;

    if (heroTitle) heroTitle.style.display = "none";
    if (heroNote) heroNote.style.display = "none";
    if (resultHeading) resultHeading.style.display = "block";

    fetch("./travel_recommendation_api.json")
        .then(response => {
            if (!response.ok) throw new Error("Could not load JSON file");
            return response.json();
        })
        .then(data => {
            let results = [];

            if (query.includes("beach")) {
                results = data.beaches || [];
            } else if (query.includes("temple")) {
                results = data.temples || [];
            } else if (query.includes("countr")) {
                (data.countries || []).forEach(country => {
                    results.push(...country.cities);
                });
            } else {
                const matchedCountry = (data.countries || []).find(
                    c => c.name.toLowerCase().includes(query)
                );
                if (matchedCountry) {
                    results = matchedCountry.cities;
                }
            }

            displayResults(results);
        })
        .catch(error => {
            console.error("Error fetching recommendations:", error);
            resultContainer.innerHTML = `<div class="result-card"><div class="card-body"><p>Error loading recommendations.</p></div></div>`;
        });
}

function displayResults(items) {
    resultContainer.innerHTML = "";

    if (items.length === 0) {
        resultContainer.innerHTML = `<div class="result-card"><div class="card-body"><p>No destinations found. Try "beaches", "temples", or a country name.</p></div></div>`;
        return;
    }

    items.forEach(item => {
        const card = document.createElement("div");
        card.classList.add("result-card");

        card.innerHTML = `
            <img src="${item.imageUrl}" alt="${item.name}">
            <div class="card-body">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
            </div>
        `;
        resultContainer.appendChild(card);
    });
}

function clearResults() {
    searchInput.value = "";
    resultContainer.innerHTML = "";

    if (resultHeading) resultHeading.style.display = "none";
    if (heroTitle) heroTitle.style.display = "block";
    if (heroNote) heroNote.style.display = "block";
}

if (btnSearch && btnClear) {
    btnSearch.addEventListener("click", searchRecommendations);
    btnClear.addEventListener("click", clearResults);

    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            searchRecommendations();
        }
    });
}
