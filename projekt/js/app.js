// URLs der GitHub REST API (öffentliche Endpunkte, kein API-Key nötig)
const githubApiUrl = "https://api.github.com/";
const githubApiUrlRepo = (username) => githubApiUrl + "users/" + username + "/repos";
const githubApiUrlPr = (username, repoName) => githubApiUrl + "repos/" + username + "/" + repoName + "/pulls";
const githubApiUrlCommits = (username, repoName) => githubApiUrl + "repos/" + username + "/" + repoName + "/commits";

// Zuletzt verwendeten Username aus dem localStorage wiederherstellen
const lastUsername = localStorage.getItem("lastUsername");
if (lastUsername) {
    $("#username").val(lastUsername);
}

// Formular absenden: Username speichern und Repositories laden
$("#userForm").on("submit", function (e) {
    e.preventDefault(); // verhindert das Neuladen der Seite
    const username = $("#username").val().trim();
    localStorage.setItem("lastUsername", username);
    loadRepos(username);
});

/**
 * Lädt die öffentlichen Repositories eines Users und zeigt sie in der Liste an.
 * Jeder Eintrag besteht aus einem Button (lädt Commits und PRs des Repos)
 * und einem Link, der das Repo auf GitHub öffnet.
 * @param {string} username GitHub-Username
 */
function loadRepos(username) {
    $("#status").empty();
    showLoading("#repoList");
    $.get(githubApiUrlRepo(username))
        .done(function (data) {
            $("#repoList").empty();

            if (data.length === 0) {
                showEmpty("#repoList", "Keine Repositories gefunden.");
                return;
            }

            data.forEach(function (repo) {
                const listRepo = $("<div>", {class: "list-group-item list-group-item-action d-flex align-items-center p-0"});

                // Klick auf den Namen lädt Pull Requests und Commits dieses Repos
                const selectButton = $("<button>", {type: "button", text: repo.name, class: "btn flex-grow-1 text-start border-0 py-2 px-3"}).on("click", function () {
                    $("#status").empty();
                    loadPRs(username, repo.name);
                    loadCommits(username, repo.name);
                });

                // Pfeil-Link öffnet das Repo in einem neuen Tab auf GitHub.
                // Er steht neben dem Button, nicht darin, weil ein Link in einem Button ungültiges HTML ist.
                const githubLink = $("<a>", {
                    href: repo.html_url,
                    target: "_blank",
                    text: "→",
                    class: "btn btn-sm btn-outline-secondary me-2",
                    "aria-label": "Repository " + repo.name + " auf GitHub öffnen"
                });

                listRepo.append(selectButton, githubLink);
                $("#repoList").append(listRepo);
            });
        })
        .fail(function (xhr) {
            showError("Fehler beim Laden der Repositories: " + getErrorMesssage(xhr));
            $("#repoList").empty();
        });
}

/**
 * Lädt die offenen Pull Requests eines Repositorys und zeigt sie mit Fade-In an.
 * @param {string} username GitHub-Username (Besitzer des Repos)
 * @param {string} repoName Name des Repositorys
 */
function loadPRs(username, repoName) {
    showLoading("#prList");
    $.get(githubApiUrlPr(username, repoName))
        .done(function (data) {
            $("#prList").empty();

            if (data.length === 0) {
                showEmpty("#prList", "Keine offenen Pull Requests gefunden.");
                return;
            }

            data.forEach(function (pr) {
                // Anzeige: Titel (Quell-Branch -> Ziel-Branch)
                const listPR = $("<a>", {href: pr.html_url, text: pr.title + " (" + pr.head.ref + " -> " + pr.base.ref + ")", target: "_blank", class: "list-group-item list-group-item-action"});
                $("#prList").append(listPR.hide().fadeIn(1000));
            });
        })
        .fail(function (xhr) {
            showError("Fehler beim Laden der Pull Requests: " + getErrorMesssage(xhr));
            $("#prList").empty();
        });
}

/**
 * Lädt die letzten Commits eines Repositorys und zeigt sie mit Fade-In an.
 * @param {string} username GitHub-Username (Besitzer des Repos)
 * @param {string} repoName Name des Repositorys
 */
function loadCommits(username, repoName) {
    showLoading("#commitList");
    $.get(githubApiUrlCommits(username, repoName))
        .done(function (data) {
            $("#commitList").empty();

            if (data.length === 0) {
                showEmpty("#commitList", "Keine Commits gefunden.");
                return;
            }

            data.forEach(function (commit) {
                const listCommit = $("<a>", {href: commit.html_url, text: commit.commit.message, target: "_blank", class: "list-group-item list-group-item-action"});
                $("#commitList").append(listCommit.hide().fadeIn(1000));
            });
        })
        .fail(function (xhr) {
            showError("Fehler beim Laden der Commits: " + getErrorMesssage(xhr));
            $("#commitList").empty();
        });
}

/**
 * Zeigt eine rote Bootstrap-Fehlermeldung an. Eine bereits angezeigte Meldung wird ersetzt.
 * @param {string} message Anzuzeigender Text
 */
function showError(message) {
    $("#status").empty();
    const errorAlert = $("<div>", {class: "alert alert-danger", role: "alert", text: message});
    $("#status").append(errorAlert);
}

/**
 * Übersetzt den HTTP-Status einer fehlgeschlagenen Anfrage in eine verständliche Meldung.
 * @param {jqXHR} xhr Antwort-Objekt von jQuery
 * @returns {string} Fehlermeldung auf Deutsch
 */
function getErrorMesssage(xhr) {
    if (xhr.status === 404) {
        return "Benutzer oder Repository nicht gefunden.";
    } else if (xhr.status === 403) {
        // ohne Anmeldung erlaubt GitHub ca. 60 Anfragen pro Stunde
        return "API Rate Limit erreicht. Bitte versuchen Sie es später erneut.";
    } else if (xhr.status === 0) {
        // Status 0 = Anfrage kam gar nicht beim Server an
        return "Keine Verbindung zu Github."
    } else if (xhr.status === 409) {
        // GitHub antwortet bei einem Repo ohne Commits mit 409 statt mit einer leeren Liste
        return "Dieses Repository ist leer.";
    } else {
        return "Unbekannter Fehler";
    }
}

/**
 * Ersetzt den Inhalt einer Liste durch einen Eintrag mit Lade-Spinner.
 * @param {string} listId Selektor der Liste, z.B. "#repoList"
 */
function showLoading(listId){
    $(listId).empty();
    const loadingItem = $("<div>", {class: "list-group-item", text: "Lade Daten..."});
    const spinner = $("<span>", {class: "spinner-border spinner-border-sm ms-2", role: "status", "aria-hidden": "true"});
    $(listId).append(loadingItem.prepend(spinner));

}

/**
 * Zeigt einen grauen Hinweis in einer Liste an, wenn keine Daten vorhanden sind.
 * @param {string} listId Selektor der Liste, z.B. "#prList"
 * @param {string} message Anzuzeigender Hinweis
 */
function showEmpty(listId, message){
    const emptyItem = $("<div>", {class: "list-group-item text-muted", text: message});
    $(listId).append(emptyItem);
}
