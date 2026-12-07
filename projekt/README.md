# Github Übersicht

Projektarbeit im Modul M133 von Elias Düggeli, INB23B.

Die Webseite zeigt die öffentlichen Repositories eines GitHub-Users. Klickt man auf ein Repository, erscheinen dessen letzte Commits und offene Pull Requests. Jeder Eintrag verlinkt direkt auf GitHub.

## Starten

`index.html` im Browser öffnen. Es braucht keine Installation und keinen Build-Schritt, Bootstrap und jQuery werden über ein CDN geladen. Eine Internetverbindung ist nötig.

## Bedienung

1. GitHub-Username eingeben und auf **Laden** klicken.
2. In der linken Spalte erscheinen die Repositories des Users.
3. Ein Klick auf den Namen eines Repositorys lädt dessen Commits und offene Pull Requests.
4. Der Button **→** neben einem Repository öffnet es in einem neuen Tab auf GitHub.
5. Commits und Pull Requests sind ebenfalls Links auf GitHub.

Der zuletzt eingegebene Username wird im `localStorage` gespeichert und beim nächsten Öffnen der Seite wieder ins Eingabefeld geschrieben.

## Verwendete Endpunkte

Alle Endpunkte stammen aus der GitHub REST API und funktionieren ohne API-Key:

| Endpunkt | Wofür |
|---|---|
| `GET /users/{username}/repos` | öffentliche Repositories des Users |
| `GET /repos/{username}/{repo}/commits` | Commits eines Repositorys |
| `GET /repos/{username}/{repo}/pulls` | offene Pull Requests eines Repositorys |

## Fehlerbehandlung

Bei Problemen erscheint eine Bootstrap-Fehlermeldung:

| Status | Meldung |
|---|---|
| 404 | Benutzer oder Repository nicht gefunden |
| 403 | API Rate Limit erreicht |
| 409 | Repository ist leer |
| 0 | Keine Verbindung zu GitHub |

Ist eine Liste leer, zum Beispiel weil ein Repository keine offenen Pull Requests hat, zeigt die Seite einen entsprechenden Hinweis an. Während Daten geladen werden, ist ein Spinner sichtbar.

## Einschränkungen

- Ohne Anmeldung erlaubt GitHub nur etwa **60 Anfragen pro Stunde** pro IP-Adresse. Ist das Limit erreicht, erscheint die 403-Meldung.
- Pro Anfrage liefert GitHub höchstens 30 Einträge. Bei Usern mit vielen Repositories werden daher nicht alle angezeigt.
- Es werden nur öffentliche Repositories angezeigt.

## Technik

- HTML, CSS und JavaScript
- [Bootstrap 5.3](https://getbootstrap.com/) für Layout, Cards, Alerts und Spinner
- [jQuery 3.7](https://jquery.com/) für DOM-Updates, Events und AJAX-Anfragen
- Schrift: JetBrains Mono (Google Fonts)

## Projektstruktur

```
projekt/
├── index.html      Seitenaufbau
├── css/style.css   eigene Styles
├── js/app.js       Logik: API-Anfragen, Anzeige, Fehlerbehandlung
└── img/favicon.ico
```
