const githubApiUrl = "https://api.github.com/";

$(function () {
    console.log("jQuery is ready!");

    $("#userForm").on("submit", function (e) {
        e.preventDefault();
        const username = $("#username").val().trim();
        console.log("Username:", username);
        loadRepos(username);
    });

    function loadRepos(username) {
        $("#status").empty();
        $.get(githubApiUrl + "users/" + username + "/repos")
            .done(function (data) {
                console.log("Repositories:", data);
                $("#repoList").empty();
                data.forEach(function (repo) {
                    const listRepo = $("<button>", {type: "button", text: repo.name, class: "list-group-item list-group-item-action"}).on("click", function () {
                        $("#status").empty();
                        loadPRs(username, repo.name);
                        loadCommits(username, repo.name);
                    });
                    $("#repoList").append(listRepo);
                });
            })
            .fail(function (xhr, textStatus, errorThrown) {
                console.error("Error fetching repositories:", textStatus, errorThrown);
                showError("Fehler beim Laden der Repositories: " + getErrorMesssage(xhr));
            });
    }

    function loadPRs(username, repoName) {
        $.get(githubApiUrl +"repos/" + username + "/"+ repoName + "/pulls")
            .done(function (data) {
                console.log("Pull Requests:", data);
                $("#prList").empty();
                data.forEach(function (pr) {
                    const listPR = $("<a>", {href: pr.html_url, text: pr.title + " (" + pr.head.ref + " -> " + pr.base.ref + ")", target: "_blank", class: "list-group-item list-group-item-action"});
                    $("#prList").append(listPR);
                });
            })
            .fail(function (xhr, textStatus, errorThrown) {
                console.error("Error fetching pull requests:", textStatus, errorThrown);
                showError("Fehler beim Laden der Pull Requests: " + getErrorMesssage(xhr));
            });
    }

    function loadCommits(username, repoName) {
        $.get(githubApiUrl + "repos/" + username + "/" + repoName + "/commits")
            .done(function (data) {
                console.log("Commits:", data);
                $("#commitList").empty();
                data.forEach(function (commit) {
                    const listCommit = $("<a>", {href: commit.html_url, text: commit.commit.message, target: "_blank", class: "list-group-item list-group-item-action"});
                    $("#commitList").append(listCommit);
                });
            })
            .fail(function (xhr, textStatus, errorThrown) {
                console.error("Error fetching commits:", textStatus, errorThrown);
                showError("Fehler beim Laden der Commits: " + getErrorMesssage(xhr));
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
        } else {
            return "Unbekannter Fehler";
        }
    }

});