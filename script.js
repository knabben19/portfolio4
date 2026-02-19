const username = 'knabben19';
const reposContainer = document.getElementById('repos-container');
const languageFilter = document.getElementById('language-filter');
const languageStats = document.getElementById('language-stats');
const viewCountElement = document.getElementById('view-count');

let allRepos = [];

// ================================
// 👁️ SISTEMA DE VISUALIZAÇÕES
// ================================
function updateViews() {
    let views = localStorage.getItem("site_views");

    if (!views) {
        views = 1;
    } else {
        views = parseInt(views) + 1;
    }

    localStorage.setItem("site_views", views);
    viewCountElement.textContent = views;
}

updateViews();

// ================================
// 🔥 BUSCAR REPOSITÓRIOS
// ================================
async function getGitHubRepos() {
    try {
        const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);
        const repos = await response.json();

        allRepos = repos;
        reposContainer.innerHTML = '';

        generateLanguageFilter(repos);
        generateLanguageStats(repos);
        renderRepos(repos);

    } catch (error) {
        reposContainer.innerHTML = '<p>Erro ao carregar projetos.</p>';
    }
}

// ================================
// 🎨 FILTRO DE LINGUAGEM
// ================================
function generateLanguageFilter(repos) {
    const languages = new Set();

    repos.forEach(repo => {
        if (repo.language) languages.add(repo.language);
    });

    languages.forEach(lang => {
        const option = document.createElement("option");
        option.value = lang;
        option.textContent = lang;
        languageFilter.appendChild(option);
    });
}

languageFilter.addEventListener("change", () => {
    const selected = languageFilter.value;

    if (selected === "all") {
        renderRepos(allRepos);
    } else {
        const filtered = allRepos.filter(repo => repo.language === selected);
        renderRepos(filtered);
    }
});

// ================================
// 📊 PORCENTAGEM DAS LINGUAGENS
// ================================
function generateLanguageStats(repos) {
    const count = {};
    let total = 0;

    repos.forEach(repo => {
        if (repo.language) {
            count[repo.language] = (count[repo.language] || 0) + 1;
            total++;
        }
    });

    languageStats.innerHTML = "<h3>📊 Linguagens Mais Usadas</h3>";

    for (let lang in count) {
        const percentage = ((count[lang] / total) * 100).toFixed(1);

        const bar = document.createElement("div");
        bar.innerHTML = `
            <p>${lang} - ${percentage}%</p>
            <div style="background:#ddd; height:10px; border-radius:10px;">
                <div style="width:${percentage}%; height:10px; background:#ff0000; border-radius:10px;"></div>
            </div>
        `;
        languageStats.appendChild(bar);
    }
}

// ================================
// 👍 SISTEMA DE LIKE / DISLIKE
// ================================
function renderRepos(repos) {
    reposContainer.innerHTML = '';

    repos.forEach(repo => {

        const pokeId = (repo.id % 151) + 1;
        const pokeImageUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokeId}.png`;

        const likes = localStorage.getItem(`like_${repo.id}`) || 0;
        const dislikes = localStorage.getItem(`dislike_${repo.id}`) || 0;

        const card = document.createElement("div");
        card.className = "repo-card";

        card.innerHTML = `
            <div class="repo-image">
                <img src="${pokeImageUrl}">
            </div>

            <h3><a href="${repo.html_url}" target="_blank">${repo.name}</a></h3>

            <p>${repo.description || "Projeto misterioso da Pokédex!"}</p>

            <div class="repo-stats">
                💻 ${repo.language || "???"}
            </div>

            <div class="like-system">
                <button onclick="likeRepo(${repo.id})">👍 ${likes}</button>
                <button onclick="dislikeRepo(${repo.id})">👎 ${dislikes}</button>
            </div>
        `;

        reposContainer.appendChild(card);
    });
}

function likeRepo(id) {
    let likes = localStorage.getItem(`like_${id}`) || 0;
    likes++;
    localStorage.setItem(`like_${id}`, likes);
    getGitHubRepos();
}

function dislikeRepo(id) {
    let dislikes = localStorage.getItem(`dislike_${id}`) || 0;
    dislikes++;
    localStorage.setItem(`dislike_${id}`, dislikes);
    getGitHubRepos();
}

getGitHubRepos();
