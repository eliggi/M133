$(function () {
  const savedUsername = localStorage.getItem('repoRadar.username');
  if (savedUsername) {
    $('#username-input').val(savedUsername);
    loadAll(savedUsername);
  }

  $('#btn-load').on('click', function () {
    const username = $('#username-input').val().trim();
    if (!username) return;
    localStorage.setItem('repoRadar.username', username);
    loadAll(username);
  });

  $('#btn-reset-filter').on('click', function (e) {
    e.preventDefault();
    clearFilter();
  });

  // Eventdelegation, da die Liste erst nach dem Laden existiert
  $('#repo-list').on('click', '.repo-item', function () {
    filterByRepo($(this).data('repo'));
  });
});

function loadAll(username) {
  loadRepos(username);
  loadCommits(username);
  loadPullRequests(username);
}

async function loadRepos(username) {
  $('#repos-error, #repos-empty').addClass('d-none');
  $('#repo-list').addClass('d-none').empty();
  $('#repos-loading').removeClass('d-none');
  try {
    const res = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=10`);
    if (!res.ok) throw new Error('Repos-API nicht erreichbar');
    const repos = await res.json();
    renderRepos(repos);
  } catch (err) {
    showError('#repos-error', 'Repositories konnten nicht geladen werden. Username korrekt?');
  } finally {
    $('#repos-loading').addClass('d-none');
  }
}

function renderRepos(repos) {
  if (repos.length === 0) {
    $('#repos-empty').removeClass('d-none');
    return;
  }

  const $list = $('#repo-list');
  repos.forEach(function (repo) {
    const $item = $(
      '<li class="list-group-item repo-item" data-repo="' + repo.name + '">' +
        '<div class="fw-bold">' + repo.name + '</div>' +
        '<div class="small text-muted">⭐ ' + repo.stargazers_count + ' · ' + (repo.language || '–') + '</div>' +
      '</li>'
    );
    $list.append($item);
  });
  $list.removeClass('d-none').stop(true, true).hide().fadeIn(400);
}

async function loadCommits(username) {
  $('#commits-error, #commits-empty').addClass('d-none');
  $('#commit-list').addClass('d-none').empty();
  $('#commits-loading').removeClass('d-none');
  try {
    const res = await fetch(`https://api.github.com/users/${username}/events/public?per_page=30`);
    if (!res.ok) throw new Error('Events-API nicht erreichbar');
    const events = await res.json();
    renderCommits(extractCommits(events));
  } catch (err) {
    showError('#commits-error', 'Commits konnten nicht geladen werden. Username korrekt?');
  } finally {
    $('#commits-loading').addClass('d-none');
  }
}

// Push-Events enthalten mehrere Commits pro Event; hier auf einzelne Commits aufgefächert
function extractCommits(events) {
  const commits = [];
  events.filter(function (e) { return e.type === 'PushEvent'; }).forEach(function (event) {
    const repoName = event.repo.name;
    (event.payload.commits || []).forEach(function (commit) {
      commits.push({
        repo: repoName.split('/')[1],
        message: commit.message.split('\n')[0],
        url: 'https://github.com/' + repoName + '/commit/' + commit.sha
      });
    });
  });
  return commits.slice(0, 15);
}

function renderCommits(commits) {
  if (commits.length === 0) {
    $('#commits-empty').removeClass('d-none');
    return;
  }

  const $list = $('#commit-list');
  commits.forEach(function (commit) {
    const $item = $(
      '<li class="list-group-item commit-item" data-repo="' + commit.repo + '">' +
        '<div class="small text-muted">' + commit.repo + '</div>' +
        '<a href="' + commit.url + '" target="_blank" rel="noopener">' + commit.message + '</a>' +
      '</li>'
    );
    $list.append($item);
  });
  $list.removeClass('d-none').stop(true, true).hide().fadeIn(400);
}

async function loadPullRequests(username) {
  $('#prs-error, #prs-empty').addClass('d-none');
  $('#pr-list').addClass('d-none').empty();
  $('#prs-loading').removeClass('d-none');
  try {
    const res = await fetch(`https://api.github.com/search/issues?q=is:pr+is:open+author:${username}`);
    if (!res.ok) throw new Error('Search-API nicht erreichbar');
    const data = await res.json();
    renderPullRequests(data.items || []);
  } catch (err) {
    showError('#prs-error', 'Pull Requests konnten nicht geladen werden (evtl. Abfragelimit erreicht).');
  } finally {
    $('#prs-loading').addClass('d-none');
  }
}

function renderPullRequests(items) {
  if (items.length === 0) {
    $('#prs-empty').removeClass('d-none');
    return;
  }

  const $list = $('#pr-list');
  items.forEach(function (pr) {
    const repoFullName = pr.repository_url.split('/').slice(-2).join('/');
    const repoShort = repoFullName.split('/')[1];
    const $item = $(
      '<li class="list-group-item pr-item" data-repo="' + repoShort + '">' +
        '<div class="small text-muted">' + repoFullName + '</div>' +
        '<a href="' + pr.html_url + '" target="_blank" rel="noopener">' + pr.title + '</a>' +
      '</li>'
    );
    $list.append($item);
  });
  $list.removeClass('d-none').stop(true, true).hide().fadeIn(400);
}

function filterByRepo(repo) {
  $('.repo-item').removeClass('active');
  $('.repo-item[data-repo="' + repo + '"]').addClass('active');
  $('.commit-item, .pr-item').hide();
  $('.commit-item[data-repo="' + repo + '"], .pr-item[data-repo="' + repo + '"]').show();
  $('#filter-repo-name').text(repo);
  $('#filter-info').removeClass('d-none');
}

function clearFilter() {
  $('.repo-item').removeClass('active');
  $('.commit-item, .pr-item').show();
  $('#filter-info').addClass('d-none');
}

function showError(selector, message) {
  $(selector).text(message).removeClass('d-none');
}
