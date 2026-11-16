# RepoRadar

Projektarbeit Modul M133. Übersicht über den eigenen GitHub-Alltag: Repositories, letzte Commits und offene Pull Requests, mit direktem Link zu GitHub.

## Starten

`index.html` im Browser öffnen – keine Installation, kein Build-Schritt nötig (nur Bootstrap/jQuery via CDN). GitHub-Username eingeben und auf "Laden" klicken.

## Verwendete Endpunkte (GitHub REST API, kein Key nötig)

- `GET /users/{username}/repos` – eigene Repositories
- `GET /users/{username}/events/public` – letzte Commits (aus Push-Events)
- `GET /search/issues?q=is:pr+is:open+author:{username}` – offene Pull Requests

Die unauthentifizierten GitHub-Endpunkte sind auf ca. 60 Anfragen/Stunde pro IP limitiert.
