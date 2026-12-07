const githubApiUrl = "https://api.github.com/";
const githubApiUrlRepo = (username) => githubApiUrl + "users/" + username + "/repos";
const githubApiUrlPr = (username, repoName) => githubApiUrl + "repos/" + username + "/" + repoName + "/pulls";
const githubApiUrlCommits = (username, repoName) => githubApiUrl + "repos/" + username + "/" + repoName + "/commits";

$(function () {
    console.log("jQuery is ready!");

    const lastUsername = localStorage.getItem("lastUsername");
    if (lastUsername) {
        $("#username").val(lastUsername);
    }

    $("#userForm").on("submit", function (e) {
        e.preventDefault();
        const username = $("#username").val().trim();
        console.log("Username:", username);
        localStorage.setItem("lastUsername", username);
        loadRepos(username);
    });

    function loadRepos(username) {
        $("#status").empty();
        showLoading("#repoList");
        $.get(githubApiUrlRepo(username))
            .done(function (data) {
                console.log("Repositories:", data);
                $("#repoList").empty();

                if (data.length === 0) {
                    showEmpty("#repoList", "Keine Repositories gefunden.");
                    return;
                }
                
                data.forEach(function (repo) {
                    const listRepo = $("<div>", {class: "list-group-item list-group-item-action d-flex align-items-center p-0"});
                    const selectButton = $("<button>", {type: "button", text: repo.name, class: "btn flex-grow-1 text-start border-0 py-2 px-3"}).on("click", function () {
                        $("#status").empty();
                        loadPRs(username, repo.name);
                        loadCommits(username, repo.name);
                    });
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
            .fail(function (xhr, textStatus, errorThrown) {
                console.error("Error fetching repositories:", textStatus, errorThrown);
                showError("Fehler beim Laden der Repositories: " + getErrorMesssage(xhr));
                $("#repoList").empty();
            });
    }

    function loadPRs(username, repoName) {
        showLoading("#prList");
        $.get(githubApiUrlPr(username, repoName))
            .done(function (data) {
                console.log("Pull Requests:", data);
                $("#prList").empty();

                if (data.length === 0) {
                    showEmpty("#prList", "Keine offenen Pull Requests gefunden.");
                    return;
                }

                data.forEach(function (pr) {
                    const listPR = $("<a>", {href: pr.html_url, text: pr.title + " (" + pr.head.ref + " -> " + pr.base.ref + ")", target: "_blank", class: "list-group-item list-group-item-action"});
                    $("#prList").append(listPR.hide().fadeIn(1000));
                });
            })
            .fail(function (xhr, textStatus, errorThrown) {
                console.error("Error fetching pull requests:", textStatus, errorThrown);
                showError("Fehler beim Laden der Pull Requests: " + getErrorMesssage(xhr));
                $("#prList").empty();
            });
    }

    function loadCommits(username, repoName) {
        showLoading("#commitList");
        $.get(githubApiUrlCommits(username, repoName))
            .done(function (data) {
                console.log("Commits:", data);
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
            .fail(function (xhr, textStatus, errorThrown) {
                console.error("Error fetching commits:", textStatus, errorThrown);
                showError("Fehler beim Laden der Commits: " + getErrorMesssage(xhr));
                $("#commitList").empty();
            });
    }

    function showError(message) {
        $("#status").empty();
        const errorAlert = $("<div>", {class: "alert alert-danger", role: "alert", text: message});
        $("#status").append(errorAlert);
    }

    function getErrorMesssage(xhr) {
        if (xhr.status === 404) {
            return "Benutzer oder Repository nicht gefunden.";
        } else if (xhr.status === 403) {
            return "API Rate Limit erreicht. Bitte versuchen Sie es später erneut.";
        } else if (xhr.status === 0) {
            return "Keine Verbindung zu Github."
        } else if (xhr.status === 409) {
            return "Dieses Repository ist leer.";
        } else {
            return "Unbekannter Fehler";
        }
    }

    function showLoading(listId){
        $(listId).empty();
        const loadingItem = $("<div>", {class: "list-group-item", text: "Lade Daten..."});
        const spinner = $("<span>", {class: "spinner-border spinner-border-sm ms-2", role: "status", "aria-hidden": "true"});
        $(listId).append(loadingItem.prepend(spinner));

    }

    function showEmpty(listId, message){
        const emptyItem = $("<div>", {class: "list-group-item text-muted", text: message});
        $(listId).append(emptyItem);
    }

});