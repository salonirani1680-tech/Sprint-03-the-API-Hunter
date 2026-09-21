const searchForm = document.getElementById("searchForm");
const usernameInput = document.getElementById("username");

const message = document.getElementById("message");
const profile = document.getElementById("profile");

const avatar = document.getElementById("avatar");
const nameElement = document.getElementById("name");
const loginElement = document.getElementById("login");
const bioElement = document.getElementById("bio");

const joinedElement = document.getElementById("joined");
const repoCountElement = document.getElementById("repoCount");

const blogElement = document.getElementById("blog");
const repoList = document.getElementById("repoList");


searchForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const username = usernameInput.value.trim();

    if (!username) {
        return;
    }

    await searchUser(username);
});


async function searchUser(username) {

    message.textContent = "Loading...";
    profile.classList.add("hidden");
    repoList.innerHTML = "";

    try {

        const response = await fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}`
        );

        // 404 Error
        if (response.status === 404) {
            message.textContent = "User Not Found";
            return;
        }

        if (!response.ok) {
            throw new Error("Something went wrong");
        }

        const user = await response.json();

        displayUser(user);

        const repositories = await getRepositories(user.repos_url);

        displayRepositories(repositories);

        message.textContent = "";

    } catch (error) {

        console.error(error);
        message.textContent =
            "Something went wrong. Please try again.";
    }
}


function displayUser(user) {

    avatar.src = user.avatar_url;
    avatar.alt = `${user.login} avatar`;

    nameElement.textContent = user.name || user.login;

    loginElement.textContent = `@${user.login}`;

    bioElement.textContent =
        user.bio || "No bio available.";

    joinedElement.textContent =
        formatDate(user.created_at);

    repoCountElement.textContent =
        user.public_repos;


    if (user.blog) {

        blogElement.href = user.blog;
        blogElement.textContent = "Visit Portfolio";

    } else {

        blogElement.removeAttribute("href");
        blogElement.textContent =
            "No portfolio available";
    }

    profile.classList.remove("hidden");
}


async function getRepositories(reposUrl) {

    const response = await fetch(
        `${reposUrl}?sort=created&direction=desc&per_page=5`
    );

    if (!response.ok) {
        throw new Error("Repository request failed");
    }

    return await response.json();
}


function displayRepositories(repositories) {

    repoList.innerHTML = "";

    if (repositories.length === 0) {

        repoList.innerHTML =
            "<p>No repositories found.</p>";

        return;
    }

    repositories.forEach(function (repo) {

        const card = document.createElement("div");

        card.className = "repo-card";

        card.innerHTML = `
            <h3>
                <a
                    href="${repo.html_url}"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    ${repo.name}
                </a>
            </h3>

            <p>
                ${repo.description || "No description available."}
            </p>

            <div class="repo-meta">
                ★ ${repo.stargazers_count} Stars
            </div>
        `;

        repoList.appendChild(card);
    });
}


function formatDate(dateString) {

    const date = new Date(dateString);

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}