"use strict";
/* THE TWO LANGUAGES.
 *
 * Every pair below is the copywriter's, from `copywriter-studio-polish.md` of 2026-09-17, landed in
 * her key order and word for word; nothing here is translated by this seat. Where she marks a
 * pair as already in the table it sits in the section she put it in rather than where it used to
 * be, so the file and her sheet can be read side by side top to bottom.
 *
 * ONE SECTION HAS A SECOND SOURCE AND IT IS NAMED AT ITS HEAD: pairs the ENGINE'S OWN table
 * already carries. A word the engine paints on a desk today, with the Polish it paints beside
 * it, is not a word invented at this keyboard - it is wording that is already in the product and
 * has been read by whoever uses it - and Studio saying Delete where the engine says Delete is
 * the two programs agreeing rather than the second one guessing. Each such pair carries the
 * engine key it was taken from so a reader can check it against the pin in one grep.
 *
 * THE LANGUAGE IS DECIDED BY THE TABLE RATHER THAN BY A SWITCH, AND ONE SCREEN AT A TIME.
 * `ready(screen)` is true only when every English string THAT SCREEN can ask for has a twin, and
 * until then that screen is English whatever the desk's locale says, because half a screen in
 * each language is worse than either. What blocks it is `NO_TWIN` below, which names those
 * strings under the screens that paint them. The per-screen rule is board 468's:
 * before it one word with no Polish kept the whole interface English, which made
 * every screen wait on the slowest.
 *
 * READY IS ANSWERED FROM A DECLARED LIST, NOT FROM WHAT HAS BEEN ASKED SO FAR. It used to be
 * answered from the strings the screens had asked for by then, and `set()` is called at boot
 * before the first paint, so the list was empty and `every` over an empty list is true: a Polish
 * desk turned Polish and then rendered English wherever a pair was missing - the exact failure
 * the mechanism exists to prevent, and it was invisible while only one screen had Polish at all.
 * Fixed 2026-09-17; `tests/polish.mjs` asserts that every literal `ui/app.js` passes to T(), C()
 * or a frame is either a key of PL or a declared NO_TWIN, so the list cannot go stale quietly,
 * and it walks a Polish desk screen by screen to hold each one to its own answer.
 *
 * A COMMENT BETWEEN A KEY AND ITS VALUE HIDES THE PAIR FROM THAT GATE. It reads this file as
 * TEXT rather than as a module, on purpose - a second implementation of the table is the whole
 * point of it - and its regex allows one newline between the two strings and nothing else. So a
 * note about a pair goes ABOVE the key, never between the key and its Polish; measured
 * 2026-09-18, two pairs written the other way were reported as having no twin at all.
 *
 * A COUNTED NOUN TAKES THREE FORMS IN POLISH and `C()` below is the engine's own `counted()`
 * rule, unchanged (`src/modules/ui-lang.js` at the pin, line 869), so the two programs count
 * alike. Two differences of storage and neither of rule: the engine keeps its few-form under a
 * key with a unit separator inside it, and this file keeps a second table instead, because an
 * invisible control byte in a source file is a thing this repository has already been bitten by;
 * and the engine's Polish literals carry the no-break space between {N} and the noun, while the
 * literals here carry an ordinary space and `C()` puts the no-break space in, so no invisible
 * byte sits in this file either. The output is the same and the leg measures the byte.
 */
(function () {
  const NB = String.fromCharCode(160);        /* U+00A0, built rather than typed */
  /* The month abbreviations D() says, in the order of the year. */
  const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTHS_PL = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];

  /* ---- the pairs ------------------------------------------------------------------------- */

  const PL = {
    /* The update (ui/update-offer.js): the designer's words, the Desk's Polish. */
    "See what's new": "Co nowego",
    "Opens the page of this release": "Otwiera stronę tej wersji programu",
    "Download": "Pobierz",
    "Version {VERSION} is available": "Dostępna jest wersja {VERSION}",
    "{DATE}, {SIZE} MB": "{DATE}, {SIZE}\u00a0MB",
    "{GOT} of {SIZE} MB downloaded": "Pobrano {GOT} z\u00a0{SIZE}\u00a0MB",
    "Downloading version {VERSION}": "Pobieranie wersji {VERSION}",
    "{GOT} of {SIZE} MB": "{GOT} z\u00a0{SIZE}\u00a0MB",
    "Version {VERSION} was not downloaded": "Wersja {VERSION} nie została pobrana",
    "The download did not finish.": "Pobieranie nie zostało ukończone.",
    "About {GB} GB of free space is needed.": "Potrzeba około {GB}\u00a0GB wolnego miejsca.",
    "The file failed its check and was not used.": "Plik nie przeszedł kontroli i\u00a0nie został użyty.",
    "Version {VERSION} has been withdrawn": "Wersja {VERSION} została wycofana",
    "It was not installed. Etiuda Studio stays at version {OLD}.": "Nie została zainstalowana. Etiuda Studio pozostaje w\u00a0wersji {OLD}.",
    "Version {VERSION} is ready": "Wersja {VERSION} jest gotowa",
    "Restart installs it.": "Instaluje ją przycisk Uruchom ponownie.",
    "Windows may ask for permission.": "Windows może poprosić o\u00a0zgodę.",
    "Preparing version {VERSION}": "Przygotowywanie wersji {VERSION}",
    "Etiuda Studio then closes and opens again.": "Etiuda Studio zamknie się i\u00a0otworzy ponownie.",
    "Restart Etiuda Studio?": "Uruchomić ponownie Etiudę Studio?",
    "The AI answer still being prepared will be lost.": "Przygotowywana odpowiedź AI zostanie utracona.",
    "Publishing is still under way": "Publikowanie jeszcze trwa",
    "An import is still under way": "Import jeszcze trwa",
    "Answers in Review are still being saved": "Odpowiedzi z sekcji Do przejrzenia są jeszcze zapisywane",
    "Invitations are still being sent": "Zaproszenia są jeszcze wysyłane",
    "Nothing was interrupted. Restart works once it has finished.": "Niczego nie przerwano. Ponowne uruchomienie będzie możliwe po zakończeniu.",
    "The downloaded file is gone; an antivirus may have removed it. Nothing was changed.": "Pobranego pliku już nie ma; mógł go usunąć antywirus. Nic się nie zmieniło.",
    "Version {VERSION} was not installed": "Wersja {VERSION} nie została zainstalowana",
    "About {GB} GB of free space is needed. Nothing was changed.": "Potrzeba około {GB}\u00a0GB wolnego miejsca. Nic się nie zmieniło.",
    "Windows did not give permission. Nothing was changed, and the new version is still ready.": "Windows nie udzielił zgody. Nic się nie zmieniło, a\u00a0nowa wersja jest nadal gotowa.",
    "Another person signed in on this computer has Etiuda Studio open. The new version can be installed once they quit it.": "Inna osoba zalogowana na tym komputerze ma otwartą Etiudę Studio. Nową wersję będzie można zainstalować, gdy ta osoba zakończy jej działanie.",
    "An antivirus or company settings stopped the installation. If trying again does not help, whoever manages this computer can allow it.": "Instalację zatrzymał antywirus lub ustawienia firmy. Jeśli ponowna próba nie pomoże, może na nią zezwolić osoba, która zarządza tym komputerem.",
    "On this computer only an administrator can install it. Nothing was changed.": "Na tym komputerze może ją zainstalować tylko administrator. Nic się nie zmieniło.",
    "Etiuda Studio could not be closed just now. The new version is still ready.": "Nie udało się teraz zamknąć Etiudy Studio. Nowa wersja jest nadal gotowa.",
    "The installation could not be completed. Nothing was changed.": "Nie udało się ukończyć instalacji. Nic się nie zmieniło.",
    "Another program was using Etiuda Studio's files, so version {OLD} opened again. The new version is still ready.": "Inny program używał plików Etiudy Studio, dlatego ponownie otwarto wersję {OLD}. Nowa wersja jest nadal gotowa.",
    "Newest available: {VERSION}. An administrator installs it on this computer.": "Najnowsza dostępna: {VERSION}. Na tym komputerze instaluje ją administrator.",
    "Newest available: {VERSION}. On this computer it is installed by running its installer.": "Najnowsza dostępna: {VERSION}. Na tym komputerze instaluje się ją, uruchamiając jej instalator.",
    "Version {VERSION} is downloaded": "Wersja {VERSION} została pobrana",
    "The file is in Downloads.": "Plik jest w\u00a0folderze Pobrane.",
    "Version {VERSION} is installed": "Wersja {VERSION} została zainstalowana",
    "the version on this computer": "wersja na tym komputerze",
    "the version on this computer, built on {DATE}": "wersja na tym komputerze, z {DATE}",
    "This is the newest version.": "To najnowsza wersja.",
    "No version newer than this build has been published.": "Nie opublikowano wersji nowszej niż ta.",
    "Whether a newer version exists could not be checked just now.":
      "Nie udało się teraz sprawdzić, czy jest nowsza wersja.",

    /* Section 13, an erased person's desks taken off a team: the copywriter's. */
    "A person on this team asked for their data to be deleted from Etiuda, so their desks were taken off the team: {N}.":
      "Osoba z zespołu poprosiła o usunięcie swoich danych z Etiudy, więc jej stanowiska zostały usunięte z zespołu: {N}.",

    /* The move of a team's members, on the team's row: the agreed wording (members moved, the switched-off desks, the catalog coming and
       arrived, and the leader the team left). */
    "team members moved: {K} of {N}": "przeniesieni członkowie zespołu: {K} z {N}",
    "Desks that are switched off move when next opened.": "Wyłączone stanowiska przejdą po ponownym uruchomieniu.",
    "{TEAM} is now led from here. Its catalog is on its way: it arrives once a team member's computer is online, usually within minutes.":
      "Zespół {TEAM} jest teraz prowadzony z tego Studia. Katalog zespołu jest w drodze: dotrze, gdy komputer któregoś z członków zespołu połączy się z siecią, zwykle w ciągu kilku minut.",
    "The catalog for {TEAM} has arrived.": "Katalog zespołu {TEAM} dotarł.",
    /* A newer revision of the moved team's catalog left out, the catalog here having been changed: the copywriter's words. */
    "A newer revision came from a team member's computer after the catalog was changed here, so it was not taken in.":
      "Z komputera członka zespołu przyszła nowsza wersja katalogu, ale katalog zmieniono już tutaj, więc jej nie przyjęto.",
    "Revision {REV} came from a team member's computer after revision {HERE} was published here, so it was not taken in.":
      "Z komputera członka zespołu przyszła wersja {REV}, ale tutaj opublikowano już wersję {HERE}, więc nie została przyjęta.",
    "Add as a separate catalog": "Dodaj jako osobny katalog",
    "Delete this copy": "Usuń tę kopię",
    "Clear the list": "Wyczyść listę",
    "This team has a new team leader": "Ten zespół ma nowego lidera",
    "{NEW} has led this team since {DATE}. The catalog stays here, but no longer reaches the team.":
      "Od {DATE} liderem tego zespołu jest {NEW}. Katalog zostaje w Studiu, ale nie trafia już do zespołu.",
    "{TEAM} has a new team leader": "Zespół {TEAM} ma nowego lidera",
    "The members of {TEAM} are waiting for the licence service to accept the team. If this lasts, the licence owner or the organisation's IT can check that this account is still a team leader and has a seat.":
      "Członkowie zespołu czekają, aż usługa licencji przyjmie zespół. Zespół: {TEAM}. Jeśli trwa to długo, właściciel licencji lub dział IT organizacji może sprawdzić, czy to konto nadal jest liderem zespołu i\u00a0ma miejsce w\u00a0licencji.",
    "{NEW} has led {TEAM} since {DATE}. The catalog stays here, but no longer reaches the team.":
      "Od {DATE} liderem zespołu {TEAM} jest {NEW}. Katalog zostaje w Studiu, ale nie trafia już do zespołu.",
    /* A change of team leader that ended without effect, what happened and where the team stands, shown together. The lapse names no span:
       the order runs longer where the new leader's desks never came to it. */
    "The change of team leader was withdrawn.": "Zmianę lidera zespołu wycofano.",
    "The change of team leader lapsed: the new team leader's Studio did not take the team over.": "Zmiana lidera zespołu wygasła: Studio nowego lidera zespołu nie przejęło zespołu.",
    "{OLD} stays team leader.": "Lider zespołu bez zmian: {OLD}.",

    /* F5 and F9, the copywriter's (ffffa87c and 56e3a11d) */
    "This catalog has no replies yet, so the import comes into it rather than making a new catalog, and its rows go straight in rather than waiting in Review.":
      "Ten katalog nie ma jeszcze odpowiedzi, więc import trafi do niego, zamiast tworzyć nowy katalog, a wiersze od razu do niego wejdą, zamiast czekać w części Do przejrzenia.",

    /* The band and the chrome row. The tab's `rev` chip stays rev, untranslated, as the publish
       cover already keeps it. */
    /* The tab's and the Publish button's revision is a frame of its own, apart from the Library's and the Overview's "rev {N}",
       which says "wersja {N}" in full (polish 02, fault 23). The no-break space is the frame's, since fill
       binds a number to a word before it and this one ends in a full stop. A draft, a placeholder for the copywriter. */
    "rev {REV}": "wer.\u00a0{REV}",
    "Catalogs": "Katalogi",
    "Overview": "Przegląd",
    "Search catalogs": "Szukaj katalogów",
    "The earlier list of changes could not be read. A copy is kept at {FILE}. A new list starts here, and earlier changes can no longer be undone.": "Nie udało się odczytać wcześniejszej listy zmian. Jej kopia jest w pliku {FILE}. Tutaj zaczyna się nowa lista, a wcześniejszych zmian nie można już cofnąć.",
    "The list of changes could not be read, nor a copy of it written, so changes to this catalog are not being listed here and cannot be undone. The catalog itself saves as usual.": "Nie udało się odczytać listy zmian ani zapisać jej kopii, więc zmiany w tym katalogu nie trafiają teraz na tę listę i nie można ich cofnąć. Sam katalog zapisuje się jak zwykle.",
    "The list of changes is incomplete. Every change is saved, but those missing from the list cannot be undone from there.": "Lista zmian jest niepełna. Wszystkie zmiany są zapisane, ale tych, których na niej brakuje, nie można z niej cofnąć.",
    "The draft goes back to how it was before the restore, so every later change is dropped, whether or not it is on this list.": "Szkic wróci do stanu sprzed przywrócenia, więc wszystkie późniejsze zmiany zostaną odrzucone, także te, których nie ma na tej liście.",
    "Open a catalog file…": "Otwórz plik katalogu…",
    "Open a catalog file": "Otwórz plik katalogu",
    "Change catalogs folder…": "Zmień folder katalogów…",
    "Change catalogs folder": "Zmień folder katalogów",
    "New catalog": "Nowy katalog",
    "Close catalog": "Zamknij katalog",
    /* What the bar says on each catalog page, and what a page says when its words find nothing: the designer's words. */
    "Search scenarios": "Szukaj sytuacji",
    "Search replies by title": "Szukaj odpowiedzi po tytule",
    "Search variables": "Szukaj zmiennych",
    "Search what waits": "Szukaj wśród oczekujących",
    "Nothing that waits matches this search.": "Nic z\u00a0oczekujących nie pasuje do tego wyszukiwania.",
    /* The Archive in the form of Replies: the designer's words. */
    "Search replies and revisions": "Szukaj odpowiedzi i wersji",
    "Nothing to search": "Nie ma czego szukać",
    "Revision ##archive": "Wersja",
    "Published by": "Autor wersji",
    "Published ##revision": "Opublikowana",
    "Published by {NAME}": "Publikacja: {NAME}",
    "Revisions {N}": "Wersje {N}",
    "Replies {N}": "Odpowiedzi {N}",
    "In use since": "W użyciu od",
    "The oldest first": "Od najstarszej",
    "The newest first": "Od najnowszej",
    "Sort the replies": "Sortuj odpowiedzi",
    "Rev {REV}": "Wersja {REV}",
    "Revs {A} to {B}": "Wersje {A} do {B}",
    "{A} to {B} ##dates": "{A} do {B}",
    "Rev {A} to rev {B}": "Wersja {A} i wersja {B}",
    "Rev {A} to the draft": "Wersja {A} i szkic",
    "Back to every revision": "Powrót do wszystkich wersji",
    "{N} changed ##one": "{N} zmieniona",
    "{N} changed ##few": "{N} zmienione",
    "{N} changed ##many": "{N} zmienionych",
    "{N} new ##one": "{N} nowa",
    "{N} new ##few": "{N} nowe",
    "{N} new ##many": "{N} nowych",
    "{N} restored ##one": "{N} przywrócona",
    "{N} restored ##few": "{N} przywrócone",
    "{N} restored ##many": "{N} przywróconych",
    "{N} retired ##one": "{N} wycofana",
    "{N} retired ##few": "{N} wycofane",
    "{N} retired ##many": "{N} wycofanych",
    "{N} deleted ##one": "{N} usunięta",
    "{N} deleted ##few": "{N} usunięte",
    "{N} deleted ##many": "{N} usuniętych",
    "No changes": "Bez zmian",
    "First revision, {REPLIES}": "Pierwsza wersja, {REPLIES}",
    "Being read": "Trwa odczyt",
    "The revisions are being read: {N} of {TOTAL}.": "Trwa odczyt wersji: {N} z {TOTAL}.",
    "The revisions are still being read.": "Odczyt wersji jeszcze trwa.",
    "The catalog's “archive” folder cannot be opened at the moment.": "Folder „archive” katalogu jest teraz niedostępny.",
    "File missing": "Brak pliku",
    "File missing {N}": "Brak pliku {N}",
    "File damaged": "Plik uszkodzony",
    "File damaged {N}": "Plik uszkodzony {N}",
    "Not sent ##revision": "Niewysłana",
    "Not sent to the team {N}": "Nie wysłano do zespołu {N}",
    "Not sent {N}": "Niewysłane {N}",
    "Published with errors": "Opublikowana mimo błędów",
    "With errors": "Z błędami",
    "Other computer": "Inny komputer",
    "Exported:": "Wyeksportowano:",
    "The file of this revision is missing from the archive.": "W archiwum brakuje pliku tej wersji.",
    "The file of this revision is damaged and cannot be read.": "Plik tej wersji jest uszkodzony i nie można go odczytać.",
    "The first revision has nothing to be compared with. Its texts are under Replies.":
      "Pierwszej wersji nie ma z czym porównać. Jej treści są w widoku Odpowiedzi.",
    "No changes since the revision before.": "Bez zmian od poprzedniej wersji.",
    "The two are the same.": "Obie są takie same.",
    "No change here holds “{WORDS}”.": "Żadna zmiana nie zawiera „{WORDS}”.",
    "deleted ##reply": "usunięta",
    "title:": "tytuł:",
    "title ({LANGUAGE}):": "tytuł ({LANGUAGE}):",
    "also in {LANGUAGES}": "także: {LANGUAGES}",
    "changed: {WHAT}": "zmieniono: {WHAT}",
    "Not in the draft": "Brak w szkicu",
    "in the draft": "w szkicu",
    "The draft holds this text": "Szkic ma tę treść",
    "The draft holds this text.": "Szkic ma tę treść.",
    "Show the wordings": "Pokaż wszystkie treści",
    "Read the whole text": "Pokaż całą treść",
    "The wording before": "Poprzednia treść",
    "The wording after": "Następna treść",
    "Find it under Replies": "Pokaż w widoku Odpowiedzi",
    "Compare with the draft": "Porównaj ze szkicem",
    "Compare with rev {N}": "Porównaj z wersją {N}",
    "Compare rev {A} with rev {B}": "Porównaj wersje {A} i {B}",
    "Restore to the draft": "Przywróć do szkicu",
    "The text of “{TITLE}” from rev {N} is in the draft.": "Treść „{TITLE}” z wersji {N} jest w szkicu.",
    "Later translations keep only their first alternative. Alternatives removed: {LIST}.":
      "Z\u00a0późniejszych tłumaczeń pozostał tylko pierwszy wariant. Usunięte warianty: {LIST}.",
    "The draft already holds rev {N}.": "Szkic ma już treść wersji {N}.",
    "Nothing was restored, because the catalog was changed in another Studio. The draft is now shown as it stands. Restore again to put the revision in its place.":
      "Niczego nie przywrócono, ponieważ katalog zmieniono w innym Studiu. Widoczny jest teraz aktualny szkic. Ponowne przywrócenie wstawi w jego miejsce tę wersję.",
    "Nothing was restored, because this reply was changed in another Studio. It is now shown as it stands.":
      "Niczego nie przywrócono, ponieważ tę odpowiedź zmieniono w innym Studiu. Widoczna jest teraz jej aktualna treść.",
    "Undone": "Cofnięto",
    "The draft goes back to how it was before the restore, and every later change is dropped.":
      "Szkic wróci do stanu sprzed przywrócenia, a wszystkie późniejsze zmiany przepadną.",
    "{N} wording": "{N} treść",
    "{N} wordings": "{N} treści",
    "{N} revision": "{N} wersja",
    "{N} revisions": "{N} wersji",
    "{N} revision selected": "Zaznaczone wersje: {N}",
    "{N} revisions selected": "Zaznaczone wersje: {N}",
    "The archive cannot be read": "Nie można odczytać archiwum",
    "Nothing published yet": "Nic jeszcze nie opublikowano",
    "Every published revision is kept here, to compare, search and restore.":
      "Tu zostaje każda opublikowana wersja: do porównania, przeszukania i przywrócenia.",
    "No revision is shown": "Nie widać żadnej wersji",
    "No reply has ever held “{WORDS}”": "Żadna odpowiedź nie zawierała „{WORDS}”",
    "No revision matches “{WORDS}”": "Żadna wersja nie pasuje do „{WORDS}”",
    "Revisions that match: {N}": "Pasujące wersje: {N}",
    "Replies that match: {N}": "Pasujące odpowiedzi: {N}",
    "{REPLIES} published since {DATE}.": "Opublikowane od {DATE}: {REPLIES}.",
    "{REVISIONS} since {DATE}.": "{REVISIONS} od {DATE}.",
    "This catalog has been published, but the folder {DIR} with its revisions is not there.":
      "Ten katalog został opublikowany, ale nie ma folderu {DIR} z jego wersjami.",
    "All": "Wszystkie",
    "Published": "Opublikowane",
    "Read by a team": "Czytane przez zespół",
    "Start": "Na początek",
    "Import a file": "Importuj plik",
    /* THE CHROME ROW'S DOOR, REWORDED (board 539, frame B). The designer measured the faithful
       Polish, "Importuj do tego projektu", overflowing the row by 14px at the ruled 546px
       minimum she works to; `tego` carries nothing the sentence needs - one project is open
       and the button sits in that project's own chrome row - so it goes and the label fits. */
    "Import into this catalog": "Importuj do katalogu",
    /* The copywriter's words, 1c1fef45 (board 955, condition 9): a project folder inside a synced cloud folder. */
    "This folder is inside {CLOUD}, and its syncing can lose what Studio writes here. The catalog is safer on this computer's own disk.":
      "Ten folder leży w usłudze {CLOUD}, a jej synchronizacja może zgubić to, co Studio tu zapisuje. Katalog jest bezpieczniejszy na dysku tego komputera.",
    "This folder is inside a synced cloud folder, and its syncing can lose what Studio writes here. The catalog is safer on this computer's own disk.":
      "Ten folder leży w folderze synchronizowanym z chmurą, a synchronizacja może zgubić to, co Studio tu zapisuje. Katalog jest bezpieczniejszy na dysku tego komputera.",
    /* A draft, the copywriter's to replace. */
    /* The copywriter's words, board 956. The hint names a heading because the paste
       area reads the clipboard's HTML (src/paste.mjs headingsOf). */
    "Paste text": "Wklej tekst",
    /* S2: paste splitter rule */
    "Paste replies from OneNote, Word, Google Docs or any text file. Each heading starts a new reply, and blank lines stay inside it; in text with no headings, a blank line starts a new reply. Each reply's first line becomes its title.": "Można tu wkleić odpowiedzi z OneNote, Worda, Dokumentów Google albo dowolnego pliku tekstowego. Każdy nagłówek zaczyna nową odpowiedź, a puste linie zostają w jej treści; w tekście bez nagłówków nową odpowiedź zaczyna pusta linia. Pierwsza linia każdej odpowiedzi staje się jej tytułem.",
    "Nothing new to send. Already rejected: {N}.": "Nie ma nic nowego do wysłania. Już odrzucone:\u00a0{N}.",
    "Nothing new to send. Already accepted: {A}.": "Nie ma nic nowego do wysłania. Już zaakceptowane:\u00a0{A}.",
    "Nothing new to send. Already rejected: {N}, already accepted: {A}.": "Nie ma nic nowego do wysłania. Już odrzucone:\u00a0{N}, już zaakceptowane:\u00a0{A}.",
    ". Already rejected: {N}": ". Już odrzucone:\u00a0{N}",
    ". Already accepted: {N}": ". Już zaakceptowane:\u00a0{N}",
    "No reply is chosen to import.": "Nie wybrano żadnej odpowiedzi do importu.",
    "Sheets not read: {NAMES}.": "Pominięte arkusze: {NAMES}.",
    "Replies with no category in the file: {N}. They are in \"No category\".":
      "Odpowiedzi bez kategorii w pliku:\u00a0{N}. Są w kategorii „Bez kategorii”.",
    "Rows {A} and {B} hold the same reply.": "Wiersze\u00a0{A}\u00a0i\u00a0{B}\u00a0zawierają tę samą odpowiedź.",
    "Similar replies: {N}.": "Podobne odpowiedzi:\u00a0{N}.",
    "Too many replies to look for similar ones. Identical ones were checked.":
      "Odpowiedzi jest zbyt wiele, by szukać podobnych. Identyczne sprawdzono.",
    "Replies found: {N}": "Znalezione odpowiedzi: {N}",
    "Replies found: {N} ({LANGS})": "Znalezione odpowiedzi: {N} ({LANGS})",
    "Studio found one reply only, as the text has no blank line or heading to split on. If it holds several, a blank line between them splits it.": "Studio znalazło tylko jedną odpowiedź, bo w tekście nie ma pustej linii ani nagłówka. Jeśli to kilka odpowiedzi, można oddzielić je pustą linią.",
    "Which language are these replies in?": "W jakim języku są te odpowiedzi?",
    "Publish": "Publikuj",
    "Theme": "Motyw",
    "Test service": "Usługa testowa",
    "Menu": "Menu",

    /* The rail. */
    "The catalog": "Katalog",
    "Replies": "Odpowiedzi",
    "Scenarios": "Sytuacje",
    "Categories": "Kategorie",
    "Work on it": "Praca nad katalogiem",
    "Import": "Import",
    "Archive": "Archiwum",
    "{N} rev": "{N} wersja",
    "{N} revs": "{N} wersji",
    /* The status bar's arrival line counts FILES with a row still waiting. */

    /* THE REVIEW DISC'S TITLE IS A HEAD LABEL BEHIND A COLON, the count after it bare, as the review door counts. */
    "Review: {WAITING}": "Do przejrzenia: {WAITING}",

    /* The project list. */
    "A catalog is one folder on disk: its draft, its published revisions and its details.":
      "Katalog to jeden folder na dysku: szkic, opublikowane wersje i szczegóły katalogu.",
    "never published": "jeszcze nie opublikowano",
    "no folder chosen yet": "nie wybrano jeszcze folderu",
    /* Statistics, in place of the line above, and only there. The copywriter. */
    "Statistics counts what team members' desks report through the team. Once the catalog is on a team, the counting period appears here, and the figures with the first answers.":
      "Statystyki zliczają to, co stanowiska członków zespołu przekazują przez zespół. Gdy katalog trafi do zespołu, pojawi się tu okres liczenia, a liczby wraz z pierwszymi danymi od członków zespołu.",
    /* The empty Team screen's second line (board 976, item 8). */
    "Open": "Otwórz",

    "rev {N}": "wersja {N}",
    "Catalogs are kept in {DIR}.": "Katalogi są w\u00a0folderze {DIR}.",

    /* The cards table. */
    "Reply": "Odpowiedź",
    /* The statistics lists head the identifier Id (board 976, item 9). The sheet upper-cases
       every head, so the eye reads ID. The copywriter's brief did not name this word; the
       handoff did, and both languages use the same letters. */
    "Category": "Kategoria",
    "English": "Angielski",
    "Polish": "Polski",
    "Scenario": "Sytuacja",
    "Scenario, in a sentence": "Sytuacja, w zdaniu",
    /* THE KEYWORD BOX AND ITS ONE SENTENCE (board 597). The engine paints no sentence about
       what a bag is for, so there was nothing to borrow from the pin; the label is this seat's
       draft, which the copywriter kept, and the sentence is hers (board 744). */
    "Keywords": "Słowa kluczowe",
    "Keywords are a place for words somebody might search for that the reply's own text does not contain. A word already in the title or the text is found without them.":
      "Tu wpisuje się słowa, którymi ktoś może szukać tej odpowiedzi, a których nie ma w jej tytule ani treści. Słów z tytułu i treści nie trzeba powtarzać.",
    "Who": "Kto",
    "Last edit": "Ostatnia zmiana",
    "full": "pełne",
    "empty": "puste",
    "{N} reply": "{N} odpowiedź",
    "{N} replies": "{N} odpowiedzi",
    "{N} part": "{N} część",
    "{N} parts": "{N} części",
    /* THE AWAITING STATE ON THE CARDS SCREEN (board 544). The language arrives as its CODE
       since board 532 - two capitals, which cannot inflect and need not - so the Polish puts it
       behind the preposition the English puts it behind and neither has a case to get wrong.
       The strip's own sentence is the publish window's, further down this file, rather than a
       second wording of one state. */
    "awaiting {LANG}": "czeka na {LANG}",
    "Show all": "Pokaż wszystkie",

    /* The lint list. */
    "What the checks found": "Co wykazała kontrola",
    "What is wrong": "Co jest nie tak",
    "Error": "Błąd",
    "Warning": "Ostrzeżenie",
    /* THE LIST'S THIRD KIND (board 544). `Czeka` is the third severity's pill beside Błąd and
       Ostrzeżenie, and it is the one word on the segment that filters to it, because the pill
       and the filter item name the same thing and two words for it would be two things. The
       sentence under the table reports the ruling of board 510 - a language nobody has
       written yet is a state - and it is the same sentence the wizard's pane says. */
    "Awaiting": "Czeka",
    "the whole catalog": "cały katalog",

    /* Said in the publish window only when the edition went out and the catalog's own record could not take it; the designer's words. */
    "The catalog's own record could not be updated, so Studio still shows the previous revision and date. Desks receive this one as usual, nothing is lost, and the next publish puts the record right.":
      "Nie udało się zaktualizować zapisu w katalogu, więc Studio nadal pokazuje poprzednią wersję i datę. Stanowiska dostają nową wersję jak zwykle, nic nie zginęło, a następna publikacja poprawi zapis.",
    /* WHAT THE DRAFT IS AWAITING, IN ITS TWO SHAPES (board 538, the copywriter's pass).
       `langName()` hands {LANG} over nominative and capitalised - Angielski, Polski, or an
       unknown code in capitals - so it cannot inflect inside a clause: Polish takes it as a
       label at the head, behind the colon, which is the second of the three shapes this file
       already names for a counted line. The count then falls after a comma as a bare quantity,
       the third shape, where C()'s nominative is right at every number. `na {CARDS}` would read
       well at 3 and at 12 and wrong at 1, since C() hands back `1 karta` and the accusative
       wants `kartę`; that is the frame to refuse if a shorter line is ever wanted. */
    "Awaiting its {LANG} text on {CARDS}.":
      "{LANG}: tekst jeszcze do uzupełnienia, {CARDS}.",
    "Awaiting its {LANG} text.": "{LANG}: tekst jeszcze do uzupełnienia.",
    "Rev": "Wersja",
    "rev {a} becomes rev {b}": "wersja {a} zmieni się na {b}",
    "Revision": "Wersja",
    /* Polish 03, item 9: the label of the note publishing over errors needs. Placeholder Polish
       for the copywriter. */
    "File name": "Nazwa pliku",
    "Cancel": "Anuluj",

    /* THE PRESS, the Publishing window: its words are the designer's placeholders and
       the Polish is the engineer's, written from what each line is for; both are the copywriter's to replace. */
    "Findings": "Uwagi",
    "{A} of {B}": "{A} z {B}",
    /* plant:txrw-rw1-4 stood on the seal's line of the publish window, which is gone; the mark stays until the plant guard has a
       way to retire one. */
    "led by {PERSON}": "prowadzi: {PERSON}",
    /* after a publish to a folder */
    "Revision {REV} is in the folder. Each computer loads it from there by itself, between conversations.":
      "Wersja {REV} jest już w folderze. Każdy komputer sam wczytuje ją stamtąd, między rozmowami.",
    "Revision {REV} is in the folder. Each computer offers it, and its user decides.":
      "Wersja {REV} jest już w folderze. Każdy komputer zaproponuje jej wczytanie, a decyzja należy do użytkownika.",
    "{N} more is named and not admitted yet.": "Oczekujące na przyjęcie: {N}.",
    "{N} more are named and not admitted yet.": "Oczekujące na przyjęcie: {N}.",
    /* The designer's words: a revision that has not left this computer. */
    "Revision {N} is saved, not yet sent.": "Wersja {N} jest zapisana, jeszcze niewysłana.",
    /* The copywriter's words */
    "The folder already held revision {N} of this catalog, newer than the one here, so this one was given a higher number.":
      "W folderze była już wersja {N} tego katalogu, nowsza niż tutaj, więc ta otrzymała wyższy numer.",
    /* The designer's words: a newer revision the team holds, said in the publish window, and its mark in the Archive. */
    "Revision {NEW} cannot be opened on this computer yet, so its changes cannot be brought into this draft for now.":
      "Wersji {NEW} nie można jeszcze otworzyć na tym komputerze, więc jej zmian nie da się na razie przenieść do szkicu.",
    "Published from another computer": "Opublikowano z innego komputera",
    "Revision {N} from this computer was not sent, because the team already had a revision {N} from another computer. Both are in the Archive: this computer's is marked “Not sent to the team”, the other's “Published from another computer”. Publishing the draft makes revision {NEXT} with what the draft holds now, so anything in either revision that is not in the draft will not reach the team. To keep it, restore it from the Archive first.":
      "Wersja {N} z tego komputera nie została wysłana, ponieważ zespół miał już wersję {N} z innego komputera. Obie są w Archiwum: wersja z tego komputera jest oznaczona „Nie wysłano do zespołu”, a wersja z innego „Opublikowano z innego komputera”. Publikacja szkicu utworzy wersję {NEXT} z tym, co szkic zawiera teraz, więc to, czego w nim nie ma, a było w którejś z tych wersji, nie trafi do zespołu. Aby to zachować, należy najpierw przywrócić to z Archiwum.",
    "Not sent to the team": "Nie wysłano do zespołu",
    "The team has another revision": "Zespół ma inną wersję",

    /* ---- THE COPYWRITER'S WORDS, SECOND PASS -------------------------------------------------
       Everything from here to the engine's section is `copywriter-studio-pass-2.md`, landed in
       her own order and word for word, under the rulings of the third meeting (468, 479 and
       run m). Her notes are not repeated here; what IS repeated is any note that would stop a
       later reader from "tidying" a line back into something Polish cannot say, and each of
       those sits beside its own pair. */

    /* The import wizard's rail, its steps and its foot. */
    /* THE FIRST STEP WAS CALLED "Map the columns" UNTIL BOARD 642. It is a cover about the file
       now and the mapping table is one pane of it, so the name is the question the cover asks.
       Przypisz kolumny is kept nowhere: a step name nothing says is a pair nothing can check. */
    "What is in this file": "Co jest w tym pliku",
    "The file": "Plik",
    /* Kept as a pair though the two sides are the same string, so a language wanting another
       order has somewhere to say so. */
    /* And the same for a file the reader found one column in: the rail says what the READER
       found, not the shape of the table derived from it (642). */
    /* Placeholder, polish 04 item 7: the copywriter's to replace. */
    "Next opens once a column holds the text.":
      "Przejście dalej będzie możliwe, gdy któraś kolumna będzie zawierać tekst.",

    /* The wizard's first cover, the columns. */
    /* NO FINITE VERB AFTER THE COUNT: 3 kolumny nie należą against 5 kolumn nie należy, and
       C() gives the nominative only. The count sits after w tym, where nothing agrees with it,
       and the reason follows as its own sentence with to, which does not inflect. */
    /* THE COLUMN COUNT MOVED TO THE READING (642), where it sits behind a label with the row
       count, so this line says only what stays out. A head and a colon, and the quantity last,
       which is the one shape a count can take in a Polish frame. */
    /* Reads is dropped: the cell under this heading is the value itself. */
    "Do not import": "Nie importuj",

    /* THE COVER THAT SHOWS THE FILE (642, variant B). Every count here
       sits behind a label and a colon or after a comma, with nothing agreeing with it: a frame
       cannot inflect, and "3 komórki w kółko" reads for two to four exactly as
       "5 komórek w kółko" reads for five. The two pane names are questions about
       the file rather than labels on a thing, which is why they are nominal in both languages. */
    "What is in it": "Co w nim jest",
    "Title": "Tytuł",
    "Text": "Treść",

    /* THE LINES THAT CLOSE THE FIRST COVER, in its foot (the middle cover went; the owner's ruling). The copywriter's
       words: the languages read, or that none could be read, and the
       duplicates in three forms, each Polish count after a colon. */
    "Languages": "Języki",
    "nothing": "brak",

    /* The wizard's landing cover, what landed. */
    "What came in": "Co trafiło do katalogu",
    "What is left out": "Co zostało poza katalogiem",
    "{USES} of a platform placeholder this catalog has no field for.":
      "{USES} tokena platformy, dla którego ten katalog nie ma pola.",
    /* THE THIRD CHIP ON THE PANE THAT COUNTS THE LINT (board 544). Polish puts the language at
       the head and the count after the colon as a bare quantity, which is the second of the
       three shapes this file names for a counted line and the shape the copywriter wrote the publish
       cover's awaiting sentence in: `C()`'s nominative is right at every number there, and a
       finite verb after it would not be - "3 karty czeka" is wrong where "31 kart czeka" is
       right, so this frame carries no verb at all. */
    /* The count is dropped: Polish wants the genitive after pierwsze z and C() gives the
       nominative. It costs nothing, because {CARDS} is already at the head of this cover. */

    /* The wizard's counted nouns. */
    /* A cell and a repeat, for the cover that shows a column coming round in a cycle (642).
       Raz/razy takes the same word for the few and the many, which is correct and reads like an
       oversight, so the few form is written down with the rest rather than left out. */
    "{N} cell": "{N} komórka",
    "{N} cells": "{N} komórek",
    "{N} time": "{N} raz",
    "{N} times": "{N} razy",
    "{N} row": "{N} wiersz",
    "{N} rows": "{N} wierszy",
    "{N} use": "{N} użycie",
    "{N} uses": "{N} użyć",
    "{N} category": "{N} kategoria",
    "{N} categories": "{N} kategorii",
    "{N} scenario": "{N} sytuacja",
    "{N} scenarios": "{N} sytuacji",
    "{N} field": "{N} pole",
    "{N} fields": "{N} pól",
    "{N} name": "{N} nazwa",
    "{N} names": "{N} nazw",

    /* THE WIZARD'S FIRST STEP ASKS WHERE THE FILE LANDS (board 539, frame G). Przyjmowany
       and odrzucany rather than a past participle: the sentence is about what happens to
       every row, not about one row that has already been decided, and the imperfective
       agrees with wiersz without picking a sex for the reader. */
    "As a new catalog": "Jako nowy katalog",

    /* The review queue's screen. */
    "A file an agent exported, dropped into this folder. Nothing is decided until you decide it.":
      "Plik, który konsultant wyeksportował i zostawił w tym folderze. O każdej zmianie decyduje się tutaj.",
    "File": "Plik",
    "Waiting": "Czeka",
    "Nothing is waiting.": "Nic nie czeka.",
    /* The empty Proposals screen names the folder it watches (board 976). */
    "Watching": "Obserwowany folder",
    /* The Archive's comparison in the interface's words: the copywriter's. */
    "Reply added": "Dodano odpowiedź",
    "Reply removed": "Usunięto odpowiedź",
    "Reply changed": "Zmieniono odpowiedź",
    "Reply moved": "Przeniesiono odpowiedź",
    "Category added": "Dodano kategorię",
    "Category removed": "Usunięto kategorię",
    "Category changed": "Zmieniono kategorię",
    "Scenario added": "Dodano sytuację",
    "Scenario removed": "Usunięto sytuację",
    "Scenario changed": "Zmieniono sytuację",
    "Scenario order changed": "Zmieniono kolejność sytuacji",
    "Order of replies changed": "Zmieniono kolejność odpowiedzi",
    "{N} retired": "wycofane: {N}",
    /* The audit pack's page (src/audit.mjs): the designer's words. */
    "AUDIT PACK":
      "PAKIET AUDYTU",
    "Catalog id {ID}":
      "Identyfikator katalogu: {ID}",
    "READ THIS FIRST":
      "NA POCZĄTEK",
    "WHAT THIS PACK SHOWS":
      "CO TEN PAKIET POKAZUJE",
    "Every reply in this revision of the catalog, and how it came to be there: accepted from a proposal that somebody reviewed, written or imported in Etiuda Studio with no proposal behind it, unchanged since an earlier revision, or unaccounted for, which means this archive does not say.":
      "Każda odpowiedź w tej wersji katalogu i to, jak do niej trafiła: przyjęta z propozycji, którą ktoś przejrzał, napisana lub zaimportowana w Etiudzie Studio bez propozycji, bez zmian od wcześniejszej wersji albo nieudokumentowana, czyli taka, o której archiwum nic nie mówi.",
    "Replies in this revision: {N}":
      "Odpowiedzi w tej wersji: {N}",
    "Accepted from a proposal: {N}":
      "Przyjęte z propozycji: {N}",
    "Written or imported, with no proposal: {N}":
      "Napisane lub zaimportowane, bez propozycji: {N}",
    "Unchanged since an earlier revision: {N}":
      "Bez zmian od wcześniejszej wersji: {N}",
    "of those, accepted in the revision they arrived in: {N}; written or imported there: {M}":
      "w tym przyjęte w wersji, w której się pojawiły: {N}; napisane lub zaimportowane w niej: {M}",
    "Unaccounted for: {N}":
      "Nieudokumentowane: {N}",
    "WHAT THIS PACK DOES NOT SHOW":
      "CZEGO TEN PAKIET NIE POKAZUJE",
    "THE CATALOG'S OWN CHECKS":
      "KONTROLA KATALOGU",
    "content hash":
      "skrót zawartości",
    "recomputed":
      "obliczony ponownie",
    "(the same)":
      "(taki sam)",
    "(DIFFERENT)":
      "(INNY)",
    "signature":
      "podpis",
    "{ALG}, key {KEY}, {STATE}":
      "{ALG}, klucz {KEY}, {STATE}",
    "none: this catalog was published unsigned":
      "brak: katalog opublikowano bez podpisu",
    "The content hash is worked out from the catalog's contents, and Etiuda Desk works it out again when it loads the file. The signature covers the same contents, without the hash itself.":
      "Skrót oblicza się z zawartości katalogu, a Etiuda Desk oblicza go ponownie przy wczytywaniu pliku. Podpis obejmuje tę samą zawartość, bez samego skrótu.",
    "WHAT EACH FILE IS":
      "CO ZAWIERAJĄ PLIKI",
    "This page: what the pack shows, what it does not show, and what each of the other files is.":
      "Ta strona: co pakiet pokazuje, czego nie pokazuje i co zawierają pozostałe pliki.",
    "The published catalog itself, byte for byte as the desks read it. Everything else in this folder is about this file.":
      "Opublikowany katalog, dokładnie taki, jaki czytają stanowiska. Wszystko inne w tym folderze dotyczy tego pliku.",
    "The {ALG} signature of that catalog, as hexadecimal on one line. Checked against the public key below.":
      "Podpis {ALG} tego katalogu, zapisany szesnastkowo w jednym wierszu. Sprawdza się go kluczem publicznym poniżej.",
    "The public half of key {KEY}, as hexadecimal on one line. It is the key this copy of Etiuda Studio signs with; it does not show who holds it.":
      "Publiczna część klucza {KEY}, zapisana szesnastkowo w jednym wierszu. Tym kluczem podpisuje ta Etiuda Studio; nie pokazuje on, kto go posiada.",
    "The public half of key {KEY}, as hexadecimal on one line. It was taken from the published catalog's folder, since this copy of Etiuda Studio now signs with another key; it does not show who holds it.":
      "Publiczna część klucza {KEY}, zapisana szesnastkowo w jednym wierszu. Pochodzi z folderu opublikowanego katalogu, ponieważ ta Etiuda Studio podpisuje teraz innym kluczem; nie pokazuje, kto go posiada.",
    "One row per reply in this revision: how it got here, who decided it, when, and which proposal it came from. Opens in a spreadsheet.":
      "Jeden wiersz na każdą odpowiedź w tej wersji: jak tu trafiła, kto i kiedy zdecydował oraz z której propozycji pochodzi. Otwiera się w arkuszu kalkulacyjnym.",
    "The record the archive kept for this revision: every decision made since the revision before, with the account that made it.":
      "Zapis przechowany w archiwum dla tej wersji: każda decyzja podjęta od poprzedniej wersji, z kontem, które ją podjęło.",
    "What changed against revision {REV}, field by field.":
      "Co zmieniło się względem wersji {REV}, pole po polu.",
    "This is the first published revision of this catalog, so there is nothing to compare it with.":
      "To pierwsza opublikowana wersja tego katalogu, więc nie ma jej z czym porównać.",
    "The catalog file is named catalog-<edition>.json, and its signature has the same name followed by .sig.":
      "Plik katalogu nazywa się catalog-<wersja>.json, a jego podpis ma tę samą nazwę z końcówką .sig.",
    "Published with errors: {NOTE}": "Opublikowano mimo błędów: {NOTE}",
    "Catalog details changed": "Zmieniono szczegóły katalogu",
    "note": "notatka",
    "scenarios": "sytuacje",
    "category": "kategoria",
    "next replies": "kolejne odpowiedzi",
    "text shape": "kształt treści",
    "keywords": "słowa kluczowe",
    "commitment mark": "oznaczenie zobowiązania",
    "always one language": "zawsze jeden język",
    "origin": "pochodzenie",
    "name": "nazwa",
    "wording for a sentence": "forma do zdania",
    "comment action": "czynność do komentarza",
    "icon": "ikona",
    "colour": "kolor",
    "supporting category": "kategoria wspierająca",
    "languages": "języki",
    "comment language": "język komentarzy",
    "role": "rola",
    "greeting": "powitanie",
    "quick facts": "szybkie fakty",
    "variables": "zmienne",
    "compatibility": "zgodność",
    "words search skips": "słowa pomijane w wyszukiwaniu",
    "sample mark": "oznaczenie katalogu przykładowego",
    "other detail": "inny szczegół",
    "yes": "tak",
    "no": "nie",
    /* After a colon the phrase is a label rather than a predicate, so it agrees with nothing;
       the same device as the archive's `Dotąd w archiwum {REVISIONS}.` above. */
    /* Not Zmień, which the publish window already uses as its imperative. */
    "What changes": "Co się zmienia",
    "Accept": "Przyjmij",
    "Reject": "Odrzuć",
    "decided in an earlier review": "rozstrzygnięte już wcześniej",
    "Check first": "Do sprawdzenia",
    "Whose proposal this is": "Czyja to propozycja",
    "This proposal asks for Etiuda Desk {VERSION} or newer, and this Studio works with Etiuda Desk {ENGINE}, so it may not show everything in it. Archiving keeps the proposal whole, and a newer Etiuda Studio shows all of it.":
      "Ta propozycja wymaga Etiudy Desk w wersji {VERSION} lub nowszej, a to Studio współpracuje z Etiudą Desk w wersji {ENGINE}, więc może nie pokazać wszystkiego, co w niej jest. Archiwizacja zachowa propozycję w całości, a nowsza wersja Etiudy Studio pokaże ją całą.",
    "This proposal holds things this Studio cannot show. Archiving keeps it whole.":
      "Ta propozycja zawiera coś, czego to Studio nie potrafi pokazać. Archiwizacja zachowa ją w całości.",
    "Archive anyway?": "Zarchiwizować mimo to?",

    /* THE MARKER PEN (604). "Przeredagowane" is the neuter plural past participle the queue's
       four chips already use, so the column head agrees with nothing and reads the same over a
       count as over a blank; the two sentences on a marked passage are one statement and what
       a click does. */
    "Reworded": "Przeredagowane",
    "{LANG}: joined from separate passages": "{LANG}: złożony z osobnych fragmentów",
    "Check its ending: the text after it went unread":
      "Do sprawdzenia zakończenie: dalszej części pliku nie odczytano",
    "Check its opening: the text before it went unread":
      "Do sprawdzenia początek: wcześniejszej części pliku nie odczytano",
    "Reworded. Press to put the file's own words back.":
      "Przeredagowane. Kliknięcie przywraca słowa z pliku.",
    "The file's own words. Press to put the proposal's back.":
      "Słowa z pliku. Kliknięcie przywraca propozycję.",

    /* THE PANEL AND THE LIST (604, variant F). The panel's head is a statement about the file
       and not a label on a thing, so Polish takes the past tense and the neuter "było", which
       agrees with a passage of any gender and of any length; "plik" and "propozycja" are the
       list's two row heads and are nouns in the nominative, which is what a head behind a colon
       needs and what the sheet uppercases. The two buttons are imperatives in both languages,
       the shape every other control on this screen already has. */
    "The file said": "W pliku było",
    "The proposal said": "W propozycji było",
    "Put it back": "Przywróć",
    "Use the proposal's words": "Użyj słów z propozycji",
    "What was changed": "Co zostało zmienione",
    "the file": "plik",
    "proposed": "propozycja",

    /* THE QUEUE AS THE DESIGNER DREW IT (board 539: the rows frame E, the two doors frame F).
       THE FOUR CHIPS ARE PAST PARTICIPLES IN BOTH LANGUAGES and neuter plural in Polish, so
       each agrees with nothing and reads the same over a card, a tag and a catalog field.
       The English is Added/Changed rather than the frame's New/Change because `Change` is
       already a key of this table and already means Zmień, the publish window's imperative:
       one English word cannot be an imperative on one screen and a noun on another. */
    "Added": "Dodane",
    "Changed": "Zmienione",
    "Moved": "Przeniesione",
    "Removed": "Usunięte",
    "The catalog itself": "Sam katalog",
    "Was, and what it becomes": "Było i będzie",
    /* The head pane's four facts. */
    "Revision ##row": "Wersja",
    "Where it came from": "Skąd pochodzi",
    "another catalog, {ID}": "inny katalog, {ID}",
    "imported from {FILE}": "import z pliku {FILE}",
    /* The copywriter's words, board 956. Beside the file's own line, not in its place. */
    "imported from pasted text": "import z wklejonego tekstu",
    /* THE IMPORT'S OWN NOTES ON THE WIZARD'S COVERS (sense pass 2026-09-22, item 21), and the
       three field words the selects showed as format keys. This seat's Polish, written as
       Polish; the copywriter read it and rewrote three of the notes (board 744). */
    "Identifier": "Identyfikator",
    "Note": "Notatka",
    "More than one column is headed {NAME}, and only the last of them was read. Once each has a name of its own in the file, a second import reads them all.":
      "Więcej niż jedna kolumna ma nagłówek {NAME}, a wczytano tylko ostatnią z nich. Gdy każda dostanie w pliku własną nazwę, ponowny import wczyta je wszystkie.",
    "Column {NAME} was not imported, because its field was not recognised. If it belongs in the catalog, its field can be chosen under Columns.":
      "Kolumny {NAME} nie zaimportowano, bo nie rozpoznano jej pola. Jeśli należy do katalogu, pole można wybrać w części Kolumny.",
    "the column {NAME} is headed {CODE} and reads as {READS}; the header was kept, so either the heading or the content is wrong and only a person can say which":
      "nagłówek kolumny {NAME} wskazuje język {CODE}, ale tekst w niej odczytano jako {READS};"
      + " nagłówek zostaje, więc błędny jest albo on, albo treść, i rozstrzygnąć może tylko"
      + " człowiek",
    /* Boards 779 and 780: import wizard notes (section W-import). Reworded for boards 784 and 785. */
    "Column {COLUMN} was read as “{FIELD}” from the headings beside it, not from its text. If the language is wrong, another can be chosen under Columns.":
      "Kolumnę {COLUMN} odczytano jako „{FIELD}” na podstawie sąsiednich nagłówków, a nie jej tekstu. Jeśli język się nie zgadza, inny można wybrać w części Kolumny.",
    "Columns {COLUMNS} have the same field, “{FIELD}”, which holds only one, so {FIRST} is the one read. Under Columns, each can be given another field or left out.":
      "Kolumny {COLUMNS} mają to samo pole, „{FIELD}”, które mieści tylko jedną, więc odczytano kolumnę {FIRST}. W części Kolumny można każdej wybrać inne pole albo ją pominąć.",
    /* Board 783: cycling file notes (section W-import). Rewritten for board 784. */
    "The file's single column repeats one pattern, so each repeat became a table row, {ROWS} in all. The pattern is clear.":
      "Jedyna kolumna pliku powtarza ten sam wzór, więc każde powtórzenie stało się wierszem tabeli. W sumie: {ROWS}. Wzór jest wyraźny.",
    "The file's single column repeats one pattern, so each repeat became a table row, {ROWS} in all. The pattern is looser in places, so check that each row holds what belongs together.":
      "Jedyna kolumna pliku powtarza ten sam wzór, więc każde powtórzenie stało się wierszem tabeli. W sumie: {ROWS}. Miejscami wzór jest luźniejszy, dlatego warto sprawdzić, czy każdy wiersz zawiera to, co do siebie należy.",
    "The file's single column repeats one pattern, so each repeat became a table row, {ROWS} in all. The pattern is subtle, so check carefully that each row holds what belongs together.":
      "Jedyna kolumna pliku powtarza ten sam wzór, więc każde powtórzenie stało się wierszem tabeli. W sumie: {ROWS}. Wzór jest subtelny, dlatego należy dokładnie sprawdzić, czy każdy wiersz zawiera to, co do siebie należy.",
    /* Boards 784 and 785: seven older import wizard notes (section W-import). */
    "The file has commas, but not the same number on every line, so it was read as one column, not a table.":
      "W pliku są przecinki, ale nie w każdej linii tyle samo, więc odczytano go jako jedną kolumnę, a nie tabelę.",
    "Every row has the same number of fields, but the first row has no name over a column with content, so the file was read as one column, not a table. With a name over every column of content, it is read as a table.":
      "Wiersze pliku mają tyle samo pól, ale w pierwszym wierszu brakuje nazwy nad kolumną z treścią, więc plik odczytano jako jedną kolumnę, a nie tabelę. Gdy każda kolumna z treścią będzie miała nazwę w pierwszym wierszu, plik zostanie odczytany jako tabela.",
    "Some rows have more fields than the heading row, and fields with no heading were not imported: {FIELDS} left out, from {ROWS}.":
      "Część wierszy ma więcej pól niż wiersz nagłówków, a pól bez nagłówka nie zaimportowano. Dotyczy to: {ROWS}. Pominięto: {FIELDS}.",
    "Some fields have no heading, so they were not imported: {FIELDS}. Add a heading in the file and import again.":
      "Część pól nie ma nagłówka, więc ich nie zaimportowano. Pominięto: {FIELDS}. Należy dopisać nagłówek w pliku i zaimportować go ponownie.",
    "Some names appear more than once in the heading row, and of the columns sharing a name only the last was read: {NAMES} repeated, {FIELDS} left out.":
      "Niektóre nazwy powtarzają się w wierszu nagłówków, a spośród kolumn o tej samej nazwie wczytano tylko ostatnią. Dotyczy to: {NAMES}. Pominięto: {FIELDS}.",
    "The last repeat is shorter than the others, as in an export that ends where its content ends, so the last row's missing fields were left empty.":
      "Ostatnie powtórzenie jest krótsze od pozostałych, jak w eksporcie, który kończy się razem z treścią, więc w ostatnim wierszu brakujące pola zostały puste.",
    "The column opens with something that belongs to no repeat, a heading or a title perhaps, so it was left out of the table: {CELLS}.":
      "Na początku kolumny jest coś, co nie należy do żadnego powtórzenia, na przykład nagłówek albo tytuł, więc nie trafiło do tabeli. Pominięto: {CELLS}.",
    "{A} and {B}":
      "{A} i {B}",
    "Text (English)":
      "Treść (angielski)",
    "Text (Polish)":
      "Treść (polski)",
    "Title (English)":
      "Tytuł (angielski)",
    "Title (Polish)":
      "Tytuł (polski)",
    "Note (English)":
      "Notatka (angielski)",
    "Note (Polish)":
      "Notatka (polski)",
    "Categories (English)":
      "Kategorie (angielski)",
    "Categories (Polish)":
      "Kategorie (polski)",
    "Scenarios (English)":
      "Sytuacje (angielski)",
    "Scenarios (Polish)":
      "Sytuacje (polski)",
    "Who (English)":
      "Kto (angielski)",
    "Who (Polish)":
      "Kto (polski)",
    "Identifier (English)":
      "Identyfikator (angielski)",
    "Identifier (Polish)":
      "Identyfikator (polski)",
    "Keywords (English)":
      "Słowa kluczowe (angielski)",
    "Keywords (Polish)":
      "Słowa kluczowe (polski)",
    "{HEAD} ({LANG})":
      "{HEAD} ({LANG})",
    "ask a model to find the replies in the text":
      "poproś model o znalezienie odpowiedzi w tekście",
    "every sheet in this workbook is empty":
      "wszystkie arkusze w tym skoroszycie są puste",
    "not read on a sheet: {WHAT} (parts: {N}). Such content cannot become replies":
      "nie odczytano z arkusza: {WHAT} (części: {N}). Z takiej zawartości nie da się utworzyć odpowiedzi",
    "a drawing or a floating image":
      "rysunek lub obraz pływający",
    "a chart":
      "wykres",
    "an embedded picture":
      "osadzony obraz",
    "a cell comment":
      "komentarz do komórki",
    "a threaded comment":
      "komentarz w wątku",
    "a pivot table":
      "tabela przestawna",
    "an embedded object":
      "osadzony obiekt",
    "the cell {REF} is formatted as a date and was read as the number the file holds, not converted, because a workbook counts its dates from a starting day of its own":
      "komórka {REF} ma format daty i odczytano ją jako liczbę zapisaną w pliku, bez przeliczania, bo skoroszyt liczy daty od własnego dnia początkowego",
    "the cell {REF} holds a formula and no saved result, so it was read as empty. Open the workbook, let it calculate, save it and import again":
      "komórka {REF} zawiera formułę bez zapisanego wyniku, więc odczytano ją jako pustą. Należy otworzyć skoroszyt, poczekać na przeliczenie, zapisać go i zaimportować ponownie",
    "the cell {REF} holds a spreadsheet error and was read as that error's own text":
      "komórka {REF} zawiera błąd arkusza i odczytano ją jako tekst tego błędu",
    "the cell {REF} points at text this workbook does not hold":
      "komórka {REF} wskazuje tekst, którego ten skoroszyt nie zawiera",
    "the sheet has no cell with anything in it":
      "w arkuszu nie ma żadnej komórki z zawartością",
    "hidden rows read on the sheet \"{SHEET}\": {N}. They are in the import":
      "ukryte wiersze odczytane z arkusza \u201E{SHEET}\u201D: {N}. Są w imporcie",
    "the sheet \"{SHEET}\" is hidden, and no visible sheet has anything in its cells, so the import is this sheet's cells":
      "arkusz \u201E{SHEET}\u201D jest ukryty, a w komórkach żadnego widocznego arkusza nic nie ma, więc import pochodzi z komórek tego arkusza",
    "the cell {REF} shows \"{SHOWN}\" and was read as that text, not as the stored number \"{STORED}\"":
      "komórka {REF} pokazuje \u201E{SHOWN}\u201D i odczytano ją jako ten tekst, a nie jako zapisaną liczbę \u201E{STORED}\u201D",
    "the cell {REF} has a number format this import cannot show, so the stored number \"{STORED}\" was kept":
      "komórka {REF} ma format liczby, którego ten import nie odtwarza, więc zachowano zapisaną liczbę \u201E{STORED}\u201D",
    /* Placeholders, polish 04 item 9: the import's notes and the lint's lines as frames
       (src/lint-said.mjs). The copywriter's to replace. */
    "{A}, {B}":
      "{A}, {B}",
    "\"{FROM}\" as \"{TO}\"":
      "\u201E{FROM}\u201D jako \u201E{TO}\u201D",
    ", and the rest: {M}":
      ", pozostałe: {M}",
    " {S}":
      " {S}",
    "with no language named":
      "bez wskazanego języka",
    "the column override names a column the file does not have: \"{H}\"":
      "ręczne przypisanie wskazuje kolumnę, której nie ma w pliku: \u201E{H}\u201D",
    "the column override sends \"{H}\" to \"{F}\", which is no field":
      "ręczne przypisanie kieruje kolumnę \u201E{H}\u201D do pola \u201E{F}\u201D, które nie istnieje",
    "the column override sends \"{H}\" to {F}, which takes one value per language: write {F}.en or {F}.pl":
      "ręczne przypisanie kieruje kolumnę \u201E{H}\u201D do pola {F}, które ma osobną wartość dla każdego języka: należy wpisać {F}.en albo {F}.pl",
    "columns claiming {F}: {N} ({LIST}). Name one in the override table":
      "kolumny przypisane do pola {F}: {N} ({LIST}). Należy wskazać jedną w tabeli przypisań",
    "columns claiming {F}{LANGPART}: {N}. Name one in the override table":
      "kolumny przypisane do pola {F}{LANGPART}: {N}. Należy wskazać jedną w tabeli przypisań",
    "labels renamed by categories.csv beside the file: {N}. {LIST}{MORE}":
      "etykiety zmienione przez plik categories.csv obok pliku: {N}. {LIST}{MORE}",
    "category keys in categories.csv used by no row, so no category was made for them: {N} ({LIST}). An empty category would be visible to customers":
      "klucze kategorii z categories.csv, których nie używa żaden wiersz, więc nie utworzono dla nich kategorii: {N} ({LIST}). Pusta kategoria byłaby widoczna dla klientów",
    "scenario instrumentals declared in intents.csv that no row names: {N} ({LIST}{MORE})":
      "narzędniki sytuacji zadeklarowane w intents.csv, których nie wskazuje żaden wiersz: {N} ({LIST}{MORE})",
    "replies with search keywords: {K} of {C}. Keywords in all: {W}; found nowhere in the reply's own title, text, note or category label: {O}. Only those add anything: every other keyword repeats a word the reply already says, and the reply is found without it. The keywords found only there are content, and content belongs in the reply's text.":
      "odpowiedzi ze słowami kluczowymi: {K} z {C}. Słowa kluczowe łącznie: {W}; niewystępujące w tytule, treści, notatce ani nazwie kategorii odpowiedzi: {O}. Tylko one coś dodają: każde inne słowo kluczowe powtarza słowo, które odpowiedź już zawiera, i odpowiedź znajduje się bez niego. Słowa kluczowe, które są tylko tam, to treść, a treść powinna być w tekście odpowiedzi.",
    "replies with search keywords: {K} of {C}. Keywords in all: {W}; found nowhere in the reply's own title, text, note or category label: {O}. Only those add anything: every other keyword repeats a word the reply already says, and the reply is found without it. Replies whose keywords only repeat the reply, and could be emptied with nothing lost: {R}. The keywords found only there are content, and content belongs in the reply's text.":
      "odpowiedzi ze słowami kluczowymi: {K} z {C}. Słowa kluczowe łącznie: {W}; niewystępujące w tytule, treści, notatce ani nazwie kategorii odpowiedzi: {O}. Tylko one coś dodają: każde inne słowo kluczowe powtarza słowo, które odpowiedź już zawiera, i odpowiedź znajduje się bez niego. Odpowiedzi, których słowa kluczowe tylko powtarzają odpowiedź i można je usunąć bez straty: {R}. Słowa kluczowe, które są tylko tam, to treść, a treść powinna być w tekście odpowiedzi.",
    "replies with no {LANG} text: {N} of {TOTAL}. Only the primary language is required, so the catalog can be published as it is.":
      "odpowiedzi bez treści ({LANG}): {N} z {TOTAL}. Wymagany jest tylko język główny, więc katalog można opublikować w tej postaci.",
    "some {LANG} text is missing: “{SAYS}”. Only the primary language is required, so the catalog can be published as it is.":
      "brakuje części treści ({LANG}): „{SAYS}”. Wymagany jest tylko język główny, więc katalog można opublikować w tej postaci.",
    "the engine reports a language awaiting text under a name this draft does not declare: {LINE}":
      "silnik zgłasza język oczekujący na tekst pod nazwą, której ten szkic nie deklaruje: {LINE}",
    "Read as {ENC}. Check that the accented letters are right.":
      "Odczytano jako {ENC}. Należy sprawdzić, czy litery ze znakami diakrytycznymi są poprawne.",
    "joins proposed by the joining pass and refused, because their pieces are not one unbroken stretch of the file: {N}. Those replies are in the queue as the first pass proposed them":
      "połączenia zaproponowane podczas łączenia i odrzucone, bo ich części nie tworzą jednego ciągłego fragmentu pliku: {N}. Te odpowiedzi są w kolejce w postaci z pierwszego przebiegu",
    "a proposed reply had no title and was given its own first line; proposal {I}":
      "proponowana odpowiedź nie miała tytułu, więc jej tytułem został jej pierwszy wiersz; propozycja {I}",
    "a proposal was refused before it reached the queue: {WHY}{LANGPART}{SPAN}":
      "propozycję odrzucono, zanim trafiła do kolejki: {WHY}{LANGPART}{SPAN}",
    ", span {AT}":
      ", fragment {AT}",
    "it points at no part of the file":
      "nie wskazuje żadnego fragmentu pliku",
    "its text is not in the file":
      "jej tekstu nie ma w pliku",
    "one of its parts is empty":
      "jeden z jej fragmentów jest pusty",
    "the AI service reworded the text, which was not asked for":
      "usługa AI przeredagowała tekst, o co nie proszono",
    "fewer than 40 characters were quoted to mark where the reply starts or ends":
      "do oznaczenia początku lub końca odpowiedzi zacytowano mniej niż 40 znaków",
    "the reply's length was not given":
      "nie podano długości odpowiedzi",
    "it has no text":
      "nie ma tekstu",
    "it has no text ##reply":
      "nie ma treści",
    "a text has no language code":
      "treść nie ma kodu języka",
    "it has two texts in the same language":
      "ma dwie treści w tym samym języku",
    "None of the proposed replies reached Review. Refused: {N}. The first was refused because {WHY}{LANGPART}.":
      "Żadna z proponowanych odpowiedzi nie trafiła do części Do przejrzenia. Odrzucone: {N}. Pierwszą odrzucono, ponieważ {WHY}{LANGPART}.",
    "proposed bodies made of spans that are each in the file but not as one piece, so they join text from more than one place: {N}. The score counts such a body as invented, and a reader should look at them":
      "proponowane treści złożone z fragmentów, z których każdy jest w pliku, ale nie w jednym kawałku, więc łączą tekst z różnych miejsc: {N}. Wynik liczy taką treść jako wymyśloną i należy się im przyjrzeć",
    "two category keys slug to one id; {KEY} was given {ID} so that {TAKEN} stays with the first":
      "dwa klucze kategorii dają ten sam identyfikator; {KEY} dostał {ID}, żeby {TAKEN} został przy pierwszym",
    "replies are filed under the category key {KEY}, which categories.csv does not declare. The category was created and named {KEY}, which it shows until it is renamed":
      "odpowiedzi są przypisane do klucza kategorii {KEY}, którego categories.csv nie deklaruje. Utworzono kategorię o nazwie {KEY}, widoczną pod tą nazwą do czasu jej zmiany",
    "row {ROW} claims the id {TAKEN}, which is taken; it was given {ID} so the file still loads, but two rows asking for one identity is a merge somebody has to make":
      "wiersz {ROW} ma identyfikator {TAKEN}, który jest już zajęty; dostał {ID}, żeby plik dało się wczytać, ale dwa wiersze o jednej tożsamości ktoś musi połączyć",
    "rows whose id is not 3 to 64 of a-z, 0-9 and the hyphen, each given a new one under which every desk files that reply from now on: {N}. The first of them: {FIRST}":
      "wiersze z identyfikatorem spoza 3 do 64 znaków a-z, 0-9 i łącznika, z nowym identyfikatorem, pod którym każde stanowisko będzie odtąd trzymać tę odpowiedź: {N}. Pierwsze z nich: {FIRST}",
    "replies {TWIN} and {OF} share one title in one category, ignoring letter case, accents and punctuation. Both are imported as separate replies and look alike at the desk until one is retitled or the two are merged":
      "odpowiedzi {TWIN} i {OF} mają w jednej kategorii ten sam tytuł, jeśli nie liczyć wielkości liter, znaków diakrytycznych i interpunkcji. Obie zostaną zaimportowane jako osobne odpowiedzi i na stanowisku będą wyglądać podobnie, dopóki jedna nie otrzyma innego tytułu albo obie nie zostaną połączone",
    "reply {TWIN} has the same text as {OF}, ignoring letter case, accents and punctuation. Both are imported as separate replies. If they are one reply, they can be merged":
      "odpowiedź {TWIN} ma ten sam tekst co {OF}, jeśli nie liczyć wielkości liter, znaków diakrytycznych i interpunkcji. Obie zostaną zaimportowane jako osobne odpowiedzi. Jeśli to ta sama odpowiedź, można je połączyć",
    "the platform placeholder {TOKEN} has no engine equivalent and was left in the text exactly as it stands, {USES}; a reply carrying it shows it to the customer":
      "token platformy {TOKEN} nie ma odpowiednika w Etiudzie i został w tekście bez zmian, {USES}; odpowiedź, która go zawiera, pokaże go klientowi",
    "Etiuda's checks: {LINE}":
      "kontrola Etiudy: {LINE}",
    "reply {ID}: no title in {LANG}, the primary language":
      "odpowiedź {ID}: brak tytułu w języku głównym ({LANG})",
    "reply {ID}: no text in {LANG}, the primary language":
      "odpowiedź {ID}: brak treści w języku głównym ({LANG})",
    "reply {ID}: shelf absent":
      "odpowiedź {ID}: brak kategorii",
    "reply {ID}: shelf {SHELF} names no tag":
      "odpowiedź {ID}: kategoria {SHELF} nie istnieje",
    "reply {ID}: shelf {SHELF} is a {KIND}":
      "odpowiedź {ID}: {SHELF} nie jest kategorią ({KIND})",
    "reply {ID}: requests names {TAG}, which is no tag":
      "odpowiedź {ID}: sytuacja {TAG} nie istnieje",
    "reply {ID}: requests names {TAG}, a {KIND}":
      "odpowiedź {ID}: {TAG} nie jest sytuacją ({KIND})",
    "reply {ID}: the id is claimed twice":
      "odpowiedź {ID}: ten identyfikator występuje dwa razy",
    "reply {ID}: bodyShape absent":
      "odpowiedź {ID}: brak kształtu treści",
    "reply {ID}: bodyShape \"{SHAPE}\" is not plain, steps or alts":
      "odpowiedź {ID}: kształt treści \"{SHAPE}\" nie jest żadnym z trzech: plain, steps, alts",
    "reply {ID} ({LANG}): {LINE} is a line in brackets that is not a marker":
      "odpowiedź {ID} ({LANG}): {LINE} to wiersz w nawiasach, który nie jest znacznikiem",
    "reply {ID} ({LANG}): {LINE} labels a step, and only an alternative takes a label":
      "odpowiedź {ID} ({LANG}): {LINE} nadaje etykietę krokowi, a etykietę może mieć tylko wariant",
    "reply {ID} ({LANG}): bodyShape is plain and the text carries {N} marker(s)":
      "odpowiedź {ID} ({LANG}): treść ma kształt zwykły, a zawiera znaczniki: {N}",
    "reply {ID} ({LANG}): bodyShape is {SHAPE} and the text does not open with a marker":
      "odpowiedź {ID} ({LANG}): treść ma kształt {SHAPE}, a nie zaczyna się od znacznika",
    "reply {ID} ({LANG}): bodyShape is {SHAPE} and the text opens with {FIRST}":
      "odpowiedź {ID} ({LANG}): treść ma kształt {SHAPE}, a zaczyna się od {FIRST}",
    "reply {ID} ({LANG}): {N} block(s) against {M} in {PRIMARY}":
      "odpowiedź {ID} ({LANG}): bloki: {N}, a w języku {PRIMARY}: {M}",
    "reply {ID} ({LANG}): {TOKEN} is not a variable the desk fills; the desk fills {NEAR}":
      "odpowiedź {ID} ({LANG}): {TOKEN} nie jest zmienną, którą stanowisko wypełnia; wypełnia {NEAR}",
    "reply {ID} ({LANG}): {TOKEN} is not a variable the desk fills, so the customer would read it as written":
      "odpowiedź {ID} ({LANG}): {TOKEN} nie jest zmienną, którą stanowisko wypełnia, więc klient przeczyta go dosłownie",
    "tag {ID}: the id is claimed twice":
      "{ID}: ten identyfikator występuje dwa razy",
    "scenario {ID}: no name and no wording for a sentence in {LANG}, the primary language":
      "{ID}: brak nazwy i formy do zdania w języku głównym ({LANG})",
    "scenario {N} (\"{CLAUSE}\") has neither form in {CODE}, so {MODE} mode does not show it":
      "sytuacja {N} („{CLAUSE}”) nie ma w języku {CODE} żadnej formy, więc w trybie {MODE} jej nie widać",
    "scenario {N} points at unknown category \"{KEY}\"":
      "sytuacja {N} wskazuje nieznaną kategorię „{KEY}”",
    "\"fav\" is a reserved category key (virtual Favourites)":
      "\"fav\" to zastrzeżony klucz kategorii (wirtualne Ulubione)",
    "Category names": "Nazwy kategorii",
    "No {LANGUAGE} name, so the {BASE} one shows: {KEYS}.":
      "Brak nazwy: {LANGUAGE}. Widać nazwę w języku głównym: {KEYS}.",
    "who: duplicate entry \"{ENTRY}\"":
      "rola „{ENTRY}” występuje dwa razy",
    "{WHO} token in {N} place(s) - the engine no longer resolves it, rename to {ROLE}: {LIST}":
      "token {WHO}, miejsca: {N}; Etiuda już go nie wypełnia, zamiast niego jest {ROLE}: {LIST}",
    "no categories declared":
      "katalog nie ma żadnej kategorii",
    "no replies":
      "katalog nie ma żadnej odpowiedzi",
    /* THE SIXTEEN LINES OF THE FORMAT REVISION (board 834), as frames in src/lint-said.mjs, in the copywriter's Polish; the field names (next, notes, grew.id) are left as written. `{STATE}` is the
       reader's own word, absent or malformed, and the page puts it through the two pairs below before the frame is filled. */
    "absent": "brak",
    "malformed": "błędna wartość",
    "reply {ID}: {FLAG} is {VALUE}, wanted true or absent":
      "odpowiedź {ID}: {FLAG} ma wartość {VALUE}, a może mieć tylko true albo nie występować wcale",
    "reply {ID}: next is not a list":
      "odpowiedź {ID}: pole next nie jest listą",
    "reply {ID}: next[{I}] is not an entry with a to":
      "odpowiedź {ID}: next[{I}] nie jest wpisem z polem to",
    "reply {ID}: next[{I}] names the reply itself":
      "odpowiedź {ID}: next[{I}] wskazuje tę samą odpowiedź",
    "A next reply no longer exists: {TITLE}.": "Kolejna odpowiedź już nie istnieje: {TITLE}.",
    "A reply cannot come next after itself.": "Odpowiedź nie może następować po samej sobie.",
    "A next reply is there twice: {TITLE}.": "Kolejna odpowiedź występuje dwa razy: {TITLE}.",
    "A next reply is there twice.": "Kolejna odpowiedź występuje dwa razy.",
    "A next reply no longer exists.": "Kolejna odpowiedź już nie istnieje.",
    "reply {ID}: next[{I}] names {TO}, which is no reply":
      "odpowiedź {ID}: next[{I}] wskazuje {TO}, a takiej odpowiedzi nie ma",
    "reply {ID}: next[{I}] names {TO} a second time":
      "odpowiedź {ID}: next[{I}] wskazuje {TO} po raz drugi",
    "notes: not a table of text by language":
      "notes: to nie jest tabela tekstów według języków",
    "notes.{CODE}: a language this catalog does not declare":
      "notes.{CODE}: katalog nie deklaruje takiego języka",
    "notes.{CODE}: not text":
      "notes.{CODE}: to nie jest tekst",
    "{FIELD}: not an entry":
      "{FIELD}: to nie jest wpis",
    "grew.id: {STATE}, wanted the id of the catalog it grew from":
      "grew.id: {STATE}; ma tu być identyfikator katalogu, z którego wyrósł ten katalog",
    "grew.rev: {STATE}, wanted the rev it grew from":
      "grew.rev: {STATE}; ma tu być numer wersji, z której wyrósł ten katalog",
    "grew.sha: {STATE}, wanted sha256: and 64 lower-case hex characters":
      "grew.sha: {STATE}; poprawny zapis to sha256: i 64 małe znaki szesnastkowe",
    "desk.id: {STATE}, wanted k- and 16 lower-case hex characters":
      "desk.id: {STATE}; poprawny zapis to k- i 16 małych znaków szesnastkowych",
    "desk.name: not text":
      "desk.name: to nie jest tekst",
    "desk.{PART}: {STATE}, wanted 64 lower-case hex characters":
      "desk.{PART}: {STATE}; poprawny zapis to 64 małe znaki szesnastkowe",
    "facts: {N} line(s) over 100 chars - the panel is white-space:pre and will scroll sideways":
      "szybkie fakty: wiersze dłuższe niż 100 znaków: {N}; panel przewinie się w bok",
    "same title as reply {N} in this category, so at the desk the two are hard to tell apart; one needs a title of its own, or the two can become one reply":
      "ten sam tytuł ma odpowiedź {N} z tej kategorii, więc na stanowisku trudno je od siebie odróżnić; można zmienić tytuł jednej z nich albo połączyć obie w jedną odpowiedź",
    /* A former spelling of a scenario token: in a reply, as a variable's name, and in the live note. */
    "{OLD} is no longer a variable. Write {NEW} in its place.":
      "{OLD} nie jest już zmienną. W jej miejsce należy wpisać {NEW}.",
    "{NAME} was the name of Etiuda's scenario variable, so a team's own variable cannot take it. Choose another name.":
      "{NAME} to dawna nazwa zmiennej sytuacji w Etiudzie, więc własna zmienna zespołu nie może jej nosić. Należy wybrać inną nazwę.",
    "{OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it.":
      "{OLD} nie jest już zmienną. Poza polskim nic jej nie zastępuje, więc należy ją usunąć.",
    "This catalog cannot be published yet, because no desk could open it: a reply is followed by a deleted reply or by itself. Take that connection off in Next replies first.":
      "Tego katalogu nie można jeszcze opublikować, ponieważ nie otworzyłoby go żadne stanowisko: po jednej z\u00a0odpowiedzi następuje odpowiedź usunięta albo ona sama. Najpierw należy usunąć to połączenie w\u00a0części Kolejne odpowiedzi.",
    "This catalog cannot be published yet, because no desk could open it: a reply has the same next reply twice. Take one of the two off in Next replies first.":
      "Tego katalogu nie można jeszcze opublikować, ponieważ nie otworzyłoby go żadne stanowisko: jedna z\u00a0odpowiedzi ma dwa razy tę samą kolejną odpowiedź. Najpierw należy usunąć jedno z\u00a0tych połączeń w\u00a0części Kolejne odpowiedzi.",
    "An old variable cannot be published: Etiuda no longer fills it, so the customer would see it as typed. Correct it in its reply first.":
      "Starej zmiennej nie można opublikować: Etiuda już jej nie wypełnia, więc klient zobaczyłby ją dosłownie. Należy ją najpierw poprawić w odpowiedzi.",
    "An old variable cannot be published: Etiuda no longer fills it, so the customer would see it as typed. Correct it in the variable {VAR} first.":
      "Starej zmiennej nie można opublikować: Etiuda już jej nie wypełnia, więc klient zobaczyłby ją dosłownie. Należy ją najpierw poprawić w zmiennej {VAR}.",
    "{OLD} is no longer a variable. It stands in {VAR}, rule {N}, in {LANG}: write {NEW} there.":
      "{OLD} nie jest już zmienną. Występuje w zmiennej {VAR}, w regule {N} ({LANG}): należy wpisać tam {NEW}.",
    "{OLD} is no longer a variable. It stands in {VAR}, rule {N}, in {LANG}: delete it there.":
      "{OLD} nie jest już zmienną. Występuje w zmiennej {VAR}, w regule {N} ({LANG}): należy ją tam usunąć.",
    "An old variable cannot be published: Etiuda no longer fills it, so the customer would see it as typed. Correct it in the scenario first.":
      "Starej zmiennej nie można opublikować: Etiuda już jej nie wypełnia, więc klient zobaczyłby ją dosłownie. Należy ją najpierw poprawić w sytuacji.",
    "Polish text puts \"{WORDS}\" in front of {TOKEN}, but the instrumental follows z. Write z there, or rephrase the sentence":
      "treść polska ma „{WORDS}” przed {TOKEN}, a narzędnik stoi tu po z. Należy wpisać tam z albo przeredagować zdanie",
    /* Waiting for the pin move past the desk's Words half (row 817); the ruling. */
    "{TOKEN} in the {CODE} body is not a token the desk fills, so it is copied as written":
      "{TOKEN} w treści {CODE} nie jest tokenem, który stanowisko wypełnia, więc zostaje skopiowany dosłownie",
    "reply {N} (\"{TITLE}\"): {WHAT}":
      "odpowiedź {N} („{TITLE}”): {WHAT}",
    "reply {N}: {WHAT}":
      "odpowiedź {N}: {WHAT}",
    "roles.always names a category that does not exist: \"{K}\"":
      "roles.always wskazuje kategorię, która nie istnieje: \u201E{K}\u201D",
    "roles.opener names a category that does not exist: \"{K}\"":
      "roles.opener wskazuje kategorię, która nie istnieje: \u201E{K}\u201D",
    "{NAME} names a category that does not exist: \"{K}\"":
      "{NAME} wskazuje kategorię, która nie istnieje: \u201E{K}\u201D",
    "{NAME}[\"{K}\"] is empty - drop the key instead":
      "{NAME}[\u201E{K}\u201D] jest puste: lepiej usunąć ten klucz",
    "title ({KEY}) is required":
      "tytuł ({KEY}) jest wymagany",
    "{LANG} ({KEY}) is required":
      "język {LANG} ({KEY}) jest wymagany",
    "unknown category \"{C}\"":
      "nieznana kategoria \u201E{C}\u201D",
    "scenario link {X} is out of range (0..{MAX})":
      "powiązanie z sytuacją {X} jest poza zakresem (0..{MAX})",
    "scenario link \"{X}\" is not numeric - fine locally, fragile in a distributed file":
      "powiązanie z sytuacją „{X}” nie jest liczbą; działa lokalnie, ale może zawieść w przekazanym pliku",
    "scenario link {X} is out of range":
      "powiązanie z sytuacją {X} jest poza zakresem",
    "seq without alt does nothing (blocks only split when alt is set)":
      "seq bez alt niczego nie zmienia (bloki dzielą się tylko przy ustawionym alt)",
    "{BASE} {PRIMARY} blocks vs {N} {LANG} blocks - copies at the same index will diverge":
      "bloki {PRIMARY}: {BASE}, a bloki {LANG}: {N}; kopie pod tymi samymi indeksami się rozejdą",
    "intents.{K} length {A} != intents.{PRIMARY} length {N} (engine pads, but alignment is positional - check for a slipped row)":
      "intents.{K} ma długość {A} != intents.{PRIMARY} ma długość {N} (silnik uzupełnia, ale wyrównanie jest pozycyjne - sprawdź przesunięty wiersz)",
    "the {LANG} category names":
      "nazwy kategorii w języku {LANG}",
    "\"fav\" is a key kept for Favourites, so it cannot name a category":
      "\u201Efav\u201D to klucz zarezerwowany dla Ulubionych, więc nie może oznaczać kategorii",
    "{NAME} gives the category \"{K}\" no text: remove that key instead":
      "{NAME} nie podaje żadnego tekstu dla kategorii \u201E{K}\u201D: lepiej usunąć ten klucz",
    "the categories always shown name one that does not exist: \"{K}\"":
      "wśród kategorii wyświetlanych zawsze jest taka, która nie istnieje: \u201E{K}\u201D",
    "the opening category names one that does not exist: \"{K}\"":
      "kategoria otwierająca wskazuje kategorię, która nie istnieje: \u201E{K}\u201D",
    "the title ({KEY}) is required":
      "tytuł ({KEY}) jest wymagany",
    "the {LANG} text ({KEY}) is required":
      "wymagana jest treść ({LANG}, {KEY})",
    "unknown category: \"{C}\"":
      "nieznana kategoria: \u201E{C}\u201D",
    "the scenario link {X} is out of range: the scenarios run from 0 to {MAX}":
      "powiązanie z sytuacją {X} jest poza zakresem: sytuacje mają numery od 0 do {MAX}",
    "the scenario link \"{X}\" is not a number. It works on this computer but can break in a file passed to others":
      "powiązanie z sytuacją „{X}” nie jest liczbą. Działa na tym komputerze, ale w pliku przekazanym innym może przestać działać",
    "the scenario link {X} is out of range":
      "powiązanie z sytuacją {X} jest poza zakresem",
    "Steps without Alternatives do nothing: the blocks split only when the reply has Alternatives":
      "Kroki bez Wariantów niczego nie zmieniają: bloki dzielą się tylko wtedy, gdy odpowiedź ma Warianty",
    "the {PRIMARY} text has blocks: {BASE}, and the {LANG} text: {N}. Copies at the same place will not match":
      "bloki w\u00a0treści ({PRIMARY}): {BASE}, a\u00a0w\u00a0treści ({LANG}): {N}. Kopie na tych samych miejscach nie będą sobie odpowiadać",
    "the team list has the same entry twice: \"{W}\"":
      "lista zespołu zawiera ten sam wpis dwa razy: \u201E{W}\u201D",
    "the scenarios' fields {K} and {PRIMARY} hold different numbers of entries ({A} against {N}). Entries are matched by place, so a slipped row pairs the wrong ones":
      "pola {K} i {PRIMARY} w sytuacjach mają różną liczbę pozycji ({A} wobec {N}). Pozycje są dopasowywane według kolejności, więc przesunięty wiersz łączy niewłaściwe pary",
    "this file is blocks of text of different lengths with blank lines between them, so each block was read as one cell":
      "ten plik to bloki tekstu różnej długości rozdzielone pustymi wierszami, więc każdy blok odczytano jako jedną komórkę",
    "this file is one column with no repeating pattern in it, so it was read as one column: {CELLS}":
      "ten plik to jedna kolumna bez powtarzającego się wzoru, więc wczytano go jako jedną"
      + " kolumnę: {CELLS}",
    /* The native file dialog's two filters (item 20). */
    "Word, spreadsheets, text and exports": "Word, arkusze, pliki tekstowe i eksporty",
    "All files": "Wszystkie pliki",
    "this catalog, from a team member": "ten katalog, od członka zespołu",
    "What it proposes": "Co proponuje",
    "What it is": "Co to jest",
    "Another catalog": "Inny katalog",
    "From a team member": "Od członka zespołu",
    /* F2 (board 900): a file a desk stored while it was on the team; provisional, the copywriter's to replace. */
    "From a team member since removed": "Od członka zespołu, którego już w nim nie ma",
    /* The two doors. Przyjmij wszystkie takes the count after a colon as a bare quantity,
       which is this file's second shape for a counted line: wszystkie would have to agree
       with a noun that is not on the button. */
    /* The aftermath bar. Both counts are labels behind a colon, so neither inflects, and the
       sentence after them carries no counted noun at all. */
    "Undo": "Cofnij",
    /* The queue's own counted nouns. */
    "{N} new reply": "{N} nowa odpowiedź",
    "{N} new replies": "{N} nowych odpowiedzi",
    "{N} label": "{N} etykieta",
    "{N} labels": "{N} etykiet",
    "{N} removal": "{N} usunięcie",
    "{N} removals": "{N} usunięć",
    "{N} catalog field": "{N} pole katalogu",
    "{N} catalog fields": "{N} pól katalogu",
    "{N} change": "{N} zmiana",
    "{N} changes": "{N} zmian",

    /* THE STATISTICS SECTION. The counting period is the lead's standing choice. */
    "Statistics": "Statystyki",
    "Export to Excel…": "Eksportuj do Excela…",
    "Export the statistics": "Eksportuj statystyki",
    "Excel workbook": "Skoroszyt programu Excel",
    "{PROJECT}, statistics {FROM} to {TO}.xlsx": "{PROJECT}, statystyki od {FROM} do {TO}.xlsx",
    "{PROJECT}, statistics.xlsx": "{PROJECT}, statystyki.xlsx",
    "Copies in the period": "Skopiowania w okresie",
    "Copies, {LANG}": "Skopiowania, {LANG}",
    "Searches in the period": "Wyszukiwania w okresie",
    "Times asked": "Ile razy pytano",
    "All replies": "Wszystkie odpowiedzi",
    /* The workbook's row for the copies the total holds beyond the cards ranked by day. */
    "Copies not counted by day (not in the ranking)": "Skopiowania nieliczone według dni (poza rankingiem)",
    "{F} is open in another program. Close it there, then export again.":
      "Plik {F} jest otwarty w innym programie. Należy go tam zamknąć i ponowić eksport.",
    "This computer cannot write in that folder. Choose another, such as Documents, and export again.":
      "Ten komputer nie może zapisywać w tym folderze. Należy wybrać inny, na przykład Dokumenty, i ponowić eksport.",
    /* A label beside a column, capitalised because the English beside it is. */
    "From": "Od",
    "Counting period": "Okres liczenia",
    "Last 30 days": "Ostatnie 30 dni",
    "This month": "Bieżący miesiąc",
    "Counted from {FROM} to {TO}.": "Liczone od {FROM} do {TO}.",
    "Last 7 days": "Ostatnie 7 dni",
    "Last month": "Poprzedni miesiąc",
    "Last 90 days": "Ostatnie 90 dni",
    "Last 12 months": "Ostatnie 12 miesięcy",
    "First day counted": "Pierwszy liczony dzień",
    "Last day counted": "Ostatni liczony dzień",
    "This period reaches back before counting began on {DATE}.": "Ten okres sięga wcześniej niż początek liczenia, {DATE}.",
    "This period reaches back before counting began.": "Ten okres sięga wcześniej niż początek liczenia.",
    /* {N} sits after a colon, so the noun does not inflect. The English builds the noun with C(). */
    /* The desks' folder that cannot be listed: the designer's. The line says the label through {UNKNOWN}, from the label's own key. */

    /* THE STATISTICS PAGE. Nieocenione rather than nieosądzone: the reply is not being judged in the courtroom sense, it is
       being left out of a verdict. NOTHING HERE INFLECTS AFTER A COUNT the frames do not decline: a bare numeral follows a
       colon or a comma. */
    "Too little data": "Za mało danych",
    "Searches that found nothing": "Wyszukiwania bez wyniku",
    "On a newer one": "Na nowszym",
    "Catalog": "Katalog",
    "No team member has answered yet.": "Nikt z zespołu nie przysłał jeszcze danych.",
    /* THE MONTH, IN SENTENCES (board 862): the copywriter's M1 to M21 as
       written. Where her English has one sentence and her Polish two (a single use reads perfective), the second English
       key carries " ##once", which the table strips from the English. Her M16 and M17 give one Polish sentence for two
       English ones, so two keys share it. */

    "once": "raz",
    "The catalog was used {TIMES}, and {USED} of its {ALL} replies at least once.":
      "Z katalogu skorzystano {TIMES}; co najmniej raz użyto {USED} z jego {ALL} odpowiedzi.",
    "The most used reply was {A}, {TIMES_A}, then {B}, {TIMES_B}.":
      "Najczęściej sięgano po odpowiedź {A} ({TIMES_A}), a tuż po niej po odpowiedź {B} ({TIMES_B}).",
    "After {A}, the team went on to {B} {TIMES}, and the catalog does not link them yet.":
      "Po odpowiedzi {A} zespół przechodził dalej do odpowiedzi {B} {TIMES}, choć katalog jeszcze ich nie łączy.",
    "After {A}, the team went on to {B} {TIMES}, and the catalog does not link them yet. ##once":
      "Po odpowiedzi {A} zespół raz przeszedł dalej do odpowiedzi {B}, choć katalog jeszcze ich nie łączy.",
    "After {A}, the team went on to {B} {TIMES}, and they are linked from the next revision.":
      "Po odpowiedzi {A} zespół przechodził dalej do odpowiedzi {B} {TIMES}; od następnej wersji katalog je łączy.",
    "After {A}, the team went on to {B} {TIMES}, and they are linked from the next revision. ##once":
      "Po odpowiedzi {A} zespół raz przeszedł dalej do odpowiedzi {B}; od następnej wersji katalog je łączy.",
    "Show {N} more on the diagram": "Pokaż na diagramie jeszcze {N}",
    "neither of the two computers counted": "na żadnym z 2 policzonych komputerów",
    "none of the {N} computers counted": "na żadnym z {N} policzonych komputerów",
    "One reply was not used by the one computer counted, though it was published before the period began.":
      "Nieużywana na jedynym policzonym komputerze: 1 odpowiedź, opublikowana przed początkiem okresu.",
    "{COUNT} replies were not used by the one computer counted, each published before the period began.":
      "Nieużywane na jedynym policzonym komputerze: {CARDS}, każda opublikowana przed początkiem okresu.",
    "One reply was used by {WHO}, though it was published before the period began.":
      "Nieużywana {WHO}: 1 odpowiedź, opublikowana przed początkiem okresu.",
    "{COUNT} replies were used by {WHO}, each published before the period began.":
      "Nieużywane {WHO}: {CARDS}, każda opublikowana przed początkiem okresu.",
    "How often each team used it.": "Ile razy korzystał z niego każdy zespół.",
    "The catalog was not used.": "Z katalogu nie skorzystano ani razu.",
    "The catalog was used {TIMES}, and its one reply at least once.":
      "Z katalogu skorzystano {TIMES}; co najmniej raz użyto jego jedynej odpowiedzi.",
    "The catalog was used {TIMES}, and its one reply not once.":
      "Z katalogu skorzystano {TIMES}; jego jedynej odpowiedzi nie użyto ani razu.",
    "Every search found something.": "Każde wyszukiwanie coś znalazło.",
    "One search found nothing.": "Wyszukiwania bez wyniku: {MISSES}.",
    "{MISSES} searches found nothing.": "Wyszukiwania bez wyniku: {MISSES}.",
    "The one computer that has reported holds the newest revision, {EDITION}.":
      "Jedyny komputer, który przysłał dane, ma najnowszą wersję, {EDITION}.",
    "The one computer that has reported does not hold the newest revision, {EDITION}.":
      "Jedyny komputer, który przysłał dane, nie ma najnowszej wersji, {EDITION}.",
    "None of the {ALL} computers that have reported holds the newest revision, {EDITION}.":
      "Najnowszej wersji, {EDITION}, nie ma żaden z {ALL} komputerów, które przysłały dane.",
    "{ON} of the {ALL} computers that have reported holds the newest revision, {EDITION}.":
      "Komputery z najnowszą wersją, {EDITION}: {ON} z {ALL}, które przysłały dane.",
    "{ON} of the {ALL} computers that have reported hold the newest revision, {EDITION}. ##few":
      "Komputery z najnowszą wersją, {EDITION}: {ON} z {ALL}, które przysłały dane.",
    "Show it in Replies": "Pokaż ją w Odpowiedziach",
    "Show them in Replies": "Pokaż je w Odpowiedziach",
    "Every search found something. The team was asked most about “{INTENT}”, {TIMES}.":
      "Każde wyszukiwanie coś znalazło. Najczęściej pytano o „{INTENT}”: {TIMES}.",
    "One search found nothing. The team was asked most about “{INTENT}”, {TIMES}.":
      "Wyszukiwania bez wyniku: {MISSES}. Najczęściej pytano o „{INTENT}”: {TIMES}.",
    "{MISSES} searches found nothing. The team was asked most about “{INTENT}”, {TIMES}.":
      "Wyszukiwania bez wyniku: {MISSES}. Najczęściej pytano o „{INTENT}”: {TIMES}.",
    /* One person's figures: the designer's words. */
    "Whole team": "Cały zespół",
    "Whose figures": "Czyje dane",
    "Uses in the period": "Użycia w\u00a0okresie",
    "No figures yet": "Jeszcze bez danych",
    "No figures for this catalog yet.": "Nie ma jeszcze danych o\u00a0korzystaniu z\u00a0tego katalogu.",
    "Only {FROM} to {TO}, as of {DAY}": "Tylko od {FROM} do {TO}, stan z\u00a0{DAY}",
    "After {A}, the next reply was most often {B}, {TIMES}.": "Po odpowiedzi {A} najczęściej następowała odpowiedź {B} ({TIMES}).",
    "Others on the team used one reply that {NAME} did not.": "Inni w\u00a0zespole korzystają z\u00a0jednej odpowiedzi, z\u00a0której {NAME} nie korzysta.",
    "Others on the team used {COUNT} replies that {NAME} did not.": "Inni w\u00a0zespole korzystają z\u00a0{COUNT} odpowiedzi, z\u00a0których {NAME} nie korzysta.",
    "this person": "ta osoba",
    "Every search found something. The most asked about was “{INTENT}”, {TIMES}.":
      "Każde wyszukiwanie coś znalazło. Najczęściej pytano o\u00a0„{INTENT}”: {TIMES}.",
    "One search found nothing. The most asked about was “{INTENT}”, {TIMES}.":
      "Wyszukiwania bez wyniku: {MISSES}. Najczęściej pytano o\u00a0„{INTENT}”: {TIMES}.",
    "{MISSES} searches found nothing. The most asked about was “{INTENT}”, {TIMES}.":
      "Wyszukiwania bez wyniku: {MISSES}. Najczęściej pytano o\u00a0„{INTENT}”: {TIMES}.",
    /* The workbook's sheet of people. */
    "Uses": "Użycia",
    "Replies used": "Użyte odpowiedzi",
    "Searches without result": "Wyszukiwania bez wyniku",
    "This person's figures are no longer available here, so nothing was exported.": "Dane tej osoby nie są już tutaj dostępne, więc niczego nie wyeksportowano.",
    "Every computer holds the newest revision, {EDITION}.":
      "Każdy komputer ma najnowszą wersję, {EDITION}.",
    "{ON} of the {ALL} computers that have reported hold the newest revision, {EDITION}.":
      "Komputery z najnowszą wersją, {EDITION}: {ON} z {ALL}, które przysłały dane.",
    "The one computer holds the newest revision, {EDITION}.":
      "Jedyny komputer ma najnowszą wersję, {EDITION}.",
    "{FROM} to {TO}, {N} computers, as of {TIME}": "{FROM} do {TO}, komputery: {N}, stan z {TIME}",
    "{FROM} to {TO}, 1 computer, as of {TIME}": "{FROM} do {TO}, 1 komputer, stan z {TIME}",
    "Used": "Użyte",
    "Not used": "Nieużywane",
    "On another catalog or none.": "Korzysta z innego katalogu lub z żadnego.",
    "Counted for part of the period, {FROM} to {TO}.": "Dane za część okresu, od {FROM} do {TO}.",
    "Newest": "Najnowsza",
    "Older": "Starsza",
    "Another catalog or none": "Inny katalog lub żaden",
    "Show all: {N}": "Pokaż wszystkie: {N}",
    "Missing from these figures, wholly or in part: {N}": "Brakujące dane, w całości lub w części: {N}",
    "No new figures since {D}.": "Brak nowych danych od {D}.",
    "Counted for a different period.": "Dane liczone za inny okres.",
    "No figures yet.": "Jeszcze bez danych.",
    "The folder cannot be reached just now.": "Folder jest teraz niedostępny.",
    "Contains figures this Studio does not read.": "Zawiera dane, których to Studio nie odczytuje.",
    "From a person removed from the team. When it was sent cannot be confirmed.":
      "Od osoby usuniętej z zespołu. Nie można potwierdzić, kiedy wysłano plik.",
    "Reading the team members' answers.": "Trwa odczyt danych członków zespołu.",
    "The team members' answers are in.": "Wczytano dane członków zespołu.",
    "Replies, with these {CARDS} selected.": "Odpowiedzi; zaznaczone: {N}.",
    "The team's moves from one reply to the next within the period, where the catalog has no link between the two. A link made here goes into the draft, and the team has it from the next revision.":
      "Przejścia zespołu od jednej odpowiedzi do kolejnej w tym okresie, tam gdzie katalog ich nie łączy. Połączenie dodane tutaj trafia do szkicu, a zespół dostanie je z następną wersją.",

    /* The cards table's chip, and the reorder arrows' tooltips (board 479). Wyżej and niżej
       rather than w górę and w dół: the intent moves one place in an order, not a distance. */
    "Duplicate": "Duplikuj",
    "Move up": "Przenieś wyżej",
    "Move down": "Przenieś niżej",

    /* ---- THE ENGINE'S OWN WORDS ---------------------------------------------------------
       Not the copywriter's and not the canvas's: pairs taken verbatim from the pinned engine's
       `src/modules/ui-lang.js`, where each is the word the engine paints on a desk, bar the one
       marked below.
       Checked against the pin with
           grep -o '"New scenario":"[^"]*"' engine/pinned/src/modules/ui-lang.js
       and the same for the other three. They arrived when the Scenarios and Categories sections
       became editable and needed a word for an act the canvas drew no screen for. */
    "New scenario": "Nowa sytuacja",
    "New category": "Nowa kategoria",
    "New reply": "Nowa odpowiedź",
    /* The reply window's fold, the owner's English; its Polish the engine's own pair, as the designer confirms. */
    /* The reply window's other fold, the owner's English and the designer's Polish. */
    /* Studio's own: the desk says Load for opening a catalog and leaves Import to Studio. */
    "A catalog file": "Plik katalogu",
    "It becomes a catalog here, ready to edit and publish.": "Stanie się tu katalogiem, gotowym do edycji i publikacji.",
    "Make it a catalog": "Utwórz z niego katalog",
    "Quick facts": "Szybkie fakty",
    /* The empty Quick facts field's hint (board 976, item 8). One sentence: the drawing's
       second line about capitals was withdrawn with item 1. */
    "What the whole team should have to hand: opening hours, prices, deadlines, who does what.":
      "Co warto mieć pod ręką w całym zespole: godziny otwarcia, ceny, terminy, kto czym się zajmuje.",
    "Delete reply": "Usuń odpowiedź",
    "Delete": "Usuń",
    "Name": "Nazwa",
    /* A scenario's two forms, the second head of its fields in Scenarios and the two lines on one form alone: Studio's own. */
    "In a sentence": "W zdaniu, po „z”",
    "Only the wording for a sentence is filled, so it also stands where the name belongs. Adding the name fixes that.":
      "Wypełniona jest tylko forma do zdania, więc trafi też tam, gdzie powinna stać nazwa. Wystarczy dopisać nazwę.",
    "Only the name is filled, so it also stands inside sentences, where it may read wrongly. Adding the wording for a sentence fixes that.":
      "Wypełniona jest tylko nazwa, więc trafi też do zdań, gdzie po „z” znajdzie się w złym przypadku. Wystarczy dopisać formę do zdania.",
    /* An intent's comment action and a category's look, the heads of their fields (board 1018, piece A): the desk's own
       pairs. The colours keep the engine's own names, which its table leaves untranslated. */
    "In the internal comment": "W komentarzu wewnętrznym",
    /* The column's head, short enough to stand beside the next one. */
    "In the internal comment ##column": "W komentarzu",
    "Icon": "Ikona",
    "Colour": "Kolor",
    "Supporting category": "Kategoria wspierająca",
    /* The scenario and category windows. The two heads are the desk's own pairs, checked with
         grep -o '"Edit scenario":"[^"]*"' engine/pinned/src/modules/ui-lang.js; Saving is the desk's too. Create, the fold's head and the
         foot's two sayings are the copywriter's: the draft is „szkic” wherever Studio names it, and the retry line says
         who tries again, so nobody presses anything. */
    "Edit scenario": "Edytuj sytuację",
    "Edit category": "Edytuj kategorię",
    "Create": "Utwórz",
    "Saved to the draft": "Zapisano w szkicu",
    "Saving": "Zapisywanie",
    "Not saved yet; Studio tries again": "Jeszcze nie zapisano; Studio spróbuje ponownie",
    /* The one button's count of the minimised editors whose entry changed since the last edition: a placeholder for the copywriter. The
       Polish puts the number after the word, so it needs no case. */
    /* The editors' host (board 1018, piece G). The head's controls, the button's names and the category arrows are the desk's own
       pairs, checked with grep -o '"Minimise this editor":"[^"]*"' engine/pinned/src/modules/ui-lang.js and the same for each.
       The intent arrows, the amber dot's name and the Undo bar's two lines are the copywriter's. A window's head
       says Changed of one intent, category or card, all three feminine in Polish, so it is "Changed ##card", „Zmieniona”; the
       list's chip keeps the plural. */
    "Minimise this editor": "Zminimalizuj ten edytor",
    /* Every editor's X: the designer's words. */
    "Close this editor": "Zamknij ten edytor",
    "Bring back the minimised editor": "Przywróć zminimalizowany edytor",
    "Choose an editor": "Wybierz edytor",
    "Its unsaved changes are kept": "Jego niezapisane zmiany są zachowane",
    "Unsaved changes in them are kept": "Niezapisane zmiany w nich są zachowane",
    "Previous category": "Poprzednia kategoria",
    "Next category": "Następna kategoria",
    "Previous scenario": "Poprzednia sytuacja",
    "Next scenario": "Następna sytuacja",
    /* The reply as a window (board 1018, piece H). Edit reply and the reply arrows are the desk's own pairs, checked with
         grep -o '"Edit reply":"[^"]*"' engine/pinned/src/modules/ui-lang.js and the same for each; the shape fold's head is a
         placeholder for the copywriter. */
    "Edit reply": "Edytuj odpowiedź",
    /* The tables' Edit, in a row's menu and the bar of the rows selected: the designer's word. */
    "Edit": "Edytuj",
    /* The bar of Scenarios and Categories, and several of them deleted as one change: the designer's words. */
    "{N} scenario selected": "Zaznaczone sytuacje:\u00a0{N}",
    "{N} scenarios selected": "Zaznaczone sytuacje:\u00a0{N}",
    "Scenarios deleted: {N}": "Usunięte sytuacje: {N}",
    "Categories deleted: {N}": "Usunięte kategorie: {N}",
    "Previous reply": "Poprzednia odpowiedź",
    "Next reply": "Kolejna odpowiedź",
    "Text shape": "Kształt treści",
    /* The card window as the desk's editor: its two folds, the tabs' label, the heads' summaries, the commitment stamp and the green tag
       are the desk's own pairs, checked the same way. */
    "Content": "Zawartość",
    "Advanced": "Zaawansowane",
    "no text yet": "jeszcze bez tekstu",
    "{L} only": "tylko {L}",
    "every scenario": "wszystkie sytuacje",
    "nothing set": "nic nie ustawiono",
    "Commits the firm": "Zobowiązuje firmę",
    /* Its preview bubble's head and a shaped card's line over its replies. */
    "As {NAME} sees it": "Widok klienta: {NAME}",
    /* A box's findings pill, said to a screen reader: their count and the most serious one's severity. */
    "{FINDINGS}, most serious: {PILL}": "{FINDINGS}, najpoważniejszy poziom: {PILL}",
    "{DAY} {TIME} · scenario: {INTENT}": "{DAY}, {TIME} · sytuacja: {INTENT}",
    "{DAY} {TIME}": "{DAY}, {TIME}",
    "{SHAPE}: {SAYS}": "{SHAPE}: {SAYS}",
    "Editor closed": "Edytor zamknięty",
    "Editors closed": "Edytory zamknięte",
    /* A tab kept because one of its editors holds a new entry not yet created: a placeholder for the copywriter. */
    "This catalog stays open while an editor holds a new entry not yet created": "Katalog zostaje otwarty, bo w edytorze jest nowy, jeszcze nieutworzony wpis",
    /* SAVE AND CANCEL: Cancel and Save, a window whose entry was deleted elsewhere, a tab kept for an editor's changes,
       and Studio's own close over unsaved editors, are the designer's words. One English line per kind, as the Polish differs by kind. */
    "Save": "Zapisz",
    "Close Etiuda Studio?": "Zamknąć Etiudę Studio?",
    "Quit Etiuda Studio?": "Zakończyć Etiudę Studio?",
    "Sign out of Etiuda Studio?": "Wylogować się z Etiudy Studio?",
    "Restart Studio to use another account?": "Uruchomić Studio ponownie, aby użyć innego konta?",
    "Restart": "Uruchom ponownie",
    "The passages you put back are still being saved. Click Sign out again to sign out anyway.":
      "Przywrócone fragmenty wciąż się zapisują. Ponowne kliknięcie „Wyloguj się” wyloguje mimo to.",
    "The passages you put back are still being saved. Click Restart again to restart anyway.":
      "Przywrócone fragmenty wciąż się zapisują. Kolejne kliknięcie „Uruchom ponownie” zrestartuje Studio bez czekania na zapis.",
    "Some changes are still being saved, and Studio restarts by itself once they are. Clicking Restart does not wait, and changes not yet saved will be lost.":
      "Niektóre zmiany wciąż się zapisują, a po ich zapisaniu Studio samo uruchomi się ponownie. Kliknięcie „Uruchom ponownie” nie czeka na zapis, a niezapisane zmiany zostaną utracone.",
    "Quit ##button": "Zakończ",
    "Unsaved changes in “{TITLE}” will be lost.": "Niezapisane zmiany w edytorze „{TITLE}” zostaną utracone.",
    "Editors with unsaved changes that will be lost: {N}.": "Edytory z niezapisanymi zmianami, które zostaną utracone: {N}.",
    /* A replace refused because a ticked row no longer holds the text its preview showed. */
    "Nothing was changed, because some of the text has changed since the search. The list now shows the current text. Check what is ticked, then try again.":
      "Nic nie zmieniono, ponieważ od czasu wyszukania część tekstu się zmieniła. Lista pokazuje teraz aktualny tekst. Należy sprawdzić, co jest zaznaczone, i\u00a0spróbować ponownie.",
    "Show the editors": "Pokaż edytory",
    "“{TITLE}” was deleted elsewhere, so its editor was closed. ##reply": "Odpowiedź „{TITLE}” usunięto gdzie indziej, więc jej edytor został zamknięty.",
    "“{TITLE}” was deleted elsewhere, so its title was not changed.": "Odpowiedź „{TITLE}” usunięto gdzie indziej, więc jej tytułu nie zmieniono.",
    "“{TITLE}” was deleted elsewhere, so its editor was closed. ##scenario": "Sytuację „{TITLE}” usunięto gdzie indziej, więc jej edytor został zamknięty.",
    "“{TITLE}” was deleted elsewhere, so its editor was closed. ##category": "Kategorię „{TITLE}” usunięto gdzie indziej, więc jej edytor został zamknięty.",
    "“{TITLE}” was deleted elsewhere, so its editor was closed and its unsaved changes were not kept. ##reply": "Odpowiedź „{TITLE}” usunięto gdzie indziej, więc jej edytor został zamknięty, a niezapisane zmiany nie zostały zachowane.",
    "An editor of this catalog has unsaved changes. Save or cancel them first.": "Edytor tego katalogu ma niezapisane zmiany. Najpierw należy je zapisać albo anulować.",
    "The primary language cannot change until then.": "Do tego czasu nie można zmienić języka głównego.",
    "An editor of this catalog holds a new entry. Create or cancel it first.": "W edytorze tego katalogu jest nowy wpis. Najpierw należy go utworzyć albo anulować.",
    /* The editor's one line where its entry and another writer changed the same field: the desk's own pairs (ui-lang.js), word for word. */
    "This reply changed elsewhere while it was open. Save keeps what is written here; Cancel leaves the change made there.":
      "Ta odpowiedź zmieniła się gdzie indziej, gdy była otwarta. Zapisz zachowa to, co jest tutaj; Anuluj zostawi tamtą zmianę.",
    "This scenario changed elsewhere while it was open. Save keeps what is written here; Cancel leaves the change made there.":
      "Ta sytuacja zmieniła się gdzie indziej, gdy była otwarta. Zapisz zachowa to, co jest tutaj; Anuluj zostawi tamtą zmianę.",
    "This category changed elsewhere while it was open. Save keeps what is written here; Cancel leaves the change made there.":
      "Ta kategoria zmieniła się gdzie indziej, gdy była otwarta. Zapisz zachowa to, co jest tutaj; Anuluj zostawi tamtą zmianę.",
    "Renamed to “{NAME}” on another computer. Enter replaces that name; Esc keeps it.":
      "Na innym komputerze nadano nazwę „{NAME}”. Enter ją zastąpi, Esc ją zachowa.",
    "The file was renamed to “{NAME}” on another computer. Confirm replaces that name; Cancel keeps it.":
      "Na innym komputerze nadano plikowi nazwę „{NAME}”. Potwierdź ją zastąpi, Anuluj ją zachowa.",
    /* A title changed in the list, or a name sent again, over a change another writer made meanwhile; and Quick facts, which has no Save. */
    "“{TITLE}” was also changed elsewhere. The change made here was kept. Undoing it in the list of changes in the Publish window brings the other back, until the next publish.":
      "„{TITLE}” zmieniono także gdzie indziej. Zachowano zmianę wprowadzoną tutaj. Cofnięcie jej na liście zmian w\u00a0oknie publikacji przywraca tamtą, do następnej publikacji.",
    "The same lines were also changed elsewhere, so both texts are kept: first the one typed here, then the other.":
      "Te same wiersze zmieniono także gdzie indziej, więc zachowano oba teksty: najpierw wpisany tutaj, potem drugi.",
    /* A card's own flags, address and language (board 1018, piece B): the desk's own pairs, checked the same way. */
    /* An icon or a colour left to the look a desk works out; the copywriter's, the same brief. */
    "Automatic": "Automatycznie",
    /* The category editor's icons, by name, in the order offered (ui/app.js ICON_NAMES): the designer's words. A key ends " ##icon"
       because Note and Seat already say another Polish elsewhere. */
    "Note ##icon": "Nuta",
    "Two notes ##icon": "Dwie nuty",
    "Sharp ##icon": "Krzyżyk",
    "Flat ##icon": "Bemol",
    "Natural ##icon": "Kasownik",
    "Fermata ##icon": "Fermata",
    "Staff ##icon": "Pięciolinia",
    "Tuning fork ##icon": "Kamerton",
    "Speech bubble ##icon": "Dymek",
    "Shield ##icon": "Tarcza",
    "Pause ##icon": "Pauza",
    "Clock ##icon": "Zegar",
    "Tick ##icon": "Znacznik",
    "Identity card ##icon": "Dowód osobisty",
    "Link ##icon": "Ogniwo",
    "Split ##icon": "Rozwidlenie",
    "Plane ##icon": "Samolot",
    "Back arrow ##icon": "Strzałka wstecz",
    "Payment card ##icon": "Karta płatnicza",
    "Arrow out ##icon": "Strzałka na zewnątrz",
    "Lightning ##icon": "Błyskawica",
    "Document ##icon": "Dokument",
    "Bag ##icon": "Torba",
    "Seat ##icon": "Fotel",
    "Person ##icon": "Osoba",
    "Child ##icon": "Dziecko",
    "Calendar ##icon": "Kalendarz",
    "Ticket ##icon": "Bilet",
    "Wheelchair ##icon": "Wózek inwalidzki",
    "Two circles ##icon": "Dwa koła",
    "Gift ##icon": "Prezent",
    "Lock ##icon": "Kłódka",
    "Key ##icon": "Klucz",
    "Car ##icon": "Samochód",
    "Heart ##icon": "Serce",
    "Sticky note ##icon": "Karteczka",
    "Star ##icon": "Gwiazdka",
    "Cat ##icon": "Kot",
    "Paw ##icon": "Łapa",
    "Fish ##icon": "Ryba",
    "Parcel ##icon": "Paczka",
    "Truck ##icon": "Ciężarówka",
    "Broken ##icon": "Stłuczone",
    "Receipt ##icon": "Paragon",
    "Brush ##icon": "Pędzel",
    "Cup ##icon": "Filiżanka",
    /* The colours a category is offered, the engine's own names (its E_HUE_NAMES), as the editor's dots name them: the designer's words. */
    "Blue": "Niebieski",
    "Orange": "Pomarańczowy",
    "Green": "Zielony",
    "Magenta": "Magenta",
    "Red": "Czerwony",
    "Cyan": "Cyjan",
    "Violet": "Fioletowy",
    "Pink": "Różowy",
    "Export": "Eksportuj",
    /* N14, a catalog's menu: the row, the dialog's title where the file holds edits the team has not received, and the line after the export,
       which says what was written. Placeholders for the copywriter. */
    "Export catalog file…": "Eksportuj plik katalogu…",
    "Export: the file holds edits the team has not received yet": "Eksport: plik zawiera zmiany, których zespół jeszcze nie dostał",
    "Saved the catalog as it stands, which has not been published, to {FILE}.": "Zapisano katalog w obecnym stanie, który nie był jeszcze opublikowany, w pliku {FILE}.",
    "Saved the catalog as it stands, with the edits made since revision {REV} ({EDITION}), to {FILE}.": "Zapisano katalog w obecnym stanie, ze zmianami od wersji {EDITION} (wer.\u00a0{REV}), w pliku {FILE}.",
    "Saved the catalog, as in revision {REV} ({EDITION}), to {FILE}.": "Zapisano katalog w stanie z wersji {EDITION} (wer.\u00a0{REV}) w pliku {FILE}.",
    /* The name of the file type in the export and upgrade dialogs' lists, which the shell wrote
       in English until the page passed it (survey finding 26); the engine's own pair, the name
       its desk gives the same list:
           grep -o '"Etiuda catalog file":"[^"]*"' engine/pinned/src/modules/ui-lang.js */
    "Etiuda catalog file": "Plik katalogu Etiudy",
    /* The wizard's and the review queue's Back button, taken rather than invented (479). */
    "Back": "Wstecz",

    /* THE TOUR'S FURNITURE, EIGHT PAIRS (board 720), from the desk's tour so the two read alike.
       Five are the engine's at the pin, checked with
           grep -o '"Skip tour":"[^"]*"' engine/pinned/src/modules/ui-lang.js
       and the same for Next, Finish, Back and Not now; the count's two, "New here?" and "Show tour"
       are not on the pin (the desk's menu says "Show tour…"), so those three are Studio's own.
       The 30 steps' words below are the designer's, in both languages. */
    "{N} of {OF}": "{N}\u00a0z\u00a0{OF}",
    "Step {N} of {OF}": "Krok\u00a0{N}\u00a0z\u00a0{OF}",
    "Skip tour": "Pomiń przewodnik",
    "Next": "Dalej",
    "Finish": "Zakończ",
    "New here?": "Pierwszy raz tutaj?",
    "Not now": "Nie teraz",
    "Show tour": "Pokaż przewodnik",
    /* A COMPANY PROXY'S QUESTION (ui/proxy-ask.js), the desk's own placeholders for the copywriter, word for word as the pinned
       engine paints them, checked with
           grep -o '"User name":"[^"]*"' engine/pinned/src/modules/ui-lang.js
       and the same for the other three; Not now is above, and Sign in is Account's. */
    "The network proxy asks for a sign-in": "Serwer proxy w sieci prosi o zalogowanie",
    "The proxy asked again, so the user name or password may need another look.": "Serwer proxy zapytał ponownie, więc nazwę użytkownika lub hasło warto sprawdzić jeszcze raz.",
    "User name": "Nazwa użytkownika",
    "Password": "Hasło",
    /* The invite's own sentence, then each step's title and body of the tour. */
    "How one person keeps the wording the whole team sends. The tour can be left at any point.":
      "Jak jedna osoba dba o\u00a0tre\u015b\u0107, kt\u00f3r\u0105 wysy\u0142a ca\u0142y zesp\u00f3\u0142. Przewodnik mo\u017cna przerwa\u0107 w\u00a0ka\u017cdej chwili.",
    "Studio is where one person keeps the replies a whole team sends. This tour shows it on the practice catalog, and changes and publishes nothing there.":
      "W Studiu jedna osoba dba o odpowiedzi, kt\u00f3re wysy\u0142a ca\u0142y zesp\u00f3\u0142. Przewodnik pokazuje to na katalogu do \u0107wicze\u0144, niczego w nim nie zmienia i niczego nie publikuje.",
    "Welcome to Etiuda Studio":
      "Witamy w Etiudzie Studio",
    "Studio is where one person keeps the replies a whole team sends. This tour works on a practice catalog, so nothing here reaches a team.":
      "W Studiu jedna osoba dba o odpowiedzi, które wysyła cały zespół. Przewodnik korzysta z katalogu do ćwiczeń, więc nic stąd nie trafi do zespołu.",
    "Every catalog this Studio holds, with the state of its draft and its findings. Click <b>Open</b> beside {NAME}, the practice catalog: it opens in a tab of its own.":
      "Wszystkie katalogi w tym Studiu, ze stanem szkicu i uwagami. Proszę kliknąć <b>Otwórz</b> przy katalogu {NAME}, czyli katalogu do ćwiczeń: otworzy się w osobnej karcie.",
    "One row for each reply: its title, its category, and a mark for each language it is written in. Click the pencil to open this one.":
      "Każda odpowiedź ma swój wiersz: tytuł, kategorię i znacznik każdego języka, w którym ją napisano. Proszę kliknąć ołówek, aby otworzyć tę odpowiedź.",
    "One reply, every language":
      "Jedna odpowiedź, każdy język",
    "A reply holds its text in each of the catalog's languages, and a team member sends the one the customer writes in. Click the other language.":
      "Odpowiedź ma treść w każdym języku katalogu, a członek zespołu wysyła ją w języku klienta. Proszę kliknąć drugi język.",
    "A greeting for the hour, the customer's name, the agent's name: the desk fills them in as the reply is copied. Click this one to put it into the text.":
      "Powitanie zależne od pory dnia, imię klienta, imię konsultanta: Etiuda Desk wstawia je przy kopiowaniu odpowiedzi. Proszę kliknąć tę zmienną, aby dodać ją do treści.",
    "The reply as a customer would receive it, with the variables filled in. <b>Another customer</b> tries a different name.":
      "Odpowiedź w postaci, w jakiej dostanie ją klient, z wypełnionymi zmiennymi. <b>Inny klient</b> pokazuje ją z innym imieniem.",
    "Alternatives and steps":
      "Warianty i kroki",
    "A reply can be one text, several alternatives to choose from, or steps sent one after another.":
      "Odpowiedź może być jednym tekstem, kilkoma wariantami do wyboru albo krokami wysyłanymi po kolei.",
    "Save or Cancel":
      "Zapisz albo Anuluj",
    "<b>Save</b> keeps the change in the draft, where it can be undone later. <b>Cancel</b> closes the window without it, and Undo still offers it back. Click <b>Save</b>.":
      "<b>Zapisz</b> zachowuje zmianę w szkicu, skąd później można ją wycofać. <b>Anuluj</b> zamyka okno bez niej, a <b>Cofnij</b> nadal pozwala ją odzyskać. Proszę kliknąć <b>Zapisz</b>.",
    "A new reply":
      "Nowa odpowiedź",
    "<b>+</b> opens the same kind of window, empty. A title, a category and a text are enough, and nothing is written until <b>Create</b>.":
      "<b>+</b> otwiera takie samo okno, tylko puste. Wystarczą tytuł, kategoria i treść, a do chwili kliknięcia <b>Utwórz</b> nic nie zostaje zapisane.",
    "Brings in many replies at once, pasted from OneNote, Word or Google Docs, or from a file. Studio splits the text into replies, and they wait in Review.":
      "Wczytuje wiele odpowiedzi naraz: wklejonych z OneNote, Worda lub Dokumentów Google albo z pliku. Studio dzieli tekst na odpowiedzi, które czekają potem w części <b>Do przejrzenia</b>.",
    "Changes a word across reply titles, texts and Quick facts. Every match starts ticked, and any can be unticked first.":
      "Zmienia słowo w tytułach i treściach odpowiedzi oraz w Szybkich faktach. Na początku zaznaczone są wszystkie trafienia; każde można odznaczyć.",
    "A scenario is what the customer came about. Team members pick one, and the replies that answer it come forward. <b>Categories</b>, just below, are where replies are filed. Click <b>Scenarios</b>.":
      "Sytuacja to sprawa, z którą przychodzi klient. Gdy członek zespołu ją wybierze, na początek trafiają pasujące odpowiedzi. <b>Kategorie</b>, tuż poniżej, porządkują odpowiedzi w katalogu. Proszę kliknąć <b>Sytuacje</b>.",
    "Which reply usually follows which. Once a reply is sent, the desk offers the next ones. Click <b>Next replies</b>.":
      "Pokazują, która odpowiedź zwykle następuje po której. Po wysłaniu jednej Etiuda Desk proponuje kolejne. Proszę kliknąć <b>Kolejne odpowiedzi</b>.",
    "The diagram":
      "Diagram",
    "A reply is on the left, and what can follow it is on the right. The plus sign on a reply adds the next one. Click this reply.":
      "Po lewej jest odpowiedź, a\u00a0po prawej to, co może po niej nastąpić. Znak plus przy odpowiedzi dodaje kolejną. Proszę kliknąć tę odpowiedź.",
    "One page the whole team has to hand: opening hours, prices, deadlines, who does what. Click <b>Quick facts</b>.":
      "Jedna strona z tym, co cały zespół chce mieć pod ręką: godziny otwarcia, ceny, terminy, kto czym się zajmuje. Proszę kliknąć <b>Szybkie fakty</b>.",
    "The team's own variables":
      "Własne zmienne zespołu",
    "Beside Etiuda's own, a team can make its own: a name, and rules that choose its words. Click <b>Variables</b>.":
      "Obok zmiennych wbudowanych zespół może mieć własne: nazwę oraz reguły, które dobierają słowa. Proszę kliknąć <b>Zmienne</b>.",
    "The catalog's languages and folder, and its file name and team once it has them. Click <b>Catalog details</b>.":
      "Języki katalogu i jego folder, a także nazwa pliku i zespół, gdy już są. Proszę kliknąć <b>Szczegóły katalogu</b>.",
    "Everything that waits for a decision: changes team members propose, imported replies, a model's drafts, reported replies, and findings, which are what Studio's own checks would put right. Click <b>Review</b>.":
      "Wszystko, co czeka na decyzję: zmiany proponowane przez członków zespołu, odpowiedzi z importu, szkice modelu, zgłoszone odpowiedzi oraz uwagi, czyli to, co Studio radzi poprawić. Proszę kliknąć <b>Do przejrzenia</b>.",
    "A decision":
      "Decyzja",
    "This reply promises the customer something. Marked as a commitment, it shows the team that it binds the firm. Click <b>Mark as a commitment</b>.":
      "Ta odpowiedź coś klientowi obiecuje. Oznaczenie jej jako zobowiązania pokazuje zespołowi, że wiąże ona firmę. Proszę kliknąć <b>Oznacz jako zobowiązanie</b>.",
    "Publish ##tour":
      "Publikacja",
    "Everything so far is a draft that only this Studio sees. Publishing sends it to a team. Click <b>Publish</b> to look; nothing goes out.":
      "Wszystko dotąd jest szkicem, który widać tylko w tym Studiu. Publikacja wysyła go do zespołu. Proszę kliknąć <b>Publikuj</b>, aby zobaczyć okno; nic nie zostanie wysłane.",
    "What would go out":
      "Co zostanie wysłane",
    "Every change not yet published; here, the variable you added. <b>Undo</b> takes out that one change alone. Click <b>Undo</b>.":
      "Wszystkie nieopublikowane zmiany; tutaj dodana zmienna. <b>Cofnij</b> wycofuje tylko tę jedną zmianę. Proszę kliknąć <b>Cofnij</b>.",
    "With a team":
      "Gdy jest zespół",
    "Keeps every published revision, to compare two or bring one back to the draft. It is empty until the first publish. Click <b>Archive</b>.":
      "Przechowuje każdą opublikowaną wersję: dwie można porównać, a wybraną przywrócić do szkicu. Do pierwszej publikacji jest puste. Proszę kliknąć <b>Archiwum</b>.",
    "Once a team uses the catalog: which replies are sent, which never are, and who has the newest revision. Click <b>Statistics</b>.":
      "Gdy zespół korzysta już z katalogu, widać tu, które odpowiedzi są wysyłane, których nie wysyła nikt i kto ma najnowszą wersję. Proszę kliknąć <b>Statystyki</b>.",
    "Shows open catalogs on the left, teams on the right, and a line from each catalog to the team it is published to. A dashed line means edits not yet published. Click <b>Repertoire</b>.":
      "Po lewej są otwarte katalogi, po prawej zespoły, a linia prowadzi od katalogu do zespołu, dla którego go opublikowano. Linia przerywana oznacza nieopublikowane zmiany. Proszę kliknąć <b>Repertuar</b>.",
    "The people who receive a catalog. <b>New team…</b> starts one; <b>Add people…</b> then invites by email address, and admits a colleague who has signed in. Click <b>Team</b>.":
      "Osoby, które otrzymują katalog. <b>Nowy zespół…</b> tworzy zespół; potem <b>Dodaj osoby…</b> zaprasza adresem e-mail i przyjmuje osoby z organizacji, które już się zalogowały. Proszę kliknąć <b>Zespół</b>.",
    "The language, the look, keyboard shortcuts, notifications, teams and licence. It opens in a tab of its own. Click <b>Settings</b>.":
      "Język, wygląd, skróty klawiszowe, powiadomienia, zespoły i licencja. Otwierają się w osobnej karcie. Proszę kliknąć <b>Ustawienia</b>.",
    "The organisation's own AI model":
      "Własny model AI organizacji",
    "Optional. It can split an import, draft a missing language, or draft a reply from a description. Studio shows what would be sent and where, and waits for <b>Send</b>. Click <b>AI service</b>.":
      "Nieobowiązkowy. Może podzielić importowany tekst, przygotować szkic w brakującym języku albo szkic odpowiedzi na podstawie opisu. Studio pokazuje, co i dokąd zostanie wysłane, i czeka na kliknięcie <b>Wyślij</b>. Proszę kliknąć <b>Usługa AI</b>.",
    "Studio's own health: catalogs, the signing key, the connection to Etiuda's servers. The place to look when something is wrong.":
      "Stan samego Studia: katalogi, klucz podpisu, połączenie z serwerami Etiudy. Tu warto zajrzeć, gdy coś nie działa.",
    "Ready for the first catalog":
      "Pora na pierwszy katalog",
    "<b>+</b> makes one. <b>Open a catalog file…</b> in the Repertoire brings in one made elsewhere. <b>Show tour</b> brings this tour back.":
      "<b>+</b> tworzy katalog. <b>Otwórz plik katalogu…</b> w Repertuarze wczytuje katalog przygotowany gdzie indziej. <b>Pokaż przewodnik</b> otwiera ten przewodnik ponownie.",
    "The practice catalog":
      "Katalog do ćwiczeń",
    "The next steps are about this catalog. Click its tab to carry on.":
      "Następne kroki dotyczą tego katalogu. Proszę kliknąć jego kartę, aby iść dalej.",
    "Every catalog this Studio holds, with the state of its draft and its findings. The tour needs the practice catalog. Click <b>Add the practice catalog</b>.":
      "Wszystkie katalogi w tym Studiu, ze stanem szkicu i uwagami. Przewodnik potrzebuje katalogu do ćwiczeń. Proszę kliknąć <b>Dodaj katalog do ćwiczeń</b>.",
    "Add the practice catalog":
      "Dodaj katalog do ćwiczeń",
    "Close the practice catalog":
      "Zamknij katalog do ćwiczeń",

    /* THE SETTINGS COVER IS THE ENGINE'S WORDS ENTIRE, not one of these pairs invented
       here: Studio's Settings holds the same controls the engine's own Settings holds, in the
       same values, so the desk and the manager's program say the same word for the same thing.
       Checked against the pin with
           grep -o '"Interface language":"[^"]*"' engine/pinned/src/modules/ui-lang.js
       and the same for each of the others. The two language names are the engine's practice
       rather than its table - its Interface language control labels each language in that
       language - so "English" and "Polski" are written where they are used and translated
       nowhere. The pair the copywriter wrote in the third pass (board 538) for the model key's row
       went with that row, when it was ruled that Etiuda's own code calls no
       model; "Later" (Później) was the row's value and went with it. "Appearance" (Wygląd) was the
       theme row's heading until Settings became one cover of four rows (b0e5883), and went in
       board 858, the last pair no source named. */
    "Settings": "Ustawienia",
    "Catalog details": "Szczegóły katalogu",
    /* THE SETTINGS TAB (board 965, S1): the copywriter's rows (rows
       0, 1, 3 to 7, 10, 12, 14, 15, 17, 18, 20 to 23, 80 and 81), landed as she wrote them in both languages. "Settings" (row 9) is the
       pair above. "Library folder" replaces "Catalogs" as the folder row's name, renamed with the Library (row 80). The
       ledes of Keyboard shortcuts and Notifications are said by the section table already and painted once those
       sections hold a row. */
    "General": "Ogólne",
    "Appearance": "Wygląd",
    "Keyboard shortcuts": "Skróty klawiszowe",
    "Notifications": "Powiadomienia",
    "Teams and licence": "Zespoły i licencja",
    "Data and defaults": "Dane i ustawienia domyślne",
    "About": "O programie",
    "Search settings": "Szukaj w ustawieniach",
    "No setting matches this search.": "Żadne ustawienie nie pasuje do tego wyszukiwania.",
    /* All settings page (taken verbatim from the engine's `src/modules/ui-lang.js`):
           grep -o '"All settings":"[^"]*"' engine/pinned/src/modules/ui-lang.js
           grep -o '"Opens this section alone":"[^"]*"' engine/pinned/src/modules/ui-lang.js */
    "All settings": "Wszystkie ustawienia",
    "Opens this section alone": "Otwiera tylko tę sekcję",
    /* The page's lede, the copywriter's: the desk's sentence with Studio's name. */
    "Every setting Studio has, on one page.": "Wszystkie ustawienia Studia na jednej stronie.",
    /* THE KEYBOARD SHORTCUTS TAB (board 965, S4): the copywriter's page note (row 100), word for word in both languages. "Rename" and "Maintenance panel" are existing pairs. */

    /* Keyboard shortcuts rebinding (board 965, S4b), borrowed from engine ui-lang.js */
    "Reset shortcuts": "Przywróć skróty",
    "Shortcuts reset": "Przywrócono domyślne skróty",
    "Click, then press the new combination": "Po kliknięciu należy nacisnąć nową kombinację klawiszy",
    "Press the new shortcut (Esc to cancel, Ctrl+Backspace for the default)": "Oczekiwanie na nowy skrót (Esc anuluje, Ctrl+Backspace przywraca domyślny)",
    "Press keys…": "Czeka na klawisze…",
    "Saved {KEY}": "Zapisano {KEY}",
    "{KEY} is fixed and keeps its own meaning": "{KEY} to klawisz stały i zachowuje swoje znaczenie",
    /* Shortcut recording refusal for field keys (board 965, S4b). */
    "{KEY} is needed for typing, so it cannot be a shortcut, and nothing was changed. An F key, or a combination with Ctrl or Alt, will do.":
      "{KEY} jest potrzebny do pisania, więc nie może być skrótem, i nic nie zmieniono. Można wybrać klawisz F albo połączenie z Ctrl lub Alt.",
    "This key is needed for typing, so it cannot be a shortcut, and nothing was changed. An F key, or a combination with Ctrl or Alt, will do.":
      "Ten klawisz jest potrzebny do pisania, więc nie może być skrótem, i nic nie zmieniono. Można wybrać klawisz F albo połączenie z Ctrl lub Alt.",
    /* The copywriter's words for the shortcuts registry (board 965, S4), 2026-11-09 04:51 and 04:52, word for word. */
    "Rename what is focused, where it stands": "Zmienia nazwę zaznaczonego elementu w miejscu",
    "Open the Maintenance tab: readings about this computer, and its recovery tools": "Otwiera kartę Konserwacja: odczyty tego komputera i narzędzia naprawcze",
    "Open the Administration tab: the licence, its teams and its seats": "Otwiera kartę Administracja: licencja, jej zespoły i miejsca",
    "Go to the Overview: this Studio at a glance": "Przechodzi do Przeglądu: to Studio w skrócie",
    "Find and replace text across the catalog": "Wyszukuje i zamienia tekst w całym katalogu",
    "Take back what was just done, while its Undo button is on screen": "Cofa to, co właśnie zrobiono, dopóki na ekranie jest przycisk Cofnij",
    "Next tab": "Następna karta",
    "Switch to the next tab, round to the first after the last": "Przełącza na następną kartę, a po ostatniej wraca do pierwszej",
    "Previous tab": "Poprzednia karta",
    "Switch to the previous tab, round to the last after the first": "Przełącza na poprzednią kartę, a po pierwszej wraca do ostatniej",
    "Close tab": "Zamknij kartę",
    "Close the tab in front": "Zamyka kartę na wierzchu",
    "Next finding": "Następna uwaga",
    "Go to the next finding in the catalog": "Przechodzi do następnej uwagi w katalogu",
    "Explain a variable": "Objaśnij zmienną",
    "Show what the variable at the caret fills, with an example": "Pokazuje, co wypełnia zmienna przy kursorze, wraz z przykładem",
    "Move next reply up": "Przesuń kolejną odpowiedź wyżej",
    "Move the focused one of Next replies up the list": "Przesuwa zaznaczoną odpowiedź wyżej na liście kolejnych odpowiedzi",
    "Move next reply down": "Przesuń kolejną odpowiedź niżej",
    "Move the focused one of Next replies down the list": "Przesuwa zaznaczoną odpowiedź niżej na liście kolejnych odpowiedzi",
    "Remove next reply": "Usuń kolejną odpowiedź",
    "Take the focused reply off Next replies; the reply itself stays": "Zdejmuje zaznaczoną odpowiedź z listy kolejnych odpowiedzi; sama odpowiedź zostaje",
    "Add a reply after the selected one": "Dodaj odpowiedź po wybranej",
    "In Next replies: find the reply that comes after the selected one": "W\u00a0kolejnych odpowiedziach: otwiera wyszukiwanie odpowiedzi, która nastąpi po wybranej",
    "Add a reply before the selected one": "Dodaj odpowiedź przed wybraną",
    "In Next replies: find the reply that comes before the selected one": "W\u00a0kolejnych odpowiedziach: otwiera wyszukiwanie odpowiedzi, która nastąpi przed wybraną",
    "Move the selected reply": "Przenieś wybraną odpowiedź",
    "In Next replies: pick up the selected reply, with what follows it": "W\u00a0kolejnych odpowiedziach: przygotowuje wybraną odpowiedź do przeniesienia, z\u00a0dalszym ciągiem",
    "Place the reply being moved": "Wstaw przenoszoną odpowiedź",
    "In Next replies: place it after the selected reply": "W\u00a0kolejnych odpowiedziach: wstawia ją po wybranej",
    "Whole diagram or full size": "Cały diagram albo pełny rozmiar",
    "In Next replies: show the whole diagram, and again to return to full size": "W\u00a0kolejnych odpowiedziach: pokazuje cały diagram, a\u00a0naciśnięty ponownie przywraca pełny rozmiar",
    "Zoom in on the diagram": "Powiększ diagram",
    "In Next replies: make the diagram larger": "W\u00a0kolejnych odpowiedziach: powiększa diagram",
    "Zoom out of the diagram": "Pomniejsz diagram",
    "In Next replies: make the diagram smaller": "W\u00a0kolejnych odpowiedziach: pomniejsza diagram",
    "Zoom in": "Powiększ",
    "Ctrl with the mouse wheel also changes the size.": "Rozmiar zmienia też Ctrl z kółkiem myszy.",
    "Zoom out": "Pomniejsz",
    "Default size": "Rozmiar domyślny",
    "Returns everything to the default size.": "Przywraca domyślny rozmiar wszystkich elementów.",
    /* The passphrase meter's three lines, ui/strength.js's SAID. */
    "Strength: weak": "Hasło: słabe",
    "Strength: fair": "Hasło: średnie",
    "Strength: strong": "Hasło: silne",
    "Editor: previous": "Edytor: poprzedni",
    "In an editor: open the one before it": "W edytorze: otwiera poprzednią pozycję",
    "Editor: next": "Edytor: następny",
    "In an editor: open the one after it": "W edytorze: otwiera następną pozycję",
    "Editor: previous language": "Edytor: poprzedni język",
    "In an editor: the language tab before this one": "W edytorze: poprzedni język",
    "Editor: next language": "Edytor: następny język",
    "In an editor: the language tab after this one": "W edytorze: następny język",
    "Editor: save": "Edytor: zapisz",
    "In an editor: press Save or Create": "W edytorze: naciska Zapisz lub Utwórz",
    "The language, the catalogs folder, and how Studio starts and closes.": "Język, folder katalogów oraz sposób uruchamiania i zamykania Studia.",
    "How Studio looks and moves.": "Wygląd i animacje Studia.",
    "Every shortcut, and how to change it.": "Wszystkie skróty i sposób ich zmiany.",
    "What the app tells you, also while its window is closed.": "O czym program powiadamia, także gdy jego okno jest zamknięte.",
    "This Studio's teams and its licence.": "Zespoły i licencja tego Studia.",
    "Default settings, and what Studio keeps on this computer.": "Ustawienia domyślne i dane przechowywane przez Studio na tym komputerze.",
    "The version and the licence.": "Wersja i licencja.",
    "A catalog's name, folder and languages are in its Catalog details.": "Nazwa, folder i języki katalogu są w Szczegółach katalogu.",
    "Catalogs folder": "Folder katalogów",
    "Where new catalogs are made.": "Tu powstają nowe katalogi.",
    /* THE MAINTENANCE TAB (board 967, S2): the copywriter's rows (rows 95, 97, 116 to 124, 130, 131, 134, 135, 137 to 155, 162 to 164), landed as she wrote them in both languages.
       "Library" and "Signing key" (rows 133, 136) are existing pairs. */
    "Maintenance panel": "Panel konserwacji",
    "Maintenance": "Konserwacja",
    "Etiuda Studio Maintenance Report": "Etiuda Studio: raport z Konserwacji",
    "Health": "Stan",
    "present": "jest",
    "(maximised)": "(zmaksymalizowane)",
    "supported": "obsługiwane",
    "Computer details and recovery tools.": "Dane komputera i narzędzia naprawcze.",
    "Studio and display": "Studio i ekran",
    "Catalogs and teams": "Katalogi i zespoły",
    "Storage": "Pamięć",
    "What runs Etiuda Studio here, and what the screen offers it.": "Co uruchamia tu Etiudę Studio i co daje jej ekran.",
    "The catalogs this Studio holds, and its teams.": "Katalogi, które ma to Studio, i jego zespoły.",
    "Where Studio keeps its data on this computer.": "Gdzie Studio przechowuje swoje dane na tym komputerze.",
    "Display": "Ekran",
    "Starts": "Uruchomienia",
    "Copy the report: counts and environment only, never your content": "Skopiuj raport: tylko liczby i dane o środowisku, nigdy treść odpowiedzi",
    "Readings": "Odczyty",
    "Done": "Gotowe",
    "Last start": "Ostatnie uruchomienie",
    "Last crash": "Ostatnia awaria",
    "not recorded": "nierejestrowane",
    "reachable": "osiągalne",
    "out of reach": "nieosiągalne",
    "catalogs: {N} · folder present": "katalogi: {N} · folder jest",
    "catalogs: {N} · folder missing": "katalogi: {N} · brak folderu",
    "Etiuda's servers ##tile": "Serwery Etiudy",
    "team members": "członkowie zespołu",
    "Background work": "Praca w tle",
    "running": "działa",
    "stopped": "zatrzymana",
    "catalogs folder": "folder katalogów",
    "data folder": "folder danych",
    "open catalogs": "otwarte katalogi",
    "teams": "zespoły",
    "engine": "silnik",
    "spelling": "pisownia",
    "window": "okno",
    "notifications": "powiadomienia",
    "local memory used": "użyta pamięć lokalna",
    "Copy report": "Kopiuj raport",
    "Re-read the catalogs": "Wczytaj katalogi ponownie",
    "Reads every catalog's folder again, as at a start.": "Odczytuje foldery wszystkich katalogów od nowa, jak przy uruchomieniu.",
    "Re-read": "Wczytaj ponownie",
    /* RESET STUDIO IN MAINTENANCE (section 3): */
    "Reset Etiuda Studio": "Zresetuj Etiudę Studio",
    "Returns Studio to a fresh install, keeping the licence, the teams and the catalog folders. To restore only the settings, use Reset defaults in Settings.":
      "Przywraca Studio do stanu po świeżej instalacji, zachowując licencję, zespoły i foldery katalogów. Aby przywrócić same ustawienia, wystarczy użyć opcji Przywróć domyślne w Ustawieniach.",
    "Reset Studio?": "Zresetować Studio?",
    "Reset defaults?": "Przywrócić ustawienia domyślne?",
    "Studio's settings, caches, open tabs, waiting imports and local history are removed. Catalog folders are kept and found again in Catalogs.":
      "Ustawienia, pamięć podręczna, otwarte karty, oczekujące importy i lokalna historia Studia zostaną usunięte. Foldery katalogów zostaną zachowane i ponownie odnalezione w części Katalogi.",
    "This cannot be undone.": "Tego nie można cofnąć.",
    "Type RESET to confirm.": "Aby potwierdzić, należy wpisać RESET.",
    "Studio is starting again as freshly installed.": "Studio uruchamia się ponownie jak po świeżej instalacji.",
    "The reset of Etiuda Studio did not finish. Could not be removed, perhaps in use by another program or an open folder: {PATH}.":
      "Reset Etiudy Studio nie został dokończony. Nie udało się usunąć elementów, których być może używa inny program albo otwarty folder: {PATH}.",
    "Trying again finishes it once they are closed; stopping it keeps Studio as it is now.":
      "Ponowna próba dokończy reset po ich zamknięciu; przerwanie zostawi Studio w obecnym stanie.",
    "Try again": "Spróbuj ponownie",
    "The account was not changed: another program is using a file in Studio's folder. Close that program, then try again.": "Konto nie zostało zmienione: inny program używa pliku w\u00a0folderze Studia. Należy zamknąć ten program i\u00a0spróbować ponownie.",
    "The sign-in was not completed: another program is using a file in Studio's folder. Close that program, then try again.": "Logowanie nie zostało ukończone: inny program używa pliku w\u00a0folderze Studia. Należy zamknąć ten program i\u00a0spróbować ponownie.",
    /* Several people of a team at once: the question of a removal, how it ended, and what became of each person an act took. */
    "Remove {N} from the team?": "Usunąć z\u00a0zespołu ({N})?",
    "Removed from the team: {N}.": "Usunięto z\u00a0zespołu: {N}.",
    "The removal ({N}) waits until Studio is connected and up to date, and then applies by itself.": "Usunięcie ({N}) czeka, aż Studio będzie połączone i\u00a0aktualne, a\u00a0potem nastąpi samo.",
    "They leave the team on all their computers in it at once. Computers leaving: {C}.": "Opuszczają zespół jednocześnie na wszystkich swoich komputerach w\u00a0nim. Odchodzące komputery: {C}.",
    "Keeping their seat on the licence: {K}. They leave this team only, and return to it by joining again or by being admitted.": "Miejsce w\u00a0licencji zachowują: {K}. Te osoby opuszczają tylko ten zespół i\u00a0wracają do niego po ponownym dołączeniu albo przyjęciu.",
    "Seats that become available on the licence: {L}.": "Miejsca, które zwolnią się w\u00a0licencji: {L}.",
    "Admitted": "Przyjęto",
    "Declined": "Odrzucono",
    "Withdrawn": "Wycofano",
    "Not admitted: no seat is free": "Nie przyjęto: brak wolnego miejsca",
    /* What an administrator changed in a leader's team, done by the leader's Studio: the bubble and the people's rows; the copywriter's words. */
    "{TEAM}'s people changed": "Zmieniono skład zespołu {TEAM}",
    "{ADMIN}'s changes are done.": "Zmiany wykonane (zlecenie: {ADMIN}).",
    "Admitted: {NAMES}.": "Przyjęto: {NAMES}.",
    "Taken off: {NAMES}.": "Usunięto z\u00a0zespołu: {NAMES}.",
    "{NAME} could not be let in": "Nie przyjęto: {NAME}",
    "Added to {TEAM} by {ADMIN}, and no seat is free.": "Dodanie do zespołu {TEAM} (zlecenie: {ADMIN}) czeka, bo brak wolnego miejsca.",
    /* Someone who joined another team on its leader's invitation, told to the leader of the team left. */
    "{PERSON} moved to {NEW}, invited by {NEWLEAD}.": "{PERSON}: przejście do zespołu {NEW} na zaproszenie (prowadzi: {NEWLEAD}).",
    "{PERSON} moved to {NEWLEAD}'s team by invitation.": "{PERSON}: przejście na zaproszenie do zespołu, który prowadzi {NEWLEAD}.",
    /* A new team whose leader has no name on record, and one with neither. */
    "{PERSON} moved to {NEW} by invitation.": "{PERSON}: przejście na zaproszenie do zespołu {NEW}.",
    "{PERSON} moved to another team by invitation.": "{PERSON}: przejście na zaproszenie do innego zespołu.",
    "{PERSON} moved to another team.": "{PERSON}: przejście do innego zespołu.",
    "Moved {DATE}": "Przeniesiono {DATE}",
    /* Someone who left the team on their own desk, told to its leader. */
    "{PERSON} left the team.": "{PERSON}: odejście z\u00a0zespołu.",
    "Left {DATE}": "Odejście: {DATE}",
    "to {NEW}": "do zespołu {NEW}",
    "to another team": "do innego zespołu",
    "to {NEWLEAD}'s team": "do zespołu, który prowadzi {NEWLEAD}",
    "Admitted {DATE}": "Przyjęto {DATE}",
    "added by {ADMIN}": "dodano (zmiana: {ADMIN})",
    "Taken off {DATE}": "Usunięto z\u00a0zespołu {DATE}",
    "by {ADMIN}": "zmiana: {ADMIN}",
    "Not done: Etiuda's servers did not answer": "Nie wykonano: serwery Etiudy nie odpowiedziały",
    "Not done: this person is no longer on the licence": "Nie wykonano: tej osoby nie ma już w\u00a0licencji",
    "Not done: this person is already a co-administrator": "Nie wykonano: ta osoba pełni już rolę współadministratora",
    "Not done: the team has no active leader": "Nie wykonano: zespół nie ma aktywnego lidera",
    "Not done: the account signed in here is not a team leader with a seat": "Nie wykonano: zalogowane konto nie jest liderem zespołu z\u00a0miejscem w\u00a0licencji",
    "This catalog has no team, so nobody is waiting to join. Give it a team on the Team page first.": "Ten katalog nie ma zespołu, więc nikt nie czeka na dołączenie. Najpierw należy przypisać mu zespół na stronie Zespół.",
    "Not done: this computer must sign in again": "Nie wykonano: na tym komputerze należy zalogować się ponownie",
    "Not done: no one is signed in to Studio": "Nie wykonano: w\u00a0Studiu nikt nie jest zalogowany",
    "Not done: this computer cannot sign for the team": "Nie wykonano: ten komputer nie może podpisywać w\u00a0imieniu zespołu",
    "Not done: seats follow the roles the IT department assigns": "Nie wykonano: miejsca wynikają z\u00a0ról przydzielanych przez dział IT",
    "Not done: too many tries in the last hour; try again later": "Nie wykonano: zbyt wiele prób w\u00a0ostatniej godzinie; należy spróbować później",
    "Not done: this computer's clock is wrong; correct it, then try again": "Nie wykonano: zegar tego komputera wskazuje zły czas; należy go poprawić i\u00a0spróbować ponownie",
    "Not done: the licence service did not accept this": "Nie wykonano: usługa licencji tego nie przyjęła",
    "Admitted: {N}. Not admitted: {M}.": "Przyjęto: {N}. Nie przyjęto: {M}.",
    "Declined: {N}.": "Odrzucono: {N}.",
    "Withdrawn: {N}.": "Wycofano: {N}.",
    "Stop the reset": "Przerwij reset",
    "unavailable": "niedostępne",
    "Light": "Jasny",
    "Dark": "Ciemny",
    "System": "Systemowy",
    "System follows this computer's setting.":
      "Systemowy: zgodnie z ustawieniem tego komputera.",
    "Interface language": "Język interfejsu",
    /* THE SETTINGS S3 WORDS (board 965): rows 41, 42, 78, 79, 82, 83, 88 to 94, 113, 115. */
    "Animations": "Animacje",
    "Size": "Rozmiar",
    "The size of everything in Etiuda Studio.": "Rozmiar wszystkich elementów Etiudy Studio.",
    "Reset": "Przywróć",
    "The publish map, the opening and the turning mark. Off when the system asks for reduced motion.":
      "Mapa publikacji, otwarcie i obracający się znak. Wyłączone, gdy system prosi o ograniczenie ruchu.",
    "Density": "Gęstość",
    "Comfortable": "Wygodna",
    "Compact": "Zwarta",
    "How tall the rows are in tables and lists.": "Wysokość wierszy w tabelach i na listach.",
    "Reset defaults": "Przywróć domyślne",
    "Defaults restored": "Przywrócono domyślne",
    "Restores every setting to its default and clears open catalog tabs, keyboard shortcuts and the tour.":
      "Przywraca domyślne ustawienia oraz czyści otwarte karty katalogów, skróty klawiszowe i przewodnik.",
    "Starting and closing": "Uruchamianie i zamykanie",
    "Start with Windows": "Uruchamiaj razem z systemem Windows",
    "Etiuda Studio starts in the tray when this Windows account signs in.": "Etiuda Studio uruchamia się w zasobniku po zalogowaniu do tego konta Windows.",
    "Start on signing in": "Uruchamiaj po zalogowaniu",
    "Etiuda Studio opens each time this account signs in to the desktop.": "Etiuda Studio otwiera się przy każdym logowaniu na to konto.",
    "When the window closes": "Po zamknięciu okna",
    "Stay in the tray": "Zostaje w zasobniku",
    "Show a notice at the first close": "Informuj przy pierwszym zamknięciu",
    "After each start, a bubble over the tray icon shows that Etiuda Studio is still running. Don't show again in the bubble turns this off.": "Po każdym uruchomieniu dymek nad ikoną w zasobniku informuje, że Etiuda Studio nadal działa. Przycisk Nie pokazuj więcej w dymku wyłącza tę opcję.",
    "Quit": "Kończy działanie",
    "In the tray, Studio still receives proposals and requests to join.": "W zasobniku Studio nadal odbiera propozycje i prośby o dołączenie.",
    "Recent catalogs": "Ostatnie katalogi",
    "Open Etiuda Studio": "Otwórz Etiudę Studio",
    "Notifications: on": "Powiadomienia: wł.",
    "Notifications: off": "Powiadomienia: wył.",
    "Quit Etiuda Studio": "Zakończ Etiudę Studio",
    "Etiuda Studio keeps running in the tray": "Etiuda Studio działa dalej w zasobniku",
    "Proposals and requests to join still arrive. The tray icon quits it, and Settings, under General, changes this.": "Propozycje i prośby o dołączenie wciąż docierają. Program zamyka się z ikony w zasobniku, a to zachowanie zmienia się w Ustawieniach, w części Ogólne.",
    "Notifications from Etiuda Studio, also while its window is closed.": "Powiadomienia od Etiudy Studio, także gdy okno programu jest zamknięte.",
    "Tell me when": "Powiadamiaj, gdy",
    "A team member sends a proposal": "Członek zespołu wysyła propozycję",
    "Someone requests to join a team": "Ktoś prosi o dołączenie do zespołu",
    "Proposals waiting: {N}": "Czekające propozycje: {N}",
    "Requests to join waiting: {N}": "Czekające prośby o dołączenie: {N}",
    "Etiuda Studio: waiting: {N}": "Etiuda Studio: czeka: {N}",
    "{NAME} sent a proposal": "Propozycja od członka zespołu: {NAME}",
    "A team member sent a proposal": "Nowa propozycja od członka zespołu",
    "{NAME} requests to join {TEAM}": "Prośba o dołączenie do zespołu {TEAM}: {NAME}",
    "It waits on the Team page.": "Czeka na stronie Zespół.",
    /* THE SIGNING KEY'S TWO WORDS ARE NOT THE COPYWRITER'S YET (board 605). The engine
       paints nothing about signing, so there was nothing to borrow and nothing to wait for
       without leaving the row half in English on a Polish desk; they are written here by the
       engineer seat and are the copywriter's to confirm or replace. "Klucz podpisu" is the key the
       signature is made with rather than a key that is itself signed; the empty state follows the engine's own impersonal form
       ("nie wybrano jeszcze folderu"), with utworzono because a key is made rather than chosen. */
    "Signing key": "Klucz podpisu",
    "Change folder…": "Zmień folder…",
    "Close": "Zamknij",
    /* The tour's row (board 720): the copywriter's two pairs, the desk having no resuming form. */
    "Continue the tour ({N} of {OF})": "Wróć do przewodnika (krok {N} z {OF})",

    /* ---- THE MENU, THE ABOUT AND THE STATUS BAR (S1, S2 at S3's size, F3)
     *
     * The copywriter's landed as written in both languages
     * and in her row order: M for the Menu's list, A for the About, B for the bar along the window's
     * foot. The Menu's version badge, the About's number and dates, the project's name and folder
     * are data and have no pair; "Etiuda Studio" at the About's head is the brand and has none either.
     */
    "Settings…": "Ustawienia…",
    "Show tour…": "Pokaż przewodnik…",
    "About Etiuda Studio": "O Etiudzie Studio",
    "Version": "Wersja",
    "Publishes for": "Zgodność",
    "Etiuda Desk {ENGINE} and later": "Etiuda Desk od wersji {ENGINE}",
    "Every revision this Studio publishes opens on a desk running that version or a newer one.":
      "Każda wersja z tego Studia otworzy się na stanowisku z tą Etiudą Desk lub nowszą.",
    "Etiuda End-User Licence Agreement": "Umowa licencyjna Etiudy",
    "Each person has a licence of their own, which covers Etiuda Desk and Etiuda Studio. Studio works while the licence is paid for and for fourteen days after. Once it has ended, each catalog's draft can still be saved as a file.":
      "Każda osoba ma własną licencję, która obejmuje programy Etiuda Desk i\u00a0Etiuda Studio. Studio działa w\u00a0opłaconym okresie i\u00a0przez czternaście dni po nim. Po wygaśnięciu licencji szkic każdego katalogu można nadal zapisać jako plik.",
    "Source": "Kod źródłowy",
    "Etiuda Source-Available Licence 1.0": "Etiuda Source-Available Licence 1.0",
    "Governs the published source of Etiuda, on which Studio is built.":
      "Obejmuje opublikowany kod źródłowy Etiudy, na którym zbudowane jest Studio.",
    /* The trademark notice, the About's credit after the copyright, in the words: registration
       changes this pair and its one call in ui/app.js, and tests/licence.mjs holds the installer's
       texts to it. */
    "Etiuda is a trademark of Max Gwiazda.": "Etiuda jest znakiem towarowym Maksa Gwiazdy.",
    /* The signature at the opening: the two words before the © are bolded, the year is the clock's, and the licence keeps its English name. */
    "Created by Max Gwiazda © {YEAR}": "Autorstwa Maksa Gwiazdy © {YEAR}",
    /* The licensor line, between the notice and the maker; a no-break space holds NIP to its number. */
    "Licensor: Stardust Maxim Gwiazda, NIP\u00a05242711262, Poland.":
      "Licencjodawca: Stardust Maxim Gwiazda, NIP\u00a05242711262, Polska.",
    /* The maker line; "Stardust" in it becomes the link, in either language. */
    "Made by Stardust.": "Etiuda Studio. Tworzy je Stardust.",
    "draft saved": "szkic zapisany",
    "changes waiting to be written to the folder": "zmiany czekają na zapis w folderze",
    "a change was not saved": "nie udało się zapisać zmiany",
    "published rev {REV}": "wersja\u00a0{REV} opublikowana",
    "rev {REV} being sent": "wersja\u00a0{REV} w trakcie wysyłania",
    "rev {REV} saved, not yet sent": "wersja\u00a0{REV} zapisana, jeszcze niewysłana",
    "Catalog folder: {FOLDER}": "Folder katalogu: {FOLDER}",
    /* The maximise button's name, the desk's words; "Restore" is the card's own word, and the same. */
    "Maximise": "Maksymalizuj",

    /* ---- THE PROJECT'S OWN SETTINGS, AND THE LANGUAGES IT DECLARES (board 579) ---------------
     *
     * A DIFFERENT SCREEN FROM THE ONE ABOVE AND THE WORDS ARE NOT SHARED. The rows above are
     * this MACHINE's settings, behind the band's Menu button; these are the CATALOG's, in the
     * rail, and they travel with the folder to any machine. "Settings" is the one word both use
     * and it is the same word in both senses.
     *
     * WRITTEN BY THE ENGINEER SEAT AND THE COPYWRITER'S TO CONFIRM, as the signing key's two
     * words above were: a screen left half in English on a Polish desk is worse than a pair she
     * may want to replace, and `tests/polish.mjs` would keep every other word on this screen in
     * English until the last of them arrived.
     * A LANGUAGE IN A FRAME sits behind a colon, since a language's name would have to inflect anywhere else.
     */
    "Primary": "Główny",
    "No text yet: {LIST}": "Bez treści: {LIST}",
    "Text to be removed: {LIST}.": "Treść do usunięcia: {LIST}.",
    "It has no text yet.": "Nie ma jeszcze treści.",
    "Make {LANG} the primary language?": "Ustawić jako główny: {LANG}?",
    "No team receives this catalog.": "Żaden zespół nie otrzymuje tego katalogu.",
    "A code, as en and pl are. A name is needed only if Studio does not know the code.":
      "Kod, na przykład en lub pl. Nazwa jest potrzebna tylko wtedy, gdy Studio nie zna kodu.",
    "Remove": "Usuń",
    "Add a language": "Dodaj język",
    "Add": "Dodaj",
    "Code": "Kod",
    /* The New catalog page as a page of rows (the designer's words, both languages). */
    "Languages ##catalog": "Języki katalogu",
    "Every reply must carry this one. A reply with no text in another language shows this one on the desk instead of a gap.":
      "Każda odpowiedź musi mieć treść w tym języku. Odpowiedź bez treści w innym języku stanowisko pokazuje w tym języku, zamiast zostawiać puste miejsce.",
    "Remove {LANG} and its text?":
      "Usunąć język {LANG} wraz z tekstem?",
    /* words: placeholder */
    "Pinned replies": "Przypięte odpowiedzi",
    "This catalog has no other copy of it.":
      "Ten katalog nie ma innej kopii tego tekstu.",
    "Published revisions keep the text they were published with.":
      "Opublikowane wersje zachowują treść, z którą je opublikowano.",
    "The removal can be undone from the list of changes in the Publish window, until the next publish.":
      "Usunięcie można cofnąć na liście zmian w oknie publikacji, do następnej publikacji.",
    "Every reply must carry the primary language. Without text in this one: {CARDS}.":
      "Każda odpowiedź musi mieć treść w języku głównym. Bez treści w tym języku: {CARDS}.",
    "Make it the primary": "Ustaw jako główny",
    "Catalog name": "Nazwa katalogu",
    "Catalog folder": "Folder katalogu",
    "The draft, its archive, and the inbox an agent drops a file into.":
      "Szkic, jego archiwum i skrzynka, do której konsultant wrzuca plik.",
    "Open the folder": "Otwórz ten folder",
    "Change file name": "Zmień nazwę pliku",
    "What every desk lists it as. A new name keeps what each desk has made its own.":
      "Tak katalog nazywa się na każdym stanowisku. Nowa nazwa zachowuje to, co każde stanowisko"
      + " dostosowało u siebie.",
    "The published file takes this name at once, without a publish.":
      "Opublikowany plik przyjmie tę nazwę od razu, bez publikacji.",
    "Last published": "Ostatnia publikacja",
    "never": "nigdy",
    "The language of comments": "Język komentarzy",

    /* What the shell says when something does not work. Lower case in both, because both are
       set into a sentence. */
    "the reply was not saved": "nie udało się zapisać odpowiedzi",
    "that folder did not open": "nie udało się otworzyć tego folderu",

    /* ---- THE REFUSALS, AS A CLASS ------------------------------------------------------------
     *
     * Board 523, from `copywriter-studio-pass-2.md` section 4, under the ruling of 479 that
     * the refusals join the pass with the plural written by count. Forty-one frames, each the
     * key its own `refuse()` call in `src/*.mjs` or `shell/main.js` was given; `tests/polish.mjs`
     * section 7 scans those calls against these keys, so a refusal added later either brings its
     * Polish or is kept out of the class deliberately.
     *
     * EVERY ONE OF THEM IS IN ONE OF THREE SHAPES, because `C()` gives the nominative and Polish
     * can put a counted phrase nowhere else: the count at the head as the subject, the count
     * behind a colon where the words before it are a label and agree with nothing, or the count
     * after a comma as a bare statement of quantity. None takes a finite verb after a count.
     *
     * THE REFUSAL IS LOWER CASE AND SET INTO A SENTENCE, as the shell paints it inside a dashed
     * box; the three that open with the name of the thing refused keep their capital because the
     * name is a proper noun the person typed.
     *
     * WHAT IS NOT HERE IS NOT AN OVERSIGHT. A sentence that can only come from a command line,
     * and a sentence reporting a fault in this program rather than in what a person did, both
     * stay English and stay out of the class: `src/refusal.mjs` says why at length.
     */

    /* The project and its folder. */
    "{DIR} holds no catalog: a catalog folder holds project.json, or the one draft an import wrote":
      "w folderze {DIR} nie ma katalogu; folder katalogu zawiera project.json albo jeden plik <id>.draft.json zapisany przy imporcie",
    "no catalog in {DIR}": "w folderze {DIR} nie ma katalogu",
    "a catalog needs a name": "katalog musi mieć nazwę",
    /* The five a person meets when they declare a language (board 579). The removal puts its
       counts behind a colon as a bare statement of quantity, which is the second of the three
       shapes above; nothing in it takes a finite verb after a count. */
    "A language code is two or three letters.": "Kod języka ma dwie lub trzy litery.",
    "The catalog already has this language.": "Ten język już jest w\u00a0katalogu.",
    "a catalog speaks at least one language, and none was declared":
      "katalog musi mieć co najmniej jeden język, a nie podano żadnego",
    "{CODE} is the only language this catalog declares, and a catalog speaks at least one":
      "{CODE} to jedyny język tego katalogu, a katalog musi mieć co najmniej jeden",
    /* words: placeholder. "Cards pinned to it" is new; the rest of each sentence is unchanged. */
    "removing {CODE} discards its text and nothing else holds a copy: {CARDS}, {INTENTS}, {CATS}. Replies pinned to it: {PINS}. Ask again to remove it.":
      "usunięcie {CODE} oznacza utratę jego tekstu, którego nigdzie indziej nie ma: {CARDS}, {INTENTS}, {CATS}. Odpowiedzi przypięte do niego: {PINS}. Ponowne kliknięcie usunie ten język.",
    "removing {CODE} discards its text from the draft: {CARDS}, {INTENTS}, {CATS}. Replies pinned to it: {PINS}. Published revisions keep the text they were published with, and the removal can be undone from the list of changes in the Publish window, until the next publish. Ask again to remove it.":
      "usunięcie {CODE} usuwa jego tekst ze szkicu: {CARDS}, {INTENTS}, {CATS}. Odpowiedzi przypięte do niego: {PINS}. Opublikowane wersje zachowują treść, z którą je opublikowano, a usunięcie można cofnąć na liście zmian w oknie publikacji, do następnej publikacji. Ponowne kliknięcie usunie ten język.",
    "every reply must carry the primary language, and some have no {CODE} text: {CARDS}. Ask again to make it the primary.":
      "każda odpowiedź musi mieć treść w języku głównym. Bez treści {CODE}: {CARDS}. Ponowne kliknięcie ustawi ten język jako główny.",
    "there is already a folder at {DIR}": "pod ścieżką {DIR} jest już folder",
    /* The copywriter's words */
    "{FILE} in the folder moved on to revision {REV} while this one was being made, so nothing was written there. Publishing again goes out above it.":
      "W czasie przygotowywania tej wersji w folderze pojawiła się wersja {REV} pliku {FILE}, więc nic tam nie zapisano. Ponowna publikacja otrzyma wyższy numer.",
    "Another copy of Studio is writing {FILE} just now, so nothing was published. Try again in a moment.":
      "Inna kopia Studia zapisuje teraz plik {FILE}, więc niczego nie opublikowano. Należy spróbować ponownie za chwilę.",
    /* The copywriter's words */
    "The team's key changed while this revision was being made, so nothing was written over {FILE}. The next publish seals it under the team's current key.":
      "W czasie przygotowywania tej wersji zmienił się klucz zespołu, więc nic nie zapisano w miejsce pliku {FILE}. Następna publikacja zapieczętuje wersję bieżącym kluczem zespołu.",
    "{FOLDER} already holds {FILE}, which is another catalog's file, so nothing was published. Under another file name this one can go out.":
      "W folderze {FOLDER} jest już plik {FILE}, czyli plik innego katalogu, więc nic nie zostało opublikowane. Pod inną nazwą pliku ten katalog może zostać opublikowany.",
    "{FOLDER} already holds {FILE}, which is this catalog's file under another name, so nothing was published. Choosing {FILE} under Change file name in Catalog details, or taking that file away, lets the next publish go out.":
      "W folderze {FOLDER} jest już plik {FILE}, czyli plik tego samego katalogu pod inną nazwą, więc nic nie zostało opublikowane. Wybranie nazwy {FILE} w ustawieniu Zmień nazwę pliku albo usunięcie tego pliku pozwoli opublikować katalog następnym razem.",
    /* The same refusal for a project that has never been published (board 831): no Settings row
       exists yet, so the sentence points at the cover's File name. */
    "{FOLDER} already holds {FILE}, which is this catalog's file under another name, so nothing was published. Putting {FILE} back as the file name on this screen, or taking that file out of the folder, lets the publish go out.":
      "W folderze {FOLDER} jest już plik {FILE}, czyli plik tego samego katalogu pod inną nazwą, więc nic nie opublikowano. Publikacja się uda, jeśli na tym ekranie wpisze się nazwę pliku {FILE} albo zabierze ten plik z folderu.",
    /* A catalog's latest edition brought into a team's place (src/publish.mjs carryEdition), meeting another catalog under
       the same file name (board 962 stage 5). */
    "{FILE} in the team's place is another catalog's file, or a file this Studio cannot open, so it was left as it is and nothing was written. Under another file name, this catalog can go there.":
      "Plik {FILE} w miejscu zespołu należy do innego katalogu albo to plik, którego to Studio nie potrafi otworzyć, więc pozostawiono go bez zmian i nic nie zapisano. Pod inną nazwą pliku ten katalog może tam trafić.",
    /* A catalog taken off a team: shell/main.js, src/studio.mjs leaveTeam, src/publish.mjs. */
    "{FOLDER} is the place of a sealed team, and this catalog is not one of its catalogs, so it was not published there in the clear. Nothing was written.": "Folder {FOLDER} należy do zapieczętowanego zespołu, a ten katalog nie jest jednym z jego katalogów, więc nie opublikowano go tam jawnie. Nic nie zapisano.",
    "The team file in {FOLDER} is not the team this Studio leads, so the catalog was not taken off it. Nothing was changed.": "Plik zespołu w folderze {FOLDER} nie należy do zespołu, który prowadzi to Studio, więc nie odłączono od niego katalogu. Nic nie zmieniono.",
    "A move or a handover of this team is under way, so no catalog can be taken off it until that ends. Nothing was changed.": "Trwa przeniesienie lub przekazanie tego zespołu, więc dopóki się nie zakończy, nie można odłączyć od niego żadnego katalogu. Nic nie zmieniono.",
    "The team's licence has ended, so no catalog can be taken off the team until it is renewed. Nothing was changed.": "Licencja zespołu wygasła, więc dopóki nie zostanie odnowiona, nie można odłączyć od zespołu żadnego katalogu. Nic nie zmieniono.",
    "The team's licence is being renewed. The catalog can be removed from the team once it completes.": "Trwa odnawianie licencji zespołu. Katalog będzie można odłączyć od zespołu po jego zakończeniu.",
    "This Studio does not lead that team as a sealed one, so no catalog was taken off it. Nothing was changed.": "To Studio nie prowadzi tego zespołu jako zapieczętowanego, więc nie odłączono od niego żadnego katalogu. Nic nie zmieniono.",
    "This catalog is on no team, so there is no team to take it off. Nothing was changed.": "Ten katalog nie należy do żadnego zespołu, więc nie ma go od czego odłączyć. Nic nie zmieniono.",
    "Publishing cannot be set to Plain for a team with more than one catalog. Nothing was changed.": "W zespole z więcej niż jednym katalogiem Publikowania nie można ustawić na Jawne. Nic nie zmieniono.",
    "The name could not be saved, and the folder could not be restored. The catalog is now in {NOW} and was in {WAS}. Open it there, or move the folder back manually.":
      "Nie udało się zapisać nazwy ani przywrócić folderu. Katalog jest teraz w folderze {NOW}, a był w {WAS}. Można otworzyć go w obecnym miejscu albo ręcznie przenieść folder z powrotem.",
    "The name could not be recorded, and the file could not be put back either: the catalog file now lies in {FOLDER} as {NOW}, and its record still says {WAS}. Choosing {NOW} under Change file name repairs the record, and until then a publish is refused.":
      "Nie udało się zapisać nazwy, a pliku nie udało się też przywrócić: plik katalogu leży teraz w folderze {FOLDER} jako {NOW}, a jego zapis nadal podaje {WAS}. Wybranie nazwy {NOW} w ustawieniu Zmień nazwę pliku naprawia zapis, a do tego czasu publikowanie jest odrzucane.",
    "{FOLDER} already holds a file named {FILE}, so the catalog keeps {NAME}. Any name not yet in that folder will do.":
      "W folderze {FOLDER} jest już plik {FILE}, więc katalog zachowuje nazwę {NAME}. Wystarczy"
      + " nazwa, której w tym folderze jeszcze nie ma.",
    "{FILE} in {FOLDER} is another catalog's file, so it stays where it is and this catalog's file keeps its name.":
      "Plik {FILE} w folderze {FOLDER} należy do innego katalogu, więc zostaje na miejscu, a plik tego katalogu zachowuje swoją nazwę.",
    "{TEXT} leaves no letter from a to z or digit for a file name":
      "Z {TEXT} nie zostaje dla nazwy pliku żadna litera od a do z ani cyfra",
    /* Moved 2026-11-26 with the folder a person chose: the sentence loses its tail, which sent the reader to a folder control that is gone and promised the rename after it. A placeholder for the copywriter. */
    "The team reads this catalog from {DIR}, which is inside the catalog's own folder, so renaming it would move that folder out of its reach.":
      "Zespół czyta ten katalog z folderu {DIR}, który leży w folderze samego katalogu, więc zmiana nazwy przeniosłaby go poza jego zasięg.",
    "there is already a folder at {DIR}, and Studio never writes over a catalog that is already there":
      "w miejscu {DIR} jest już folder, a Studio nigdy nie zapisuje niczego na istniejącym katalogu",
    "This catalog is already in Studio at {DIR}, so it comes in as a second copy under the name above.":
      "Ten katalog jest już w Studiu, w folderze {DIR}, więc trafi tu jako druga kopia pod nazwą podaną wyżej.",
    "{FILE} is a table rather than a catalog file: Import into this catalog, in any open catalog, reads tables and can make one a new catalog":
      "{FILE} to tabela, a nie plik katalogu: tabele czyta Importuj do katalogu, dostępne w każdym otwartym katalogu, i może też zrobić z tabeli nowy katalog",
    "{FILE} could not be read as a catalog file, perhaps because it is damaged or is not a catalog file at all":
      "nie udało się odczytać {FILE} jako pliku katalogu, być może dlatego, że plik jest uszkodzony albo w ogóle nie jest plikiem katalogu",
    /* A reader's refusal of a file that is no catalog, with its reason (src/lint-said.mjs UNREADABLE_WHY): the designer's words. */
    "{FILE} is not a catalog file Etiuda can read. It holds no list of replies.":
      "{FILE} nie jest plikiem katalogu, który Etiuda potrafi odczytać. Nie zawiera listy odpowiedzi.",
    "{FILE} is not a catalog file Etiuda can read. It holds no replies.":
      "{FILE} nie jest plikiem katalogu, który Etiuda potrafi odczytać. Nie zawiera żadnej odpowiedzi.",
    "{FILE} is not a catalog file Etiuda can read. Reply {N} cannot be read.":
      "{FILE} nie jest plikiem katalogu, który Etiuda potrafi odczytać. Nie da się odczytać odpowiedzi {N}.",
    "{FILE} is not a catalog file Etiuda can read. Reply {N} has no title.":
      "{FILE} nie jest plikiem katalogu, który Etiuda potrafi odczytać. Odpowiedź {N} nie ma tytułu.",
    "{FILE} is not a catalog file Etiuda can read. Reply {N} (“{TITLE}”) has no text in {LANG}, the primary language.":
      "{FILE} nie jest plikiem katalogu, który Etiuda potrafi odczytać. Odpowiedź {N} („{TITLE}”) nie ma treści w języku głównym ({LANG}).",
    "no folder at {P}": "pod ścieżką {P} nie ma folderu",
    "The file is no longer at {P}, so nothing was imported.": "Pliku nie ma już pod ścieżką {P}, więc niczego nie zaimportowano.",
    /* A draft, the copywriter's to replace. */
    "the paste has no reply in it": "we wklejonym tekście nie ma żadnej odpowiedzi",
    /* Nic nie zapisano is impersonal, so neither line picks a sex for whoever is reading. */
    "{PROBLEMS}, nothing written: {LIST}": "{PROBLEMS}, nic nie zapisano: {LIST}",
    "{DIFFERENCES} on the way back, nothing written: {LIST}":
      "{DIFFERENCES} w drodze powrotnej, nic nie zapisano: {LIST}",

    /* An id or a name. Łącznik, not myślnik: myślnik is the dash this house does not use, and
       the character in an id is the hyphen. */
    "{TEXT} gives the id {ID}, which the format refuses: an id is 3 to 64 characters of a to z, 0 to 9 and the hyphen":
      "{TEXT} daje id {ID}, którego format nie przyjmuje: id to od 3 do 64 znaków, a do z, 0 do 9"
      + " i łącznik",
    /* {LANG} in these three is the language named in the interface's language (polski, angielski), in the bracket that needs no case. */
    "a category needs a name in {LANG}, the catalog's primary language":
      "kategoria musi mieć nazwę w głównym języku katalogu ({LANG})",
    "a scenario needs a name in {LANG}, the catalog's primary language":
      "sytuacja musi mieć nazwę w głównym języku katalogu ({LANG})",
    "a reply needs a title in {LANG}, the catalog's primary language":
      "odpowiedź musi mieć tytuł w głównym języku katalogu ({LANG})",
    /* On screen the wizard's own field is what a person uses, so both languages name it; the
       command line keeps its flag, as `refuse`'s third argument. */
    "the catalog id {ID} is not 3 to 64 characters of a to z, 0 to 9 and the hyphen; an id of your own can be typed in its place":
      "id katalogu {ID} nie spełnia zasad: od 3 do 64 znaków spośród a do z, 0 do 9 i łącznika;"
      + " można wpisać własne id",
    /* saveTag's and saveCard's refusals (board 1018, pieces A and B), the copywriter's, the same brief. */
    "this catalog has no language {CODE}": "w tym katalogu nie ma języka {CODE}",
    /* words: placeholder. The refusals of a field given in a shape the verb cannot write (the test architect's F1). */
    "{FIELD} cannot be {VALUE}": "pole {FIELD} nie może mieć wartości {VALUE}",
    "a category has no field {FIELD}": "kategoria nie ma pola {FIELD}",
    "a scenario has no field {FIELD}": "sytuacja nie ma pola {FIELD}",
    "a scenario has no icon, colour or supporting mark; only a category has them":
      "sytuacja nie ma ikony, koloru ani oznaczenia kategorii wspierającej; mają je tylko kategorie",
    "{ICON} is not an icon this version of Etiuda offers": "{ICON} to nie ikona, którą oferuje ta wersja Etiudy",
    "{HUE} is not a colour this version of Etiuda offers": "{HUE} to nie kolor, który oferuje ta wersja Etiudy",
    "a thousand scenarios and categories already have an id made from {BASE}; a name with different letters makes a new one, since capitals, accents and punctuation do not count":
      "tysiąc sytuacji i kategorii ma już id utworzone od {BASE}; nowe da nazwa z innymi literami, bo wielkie litery, znaki diakrytyczne i interpunkcja się nie liczą",

    /* Something is not there. Znacznik is the engine's own word for a tag in its Polish. */
    /* A marker line in a reply of one text: the desk's sentence where the reply is before the person, and one for each act where it is not. "Linia"
       is a line of a file. */
    "The line {LINE} marks a step or an alternative, and this reply is a single text. Change or remove that line.":
      "Wiersz {LINE} oznacza krok albo wariant, a ta odpowiedź to jeden tekst. Należy zmienić albo usunąć ten wiersz.",
    "Nothing was replaced. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text. Change the replacement text, or leave that reply out.":
      "Nic nie zamieniono. W odpowiedzi „{TITLE}” wiersz {LINE} oznaczałby krok albo wariant, a ta odpowiedź to jeden tekst. Należy zmienić tekst zastępujący albo pominąć tę odpowiedź.",
    "Nothing was restored. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text.":
      "Nic nie przywrócono. W odpowiedzi „{TITLE}” wiersz {LINE} oznaczałby krok albo wariant, a ta odpowiedź to jeden tekst.",
    "Nothing was imported. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text. Change or remove that line in the spreadsheet, then import it again.":
      "Nic nie zaimportowano. W odpowiedzi „{TITLE}” linia {LINE} oznaczałaby krok albo wariant, a ta odpowiedź to jeden tekst. Należy zmienić albo usunąć tę linię w arkuszu i zaimportować go ponownie.",
    "The catalog was not created. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text. Change or remove that line in the file, then import it again.":
      "Katalog nie powstał. W odpowiedzi „{TITLE}” linia {LINE} oznaczałaby krok albo wariant, a ta odpowiedź to jeden tekst. Należy zmienić albo usunąć tę linię w pliku i zaimportować go ponownie.",
    "The catalog was not created. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text.":
      "Katalog nie powstał. W odpowiedzi „{TITLE}” linia {LINE} oznaczałaby krok albo wariant, a ta odpowiedź to jeden tekst.",
    "The catalog was not created. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text. Change or remove that line in the text, then import it again.":
      "Katalog nie powstał. W odpowiedzi „{TITLE}” linia {LINE} oznaczałaby krok albo wariant, a ta odpowiedź to jeden tekst. Należy zmienić albo usunąć tę linię w tekście i zaimportować go ponownie.",
    "In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text. The proposal is still waiting.":
      "W odpowiedzi „{TITLE}” wiersz {LINE} oznaczałby krok albo wariant, a ta odpowiedź to jeden tekst. Propozycja nadal czeka.",
    "In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text. The proposals are still waiting.":
      "W odpowiedzi „{TITLE}” wiersz {LINE} oznaczałby krok albo wariant, a ta odpowiedź to jeden tekst. Propozycje nadal czekają.",
    "Nothing was changed. In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text.":
      "Nic nie zmieniono. W odpowiedzi „{TITLE}” wiersz {LINE} oznaczałby krok albo wariant, a ta odpowiedź to jeden tekst.",
    /* At Publish, where the reply holds the line already. */
    "The line {LINE} in the reply “{TITLE}” marks a step or an alternative, but that reply is a single text. No desk could open the catalog, so it cannot go out with a note. Change or remove that line.":
      "Wiersz {LINE} w odpowiedzi „{TITLE}” oznacza krok albo wariant, a ta odpowiedź to jeden tekst. Żadne stanowisko nie otworzyłoby tego katalogu, więc nie można go opublikować z notatką. Należy zmienić albo usunąć ten wiersz.",
    /* A catalog file's cover, as the desk's question on one says it. */
    "In the reply “{TITLE}”, the line {LINE} is in square brackets but does not mark a step or an alternative, so it will be shown as text.":
      "W odpowiedzi „{TITLE}” wiersz {LINE} jest w nawiasach kwadratowych, ale nie oznacza kroku ani wariantu, więc będzie widoczny jako tekst.",
    "Other such lines: {N}.": "Inne takie wiersze: {N}.",
    "no reply {ID} in {FILE}": "w pliku {FILE} nie ma odpowiedzi {ID}",
    "no reply {ID} in this catalog": "w tym katalogu nie ma odpowiedzi {ID}",
    "reply {ID} has already been published, so it can only be retired, not deleted":
      "odpowiedź {ID} została już opublikowana, więc można ją tylko wycofać, a nie usunąć",
    "reply {ID} has never been published, so it can only be deleted, not retired":
      "odpowiedź {ID} nie została opublikowana, więc można ją tylko usunąć, a nie wycofać",
    "no category {ID} in this catalog": "w tym katalogu nie ma kategorii {ID}",
    "no scenario {ID} in this catalog": "w tym katalogu nie ma sytuacji {ID}",
    "no tag {ID} in this catalog": "w tym katalogu nie ma sytuacji ani kategorii {ID}",

    /* The archive and the published file. */
    "the archive at {P} has no revision {E}; it has {LIST}":
      "archiwum w {P} nie ma wersji {E}; ma wersje: {LIST}",
    "the archive at {P} has no revision {E}": "archiwum w {P} nie ma wersji {E}",
    "no archived catalog file at {P}": "pod ścieżką {P} nie ma zarchiwizowanego pliku katalogu",
    "an export needs a file to write, and not the archived copy itself":
      "eksport musi mieć plik docelowy inny niż kopia w archiwum",
    "the archive already holds {E} at {P}; an archived revision is immutable and this one would have been written over":
      "archiwum ma już wersję {E} w {P}; wersja w archiwum jest niezmienna, a ta zostałaby"
      + " nadpisana",
    "{DIR} has no project.json: a catalog folder holds project.json and draft.json, and an import makes the draft":
      "w folderze {DIR} nie ma project.json; folder katalogu zawiera project.json i draft.json, a szkic powstaje przy imporcie",
    "the catalog names its draft as {NAME} and there is nothing at {P}":
      "katalog wskazuje swój szkic jako {NAME}, a pod ścieżką {P} nic nie ma",
    /* An author's bad day (sense pass 2): the disk's three families, a damaged project file, and
       a publish with no folder chosen. The engineer seat's draft, written from purpose in both
       languages; placeholders for the copywriter. */
    "Could not reach {P}, perhaps because the drive or share it is on is not connected. Once it is, try again.":
      "Nie udało się dotrzeć do {P}: być może dysk lub udział, na którym się znajduje, nie jest"
      + " podłączony. Po podłączeniu można spróbować ponownie.",
    "Could not write to {P}, perhaps because it is read-only or another program has it open. Once it is free, try again.":
      "Nie udało się zapisać {P}: być może jest tylko do odczytu albo otwarty w innym programie."
      + " Gdy będzie wolny, można spróbować ponownie.",
    "Could not read {P}, perhaps because another program has it open. Once it is free, try again.":
      "Nie udało się odczytać {P}, być może dlatego, że plik jest otwarty w innym programie. Gdy będzie wolny, należy spróbować ponownie.",
    "Could not write to {P}, because the drive it is on is full. Once there is room on it, try again.":
      "Nie udało się zapisać {P}, bo dysk, na którym się znajduje, jest pełny. Po zwolnieniu"
      + " miejsca można spróbować ponownie.",
    /* The copywriter's words. Another copy of Studio saving the same catalog (src/studio.mjs unlessStale). */
    "Another copy of Studio is saving this catalog in {DIR}, so this change is not saved yet. It is saved with the next change or on leaving the catalog.":
      "Inna kopia Studia zapisuje w tej chwili ten katalog w {DIR}, więc ta zmiana nie jest jeszcze zapisana. Zostanie zapisana przy następnej zmianie albo po opuszczeniu katalogu.",
    /* The copywriter's words. A lock folder left by a copy of Studio that stopped, which cannot be removed (src/studio.mjs unlessStale). */
    "Studio could not remove the folder {LOCK}, left by a copy of Studio that stopped while saving, so this change is not saved yet. Once that folder is deleted, it is saved with the next change or on leaving the catalog.":
      "Studio nie mogło usunąć folderu {LOCK}, pozostawionego przez kopię Studia zatrzymaną w trakcie zapisywania, więc ta zmiana nie jest jeszcze zapisana. Po usunięciu tego folderu zostanie zapisana przy następnej zmianie albo po opuszczeniu katalogu.",
    /* The copywriter's words. One Studio holds a projects folder at a time (shell/main.js holdCheck, src/root-hold.cjs). */
    "Etiuda Studio on {COMPUTER} already has {ROOT} open. Close it there, or choose another catalogs folder, then try again.":
      "Etiuda Studio na komputerze {COMPUTER} ma już otwarty folder {ROOT}. Należy zamknąć tam Studio albo wybrać inny folder katalogów i spróbować ponownie.",
    "Another Etiuda Studio window on this computer already has {ROOT} open. Close it, or choose another catalogs folder, then try again.":
      "Inne okno Etiudy Studio na tym komputerze ma już otwarty folder {ROOT}. Należy je zamknąć albo wybrać inny folder katalogów i spróbować ponownie.",
    "Studio cannot tell whether another copy has {ROOT} open, as it cannot read or replace {FILE}. Delete that file, then try again.":
      "Studio nie może ustalić, czy inna kopia ma otwarty folder {ROOT}, bo nie może odczytać ani zastąpić pliku {FILE}. Należy usunąć ten plik i spróbować ponownie.",
    /* One Studio has a pointed-at catalog open at a time (shell/main.js holdPlaced); the designer's words. */
    "Etiuda Studio on {COMPUTER} already has the catalog in {DIR} open. Close the catalog there, then try again.":
      "Etiuda Studio na komputerze {COMPUTER} ma już otwarty katalog z folderu {DIR}. Należy zamknąć tam ten katalog i spróbować ponownie.",
    "Another Etiuda Studio window on this computer already has the catalog in {DIR} open. Close the catalog there, then try again.":
      "Inne okno Etiudy Studio na tym komputerze ma już otwarty katalog z folderu {DIR}. Należy zamknąć w nim ten katalog i spróbować ponownie.",
    /* An act refused while the page reads a catalog again (shell/main.js holdReadAgain). */
    "Studio is reading this catalog again, because another Etiuda Studio may have changed it. Typed text is kept. Any other change made just now, such as a delete, was not saved and has to be made again.":
      "Studio ponownie odczytuje ten katalog, ponieważ mógł się zmienić w innym Studiu. Wpisany tekst jest zachowany. Inna zmiana wprowadzona w tej chwili, na przykład usunięcie, nie została zapisana i trzeba ją powtórzyć.",
    "{FILE} is damaged and cannot be read, so this catalog cannot open. Studio has left the file as it is; every published rev is kept whole in {ARCHIVE}.":
      "Plik {FILE} jest uszkodzony i nie da się go odczytać, więc tego katalogu nie można otworzyć. Studio zostawiło plik bez zmian; każda opublikowana wersja jest zachowana w całości w {ARCHIVE}.",
    "{FILE} is damaged and cannot be read, so this catalog cannot open. Studio has left the file as it is.":
      "Plik {FILE} jest uszkodzony i nie da się go odczytać, więc tego katalogu nie można otworzyć. Studio zostawiło plik bez zmian.",
    /* The licence the cover says (board 745, and the ruling). The copywriter's words. */
    /* A trial is a signed licence (src/licence.mjs TRIAL_KIND). */
    "Trial licence until {DATE}": "Licencja próbna do dnia {DATE}",
    /* Review xi: a licence held by sign-in whose organisation, seats and updates the service has
       not said. The copywriter's words. */
    "A licence is held through this account's sign-in; its organisation and seats show once the service has answered.": "Licencja jest przypisana do tego konta przez logowanie; organizacja i liczba miejsc pojawią się, gdy usługa odpowie.",
    "The licence has ended": "Licencja wygasła",
    /* The licence states a seat count, not names (licence format 3): the lead engineer's draft in
       both languages, for the copywriter to finish. A seat is "miejsce", never "stanowisko", which
       is the desk in Etiuda's Polish. */
    "{ORG}, seats: {N}, computers with Studio per person: {D}, updates until {DATE}":
      "{ORG}, miejsca: {N}, komputery z\u00a0Etiudą Studio na osobę: {D}, aktualizacje do {DATE}",
    /* Saved data a newer Studio wrote (the copywriter's words). */
    "This Studio's saved data were written by Etiuda Studio {VERSION} or newer, so this version leaves them untouched. Installing Etiuda Studio {VERSION} or newer opens them as they were.":
      "Dane tego Studia zapisała Etiuda Studio w wersji {VERSION} lub nowszej, więc ta wersja zostawia je nietknięte. Po zainstalowaniu Etiudy Studio w wersji {VERSION} lub nowszej otworzą się bez zmian.",
    /* the copywriter's (081eb32e) */
    "This Studio's saved data were written by a newer Etiuda Studio, so this version leaves them untouched. Installing the newest Etiuda Studio opens them as they were.":
      "Dane tego Studia zapisała nowsza wersja Etiudy Studio, więc ta wersja zostawia je nietknięte. Po zainstalowaniu najnowszej wersji Etiudy Studio otworzą się bez zmian.",

    /* Something is still in use. The Polish takes the bare number behind a colon, because "są na niej 2 odpowiedzi" would need the count's own verb forms. */
    "Move or delete its replies first: {N}.": "Najpierw należy przenieść albo usunąć jej odpowiedzi:\u00a0{N}.",
    "Move or delete its replies first: {N}, retired: {M}.": "Najpierw należy przenieść albo usunąć jej odpowiedzi:\u00a0{N}, wycofane:\u00a0{M}.",
    "Move or delete its retired replies first: {M}.": "Najpierw należy przenieść albo usunąć jej wycofane odpowiedzi:\u00a0{M}.",
    "The category “{TAG}” holds {CARDS}. Move or delete them first.":
      "W kategorii „{TAG}” są jeszcze odpowiedzi: {N}. Najpierw należy je przenieść albo usunąć.",
    "The scenario “{TAG}” was not deleted, because rules of these variables use it: {VARIABLES}. Remove it from those rules first.":
      "Nie usunięto sytuacji „{TAG}”, ponieważ korzystają z niej reguły zmiennych: {VARIABLES}. Najpierw należy usunąć ją z tych reguł.",

    /* The import. */
    "the CSV has a header and no rows": "plik CSV ma nagłówek i ani jednego wiersza",
    "{FILE}, beside the imported file, is empty. Fill it in or move it to another folder, then import again. Without it, the imported file is read on its own.":
      "obok importowanego pliku jest pusty plik {FILE}. Należy go uzupełnić albo przenieść do innego folderu i zaimportować ponownie. Bez niego importowany plik zostanie odczytany samodzielnie.",

    /* THE WORKBOOK READER'S REFUSALS (board 641). A skoroszyt is a workbook and an arkusz is
       one sheet of one, which is the distinction the English makes with "workbook" and
       "sheet"; a czytnik is the reader. Each of these is the whole of what a person can do
       about the file, so each ends with what to do rather than with what went wrong. */
    "it is an old .xls workbook or is protected with a password. Open it in Excel, save it as .xlsx without a password, and import that copy":
      "to stary skoroszyt .xls albo skoroszyt chroniony hasłem. Należy otworzyć go w programie Excel, zapisać jako .xlsx bez hasła i zaimportować tę kopię",
    "this file is not a workbook: a .xlsx is a zip and this does not begin like one":
      "ten plik nie jest skoroszytem: .xlsx to archiwum zip, a ten plik nie zaczyna się jak"
      + " archiwum",
    "this file is a zip but not a workbook: it has no xl/workbook.xml in it":
      "ten plik to archiwum zip, ale nie skoroszyt: nie ma w nim xl/workbook.xml",
    "this workbook is in the zip64 format, which this reader does not read":
      "ten skoroszyt jest w formacie zip64, którego ten czytnik nie odczytuje",
    "this workbook unpacks to more than {MB} MB, which this reader does not read":
      "ten skoroszyt po rozpakowaniu zajmuje ponad {MB} MB, czego ten czytnik nie odczytuje",
    "this workbook's directory is damaged and it cannot be opened":
      "katalog tego skoroszytu jest uszkodzony i nie da się go otworzyć",
    "this workbook's entry {NAME} is damaged and it cannot be opened":
      "wpis {NAME} w tym skoroszycie jest uszkodzony i nie da się go otworzyć",
    "this workbook's entry {NAME} is packed by a method this reader does not read (method {METHOD})":
      "wpis {NAME} w tym skoroszycie jest spakowany metodą, której ten czytnik nie odczytuje"
      + " (metoda {METHOD})",
    "this workbook is password-protected. Open it, save a copy without the password, and import that":
      "ten skoroszyt jest chroniony hasłem. Należy go otworzyć, zapisać kopię bez hasła i zaimportować ją",
    "this workbook declares no sheet at all": "ten skoroszyt nie deklaruje żadnego arkusza",
    "this sheet's used area exceeds the cell limit: {ROWS} rows by {COLUMNS} columns, {CELLS} cells, limit {BUDGET}. A cell far from the rest stretches the area, so move it nearer and import again":
      "używany obszar tego arkusza przekracza limit komórek. Wiersze: {ROWS}, kolumny: {COLUMNS}, komórki: {CELLS}, limit: {BUDGET}. Komórka oddalona od pozostałych powiększa obszar, więc należy przenieść ją bliżej i zaimportować ponownie",
    "this workbook could not be read, as its file is damaged. Save it again from the spreadsheet program and import that copy":
      "nie udało się odczytać tego skoroszytu, bo jego plik jest uszkodzony. Należy zapisać go ponownie w arkuszu kalkulacyjnym i zaimportować tę kopię",
    "this workbook has more cells in one sheet than can be read: {BUDGET} at most. Split it and import the parts":
      "ten skoroszyt ma w jednym arkuszu więcej komórek, niż można odczytać. Limit: {BUDGET}. Należy go podzielić i zaimportować części",
    "this JSON file is none of the exports Studio reads: a list of macros, of folders of responses, or of templates":
      "ten plik JSON nie jest żadnym z eksportów, które Studio czyta: listą makr, folderów"
      + " odpowiedzi ani szablonów",
    "this export could not be read: it has no {FIELD} where one is needed":
      "tego eksportu nie da się odczytać: brakuje w nim pola {FIELD} tam, gdzie jest potrzebne",
    "the CSV has no rows at all": "plik CSV nie ma żadnych wierszy",
    "A quoted field opened on line {LINE} is not closed by the end of the file, so every row after it would become part of one field. Close the quote in the file, then import again.":
      "Cudzysłów otwarty w wierszu {LINE} nie zamyka się do końca pliku, więc wszystkie dalsze wiersze stałyby się częścią"
      + " jednego pola. Po zamknięciu cudzysłowu w pliku można zaimportować go ponownie.",
    "In {FILE}, a quoted field opened on line {LINE} is not closed by the end of the file, so every row after it would become part of one field. Close the quote in the file, then import again.":
      "W pliku {FILE} cudzysłów otwarty w wierszu {LINE} nie zamyka się do końca pliku, więc wszystkie dalsze wiersze stałyby"
      + " się częścią jednego pola. Po zamknięciu cudzysłowu w pliku można zaimportować go ponownie.",
    /* Placeholder, polish 04 item 7: the copywriter's to replace. */
    "No column holds text in the primary language, {CODE}. Choose the column that holds it, or give a column that language, in the table of headings":
      "Żadna kolumna nie zawiera tekstu w języku głównym ({CODE}). W tabeli nagłówków można"
      + " wskazać kolumnę z tym tekstem albo nadać kolumnie ten język",

    /* The proposals. The engine becomes Etiuda: silnik is our word for it, and the person at the
       desk knows the program by its name. */
    /* THE REFUSAL FOR A FILE FROM ANOTHER CATALOG IS GONE (board 539
       05:23): such a file is now a proposal of a different kind rather than a mistake, and
       what the queue says about it is a note at its head, not a refusal. What is left is the
       file that says nothing about what it is at all. */
    "this file does not say which catalog it belongs to, so there is nothing to review it against. A file exported from a desk, or made by Studio's import, always says; exporting it again from the desk is enough.":
      "ten plik nie mówi, do którego katalogu należy, więc nie ma go z czym porównać. Plik"
      + " wyeksportowany ze stanowiska albo utworzony przez import w Studiu zawsze to mówi;"
      + " wystarczy ponownie wyeksportować go ze stanowiska.",
    /* Polish 03, item 8: a file in the inbox that is not a catalog at all. Placeholder Polish
       for the copywriter. */
    "this is not a catalog file, so there is nothing in it to review":
      "to nie jest plik katalogu, więc nie ma w nim nic do przejrzenia",
    "this file carries a key named {KEY}, which no catalog or statistics file has, so it is not read":
      "ten plik ma klucz o nazwie {KEY}, jakiego nie ma żaden katalog ani plik statystyk, więc"
      + " nie jest czytany",
    "this file nests deeper than any catalog or statistics file does, so it is not read":
      "ten plik jest zagnieżdżony głębiej niż jakikolwiek katalog czy plik statystyk, więc nie"
      + " jest czytany",
    /* THE FIVE NOTES THE QUEUE SAYS ABOUT A FILE IT ACCEPTED (539's tail). A note is not a
       refusal - nothing was stopped - and it is painted at the head of the same screen, four
       lines of English under a Polish heading until these pairs existed. Every number in them
       is a bare numeral rather than a counted noun, so each stands after a preposition that
       governs one form and nothing has to agree with anything. */
    "this file is from a different catalog ({THEIRS}, not {OURS}), so every row below is added as a reply, a scenario or a category. Nothing missing from it is offered for removal, and the catalog's name and languages are not changed":
      "ten plik pochodzi z innego katalogu ({THEIRS}, a nie {OURS}), więc każdy wiersz poniżej zostanie dodany jako odpowiedź, sytuacja albo kategoria. Niczego, czego w pliku brakuje, nie proponuje się do usunięcia, a nazwa i języki katalogu się nie zmienią",
    "imported here from {FILE}, so every row below is a reply or a tag coming in from that file. Nothing it leaves out is offered for removal and nothing about the catalog's own name or languages is offered at all":
      "import z pliku {FILE}, więc każdy wiersz poniżej to odpowiedź, sytuacja albo kategoria przychodząca z tego pliku. Niczego, czego w pliku nie ma, nie proponuje się do usunięcia, a nazwa i języki katalogu zostają bez zmian",
    "it does not carry modified: true, so it is not an engine export: it is a document built somewhere else":
      "nie ma w nim modified: true, więc nie pochodzi z eksportu z Etiudy Desk: to dokument"
      + " zbudowany gdzie indziej",
    "the proposal does not carry modified: true, so it was not written by an engine export of this catalog; its id says it is this catalog all the same":
      "propozycja nie ma modified: true, więc nie zapisał jej eksport tego katalogu z Etiudy Desk;"
      + " jej id mówi mimo to, że to ten sam katalog",
    /* Wersja rather than rewizja: the archive's rows have said wersja since board 479 and a
       second word for one thing would read as a second thing. */
    "Changed in the catalog since the version each is compared with: {ROWS}. Accepting such a row may undo that change. Each is marked “Check first”.":
      "Zmienione w\u00a0katalogu od czasu wersji, z\u00a0którą je porównano: {ROWS}. Przyjęcie takiego wiersza może cofnąć tę zmianę. Każdy jest oznaczony „Do sprawdzenia”.",
    "This file was made from a revision that is not on this computer, so anything it leaves out is not shown.": "Plik powstał na podstawie wersji, której nie ma na tym komputerze, więc nie widać, co w nim pominięto.",
    "Nothing to accept.": "Nie ma nic do przyjęcia.",
    "Nothing to accept": "Nic do przyjęcia",
    "It is not known which version these were written over: {ROWS}. Accepting such a row may undo a later change. Each is marked “Check first”.":
      "Nie wiadomo, na podstawie której wersji powstały: {ROWS}. Przyjęcie takiego wiersza może cofnąć późniejszą zmianę. Każdy jest oznaczony „Do sprawdzenia”.",
    "the proposal was made against rev {THEIRS} and the draft is at rev {OURS}, so its author had not seen the later rev":
      "propozycja powstała na podstawie wersji {THEIRS}, a szkic jest już w wersji {OURS}, więc"
      + " jej autor nie widział nowszej",
    "the proposal claims rev {THEIRS}, ahead of this catalog's {OURS}; only the origin bumps rev, so this file has been through another publisher":
      "propozycja podaje wersję {THEIRS}, wyżej niż {OURS} w tym katalogu; numer wersji podnosi tylko źródło, więc ten plik przeszedł przez innego wydawcę",

    "there is no catalog at {DIR}, so nothing can be imported into it":
      "pod ścieżką {DIR} nie ma katalogu, więc nie można do niego nic zaimportować",
    ". The earlier import of this file is replaced":
      ". Wcześniejszy import tego pliku został zastąpiony",
    /* Two labels rather than one clause: would have been accepted cannot be said of a Polish
       count in one clause, because the verb agrees with the number. */
    "a decision has to be attributable: write whose proposal this is. {ACCEPTED} would have been accepted and {REJECTED} rejected, and nothing was written.":
      "każda decyzja musi mieć autora: trzeba wpisać, czyja to propozycja. Do przyjęcia:"
      + " {ACCEPTED}. Do odrzucenia: {REJECTED}. Nic nie zostało zapisane.",

    /* THE TEXT IMPORT (602, 604, 639). A count in any of these stands
       as a bare quantity after a comma or behind a colon and never after a preposition: the
       phrase the table hands back is nominative and can stand nowhere else (src/refusal.mjs).
       The English frames were shaped for that rule rather than translated around it. */
    "the file is empty, so there is nothing to import":
      "plik jest pusty, więc nie ma czego importować",
    "the provider's answer is not the JSON this import asked for, so nothing could be read out of it: {CHARS}":
      "odpowiedź dostawcy nie jest formatem JSON, o który prosił ten import, więc nic nie dało"
      + " się z niej odczytać: {CHARS}",
    "nothing usable came back, so there is nothing to propose: {CALLS}":
      "nie wróciło nic, czego dałoby się użyć, więc nie ma czego zaproponować: {CALLS}",
    "nothing in the answer survived the check that every proposed span is in the file it came from, so no proposal was written":
      "nic z tego, co przysłał dostawca, nie przeszło sprawdzenia, czy każdy proponowany fragment jest w pliku, z którego pochodzi, więc nie zapisano żadnej propozycji",

    /* THE CUSTOMER'S OWN AI SERVICE (board 992, src/customer-ai.mjs). The Polish is the copywriter's pass
       ("The 16 refusals"), every line impersonal. Six of her English lines change
       too (none, model, key, busy, managed, keyAway); their English lives in src/customer-ai.mjs's SAID, and each key here
       moved with it when that file took her English, at 992's fold. */
    "No AI service is set up yet. One is chosen from the Menu, under Settings, then AI service.":
      "Usługa AI nie jest jeszcze ustawiona. Wybiera się ją z menu, w Ustawieniach, w części Usługa AI.",
    "The AI service named in the settings is not one Studio knows, so nothing was sent: {NAME}":
      "Studio nie zna usługi AI wskazanej w ustawieniach, więc nic nie zostało wysłane: {NAME}",
    "The AI service's address must be a full https address with no user name, query or fragment, so nothing was sent: {URL}":
      "Adres usługi AI musi być pełnym adresem https, bez nazwy użytkownika, zapytania i fragmentu, więc nic nie zostało"
      + " wysłane: {URL}",
    "No model is named for the AI service, so nothing was sent. The model is named from the Menu, under Settings, then AI service.":
      "Dla usługi AI nie wskazano modelu, więc nic nie zostało wysłane. Model wskazuje się z menu, w Ustawieniach, w części"
      + " Usługa AI.",
    "The AI service could not be reached: {WHY}":
      "Nie udało się połączyć z usługą AI: {WHY}",
    "The AI service did not answer in time, so the request was given up.":
      "Usługa AI nie odpowiedziała na czas, więc zapytanie przerwano.",
    "The AI service did not accept the key it was given, status {STATUS}. The key is checked from the Menu, under Settings, then AI service.":
      "Usługa AI nie przyjęła podanego klucza, kod {STATUS}. Klucz sprawdza się z menu, w Ustawieniach, w części Usługa AI.",
    "The AI service is busy and asked Studio to wait; a later try may go through.":
      "Usługa AI jest zajęta i poprosiła Studio o odczekanie; późniejsza próba może się udać.",
    "The AI service answered with an error, status {STATUS}: {WHY}":
      "Usługa AI odpowiedziała błędem, kod {STATUS}: {WHY}",
    "The AI service's answer was larger than Studio reads, so it was not used.":
      "Odpowiedź usługi AI była większa, niż Studio odczytuje, więc została pominięta.",
    "The AI service's answer held no text Studio could read.":
      "W odpowiedzi usługi AI nie było tekstu, który Studio mogłoby odczytać.",
    "The AI service stopped its answer early, at the length it allows: {CHARS}":
      "Usługa AI urwała odpowiedź przed końcem, na długości, na jaką pozwala: {CHARS}",
    "No AI service is available here. The organisation's IT department can set one.":
      "Usługa AI nie jest tu dostępna. Może ją ustawić dział IT organizacji.",
    "No model is named for the AI service, so nothing was sent. The organisation's IT department can name one.":
      "Dla usługi AI nie wskazano modelu, więc nic nie zostało wysłane. Może go wskazać dział IT organizacji.",
    "The AI service did not accept the key it was given, status {STATUS}. The organisation's IT department can check it.":
      "Usługa AI nie przyjęła podanego klucza, kod {STATUS}. Może go sprawdzić dział IT organizacji.",
    "The AI service is set by the organisation's Group Policy, so this setting cannot be changed here.":
      "Usługę AI ustawiono w zasadach grupy organizacji, więc tego ustawienia nie można tu zmienić.",
    "The AI service's key needs a keyring to be kept, and none is open on this computer, so it was not saved. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, makes it available.":
      "Przechowanie klucza usługi AI wymaga magazynu kluczy, a na tym komputerze żaden nie jest otwarty, więc klucz nie został zapisany. Po zainstalowaniu lub odblokowaniu GNOME Keyring albo Portfela KDE i ponownym otwarciu programu będzie to możliwe.",
    "The AI service's key was not saved: Windows could not seal it for this account. Signing out of Windows and back in, then reopening Etiuda Studio, may clear this.":
      "Nie zapisano klucza usługi AI: system Windows nie mógł go zapieczętować dla tego konta. Pomóc może wylogowanie z systemu Windows, ponowne zalogowanie i ponowne otwarcie programu.",
    "Group Policy names an AI service setting Studio cannot use, so it is ignored: {NAME}":
      "Zasady grupy ustawiają dla usługi AI wartość, której Studio nie może użyć, więc zostaje pominięta: {NAME}",
    "The organisation's Group Policy sets the AI service's key, and that key goes only to the address the policy sets or to the service's own, never to an address typed here, so nothing was sent.":
      "Klucz usługi AI ustawiono w zasadach grupy organizacji, a ten klucz trafia tylko pod adres z tych zasad albo pod"
      + " własny adres usługi, nigdy pod adres wpisany tutaj, więc nic nie zostało wysłane.",
    "Not sent: the organisation set a key without naming its service.":
      "Nie wysłano: organizacja ustawiła klucz bez wskazania usługi.",

    /* Settings, AI service (board 992, stage 3): the copywriter's words in the
       office. The vendors' names are their own and stand outside the table. */
    "AI service": "Usługa AI",
    "Studio can use an AI service chosen by the organisation to import old replies, draft a reply's other language, or draft a new reply from a short description. Nothing is sent until the team leader starts a job and selects Send, and then only to the address below.":
      "Studio może korzystać z usługi AI wybranej przez organizację, aby importować dawne odpowiedzi, szkicować drugi język odpowiedzi albo nową odpowiedź z krótkiego opisu. Dane są wysyłane dopiero wtedy, gdy lider zespołu rozpocznie zadanie i wybierze Wyślij, i tylko pod adres podany niżej.",
    "No AI service is set.": "Nie ustawiono usługi AI.",
    "Service": "Usługa",
    "None": "Brak",
    "Another OpenAI-compatible service": "Usługa zgodna z OpenAI",
    "Address": "Adres",
    "Left empty, the service's own address is used: {URL}": "Puste pole oznacza własny adres usługi: {URL}",
    "Needed for this service: the full https address the organisation gives for it.":
      "Wymagany dla tej usługi: pełny adres https, który podaje dla niej organizacja.",
    "Model": "Model",
    "The model's name exactly as the service lists it.": "Nazwa modelu dokładnie taka, jak podaje ją usługa.",
    "Stored on this computer, encrypted for this Windows account, and never logged.":
      "Przechowywany na tym komputerze, zaszyfrowany dla tego konta Windows i nigdy niezapisywany w dzienniku.",
    "Key saved. A new one replaces it.": "Klucz zapisany. Nowy go zastąpi.",
    "A key entered here serves everyone who uses Studio on this computer under this Windows account.":
      "Klucz wpisany tutaj służy wszystkim, którzy korzystają ze Studia na tym komputerze i\u00a0na tym koncie Windows.",
    "The saved key belonged to the previous service or address and was removed. Enter a key for this one in the Key field.":
      "Zapisany klucz należał do poprzedniej usługi lub adresu i został usunięty. Klucz dla nowego adresu należy wpisać w polu Klucz.",
    "Set by the organisation in Group Policy, where every user of this computer can read it.":
      "Ustawiony przez organizację w zasadach grupy, gdzie może go odczytać każdy użytkownik tego komputera.",
    "Forget the key": "Usuń klucz",
    "Removes the AI service's key from this computer.": "Usuwa klucz usługi AI z tego komputera.",
    "Key forgotten": "Usunięto klucz",
    "Test the connection": "Sprawdź połączenie",
    "Asks the model for a one-word answer. No catalog text is sent.":
      "Prosi model o odpowiedź jednym słowem. Żaden tekst z katalogu nie jest wysyłany.",
    "Testing…": "Sprawdzanie…",
    "Connected: {HOST} answered, model {MODEL}.": "Połączono: {HOST} odpowiada, model {MODEL}.",
    "What a job sends goes to {HOST} and nowhere else.": "To, co wysyła zadanie, trafia do {HOST} i nigdzie indziej.",
    "The organisation's IT department chose this AI service, and only it can change it.":
      "Tę usługę AI wybrał dział IT organizacji i\u00a0tylko on może ją zmienić.",
    "Enter the key you were given for this service.":
      "Należy wpisać klucz otrzymany do tej usługi.",
    "The organisation has set an AI service key without naming the service, so it cannot be used. Its IT department can name it.":
      "Organizacja ustawiła klucz usługi AI bez wskazania usługi, więc nie można z niej korzystać. Może ją wskazać dział IT organizacji.",
    "Set by the organisation": "Ustawione przez organizację",
    "The organisation's Etiuda administrator can change this.": "Może to zmienić administrator Etiudy w organizacji.",

    /* The drafting jobs (board 992, stage 4): the copywriter's words, the same brief, Stage 4. The Polish send
       lines put the count after a colon, as {N}, so "przykłady" never has to agree with it; the English counts {CARDS}. */
    "Studio's instruction to the model": "Polecenie Studia dla modelu",
    "Studio's instruction to the model, and the names of the categories and scenarios": "Polecenie Studia dla modelu oraz nazwy kategorii i sytuacji",
    "Draft with the organisation's model": "Szkic przez model organizacji",
    "What happened, and what does the team do about it?": "Co się stało i co zespół z tym robi?",
    "Sends this reply ({CHARS}) to {HOST}, model {MODEL}, with {CARDS} already written in that language as examples.":
      "Do {HOST}, model {MODEL}, trafi ta odpowiedź ({CHARS}), a jako przykłady odpowiedzi już napisane w tym języku: {N}.",
    "Sends the description ({CHARS}), {CARDS} from {CATEGORY} as examples, and the names of the categories and scenarios to {HOST}, model {MODEL}.":
      "Do {HOST}, model {MODEL}, trafi opis ({CHARS}), nazwy kategorii i sytuacji, a jako przykłady odpowiedzi z kategorii {CATEGORY}: {N}.",
    "Send": "Wyślij",
    "Drafting…": "Szkicowanie…",
    /* Job 1, bringing in old replies (the copywriter's words, 226f2d3ce). */
    "Split with the organisation's model": "Podział przez model organizacji",
    "Sends this text ({CHARS}) and the names of the categories and scenarios to {HOST}, model {MODEL}.":
      "Do {HOST}, model {MODEL}, trafi ten tekst ({CHARS}) oraz nazwy kategorii i sytuacji.",
    "Sends the text of {FILE} ({CHARS}) and the names of the categories and scenarios to {HOST}, model {MODEL}.":
      "Do {HOST}, model {MODEL}, trafi tekst pliku {FILE} ({CHARS}) oraz nazwy kategorii i sytuacji.",
    "Splitting…": "Dzielenie…",
    "Sends this text ({CHARS}), in {PARTS}, and the names of the categories and scenarios to {HOST}, model {MODEL}.":
      "Do {HOST}, model {MODEL}, trafi ten tekst ({CHARS}), podzielony na części: {N}, oraz nazwy kategorii i sytuacji.",
    "Sends the text of {FILE} ({CHARS}), in {PARTS}, and the names of the categories and scenarios to {HOST}, model {MODEL}.":
      "Do {HOST}, model {MODEL}, trafi tekst pliku {FILE} ({CHARS}), podzielony na części: {N}, oraz nazwy kategorii i sytuacji.",
    "Splitting… part {N} of {TOTAL}": "Dzielenie… część {N} z {TOTAL}",
    "Parts imported before Cancel: {N} of {TOTAL}. Their replies are in Review; nothing was imported from the rest of the text.":
      "Części zaimportowane przed anulowaniem: {N} z\u00a0{TOTAL}. Odpowiedzi z\u00a0nich czekają w\u00a0części Do przejrzenia; z\u00a0reszty tekstu nic nie zaimportowano.",
    "The AI service changed during the import. Parts imported before that: {N} of {TOTAL}. Their replies are in Review; nothing was imported from the rest of the text.":
      "Usługa AI zmieniła się podczas importu. Części zaimportowane wcześniej: {N} z\u00a0{TOTAL}. Odpowiedzi z\u00a0nich czekają w\u00a0części Do przejrzenia; z\u00a0reszty tekstu nic nie zaimportowano.",
    "Nothing was imported. Part of the text had already been sent to the AI service, but its answer could not be used.":
      "Nic nie zaimportowano. Część tekstu wysłano już do usługi AI, ale jej odpowiedzi nie dało się wykorzystać.",
    "This text is too long for one import: it has {CHARS}, and the limit is {MAX}. Nothing was sent. A shorter part can be imported, or the whole text pasted on the Import page, which splits it without sending it.":
      "Ten tekst jest za długi na jeden import: ma\u00a0{CHARS}, a limit to {MAX}. Nic nie zostało wysłane. Można wczytać krótszą część albo wkleić całość na stronie importu, która podzieli tekst bez wysyłania.",
    "the draft is no longer waiting, so nothing was accepted": "szkic już nie czeka na przyjęcie, więc niczego nie przyjęto",
    "the reply now has a text in this language, so nothing was accepted; the draft can replace it in the reply's window": "odpowiedź ma już treść w tym języku, więc niczego nie przyjęto; szkic może ją zastąpić w oknie odpowiedzi",
    "Replace with this draft": "Zastąp tym szkicem",
    "the draft's text is empty, so nothing was accepted": "tekst szkicu jest pusty, więc niczego nie przyjęto",
    "the reply now holds steps or alternatives, and a draft is a single text, so nothing was accepted":
      "odpowiedź ma teraz kroki albo warianty, a szkic jest jednym tekstem, więc niczego nie przyjęto",
    "model": "model",
    "other language": "drugi język",
    "new reply": "nowa odpowiedź",
    "no source: written by the model": "bez źródła: napisane przez model",
    "Written by the model, not yet accepted": "Napisane przez model, jeszcze nie przyjęte",
    "Drafts waiting to be accepted, not in this revision: {N}": "Szkice czekające na przyjęcie, poza tą wersją: {N}",
    "Could not reach {HOST}, so nothing was drafted.": "Nie udało się połączyć z {HOST}, więc nic nie powstało.",
    "{HOST} did not accept the key, so nothing was drafted.": "{HOST} nie przyjął klucza, więc nic nie powstało.",
    "{HOST} is busy and asked for a pause, so nothing was drafted.": "{HOST} jest zajęty i poprosił o przerwę, więc nic nie powstało.",
    "No answer came in time. The text was sent; nothing was added.": "Usługa AI nie odpowiedziała na czas. Tekst został wysłany; nic nie dodano.",
    "The answer could not be used. Nothing was added.": "Tego, co przysłała usługa AI, nie dało się wykorzystać. Nic nie dodano.",
    "{HOST} answered with an error, so nothing was drafted.": "{HOST} odpowiedział błędem, więc nic nie powstało.",
    "The connection to {HOST} broke before an answer came, so nothing was drafted.":
      "Połączenie z {HOST} zerwało się przed nadejściem odpowiedzi, więc nic nie powstało.",
    "What would be sent changed after the line was shown, so nothing was sent. Ask for a new line before sending.":
      "To, co miałoby zostać wysłane, zmieniło się po pokazaniu linii, więc nic nie zostało wysłane. Przed wysłaniem trzeba pobrać nową linię.",
    "Sends the description ({CHARS}) and the names of the categories and scenarios to {HOST}, model {MODEL}.":
      "Do {HOST}, model {MODEL}, trafi opis ({CHARS}) oraz nazwy kategorii i sytuacji.",
    "Open Settings": "Otwórz Ustawienia",

    /* The counted nouns the refusals need beyond the screens' own. */
    "{N} problem": "{N} problem",
    "{N} problems": "{N} problemów",
    "{N} unexpected difference": "{N} nieoczekiwana różnica",
    "{N} unexpected differences": "{N} nieoczekiwanych różnic",
    "{N} ask": "{N} zapytanie",
    "{N} asks": "{N} zapytań",
    "{N} character": "{N} znak",
    "{N} characters": "{N} znaków",

    /* The frames. A frame holds the order and the words between the counts, never the counts
       themselves, so a language whose sentence wants another shape says so in one place. */
    "{CARDS}. {FINDINGS}, unfixed since the last publish.":
      "{CARDS}. {FINDINGS}, bez poprawek od ostatniej publikacji.",
    "{CARDS}. {FINDINGS}.": "{CARDS}. {FINDINGS}.",

    /* THE AUDIT PACK'S SCREEN AND THE FOLDER IT WRITES (board 606, 2026-09-20). Every pair below
       is the lead engineer's draft rather than the copywriter's, as the review queue's five notes were on
       board 631, and the whole block is hers to correct: this seat writes Polish only so that a
       screen is not held English by a word nobody has been asked for yet. Her pass of board 744
       read it and rewrote four.

       FOUR OF THEM AGREE WITH A FEMININE NOUN RATHER THAN WITH NOTHING, which is the opposite of
       the queue's chips (539): a chip there agrees with no noun at all and went to the neuter
       plural, while a cell in this table is about ONE CARD and karta is feminine, so przyjeta
       rather than przyjete. The five tile labels count cards and are plural for the same reason.

       THE FOUR LONG ONES ARE INDIRECT KEYS AND ARE WRITTEN ON ONE LINE EACH. The account
       statement is src/review.mjs's single statement of what a name is worth and the three limits
       are src/audit.mjs's LIMITS; they arrive on the pack rather than as a literal in ui/app.js,
       and tests/polish.mjs declares them in 5b by importing them rather than by retyping them.
       A key built by joining two string literals would be invisible to that file's own regex over
       this one, so neither half of any pair below is broken across a line. */
    "Audit": "Audyt",

    /* The desks asking to join (board 834, step 12, S5): the engineer's Polish, standing in until the copywriter's pass. */
    "{NAME} is off the team. One catalog, {FILE}, has not yet been sealed again for the team as it now stands. Studio tries again by itself while it is open.": "{NAME} nie jest już członkiem zespołu. Jeden katalog, plik {FILE}, nie został jeszcze ponownie zapieczętowany dla zespołu w nowym składzie. Gdy Studio jest otwarte, samo ponawia próbę.",
    "Removed from the team: {N}. One catalog, {FILE}, has not yet been sealed again for the team as it now stands. Studio tries again by itself while it is open.": "Usunięto z zespołu: {N}. Jeden katalog, plik {FILE}, nie został jeszcze ponownie zapieczętowany dla zespołu w nowym składzie. Gdy Studio jest otwarte, samo ponawia próbę.",
    /* Removing a member, forward only, in the copywriter's words. */
    "Remove {NAME} from the team": "Usunięcie z zespołu: {NAME}",
    /* A person whose name is not known: the designer's words. */
    "Name not known": "Imię i nazwisko nieznane",
    "joined {DATE}": "w zespole od {DATE}",
    "Name not known, joined {DATE}": "Imię i nazwisko nieznane, w zespole od {DATE}",
    "A proposal from a person whose name is not known, joined {DATE}": "Propozycja od osoby o nieznanym nazwisku, w zespole od {DATE}",
    "a person whose name is not known": "osoby o nieznanym nazwisku",
    /* After a colon that names who, in the nominative; after "od:" the key above. */
    "A person whose name is not known ##desk": "osoba o nieznanym nazwisku",
    "a person whose name is not known ##figures": "osoba o nieznanym nazwisku",
    "Remove this person from the team?": "Usunąć tę osobę z zespołu?",
    "This person": "Ta osoba",
    "This person ##details": "o nieznanym nazwisku",
    "This person's seat on the licence becomes available too.": "Miejsce tej osoby w\u00a0licencji też będzie dostępne dla kogoś innego.",
    "Remove from the team: {NAME}?": "Usunąć z zespołu: {NAME}?",
    /* On a plain team, drafted by the lead engineer's seat for the copywriter (sense pass finding 4). */
    /* What Remove will do (decision 27), in the copywriter's words. */
    "This team member is a team leader. Only the licence owner can remove a team leader from the team.":
      "Ta osoba jest liderem zespołu. Lidera zespołu może usunąć z zespołu tylko właściciel licencji.",
    "{NAME} leaves the team on all their computers in it at once. Computers leaving: {N}.": "{NAME} opuści zespół naraz na wszystkich swoich komputerach, które do niego należą. Komputery, które go opuszczą: {N}.",
    "{NAME} is in none of this Studio's other teams, so your admission of them to the licence is withdrawn too, until you admit them again.": "{NAME} nie należy do żadnego innego zespołu tego Studia, więc przyjęcie tej osoby do licencji też zostanie wycofane, do czasu ponownego przyjęcia.",
    "{NAME} is still in another of this Studio's teams, so your admission of them to the licence stays.": "{NAME} należy jeszcze do innego zespołu tego Studia, więc przyjęcie tej osoby do licencji zostaje.",
    "{NAME}'s seat on the licence becomes available too.": "Miejsce, które {NAME} ma w\u00a0licencji, też będzie dostępne dla kogoś innego.",
    /* Board 1017's B, the condition 2: the copywriter's words. */
    "{NAME} is taken off this team only, wherever you lead it from; their place in their other team stays. They come back to this team only by joining it again or by your admitting them.":
      "Usunięcie dotyczy tylko tego zespołu, niezależnie od komputera, z którego jest prowadzony; miejsce tej osoby w innym zespole zostaje. {NAME} wraca do tego zespołu tylko po ponownym dołączeniu albo po ponownym przyjęciu.",
    /* the review of 2026-11-12, finding 4 (a) and (c): the engineer's words, placeholder: the copywriter. */
    "{NAME} holds a seat through their organisation or another team leader, not this team, and keeps it. {NAME} leaves this team and rejoins only if accepted again.":
      "{NAME} ma miejsce w licencji dzięki swojej organizacji albo innemu liderowi zespołu, a nie temu zespołowi, i je zachowa. {NAME} opuści ten zespół i wróci do niego tylko po ponownym przyjęciu.",
    "{NAME} is no longer on the team.": "{NAME} nie jest już w zespole.",
    /* Tau 2 of the review of 2026-11-22: a Remove that took some of the person's computers off and not all. The copywriter's
       words. */
    "This team member is still on the team: some of their computers could not be taken off. Still on the team: {N}. Remove tries them again.":
      "Ta osoba nadal jest w zespole: nie udało się odłączyć części jej komputerów. Nadal w zespole: {N}. Przycisk Usuń spróbuje ponownie.",
    "Studio is offline, so the statistics may leave out what this team member sent since Studio last caught up with it.": "Studio nie ma połączenia, więc w statystykach może zabraknąć tego, co przyszło od tego członka zespołu, odkąd Studio ostatnio pobrało jego dane.",
    "Nobody was removed, as the removal was not confirmed.": "Nikogo nie usunięto, bo usunięcie nie zostało potwierdzone.",
    "This folder holds a different team, so nobody was removed.": "W tym folderze jest inny zespół, więc nikogo nie usunięto.",
    "This team member is not on the team's list, so nothing changed.": "Tego członka zespołu nie ma na liście, więc nic się nie zmieniło.",
    "This Studio does not hold the team's current key, so nobody was removed.": "To Studio nie ma bieżącego klucza zespołu, więc nikogo nie usunięto.",
    "A file sealed for the team does not open with the key this Studio holds, so nobody was removed.": "Plik zapieczętowany dla zespołu nie otwiera się kluczem, który ma to Studio, więc nikogo nie usunięto.",
    "there is no team here led from this Studio, so there is nobody to remove": "tu nie ma zespołu prowadzonego z tego Studia, więc nie ma kogo usunąć",
    /* Invitations, automatic joining and the two lists (board 885, S2), in the copywriter's final words
       (her row 17 is not here, as no screen
       says it since a valid invitation joins with no press). */
    "Studio": "Studio",
    "Copy": "Kopiuj",
    "Off": "Wyłączone",
    "On": "Włączone",
    /* The copywriter's words */
    /* Slice 3, the person's name and the relay's row. In the copywriter's final wording. */
    /* The copywriter's words. */
    /* The copywriter's words. */
    /* Slice 3, cancelling an invitation. In the copywriter's final wording. */
    /* draft words: copywriter */
    /* Board 922, a desk refused and the relay did not take the answer: Studio sends it when it next reaches the relay. A draft, the copywriter's to replace. */
    "The team was not moved to a new key, as the move was not confirmed.": "Zespołu nie przeniesiono na nowy klucz, bo przeniesienie nie zostało potwierdzone.",
    "there is no team here led from this Studio, so there was no team to move to a new key": "tu nie ma zespołu prowadzonego z tego Studia, więc nie było czego przenosić na nowy klucz",
    "This folder holds a different team, so it was not moved to a new key.": "W tym folderze jest inny zespół, więc nie przeniesiono go na nowy klucz.",
    /* The catalog a joined desk has loaded (board 890), in the copywriter's final wording. */
    "revision {E}, published here": "wersja {E}, opublikowana tutaj",
    /* Board 902, the rev first and the date in parentheses after it. Drafts, the copywriter's to replace. */
    "rev {R}, published here": "wersja {R}, opublikowana tutaj",
    "changed at the desk, from rev {N}": "zmieniony na stanowisku, na podstawie wersji {N}",
    /* Board 899, a copy that came back and does not open as a catalog, and why. Drafts, the copywriter's to replace. */
    /* The Team page's row for a computer whose catalog Studio could not open. */
    "This team member's copy came back, but Studio could not open it as a catalog file, so nothing was imported.":
      "Kopia od tego członka zespołu wróciła, ale Studio nie mogło otworzyć jej jako pliku katalogu, więc nic nie zaimportowano.",
    "Studio could not open this team member's catalog file, so which catalog it uses is not known.": "Studio nie mogło otworzyć pliku katalogu tego członka zespołu, więc nie wiadomo, którego katalogu używa.",
    "What stopped it: {WHY}": "Powód: {WHY}",
    "it holds no reply": "nie ma w niej żadnej odpowiedzi",
    "The catalog was imported as a new one.": "Katalog zaimportowano jako nowy.",
    /* Working copies of catalogs the team does not list (board 962, stage 3), in the copywriter's words. */
    "This desk keeps copies of unlisted catalogs, but they cannot be opened on this computer, so nothing of them is shown.": "To stanowisko przechowuje kopie katalogów spoza listy, ale na tym komputerze nie da się ich otworzyć, więc nic z nich nie jest pokazane.",
    "This copy can no longer be read here, so nothing was imported. The desk may have changed or withdrawn it since.": "Tej kopii nie da się już tutaj odczytać, więc nic nie zaimportowano. Stanowisko mogło ją od tego czasu zmienić albo wycofać.",
    "This Studio's signing key is not open, so no request was made.": "Klucz podpisu tego Studia nie jest otwarty, więc prośby nie wysłano.",
    "This team member is not using a catalog this Studio can ask for.": "Ten członek zespołu nie używa katalogu, o który to Studio może poprosić.",
    "There is no team here led from this Studio, so no request was made.": "Tu nie ma zespołu prowadzonego z tego Studia, więc prośby nie wysłano.",
    "This team member did not answer within 7 days, so the request lapsed. Import can be asked for again.": "Ten członek zespołu nie odpowiedział w ciągu 7 dni, więc prośba wygasła. Można poprosić o kopię ponownie.",
    "There is no team here led from this Studio, so nobody can be invited.": "Tu nie ma zespołu prowadzonego z tego Studia, więc nie można nikogo zaprosić.",
    "For your IT department": "Dla działu IT",
    "Save the template…": "Zapisz szablon…",
    "Copy the values": "Kopiuj wartości",
    "Where to save the Group Policy template": "Gdzie zapisać szablon zasad grupy",
    "The template is in {FOLDER}, laid out as a PolicyDefinitions folder holds it.": "Szablon jest w folderze {FOLDER}, ułożony tak jak w folderze PolicyDefinitions.",
    "Team leader key copied to the clipboard.": "Klucz lidera zespołu skopiowano do schowka.",
    "There is no team here led from this Studio, so there is nothing to give the IT department.": "Tu nie ma zespołu prowadzonego z tego Studia, więc nie ma czego przekazać działowi IT.",
    "What this revision contains, how every reply in it came to be there, and who decided.": "Co zawiera ta wersja, jak trafiła do niej każda odpowiedź i kto o tym zdecydował.",
    "Export this pack": "Eksportuj ten pakiet",
    "About the names below": "O nazwach poniżej",
    "This revision": "Ta wersja",
    "Content hash": "Suma kontrolna treści",
    "recomputes over these bytes": "zgadza się z zawartością pliku",
    "This file has changed since it was published.": "Plik zmienił się po publikacji.",
    "Signature": "Podpis",
    "Every reply in revision {E}": "Każda odpowiedź w wersji {E}",
    "Every reply in rev {R}": "Każda odpowiedź w wersji {R}",
    "How it got here": "Jak tu trafiła",
    "Who decided": "Kto zdecydował",
    "When": "Kiedy",
    "accepted": "przyjęta",
    "written or imported": "napisana lub zaimportowana",
    "unchanged since {E}": "bez zmian od {E}",
    "unchanged since rev {R}": "bez zmian od wersji {R}",
    "unaccounted for": "nieudokumentowana",
    "published unsigned": "opublikowany bez podpisu",
    "verified against the key below": "zweryfikowany kluczem poniżej",
    "does not verify": "nie zgadza się",
    "there is no key on this computer to check it against":
      "na tym komputerze nie ma klucza, którym można go sprawdzić",
    "Replies in this revision": "Odpowiedzi w tej wersji",
    "Accepted from a proposal": "Przyjęte z propozycji",
    "Changed in this Studio": "Zmieniono w tym Studiu",
    "Unchanged since an earlier revision": "Bez zmian od wcześniejszej wersji",
    "Unaccounted for": "Nieudokumentowane",
    "What this pack does not show": "Czego ten pakiet nie pokazuje",

    /* THE FIVE REFUSALS THE PACK CAN MEET, which section 7 of tests/polish.mjs holds to this
       table exactly as it holds every other frame the node half throws. They are lower case
       and begin mid-sentence because that is what src/refusal.mjs's callers write. */
    "an audit pack needs a folder to write": "pakiet audytu potrzebuje folderu do zapisu",
    "{P} already holds an audit pack; a pack is written into a folder of its own":
      "{P} zawiera już pakiet audytu; pakiet zapisuje się do własnego folderu",
    "there is no audit pack at {P}: a pack carries a {F}": "w {P} nie ma pakietu audytu: pakiet zawiera {F}",
    "an audit pack holds one catalog-<edition>.json and {P} holds {N}":
      "pakiet audytu zawiera jeden plik catalog-<wersja>.json, a {P} zawiera {N}",
    "nothing has been published from {P} yet, so there is no revision to account for":
      "z {P} nic jeszcze nie opublikowano, więc nie ma wersji do rozliczenia",
    "The name beside each decision is the full name of the account signed in to Etiuda Studio when the decision was taken, as Microsoft or Google gave it. Where nobody was signed in or the account gave no name, and in decisions recorded before Etiuda Studio kept full names, it is the account name the computer's operating system reported. In both cases it shows which account decided, and does not prove which person sat at the computer.":
      "Nazwa przy każdej decyzji to imię i nazwisko z konta zalogowanego w Etiudzie Studio w chwili jej podjęcia, podane przez Microsoft lub Google. Jeśli nikt nie był zalogowany lub konto nie podało imienia i nazwiska, a także w decyzjach zapisanych, zanim Etiuda Studio zaczęła zapisywać pełne imiona i nazwiska, jest to nazwa konta podana przez system operacyjny komputera. W obu przypadkach wskazuje ona konto, z którego podjęto decyzję, i nie dowodzi, kto siedział przy komputerze.",
    "A signature proves that this catalog came from the key named in this pack and has not changed since it was signed. It does not show who holds that key.":
      "Podpis dowodzi, że ten katalog pochodzi od klucza wskazanego w tym pakiecie i nie zmienił się od chwili podpisania. Nie pokazuje, kto ten klucz posiada.",
    "There is no trusted time source. Every time in this pack is the reading of the clock on the computer where the decision was taken or where the catalog was published.":
      "Nie ma zaufanego źródła czasu. Każda godzina w tym pakiecie to odczyt zegara komputera, na którym podjęto decyzję albo opublikowano katalog.",
    "Nothing in this pack is confirmed by a server, so it shows that the key named here signed, but not whether that key was later copied or replaced.":
      "Nic w tym pakiecie nie jest potwierdzane przez serwer, więc pakiet pokazuje, że podpis złożono wskazanym tu kluczem, ale nie to, czy ten klucz został później skopiowany albo zastąpiony.",

    /* Retire, restore, undo and history (board 834, step 6, C07): the designer's sheet words where it has them
       (it says "biurko", the table "stanowisko"); where it has none the value is [PL pending] and the English. */
    "Active {N}": "Aktywne {N}",
    "Retired {N}": "Wycofane {N}",
    "All {N}": "Wszystkie {N}",
    "retired": "wycofana",
    /* The workbook's Status cell for a retired card (436896c9). */
    "Retired": "Wycofana",
    "Retire": "Wycofaj",
    "Restore": "Przywróć",
    /* Board 902: the rev first, its date in parentheses in {R}. A draft, the copywriter's to replace. */
    "Retired in rev {R}. The desks keep it out of sight, together with its stars, own edits and counts, until it is restored.":
      "Wycofana w wersji {R}. Stanowiska chowają ją razem z gwiazdkami, własnymi zmianami i licznikami, aż do przywrócenia.",
    "Retired in revision {E}. The desks keep it out of sight, together with its stars, own edits and counts, until it is restored.":
      "Wycofana w wersji {E}. Stanowiska chowają ją razem z gwiazdkami, własnymi zmianami i licznikami, aż do przywrócenia.",
    "Retired in this draft. Once the draft is published, the desks keep it out of sight, together with its stars, own edits and counts, until it is restored.":
      "Wycofana w tym szkicu. Po publikacji stanowiska schowają ją razem z gwiazdkami, własnymi zmianami i licznikami, aż do przywrócenia.",
    "History": "Historia",
    "From the published revisions in the archive, as far back as the first.":
      "Z opublikowanych wersji w archiwum, aż do pierwszej.",
    "added": "dodana",
    "title": "tytuł",
    "text": "treść",
    "restored":
      "przywrócona",
    "details":
      "szczegóły",
    "“{NOTE}”": "„{NOTE}”",
    "Compare": "Porównaj",
    "Restore this text": "Przywróć tę treść",
    "Deleted the reply “{TITLE}”.": "Usunięto odpowiedź „{TITLE}”.",
    "Restore the text of rev {N}": "Przywróć treść z wersji {N}",
    /* A whole edition back into the draft, from the Archive (the outside review of 2026-10-21, item 1): the lead
       engineer's draft words, plain, for the copywriter to refine. */
    "The changes made after it are dropped too: {N}.":
      "Zmiany wprowadzone po nim również zostaną odrzucone: {N}.",
    "Undo this restore?": "Cofnąć to przywrócenie?",
    "Restored rev {R} ({EDITION}) to the draft.": "Przywrócono do szkicu wersję {R} ({EDITION}).",
    "Restored revision {EDITION} to the draft.": "Przywrócono do szkicu wersję {EDITION}.",
    /* The three refusals src/studio.mjs raises for Undo and Restore this text. */
    "Studio no longer remembers the deleted reply, so the deletion cannot be undone":
      "Studio nie pamięta już usuniętej odpowiedzi, więc usunięcia nie da się cofnąć",
    "the catalog has changed since the reply was deleted, so the deletion can no longer be undone":
      "katalog zmienił się od usunięcia odpowiedzi, więc tego usunięcia nie da się już cofnąć",
    "rev {R} holds no reply {ID}, so there is no text in it to restore":
      "wersja {R} nie zawiera odpowiedzi {ID}, więc nie ma z niej treści do przywrócenia",
    "revision {E} holds no reply {ID}, so there is no text in it to restore":
      "wersja {E} nie zawiera odpowiedzi {ID}, więc nie ma z niej treści do przywrócenia",
    /* Bulk upkeep and the spreadsheet round trip (board 834, step 10, C09): the designer's sheet words where it has them (the
       strip, the bar, the Import page, the table's three words); where it has none the value is [PL pending] and the English,
       and the counted nouns and the short labels are written here for the copywriter to check. */
    "Find and replace":
      "Znajdź i zamień",
    "Replace with":
      "Zamień na",
    "Whole words":
      "Całe słowa",
    "Match case":
      "Wielkość liter",
    "Remove the ticked ({N})": "Usuń zaznaczone ({N})",
    "Replace the ticked": "Zamień zaznaczone",
    "Replace the ticked ({N})":
      "Zamień zaznaczone ({N})",
    "Preview":
      "Podgląd",
    "{PLACES}: {WHERE}":
      "{PLACES}: {WHERE}",
    "{N} place":
      "{N} miejsce",
    "{N} places":
      "{N} miejsc",
    "{N} reply selected":
      "{N} zaznaczona odpowiedź",
    "{N} replies selected":
      "{N} zaznaczonych odpowiedzi",
    "Move to a category":
      "Przenieś do kategorii",
    "Export replies":
      "Eksportuj odpowiedzi",
    "Shift+click selects a range":
      "Shift+klik zaznacza zakres",
    "Replaced: {PLACES} ({WHERE}).":
      "Zamieniono: {PLACES} ({WHERE}).",
    "Removed: {PLACES} ({WHERE}).": "Usunięto: {PLACES} ({WHERE}).",
    "Retired: {CARDS}.":
      "Wycofano: {CARDS}.",
    "Deleted: {CARDS}.":
      "Usunięto: {CARDS}.",
    "Moved to “{CATEGORY}”: {CARDS}.":
      "Przeniesiono do kategorii „{CATEGORY}”: {CARDS}.",
    "Accepted replies from Review: {N}":
      "Przyjęto odpowiedzi z części Do przejrzenia: {N}",
    /* Refusals src/studio.mjs raises for an import, a changed file and an undo. */
    "The catalog or the file has changed, so nothing was imported. The replies have been read again.":
      "Katalog lub plik się zmienił, więc nic nie zaimportowano. Odpowiedzi odczytano ponownie.",
    "the file has changed since it was shown, so nothing from it has gone in; chosen again, it shows what it holds now":
      "plik zmienił się od czasu podglądu, więc nic z niego nie trafiło; wybrany jeszcze raz pokaże, co zawiera teraz",
    /* An Undo whose proposal file is gone from the catalog. Words: placeholder. */
    "{P} is no longer there, so this change cannot be undone": "Nie ma już pliku {P}, więc tej zmiany nie można cofnąć",
    "This catalog is written by somebody else, so a change to it cannot be accepted here.":
      "Ten katalog pisze ktoś inny, więc nie można tu przyjąć w nim zmiany.",
    "This answer has already been sent, so it cannot be undone.":
      "Ta odpowiedź została już wysłana, więc nie można jej cofnąć.",
    "Pass on": "Przekaż autorowi",
    "Passed on to the author": "Przekazane autorowi",
    "With the author": "U autora",
    "Accepted by the author": "Autor przyjął",
    "Accepted in part by the author": "Autor przyjął część zmian",
    "Rejected by the author": "Autor odrzucił",
    "Changed by the author": "Autor zmienił",
    "Left as it is by the author": "Autor zostawił bez zmian",
    "Came back unanswered": "Wróciło bez odpowiedzi",
    "Came back, answer not known": "Wróciło, odpowiedź nieznana",
    "Undone. This is no longer open, so it does not wait here again.":
      "Cofnięto. Ta sprawa nie jest już otwarta, więc nie będzie tu ponownie czekać.",
    "Passed on by other teams' leaders": "Przekazane przez liderów innych zespołów",
    "{FILE} could not be read, so what was passed on may be missing here or shown as still waiting.":
      "Nie udało się odczytać pliku {FILE}, więc przekazane sprawy mogą być tu niewidoczne albo pokazane jako nadal czekające.",
    "Passed on to the author: {TITLE}": "Przekazano autorowi: {TITLE}",
    "Taken back: {TITLE}": "Wycofano: {TITLE}",
    "Etiuda's servers did not answer, so nothing was passed on. Try again in a moment.":
      "Serwery Etiudy nie odpowiedziały, więc nic nie zostało przekazane. Należy spróbować ponownie za chwilę.",
    "Etiuda's servers did not answer, so this is still with the author. Try again in a moment.":
      "Serwery Etiudy nie odpowiedziały, więc to nadal czeka u autora. Należy spróbować ponownie za chwilę.",
    "The author has already answered, so this cannot be taken back.":
      "Autor już odpowiedział, więc nie można tego wycofać.",
    "The author no longer sends this catalog to the team, so nothing was passed on.":
      "Autor nie wysyła już tego katalogu zespołowi, więc nic nie zostało przekazane.",
    "The revision this belongs to is not on this computer, so it cannot be passed on from here.":
      "Na tym komputerze nie ma wersji, której to dotyczy, więc nie można tego stąd przekazać.",
    "This has changed since it was shown, so nothing was passed on. The current text is shown now.":
      "Treść zmieniła się po wyświetleniu, więc nic nie zostało przekazane. Teraz widać aktualną.",
    "This is too large to pass on.": "Treść jest zbyt długa, aby ją przekazać.",
    "This cannot be passed on.": "Tego nie można przekazać.",
    "Etiuda's servers refused this, so nothing was passed on.": "Serwery Etiudy odmówiły przyjęcia, więc nic nie zostało przekazane.",
    "Etiuda's servers refused this, so it is still with the author.": "Serwery Etiudy odmówiły wycofania, więc to nadal czeka u autora.",
    "The record of what was passed on could not be read, so nothing was changed.": "Nie udało się odczytać zapisu przekazanych spraw, więc niczego nie zmieniono.",
    "Reports passed on: {N} of {M}. The others still wait here and can be passed on later.":
      "Przekazane zgłoszenia: {N} z {M}. Pozostałe nadal tu czekają i można je przekazać później.",
    "Etiuda's servers hold as much from this team as they can at one time, so nothing was passed on. Try again in a few days.":
      "Serwery Etiudy przechowują już tyle spraw tego zespołu, ile mogą naraz, więc nic nie zostało przekazane. Należy spróbować ponownie za kilka dni.",
    "Too much already waits for this author. This can be passed on once they have answered some of it.":
      "U tego autora czeka już zbyt wiele spraw. Tę będzie można przekazać, gdy odpowie na część z nich.",
    "The team's file has grown past {N} MB, more than Etiuda reads, so this change was not saved.":
      "Plik zespołu przekroczył {N} MB, a większego Etiuda nie odczyta, więc tej zmiany nie zapisano.",
    "Studio no longer remembers this change, so it cannot be undone":
      "Studio nie pamięta już tej zmiany, więc nie da się jej cofnąć",
    "the catalog has changed since, so this change can no longer be undone":
      "katalog zmienił się od tamtej pory, więc tej zmiany nie da się już cofnąć",
    /* Since the last edition's own undo refusals (board 862), written by the copywriter after the window
       leg polish 7a found the first three without Polish. */
    "Studio no longer holds this change, so it cannot be undone":
      "Studio nie pamięta już tej zmiany, więc nie da się jej cofnąć",
    "this place is no longer in the change, so it cannot be undone":
      "tego miejsca nie ma już w tej zmianie, więc zamiany nie da się tu cofnąć",
    "this place has changed since, so it can no longer be undone on its own":
      "tekst w tym miejscu zmienił się od tamtej pory, więc tej zamiany nie da się już cofnąć osobno",
    "the reply has changed since, so this change can no longer be undone on its own":
      "odpowiedź zmieniła się od tamtej pory, więc tej zmiany nie da się już cofnąć osobno",
    "the quick facts have changed since, so this change can no longer be undone on its own":
      "szybkie fakty zmieniły się od tamtej pory, więc tej zmiany nie da się już cofnąć osobno",
    "the catalog has changed there since, so this change can no longer be undone on its own":
      "katalog zmienił się w tym miejscu od tamtej pory, więc tej zmiany nie da się już cofnąć osobno",
    "a reply is in a category this change made, so the change can no longer be undone on its own":
      "w kategorii utworzonej tą zmianą jest już odpowiedź, więc tej zmiany nie da się już cofnąć osobno",
    "Published replies are retired and new ones deleted, so select one kind at a time.":
      "Opublikowane odpowiedzi się wycofuje, a nowe usuwa, więc należy zaznaczyć tylko jeden rodzaj.",
    "The category these replies were in has been deleted, so this change can no longer be undone on its own.":
      "Kategoria, w której były te odpowiedzi, została usunięta, więc tej zmiany nie można już cofnąć osobno.",
    "The next reply taken off this reply has been deleted, so this change can no longer be undone on its own.":
      "Kolejna odpowiedź odłączona od tej odpowiedzi została usunięta, więc tej zmiany nie można już cofnąć osobno.",
    "The scenario taken off this reply has been deleted, so this change can no longer be undone on its own.":
      "Sytuacja odłączona od tej odpowiedzi została usunięta, więc tej zmiany nie można już cofnąć osobno.",

    /* The Desks screen and its passphrase cover (board 834, the sealed team), with the refusals behind them: the
       engineer seat's Polish, written with the screen, for the copywriter to replace. */
    "Key": "Klucz",
    "Status": "Stan",
    "The team file in this folder is not this Studio's own, so it is left as it is.": "Plik zespołu w tym folderze nie pochodzi z tego Studia, więc zostaje bez zmian.",
    "The team file in this folder does not read whole, so it is left as it is.": "Pliku zespołu w tym folderze nie da się odczytać w całości, więc zostaje bez zmian.",
    "The team file in this folder is older than one this Studio has already seen, so it is left as it is.": "Plik zespołu w tym folderze jest starszy od tego, który to Studio już widziało, więc zostaje bez zmian.",
    "This computer cannot keep a team key for this Windows account. Signing out of Windows and back in, then reopening Etiuda Studio, may clear this.": "Na tym komputerze nie da się przechować klucza zespołu dla tego konta Windows. Pomóc może wylogowanie z systemu Windows, ponowne zalogowanie i ponowne otwarcie programu.",
    "A team key needs a keyring to be kept, and none is open on this computer. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, makes it available.": "Przechowanie klucza zespołu wymaga magazynu kluczy, a na tym komputerze żaden nie jest otwarty. Po zainstalowaniu lub odblokowaniu GNOME Keyring albo Portfela KDE i ponownym otwarciu programu będzie to możliwe.",
    /* Letting go of a team this Studio holds no keys for: the copywriter's words, section 8 of words-studio-door-and-neighbours, in
       the form with no team's name, which this Studio does not have for a team it holds no file or row for (the refusal included). */
    "This catalog belongs to a team whose keys are not in this Studio, so it cannot be published from here. Disconnecting it leaves the draft as it is, and the catalog can then be given a team again.": "Ten katalog należy do zespołu, którego kluczy nie ma w tym Studiu, więc nie można go stąd opublikować. Odłączenie zostawia szkic bez zmian, a katalog można potem znów przypisać do zespołu.",
    "Disconnect from the team…": "Odłącz od zespołu…",
    "Stop publishing this catalog to the team?": "Zakończyć publikowanie tego katalogu w zespole?",
    "Team members keep the revision they have.": "Członkowie zespołu zachowają wersję, którą mają.",
    "This Studio now has that team's keys, or the catalog no longer has a team, so nothing was disconnected.": "To Studio ma już klucze tego zespołu albo katalog nie ma już zespołu, więc niczego nie odłączono.",
    "This Studio does not hold the team's current key, so a sealed publish waits for it.": "To Studio nie ma bieżącego klucza zespołu, więc zapieczętowana publikacja na niego czeka.",
    /* Board 949 W5 and W6, the copywriter's words. */
    "{NAME}'s folder is no longer at {FOLDER}. If its drive is disconnected, the catalog opens again when the drive is connected. If this catalog's folder was moved, Point to this catalog's folder finds it, with its team and links. If the whole catalogs folder was moved or its drive letter changed, Change catalogs folder points Studio to it. A catalog that no longer exists can be closed with Close catalog.":
      "Folderu katalogu {NAME} nie ma już w miejscu {FOLDER}. Jeśli jego dysk jest odłączony, katalog otworzy się ponownie po podłączeniu dysku. Jeśli przeniesiono folder tego katalogu, przycisk Wskaż folder tego katalogu pozwala go odnaleźć wraz z zespołem i połączeniami. Jeśli przeniesiono cały folder katalogów albo zmieniła się litera dysku, przycisk Zmień folder katalogów pozwala go wskazać. Katalog, którego już nie ma, można zamknąć przyciskiem Zamknij katalog.",
    /* The same screen for a tab that remembers no catalog id (one kept before tabs did): its own paragraph, the two-act one without the point act. */
    "{NAME}'s folder is no longer at {FOLDER}. If its drive is disconnected, the catalog opens again when the drive is connected. If the whole catalogs folder was moved or its drive letter changed, Change catalogs folder points Studio to it. A catalog that no longer exists can be closed with Close catalog.":
      "Folderu katalogu {NAME} nie ma już w miejscu {FOLDER}. Jeśli jego dysk jest odłączony, katalog otworzy się ponownie po podłączeniu dysku. Jeśli przeniesiono cały folder katalogów albo zmieniła się litera dysku, przycisk Zmień folder katalogów pozwala go wskazać. Katalog, którego już nie ma, można zamknąć przyciskiem Zamknij katalog.",
    "Point to this catalog's folder…": "Wskaż folder tego katalogu…",
    "Point to this catalog's folder": "Wskaż folder tego katalogu",
    "{DIR} holds another catalog, {OTHER}, not {NAME}, so nothing was changed.": "W folderze {DIR} jest inny katalog: {OTHER}, a nie {NAME}, więc niczego nie zmieniono.",
    "{DIR} holds another catalog, not {NAME}, so nothing was changed.": "W folderze {DIR} jest inny katalog niż {NAME}, więc niczego nie zmieniono.",
    "{DIR} holds no catalog, so nothing was changed.": "W folderze {DIR} nie ma katalogu, więc niczego nie zmieniono.",
    "The catalog in {DIR} could not be read, so nothing was changed.": "Nie udało się odczytać katalogu w folderze {DIR}, więc niczego nie zmieniono.",
    "That catalog is already open in another tab.": "Ten katalog jest już otwarty w innej karcie.",
    "That folder is on a network share, which Studio does not open catalogs from, so nothing was changed.": "Ten folder leży w udziale sieciowym, z którego Studio nie otwiera katalogów, więc niczego nie zmieniono.",
    "That folder is inside Etiuda Studio's program folder, which an uninstall deletes, so nothing was changed.": "Ten folder leży w folderze programu Etiuda Studio, który znika przy odinstalowaniu, więc niczego nie zmieniono.",
    "That folder is inside Etiuda Studio's data folder, which an uninstall can delete, so nothing was changed.": "Ten folder leży w folderze danych programu Etiuda Studio, który może zniknąć przy odinstalowaniu, więc niczego nie zmieniono.",
    "Studio's settings file comes from a newer Studio, which this one cannot write over, so nothing was changed.": "Plik ustawień Studia pochodzi z nowszej wersji Studia, której ta wersja nie może nadpisać, więc niczego nie zmieniono.",
    "Sealed": "Zapieczętowane",
    "Off here; the desks stop offering it once the next publish reaches them.": "Wyłączone tutaj; stanowiska przestaną to oferować, gdy dotrze do nich następna publikacja.",
    "On here; the desks offer it once the next publish reaches them.": "Włączone tutaj; stanowiska zaczną to oferować, gdy dotrze do nich następna publikacja.",
    /* What the team key means for the lead, in place of its generation number (rev words, 2026-10-15). A draft, the copywriter's to replace. */
    "A team file is signed with this Studio's signing key, and Settings shows there is none yet.": "Plik zespołu podpisuje się kluczem podpisu tego Studia, a Ustawienia pokazują, że jeszcze go nie ma.",
    "This catalog is kept inside {FOLDER}, so a sealed copy there would sit beside the catalog in the clear; nothing was changed.": "Ten katalog leży w folderze {FOLDER}, więc zapieczętowana kopia leżałaby tam obok jawnego katalogu; nic nie zmieniono.",
    "The team file in {FOLDER} is not the team this Studio leads, so this catalog did not join it.": "Plik zespołu w folderze {FOLDER} nie należy do zespołu, który prowadzi to Studio, więc nie dołączono do niego tego katalogu.",
    "This team's catalogs go out in the clear, so another catalog cannot join it.": "Katalogi tego zespołu są publikowane jawnie, więc nie może do niego dołączyć inny katalog.",
    "{FOLDER} already holds {FILE}, which is another catalog, so this catalog did not join the team. Under another file name it can.": "W folderze {FOLDER} jest już plik {FILE}, a to inny katalog, więc nie dołączono tego katalogu do zespołu. Pod inną nazwą pliku będzie to możliwe.",
    "A move or a handover of this team is under way, so no catalog can join it until that ends. Nothing was changed.": "Trwa przeniesienie lub przekazanie tego zespołu, więc dopóki się nie zakończy, żaden katalog nie może do niego dołączyć. Nic nie zmieniono.",
    "The team's licence has ended, so no catalog can join the team until it is renewed. Nothing was changed.": "Licencja zespołu wygasła, więc dopóki nie zostanie odnowiona, żaden katalog nie może dołączyć do zespołu. Nic nie zmieniono.",
    "The team's licence is being renewed. The catalog can be added to the team once it completes.": "Trwa odnawianie licencji zespołu. Katalog będzie można dodać do zespołu po jego zakończeniu.",
    "This Studio does not lead that team as a sealed one, so the catalog did not join it. Nothing was changed.": "To Studio nie prowadzi tego zespołu jako zapieczętowanego, więc nie dołączono do niego katalogu. Nic nie zmieniono.",
    /* A catalog chooses its team, on the page (board 962 stage 5, T5): the cover's third choice, the Teams screen's Add a catalog to
       this team, the Writes to row of a team of several catalogs and the Desks screen's team catalog. */
    "The team": "Zespół",
    "Add to this team": "Dodaj do tego zespołu",
    "The catalog is in the team now, and every team member receives it.": "Katalog jest już w zespole i trafia do wszystkich jego członków.",
    "The catalog is in the team now, and every team member receives it with its next published revision.": "Katalog jest już w zespole, a jego członkowie otrzymają go z następną opublikowaną wersją.",
    "This Studio does not lead that team, so the team was not ended.": "To Studio nie prowadzi tego zespołu, więc zespół nie został rozwiązany.",
    /* End team refused for a team on the relay: the copywriter's words. */
    "The team was not ended. This computer could not connect, so Studio cannot tell whether the team still has members or a catalog. Try again once it is connected.":
      "Zespół nie został rozwiązany. Ten komputer nie mógł się połączyć, więc Studio nie wie, czy zespół nadal ma członków albo katalog. Należy spróbować ponownie po połączeniu.",
    "The team was not ended. Its licence has ended, so Studio cannot check whether the team still has members or a catalog. Renew the licence and end the team then, or leave it: a team is removed 90 days after its licence ends, or 30 days after a trial ends.":
      "Zespół nie został rozwiązany. Jego licencja wygasła, więc Studio nie może sprawdzić, czy zespół nadal ma członków albo katalog. Można przedłużyć licencję i wtedy rozwiązać zespół albo go zostawić: zespół jest usuwany 90 dni po wygaśnięciu licencji albo 30 dni po zakończeniu okresu próbnego.",
    "The team was not ended. It has members or a catalog added on another computer, which this one has only now received; they are shown on this page. A team can be ended once it has no members and no catalog.":
      "Zespół nie został rozwiązany. Ma członków albo katalog dodane na innym komputerze, które ten komputer otrzymał dopiero teraz; widać je na tej stronie. Zespół można rozwiązać, gdy nie ma członków ani katalogu.",
    "A shortcut can be an F key or a combination with Ctrl or Alt. Keys used for typing cannot be shortcuts.": "Skrótem może być klawisz F albo połączenie z Ctrl lub Alt. Klawisze używane do pisania nie mogą być skrótami.",
    "Back to the default": "Przywrócono domyślny skrót",
    "none": "brak",
    /* A catalog taken off a team. */
    "Remove {TITLE} from {TEAM}?": "Usunąć katalog {TITLE} z zespołu {TEAM}?",
    /* A catalog on a team led by somebody else than its author (ui/catalog-teams.js, shell/main.js). */
    "The team leader's Studio has not let this catalog in yet.": "Studio lidera zespołu nie dopuściło jeszcze tego katalogu.",
    "{PERSON} declined it.": "Propozycja została odrzucona. Decyzja: {PERSON}.",
    "{PERSON} stopped it. New revisions no longer reach this team.": "Odbiór zatrzymano. Decyzja: {PERSON}. Nowe wersje nie docierają już do tego zespołu.",
    "An administrator stopped it. New revisions no longer reach this team.": "Administrator zatrzymał wysyłanie. Nowe wersje nie docierają już do tego zespołu.",
    "The team has a new team leader, or it has ended. New revisions no longer reach it.": "Zespół ma nowego lidera albo został rozwiązany. Nowe wersje już do niego nie docierają.",
    "It was offered with a signing key that is no longer in use. New revisions no longer reach this team.": "Klucz podpisu, z którym zaproponowano katalog, nie jest już używany. Nowe wersje nie docierają już do tego zespołu.",
    "Sending was stopped. The team keeps the revision it has.": "Wysyłanie zostało zatrzymane. Zespół zachowuje wersję, którą ma.",
    "The team leader": "Lider zespołu",
    "The author": "Autor",
    "Offer again": "Zaproponuj ponownie",
    "Stop sending": "Zatrzymaj wysyłanie",
    "Offered. Nothing is sent until the team leader accepts.": "Zaproponowano. Nic nie zostanie wysłane, dopóki lider zespołu nie przyjmie katalogu.",
    "Offered again by an administrator: {NAME}, {DATE}.": "Ponowna propozycja administratora: {NAME}, {DATE}.",
    "Offered again by an administrator, {DATE}.": "Ponowna propozycja administratora, {DATE}.",
    "On rev {N}.": "Zespół ma wer. {N}.",
    "After a stop the team keeps the revision it has.": "Po zatrzymaniu zespół zachowa wersję, którą ma.",
    "Offer {CATALOG} to a team": "Zaproponuj zespołowi katalog {CATALOG}",
    "A team led by somebody else receives the catalog once its team leader accepts.": "Zespół, który prowadzi ktoś inny, otrzyma katalog, gdy jego lider go przyjmie.",
    "After accepting, that leader can also make their own copy of the catalog.": "Po przyjęciu lider może też utworzyć własną kopię katalogu.",
    "After accepting, you can also make your own copy of the catalog.": "Po przyjęciu można też utworzyć własną kopię katalogu.",
    "sent": "wysłano",
    "You are no longer a team leader on this licence. New revisions no longer reach this team.": "To konto nie ma już roli lidera zespołu w tej licencji. Nowe wersje nie docierają już do tego zespołu.",
    "{PERSON} is no longer a team leader and can no longer publish this catalog.": "{PERSON} nie jest już liderem zespołu i nie może publikować tego katalogu.",
    "{PERSON} stopped sending this catalog.": "Ten katalog nie jest już wysyłany. Decyzja autora: {PERSON}.",
    "An administrator stopped this catalog on every team.": "Administrator zatrzymał ten katalog we wszystkich zespołach.",
    "{PERSON} can no longer publish this catalog: their signing key is no longer in use, or they no longer have a seat on the licence.": "{PERSON} nie może już publikować tego katalogu: klucz podpisu tej osoby nie jest już używany albo nie ma ona już miejsca w licencji.",
    "{PERSON} offers this team the catalog {TITLE}.": "{PERSON} proponuje temu zespołowi katalog {TITLE}.",
    "This team is offered the catalog {TITLE}.": "Temu zespołowi zaproponowano katalog {TITLE}.",
    "Once accepted, every revision the author publishes reaches this team. The author sees which revision the team has, but not its people.": "Po przyjęciu do zespołu trafi każda wersja opublikowana przez autora. Autor widzi, którą wersję ma zespół, ale nie widzi jego członków.",
    "This team already has the catalog {TITLE}, with the same id. Accepting this offer replaces it.": "Ten zespół ma już katalog {TITLE} o tym samym identyfikatorze. Przyjęcie propozycji go zastąpi.",
    "The team receives {TITLE}, written by {PERSON}, rev {N}.": "Zespół otrzymuje katalog {TITLE}, wer. {N}. Autor: {PERSON}.",
    "The team receives {TITLE}, written by {PERSON}. No revision has arrived yet.": "Zespół będzie otrzymywać katalog {TITLE}. Autor: {PERSON}. Żadna wersja jeszcze nie dotarła.",
    "Stop puts rev {N} back on every computer of the team, under your signature.": "Zatrzymanie przywraca wer. {N} na wszystkich komputerach zespołu, z podpisem lidera.",
    "Stop keeps rev {N} on the team, under your signature.": "Po zatrzymaniu w zespole zostaje wer. {N}, z podpisem lidera.",
    "After a stop nothing is sent.": "Po zatrzymaniu nic nie zostanie wysłane.",
    "Stopped on this computer. It takes effect when Studio is next online.": "Zatrzymano na tym komputerze. Zmiana zacznie obowiązywać, gdy Studio znów będzie online.",
    "Stopped on this computer. It takes effect when Studio is next online, and the team then has rev {N}.": "Zatrzymano na tym komputerze. Zmiana zacznie obowiązywać, gdy Studio znów będzie online, a zespół będzie miał wtedy wer. {N}.",
    "Stop": "Zatrzymaj",
    "Put rev {N} back": "Przywróć wer. {N}",
    "Keep rev {N}": "Zostaw wer. {N}",
    "{PERSON} offers {TEAM} the catalog {TITLE}.": "{PERSON} proponuje zespołowi {TEAM} katalog {TITLE}.",
    "{TEAM} is offered the catalog {TITLE}.": "Zespołowi {TEAM} zaproponowano katalog {TITLE}.",
    "Open the team": "Otwórz zespół",
    "{TITLE}, written by {PERSON}": "{TITLE}, autor: {PERSON}",
    "Offer to a team…": "Zaproponuj zespołowi…",
    "Stop on every team": "Zatrzymaj we wszystkich zespołach",
    "not accepted yet": "jeszcze nie przyjęto",
    "After a stop each team keeps its revision until its team leader puts an earlier one back.": "Po zatrzymaniu każdy zespół zachowa swoją wersję, dopóki jego lider nie przywróci wcześniejszej.",
    "Catalogs on teams of other leaders": "Katalogi w zespołach innych liderów",
    "Each reaches a team only once its team leader has accepted it.": "Każdy trafia do zespołu dopiero wtedy, gdy przyjmie go lider zespołu.",
    "Sign in to offer a catalog to a team.": "Aby zaproponować katalog zespołowi, należy się zalogować.",
    /* An invitation to another team, told to a team leader who cannot take it: the designer's words. */
    "Declining an invitation waits for sign-in.": "Odrzucenie zaproszenia czeka na logowanie.",
    "Invitation to {TEAM}": "Zaproszenie do zespołu {TEAM}",
    "Invitation to another team": "Zaproszenie do innego zespołu",
    "From {LEAD}. Open until {DATE}.": "Od: {LEAD}. Zaproszenie ważne do {DATE}.",
    "Open until {DATE}.": "Zaproszenie ważne do {DATE}.",
    "A team leader cannot join another team, so your desk stays on its present team.": "Lider zespołu nie może dołączyć do innego zespołu, więc stanowisko zostaje w obecnym zespole.",
    "The inviting leader can offer your team a catalog instead.": "Zamiast tego lider, który zaprasza, może zaproponować swój katalog prowadzonemu tu zespołowi.",
    "An administrator can remove the team leader role.": "Rolę lidera zespołu może odebrać administrator.",
    "This invitation is no longer open. The leader who sent it can send a new one.": "To zaproszenie jest już nieaktualne. Lider, od którego przyszło, może wysłać nowe.",
    "declined ##invitation": "odrzucone",
    "Etiuda's servers did not answer, so Studio does not know whether this was done. This page shows it once they answer again.": "Serwery Etiudy nie odpowiedziały, więc nie wiadomo, czy zmiana została wprowadzona. Będzie to widać na tej stronie, gdy znów odpowiedzą.",
    "This account can no longer do this on the licence. Nothing was changed.": "To konto nie ma już w licencji prawa do tej czynności. Nic nie zmieniono.",
    "This revision is too large for a team. Make the catalog smaller, then publish again.": "Ta wersja jest za duża dla zespołu. Po zmniejszeniu katalogu należy opublikować go ponownie.",
    "This revision's number is more than 10,000 above the last one this team received, so the team does not take it.": "Numer tej wersji jest o ponad 10 000 wyższy od numeru ostatniej, którą ten zespół otrzymał, więc zespół jej nie przyjmuje.",
    "The licence does not cover this team at the moment.": "Licencja nie obejmuje obecnie tego zespołu.",
    "This Studio's place on the licence is not confirmed at the moment.": "Miejsce tego Studia w licencji nie jest obecnie potwierdzone.",
    "This team has no room for another revision at the moment.": "W tym zespole nie ma obecnie miejsca na kolejną wersję.",
    "The signing key cannot be opened on this computer.": "Na tym komputerze nie można otworzyć klucza podpisu.",
    "Etiuda's servers did not take this revision.": "Serwery Etiudy nie przyjęły tej wersji.",
    "That team cannot be offered a catalog just now: it has no leader, or it is changing leaders. Nothing was changed.": "Temu zespołowi nie można teraz zaproponować katalogu: nie ma lidera albo właśnie go zmienia. Nic nie zostało zmienione.",
    "The limit on catalogs with teams is reached. Stop one that is no longer needed, then offer this one again.": "Limit katalogów w zespołach został wyczerpany. Należy zatrzymać niepotrzebny katalog, a\u00a0potem zaproponować ten ponownie.",
    "This catalog is already on that team, or offered to it, from another author. Nothing was changed.": "Ten katalog, od innego autora, jest już w tym zespole albo został mu zaproponowany. Nic nie zostało zmienione.",
    "That offer is no longer open. Nothing was changed.": "Ta propozycja nie jest już aktualna. Nic nie zostało zmienione.",
    "This Studio already publishes that catalog to the team, so there is nothing to accept. Nothing was changed.": "To Studio już publikuje ten katalog dla tego zespołu, więc nie ma czego przyjmować. Nic nie zostało zmienione.",
    "This team has had a later revision under your signature, so this one cannot take its place. Put the later one back instead.": "Ten zespół miał już późniejszą wersję z podpisem jego lidera, więc ta nie może jej zastąpić. Należy przywrócić tamtą.",
    "The revision to go back to does not open on this computer, so nothing was changed. Stop the catalog on the computer where it was accepted.": "Wersja do przywrócenia nie otwiera się na tym komputerze, więc nic nie zostało zmienione. Katalog można zatrzymać na komputerze, na którym został przyjęty.",
    "The signing key does not open on this computer, so nothing was changed.": "Klucz podpisu nie otwiera się na tym komputerze, więc nic nie zostało zmienione.",
    /* One catalog on several teams (ui/catalog-teams.js). */
    "Add to a team…": "Dodaj do zespołu…",
    "Still on rev {N}.": "Nadal wer. {N}.",
    "Studio tries again by itself.": "Studio samo ponawia próbę.",
    "Sending rev {N}…": "Wysyłanie wer. {N}…",
    "Add {CATALOG} to a team": "Dodaj katalog {CATALOG} do zespołu",
    "Each team added is sent rev {N}.": "Każdy dodany zespół otrzyma wer. {N}.",
    "It leaves the Library on every team member's desk, and no new revision reaches them.": "Katalog zniknie z Biblioteki na stanowisku każdego członka zespołu i nie dotrze do nich żadna nowa wersja.",
    "The other teams keep it.": "Pozostałe zespoły go zachowają.",
    "Adding it to the team again restores it.": "Wraca po ponownym dodaniu do zespołu.",
    "Not sent yet": "Jeszcze nie wysłano",
    "Etiuda's servers cannot be reached just now.": "Serwery Etiudy są teraz niedostępne.",
    "This team's files on this computer cannot be saved just now.": "Plików tego zespołu nie można teraz zapisać na tym komputerze.",
    "No revision has reached it yet.": "Nie dotarła do niego jeszcze żadna wersja.",
    "Each team added receives the first revision when it is published.": "Każdy dodany zespół otrzyma pierwszą wersję, gdy zostanie opublikowana.",
    "The catalog no longer goes to {TEAM}. The other teams keep it.": "Katalog nie trafia już do zespołu {TEAM}. Pozostałe zespoły go zachowują.",
    "Computers that already use this catalog load this revision by themselves, between conversations. The others ask first.": "Komputery, na których ten katalog jest już używany, wczytają tę wersję samodzielnie, między rozmowami. Pozostałe najpierw o to zapytają.",
    "rev {REV} published to {A} of {B} teams": "wer. {REV} opublikowana, zespoły: {A} z {B}",
    "Take as a base": "Użyj jako podstawy",
    /* A team another computer of the leader's reached first, and what leaves Review with a team. */
    "This team has a different revision, published from another computer.": "Ten zespół ma inną wersję, opublikowaną z innego komputera.",
    "Publish again to give everyone the same revision.": "Aby wszyscy mieli tę samą wersję, należy opublikować katalog ponownie.",
    "{N} proposal from this team is still undecided and leaves Review.": "{N} nierozpatrzona propozycja tego zespołu zniknie z części Do przejrzenia.",
    "{N} proposals from this team are still undecided and leave Review.": "{N} nierozpatrzonych propozycji tego zespołu zniknie z części Do przejrzenia.",
    "Take off this team": "Odłącz od tego zespołu",
    "{TITLE}, not among this Studio's catalogs": "{TITLE}, poza katalogami tego Studia",
    "catalog {ID}, not among this Studio's catalogs": "katalog {ID}, poza katalogami tego Studia",
    "This team holds no catalog.": "Ten zespół nie ma żadnego katalogu.",
    "The catalog is off the team, and it publishes nowhere until it is given a team.": "Katalog jest już odłączony od zespołu i nie będzie nigdzie publikowany, dopóki nie otrzyma zespołu.",
    "This catalog is on no team, so it publishes nowhere yet. Put it on a team, or make one first.": "Ten katalog nie należy do żadnego zespołu, więc nigdzie jeszcze nie jest publikowany. Należy dodać go do zespołu albo najpierw utworzyć zespół.",
    /* The publishing refusal opens with its outcome, as Studio's refusals do; the page's own line above keeps the state's wording. */
    "Assign this catalog to a team before publishing.": "Przed publikacją należy przypisać katalog do zespołu.",
    "Part way off {TEAM}": "W trakcie odłączania od zespołu {TEAM}",
    "Finish taking off": "Dokończ odłączanie",
    "The team file in {FOLDER} does not read whole, so it is left as it is.": "Pliku zespołu w folderze {FOLDER} nie da się odczytać w całości, więc zostaje bez zmian.",
    "The team file in {FOLDER} is not this Studio's own, so it is left as it is.": "Plik zespołu w folderze {FOLDER} nie pochodzi z tego Studia, więc zostaje bez zmian.",
    "The team file in {FOLDER} is older than one this Studio has already seen, so it is left as it is.": "Plik zespołu w folderze {FOLDER} jest starszy od tego, który to Studio już widziało, więc zostaje bez zmian.",
    "there is no team here this Studio leads, so there is nothing to open": "tu nie ma zespołu prowadzonego z tego Studia, więc nie ma czego otworzyć",
    "This Studio has no signing key.": "To Studio nie ma klucza podpisu.",
    "This Studio's signing key could not be read.": "Nie udało się odczytać klucza podpisu tego Studia.",
    "This Studio's signing key could not be opened.": "Nie udało się otworzyć klucza podpisu tego Studia.",
    "There is no team here to hand over.": "Tu nie ma zespołu do przekazania.",
    "This team is not led by another signing key.": "Tego zespołu nie prowadzi inny klucz podpisu.",
    "This Studio does not hold the old signing key for this team.": "To Studio nie ma poprzedniego klucza podpisu tego zespołu.",
    "{FOLDER} is where this catalog publishes sealed, and a plain copy there would be read by anyone; nothing was written.": "Do folderu {FOLDER} ten katalog publikuje pliki zapieczętowane, a jawną kopię mógłby tam przeczytać każdy; nic nie zapisano.",
    /* Placeholder for the copywriter: missing-key line and relay messages without backup-restore wording. */
    "Sign in again to restore signing": "Należy zalogować się ponownie, aby przywrócić podpisywanie",
    "This Studio cannot sign yet. Sign in again to restore signing.":
      "To Studio nie może jeszcze podpisywać. Należy zalogować się ponownie, aby przywrócić podpisywanie.",
    /* The copywriter's words (hold 2, a relay team opened on a computer that holds no licence). */
    "This Studio holds no licence yet, so it cannot work with the team. Once it is signed in with an account that holds the licence, from the Menu, under Settings, then Account, this computer works with the team as the first one does.":
      "To Studio nie ma jeszcze licencji, więc nie może pracować z zespołem. Gdy zostanie tu zalogowane kontem z licencją (z menu, w Ustawieniach, w części Konto), ten komputer będzie pracować z zespołem tak samo jak pierwszy.",
    /* Draft for the copywriter. */
    "This Studio has no licence. Sign in under Account to use a licence or start a trial.":
      "To Studio nie ma licencji. Aby korzystać z licencji albo rozpocząć okres próbny, należy zalogować się w części Konto.", /* plant:g3-pl */
    "The licence names a different signing key from this Studio's, as happens when the key is made again after the licence was issued.":
      "Licencja wskazuje inny klucz podpisu niż klucz tego Studia; tak się dzieje, gdy klucz utworzono ponownie po wystawieniu licencji.",
    "This computer's clock reads a time before the licence begins; once the clock is right, the licence holds.":
      "Zegar tego komputera wskazuje czas sprzed początku licencji; po ustawieniu właściwego czasu licencja zadziała.",
    "The licence is damaged, or was not issued by Etiuda.":
      "Licencja jest uszkodzona albo nie została wystawiona przez Etiudę.",
    "The signing key did not open on this computer, so nothing was written.": "Klucz podpisu nie otworzył się na tym komputerze, więc nic nie zapisano.",
    /* W10, the copywriter's words (71692af3). */
    "A signing key needs a keyring to be kept, and none is open on this computer. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, makes it available.": "Przechowanie klucza podpisu wymaga magazynu kluczy, a na tym komputerze żaden nie jest otwarty. Po zainstalowaniu lub odblokowaniu GNOME Keyring albo Portfela KDE i ponownym otwarciu programu będzie to możliwe.",
    "This computer cannot keep a signing key for this Windows account. Signing out of Windows and back in, then reopening Etiuda Studio, may clear this.": "Na tym komputerze nie da się przechować klucza podpisu dla tego konta Windows. Pomóc może wylogowanie z systemu Windows, ponowne zalogowanie i ponowne otwarcie programu.",
    "This Studio has a signing key already, so no other was made.": "To Studio ma już klucz podpisu, więc nie utworzono drugiego.",
    /* The commitment mark and the cards that follow, in the card editor (board 814, step 11, S3b). The first eight are
       The copywriter's (S1 to S7 and M5; the tooltip is S4b, since the detector
       counts a done act); the rest are the engineer seat's, written with the screen, for the copywriter to replace. */
    "Commitment": "Zobowiązanie",
    "This reply commits the firm": "Ta odpowiedź zobowiązuje firmę",
    "Desks then show it with a stamp.": "Stanowiska pokażą ją wtedy z pieczątką.",
    "For a reply that tells the customer what the firm will do, or has done: a refund, a parcel sent, a date kept.": "Gdy odpowiedź mówi klientowi, co firma zrobi albo już zrobiła: zwrot pieniędzy, wysyłka, termin.",
    "Checks: “{PHRASE}” reads like a commitment.": "Kontrola: „{PHRASE}” brzmi jak zobowiązanie.",
    "Dismiss": "Pomiń",
    "Commitment: the firm is bound by this.": "Zobowiązanie: firma jest do tego zobowiązana wobec klienta.",
    "Next replies": "Kolejne odpowiedzi",
    "After this reply, every desk offers these in this order. Drag to reorder.": "Po tej odpowiedzi każde stanowisko proponuje te odpowiedzi w tej kolejności. Kolejność zmienia się przeciągnięciem.",
    "Show on the diagram": "Pokaż na diagramie",
    "Take it off this list": "Usuń z tej listy",
    "Add a reply": "Dodaj odpowiedź",
    "Find a reply by its title": "Wyszukiwanie odpowiedzi po tytule",
    "No reply's title holds that.": "Żaden tytuł odpowiedzi tego nie zawiera.",
    /* Assigned intents as chips with search picker (board 960). */
    "No scenario matches this.": "Żadna sytuacja do tego nie pasuje.",
    /* The editors' panel: its sections, their headings and lines, and what Save says is missing. */
    "One press copies all of it.": "Jedno naciśnięcie kopiuje całość.",
    "Several ways to say it. The agent picks one.": "Kilka sposobów. Konsultant wybiera jeden.",
    "Sent one after another. Each press copies the next.": "Wysyłane po kolei. Każde naciśnięcie kopiuje następny.",
    "The conversation's": "Język rozmowy",
    "As every other reply.": "Tak jak pozostałe odpowiedzi.",
    "Always {L}": "Zawsze {L}",
    "There are no scenarios yet.": "Nie ma jeszcze żadnej sytuacji.",
    "Alternative removed in every language.": "Usunięto wariant we wszystkich językach.",
    "Step removed in every language.": "Usunięto krok we wszystkich językach.",
    "The reply shows here as it is written.": "Tu widać odpowiedź w trakcie pisania.",
    "alternative {N} of {M}": "wariant {N} z {M}",
    "What the team will look for": "Tego będzie szukać zespół",
    "Write as the customer should read it": "Tak, jak ma to przeczytać klient",
    "Note for the team": "Notatka dla zespołu",
    "Never sent to the customer": "Nigdy nie trafia do klienta",
    "Sections": "Części",
    "Layout": "Układ",
    "Where the reply stands among the others.": "Miejsce odpowiedzi wśród innych.",
    "What the customer writes about. The reply is offered under each one ticked.": "O czym pisze klient. Odpowiedź pojawia się przy każdej zaznaczonej.",
    "Words an agent might search for that are not in the reply itself.": "Słowa, których można szukać, a których nie ma w samej odpowiedzi.",
    "No earlier versions yet.": "Nie ma jeszcze wcześniejszych wersji.",
    "A reply needs a text.": "Odpowiedź musi mieć tekst.",
    "Choose a category.": "Należy wybrać kategorię.",
    "This reply has been deleted. Create adds it as a new one.": "Ta odpowiedź została usunięta. Utwórz doda ją jako nową.",
    "This scenario has been deleted. Create adds it as a new one.": "Ta sytuacja została usunięta. Utwórz doda ją jako nową.",
    "This category has been deleted. Create adds it as a new one.": "Ta kategoria została usunięta. Utwórz doda ją jako nową.",
    "none yet": "jeszcze brak",
    "steps, {N}": "kroki: {N}",
    "alternatives, {N}": "warianty: {N}",
    "one text": "jeden tekst",
    "not written yet": "jeszcze bez tekstu",
    "No {L} text": "Brak tekstu: {L}",
    "{NAME} and {N} more": "{NAME} i {N} więcej",
    "{SHAPE}, always {L}": "{SHAPE}, zawsze {L}",
    "Not saved yet": "Jeszcze niezapisane",
    "Names": "Nazwy",
    "Linked replies": "Powiązane odpowiedzi",
    "Offered when this scenario is chosen. A press on a title opens the reply's editor.": "Podpowiadane po wybraniu tej sytuacji. Naciśnięcie tytułu otwiera edytor odpowiedzi.",
    "Its replies suit every scenario: a greeting, a goodbye.": "Jej odpowiedzi pasują do każdej sytuacji: powitanie, pożegnanie.",
    "Left empty, a language shows the first one's name.": "Puste pole pokazuje nazwę z pierwszego języka.",
    "not named yet": "jeszcze bez nazwy",
    "Another scenario already has this name.": "Inna sytuacja ma już tę nazwę.",
    "Another category already has this name.": "Inna kategoria ma już tę nazwę.",
    "Something is missing": "Czegoś brakuje",
    "Names the scenario in the list. It fills {SCENARIO_NOMINATIVE}.": "Nazwa sytuacji na liście. Wypełnia {SCENARIO_NOMINATIVE}.",
    "Reads after “help with”. It fills {SCENARIO_INSTRUMENTAL}.": "Czyta się po słowach „pomoc z”. Wypełnia {SCENARIO_INSTRUMENTAL}.",
    "It fills {SCENARIO_INSTRUMENTAL}.": "Wypełnia {SCENARIO_INSTRUMENTAL}.",
    "No greeting in {LANG}": "Brak powitania: {LANG}",
    "Retired replies left out: {N}.": "Pominięto wycofane odpowiedzi: {N}.",
    "Only retired replies are selected, and these are not exported.": "Wybrano tylko wycofane odpowiedzi, a\u00a0te nie są eksportowane.",
    "Commitments are found only in English and Polish texts. In other languages, they are marked by hand.": "Zobowiązania są wykrywane tylko w\u00a0tekstach po angielsku i\u00a0po polsku. W\u00a0innych językach oznacza się je ręcznie.",
    "What was done, for an internal comment. It fills {ACTION}.": "Co zrobiono, do komentarza wewnętrznego. Wypełnia {ACTION}.",

    /* NEXT REPLIES (ui/next-replies.js), the designer's words. */
    "Add a first reply": "Dodaj pierwszą odpowiedź",
    "No next replies yet": "Nie ma jeszcze kolejnych odpowiedzi",
    "Choose which reply can follow another. Etiuda Desk offers it as soon as the first is copied.": "Tutaj wybiera się, która odpowiedź może nastąpić po innej. Etiuda Desk proponuje ją zaraz po skopiowaniu pierwszej.",
    "Choose the first reply": "Wybierz pierwszą odpowiedź",
    "The reply you choose": "Wybrana odpowiedź",
    "This catalog has no replies yet.": "W\u00a0tym katalogu nie ma jeszcze odpowiedzi.",
    "Take off the diagram": "Usuń z\u00a0diagramu",
    "Drag the background to move the view.": "Przeciągnięcie tła przesuwa widok.",
    "Suggested ##next": "Propozycje",
    "Replies the team already copies one after the other": "Odpowiedzi, które zespół już kopiuje jedna po drugiej",
    "The team already copies these one after the other": "Zespół już kopiuje je jedna po drugiej",
    "Not on the diagram yet": "Jeszcze nie na diagramie",
    "Previous match": "Poprzedni wynik",
    "Next match": "Następny wynik",
    "Back to full size": "Przywróć pełny rozmiar",
    "Full size": "Pełny rozmiar",
    "Show the whole diagram": "Pokaż cały diagram",
    "A deleted reply": "Usunięta odpowiedź",
    "Agents do not see it": "Konsultanci jej nie widzą",
    "Retired, so agents do not see it": "Wycofana, więc konsultanci jej nie widzą",
    "What follows is drawn in full further up. Show it here too.": "Dalszy ciąg jest narysowany w\u00a0całości wyżej. Pokaż go także tutaj.",
    "Show what follows here": "Pokaż tutaj dalszy ciąg",
    "Fold what follows": "Zwiń dalszy ciąg",
    "Add a branch, or drag to a reply": "Dodaj odgałęzienie albo przeciągnij do odpowiedzi",
    "Add the next reply, or drag to one": "Dodaj kolejną odpowiedź albo przeciągnij do istniejącej",
    "Add a reply after it": "Dodaj odpowiedź po niej",
    "Add a reply before it": "Dodaj odpowiedź przed nią",
    "Add a reply between": "Dodaj odpowiedź pomiędzy",
    "Add a reply between ##button": "Dodaj pomiędzy",
    "Move with what follows it": "Przenieś z\u00a0dalszym ciągiem",
    "Move ##reply": "Przenieś",
    "Put “{REPLY}” after it": "Wstaw po niej „{REPLY}”",
    "“{REPLY}” is ready to move. Ctrl+V places it after the selected reply.": "„{REPLY}” czeka na przeniesienie. Ctrl+V wstawia ją po wybranej odpowiedzi.",
    /* What the drop will do, said by the hand and over the search. */
    "Place {N} of {TOTAL} after “{AFTER}”": "Miejsce {N} z\u00a0{TOTAL} po „{AFTER}”",
    "A branch after “{AFTER}”": "Odgałęzienie po „{AFTER}”",
    "After “{AFTER}”": "Po „{AFTER}”",
    "Before “{REPLY}”": "Przed „{REPLY}”",
    "Between “{FIRST}” and “{SECOND}”": "Między „{FIRST}” a\u00a0„{SECOND}”",
    "Move here": "Przenieś tutaj",
    "A first reply": "Pierwsza odpowiedź",
    "A new first reply": "Nowa pierwsza odpowiedź",
    "Off “{AFTER}”, still after “{OTHER}”": "Już nie po „{AFTER}”, nadal po „{OTHER}”",
    "Back to “{REPLY}”": "Z\u00a0powrotem do „{REPLY}”",
    "On to “{REPLY}”": "Dalej do „{REPLY}”",
    /* What an act did, with its Undo. */
    "“{REPLY}” now follows “{AFTER}”.": "„{REPLY}” następuje teraz po „{AFTER}”.",
    "“{REPLY}” now follows “{AFTER}”, with the {REPLIES} after it.": "„{REPLY}” następuje teraz po „{AFTER}” razem z\u00a0dalszym ciągiem ({REPLIES}).",
    "The order after “{AFTER}” has changed.": "Kolejność po „{AFTER}” jest zmieniona.",
    "“{REPLY}” now stands between “{FIRST}” and “{SECOND}”.": "„{REPLY}” stoi teraz między „{FIRST}” a\u00a0„{SECOND}”.",
    "“{REPLY}” is moved.": "Przeniesiono „{REPLY}”.",
    "“{REPLY}” is now a first reply.": "„{REPLY}” jest teraz pierwszą odpowiedzią.",
    "“{REPLY}” is now a first reply, with the {REPLIES} after it.": "„{REPLY}” jest teraz pierwszą odpowiedzią razem z\u00a0dalszym ciągiem ({REPLIES}).",
    "“{REPLY}” is off the diagram.": "„{REPLY}” nie jest już na diagramie.",
    "“{REPLY}” is off the diagram. What followed it stays.": "„{REPLY}” nie jest już na diagramie. Jej dalszy ciąg zostaje.",
    "“{REPLY}” no longer follows “{AFTER}”.": "„{REPLY}” nie następuje już po „{AFTER}”.",
    "“{REPLY}” no longer follows “{AFTER}”, and still follows “{OTHER}”.": "„{REPLY}” nie następuje już po „{AFTER}”, nadal po „{OTHER}”.",
    "“{REPLY}” no longer follows “{AFTER}”. It is now a first reply, with what comes after it.": "„{REPLY}” nie następuje już po „{AFTER}”. Jest teraz pierwszą odpowiedzią, z\u00a0dalszym ciągiem.",
    "“{REPLY}” is no longer suggested after “{AFTER}”.": "„{REPLY}” nie jest już proponowana po „{AFTER}”.",
    /* The search and a line's own bubble. */
    "Find a reply": "Szukaj odpowiedzi",
    "adds it and goes on to the next": "dodaje ją i\u00a0przechodzi do kolejnej",
    "the team copied it next {TIMES}": "zespół skopiował ją jako kolejną {TIMES}",
    "already comes before, so it leads back": "już występuje wcześniej, więc prowadzi z\u00a0powrotem",
    "already on the diagram": "już na diagramie",
    "already on the diagram, {REPLIES} after it": "już na diagramie, po niej {REPLIES}",
    "“{REPLY}” follows “{AFTER}”.": "„{REPLY}” następuje po „{AFTER}”.",
    "The team copied “{REPLY}” next after “{AFTER}” {TIMES}.": "Zespół skopiował „{REPLY}” jako kolejną po „{AFTER}” {TIMES}.",
    "The team copied it next {TIMES}.": "Zespół skopiował ją jako kolejną {TIMES}.",
    /* A write or an Undo refused whole. */
    "Nothing was changed, because one of these replies has changed in the meantime. The diagram now shows the draft as it stands.": "Nic nie zostało zmienione, ponieważ jedna z\u00a0tych odpowiedzi zmieniła się w\u00a0międzyczasie. Diagram pokazuje teraz aktualny szkic.",
    "This could not be undone, because one of these replies has changed since.": "Nie udało się tego cofnąć, ponieważ jedna z\u00a0tych odpowiedzi od tamtej pory się zmieniła.",
    "Changed what comes next: {CARDS}.": "Zmieniono dalszy ciąg: {CARDS}.",
    /* The team's suggestions in a reply's editor. */
    "The team also copied": "Zespół kopiował też",
    /* W14 of the copywriter's vision words: one verb for the act wherever
       it appears, in place of the old adopt wording, whose Polish was the one place "link" crept in. */
    "Link them": "Połącz te odpowiedzi",
    "Import replies": "Importuj odpowiedzi",
    "Import replies…": "Importuj odpowiedzi…",
    /* Where Export replies from a catalog's menu wrote the sheet: the designer's words. */
    "Replies exported to {FOLDER}.": "Odpowiedzi wyeksportowano do folderu {FOLDER}.",
    "and {N} more": "i jeszcze {N}",
    "One text": "Jeden tekst",
    "Alternatives": "Warianty",
    "Steps": "Kroki",
    "The agent chooses one of these to send.": "Konsultant wybiera, który z nich wysłać.",
    "Sent one after another, each when the agent is ready.": "Wysyłane po kolei, każdy następny wtedy, gdy konsultant będzie gotowy.",
    "One text, written above in each language's box.": "Jeden tekst, wpisany powyżej, w polu każdego języka.",
    "Label, {LANG} (optional)": "Etykieta, {LANG} (opcjonalnie)",
    "Alternative {N}": "Wariant {N}",
    "Step {N}": "Krok {N}",
    "A blank line would split this text in two on the desks, so it is saved as a single line break.": "Pusta linia podzieliłaby ten tekst na stanowiskach na dwa, więc zostanie zapisana jako zwykłe przejście do nowej linii.",
    "Add an alternative": "Dodaj wariant",
    "Add a step": "Dodaj krok",
    "Empty here, so the desks skip it in {LANG} and every later one moves up a place.": "Pole „{LANG}” jest puste, więc stanowiska je pominą, a każde następne pole przesunie się o miejsce wyżej.",
    /* The Replies block's three refusals, said after the screen's own lead-in (the copywriter's words). */
    "a reply holds one text, alternatives or steps": "odpowiedź zawiera jeden tekst, warianty albo kroki",
    "a reply needs at least one text that is not empty": "odpowiedź musi mieć co najmniej jeden niepusty tekst",
    "the version of Etiuda this Studio is built on does not read {MARK} as a marker": "wersja Etiudy, na której zbudowano to Studio, nie odczytuje {MARK} jako znacznika",
    "box {N} is empty in {CODE}, so the desks skip it and every later one moves up a place": "pole {N} jest puste w języku {CODE}, więc stanowiska je pominą, a każde następne przesunie się o miejsce wyżej",
    "Found in its keywords": "Znaleziona w słowach kluczowych",
    "Found in its note": "Znaleziona w notatce",
    "Not published. Earlier revisions of this catalog were signed, and this computer cannot sign now. Sign in again to restore signing.":
      "Nie opublikowano. Wcześniejsze wersje tego katalogu były podpisane, a ten komputer nie może teraz podpisywać. Należy zalogować się ponownie, aby przywrócić podpisywanie.",
    /* The New card cover's text box once a shape is chosen (E2): it holds the card's first reply. The lead engineer's
       words, for the copywriter to confirm. */
    "First step": "Pierwszy krok",
    "First alternative": "Pierwszy wariant",

    /* The lint list's fourth kind, a suggestion (board 814, S3e). The first twelve are the copywriter's
       (L1, L2, L4 to L7, and the six rule names at the end of section 2.1);
       the five after them are the engineer seat's, written with the screen, for the copywriter to replace. */
    "“{PHRASE}” reads like a commitment": "„{PHRASE}” brzmi jak zobowiązanie",
    "recognised by: {RULE}": "rozpoznano po: {RULE}",
    "Suggestion": "Podpowiedź",
    "Number changed elsewhere": "Liczba zmieniona gdzie indziej",
    "{NUMBER} was changed in “{FROM}”. This reply still has it.": "Liczbę {NUMBER} zmieniono w odpowiedzi „{FROM}”. Ta odpowiedź nadal ją zawiera.",
    "{N} other change": "inne zmiany:\u00a0{N}",
    "{N} other changes": "inne zmiany:\u00a0{N}",
    "In the draft": "W szkicu",
    "a promise for later": "obietnica na przyszłość",
    "a thing promised by a date": "rzecz obiecana na termin",
    "a charge waived": "zwolnienie z kosztu",
    "a promise in so many words": "obietnica wprost",
    "a promise on a condition": "obietnica pod warunkiem",
    "an act reported as done": "czynność podana jako wykonana",
    /* The numbers check: the copywriter's (section 2). "Removed from another
       card" is a whole sentence of its own, since in Polish the fallback takes another case. */
    "Numbers differ between languages": "Liczby różnią się w zależności od języka",
    "Still uses {NUMBER}": "Nadal zawiera {NUMBER}",
    "Removed from {FROM}": "Usunięto z odpowiedzi „{FROM}”",
    "Removed from another reply": "Usunięto z innej odpowiedzi",

    /* The Variables page, the card editor's use of variables and their lint (board 845): the copywriter's, from
       in her order. A key ending " ##" and a word is one
       English sentence with two Polish ones; the word is dropped where the English is shown. */
    "Variables": "Zmienne",
    "New variable": "Nowa zmienna",
    "Etiuda's own": "Wbudowane",
    "Your team's": "Własne",
    "changed": "zmieniona",
    "new": "nowa",
    "the customer's first name, in the genitive": "imię klienta w dopełniaczu",
    "The customer's first name, as written": "Imię klienta bez odmiany",
    "Words by the customer's gender": "Słowa dobrane do płci klienta",
    "Words by the time of day": "Słowa dobrane do pory dnia",
    "The agent's name as customers see it": "Imię konsultanta widoczne dla klientów",
    "The agent's initials": "Inicjały konsultanta",
    "Back to Etiuda's own": "Przywróć ustawienia domyślne",
    /* placeholder: the designer's words wanted, for a variable used only outside the replies */
    "Not deleted, because the catalog still uses {VAR}.": "Nie usunięto, bo katalog nadal używa {VAR}.",
    "Discard": "Odrzuć",
    "What it is for": "Do czego służy",
    "Capital letters and digits, starting with a letter.": "Wielkie litery i cyfry, na początku litera.",
    "{VAR} is already a variable here.": "Zmienna {VAR} już tu jest.",
    "Polish replies": "Odpowiedzi po polsku",
    "First name ##address": "Po imieniu",
    "Pani or Pan, with the first name": "Pani lub Pan z imieniem",
    "Pani or Pan, with the surname": "Pani lub Pan z nazwiskiem",
    "No name": "Bez imienia",
    "English replies": "Odpowiedzi po angielsku",
    "Title and surname": "Tytuł i nazwisko",
    "The desk reads the customer's gender from the first name, and the agent corrects it in one click.": "Płeć klienta stanowisko odczytuje z imienia, a konsultant poprawia ją jednym kliknięciem.",
    "{NAME}: {WORDS}": "{NAME}: {WORDS}",
    "If": "Jeśli",
    "or": "lub",
    "and": "i",
    "Add a condition": "Dodaj warunek",
    "Otherwise": "W pozostałych przypadkach",
    "Add a rule": "Dodaj regułę",
    "Rule {N}": "Reguła {N}",
    "Remove this rule": "Usuń tę regułę",
    "Choose a condition": "Wybierz warunek",
    "Etiuda's own: {VALUE}": "Domyślnie: {VALUE}",
    "left blank": "puste",
    "The clock": "Zegar",
    "Time": "Godzina",
    "Day of the week": "Dzień tygodnia",
    "Date": "Data",
    "Time of day": "Pora dnia",
    "The reply": "Odpowiedź",
    "Language": "Język",
    "The customer": "Klient",
    "Full name": "Imię i nazwisko",
    "First name": "Imię",
    "Gender": "Płeć",
    "The chat": "Rozmowa",
    "Number of scenarios": "Liczba sytuacji",
    "Scenario, name": "Sytuacja, nazwa",
    "The desk": "Stanowisko",
    "Agent": "Agent",
    "Role": "Rola",
    "is": "to",
    "is not": "to nie",
    "is one of": "jest wśród",
    "is before": "przed",
    "is after": "po",
    "is more than": "jest większa niż",
    "is less than": "jest mniejsza niż",
    "is set": "ma wartość",
    "is not set": "nie ma wartości",
    "male": "męska",
    "female": "żeńska",
    "nonbinary": "niebinarna",
    "morning": "ranek",
    "afternoon": "popołudnie",
    "evening": "wieczór",
    "not set ##value": "brak",
    "Morning": "Ranek",
    "Afternoon": "Popołudnie",
    "Evening": "Wieczór",
    "Male": "Męska",
    "Female": "Żeńska",
    "Nonbinary": "Niebinarna",
    /* The rows with no surname known (the engine's male-first, female-first, nonbinary-first): the copywriter's words. */
    "Male, first name only": "Męska, tylko imię",
    "Female, first name only": "Żeńska, tylko imię",
    "Nonbinary, first name only": "Niebinarna, tylko imię",
    "One picked": "Jedna wybrana",
    "Several picked": "Kilka wybranych",
    "Morning from": "Ranek od",
    "Afternoon from": "Popołudnie od",
    "Evening from": "Wieczór od",
    "first name, vocative": "imię w wołaczu",
    "first name, genitive": "imię w dopełniaczu",
    "first name": "imię",
    "surname": "nazwisko",
    "the chosen scenario, worded for a sentence": "wybrana sytuacja, w formie do zdania",
    "the chosen scenarios, worded for a sentence and joined with “and”": "wybrane sytuacje, w formie do zdania, połączone słowem „oraz”",
    "Insert variable": "Wstaw zmienną",
    "or type { in the text": "lub wpisz { w tekście",
    "words by gender": "słowa według płci",
    "words by the hour": "słowa według pory dnia",
    "As {NAME} would read them on {DAY} at {TIME}": "Tak przeczyta je {NAME}: {DAY}, {TIME}",
    "Another customer": "Inny klient",
    "This reply gives {VAR} fewer words than it has rules; the rest write the first.": "Ta odpowiedź podaje dla {VAR} mniej słów, niż zmienna ma reguł; w pozostałych wstawiane są pierwsze.",
    "This reply gives {GENDER} no words for nonbinary, so for a nonbinary customer the desk leaves that place to the agent.": "Ta odpowiedź nie podaje słów {GENDER} dla płci niebinarnej, więc przy płci niebinarnej stanowisko zostawi to miejsce konsultantowi.",
    /* ---- STUDIO'S LEFTOVERS (T3, W3, R2). The copywriter's words;
     * The arrows' English is the desk's own (tabsPrev,
     * tabsNext) and their Polish names what Studio's tabs hold. */
    "Show every open catalog": "Pokaż wszystkie otwarte katalogi",
    "Open catalogs": "Otwarte katalogi",
    "Scroll tabs left": "Przewiń katalogi w lewo",
    "Scroll tabs right": "Przewiń katalogi w prawo",
    /* {FOLDER} is the bare last folder name, never declined; {DRIVE} is the letter with its colon. */
    "Replies shown": "Pokazywane odpowiedzi",
    /* ---- PROJECTS AS PLACES (board 862), rows P1 to P14 of the vision words; the places' own captions and lines left with their
     * overlay when the canvas took its place, and the chord is what stays. */
    "Ctrl+Up": "Ctrl+strzałka w górę",
    /* ---- DROP, THEN TRIAGE (board 862), rows T1, T2 and T34 of the same draft. */
    "Import into {PROJECT}": "Import do katalogu {PROJECT}",
    "Review": "Do przejrzenia",
    /* board 1016 item 7: the proposal's table is a view, and this line opens the stack. The copywriter's words. */
    "Decide the waiting rows in Review": "Rozstrzygnij oczekujące wiersze w części Do przejrzenia",
    /* The stack, board 1016 item 7 (the test architect's F6 and F7). The copywriter's words. */
    /* The refusal of an accept given to a row that has been held since it was shown (the test architect's P5). Words: placeholder. */
    "it now needs checking first": "wiersz trzeba teraz najpierw sprawdzić",
    /* A file in the inbox too large to read. Words: placeholder. */
    "{FILE} is larger than {N} MB, so Etiuda does not read it": "Plik {FILE} ma ponad {N} MB, więc Etiuda go nie odczytuje",
    /* The window's close past its 10 s wait for the presses (the test architect's read). The copywriter's words. */
    "The passages you put back are still being saved. Close the window again to close it anyway.":
      "Przywrócone fragmenty wciąż się zapisują. Ponowne zamknięcie okna zamknie je mimo to.",
    /* A press in a view the file has moved on from, refused (the test architect's R2). The copywriter's words. */
    "Nothing was put back: this passage changed in another window after it was shown here. It now shows as it stands, and pressing it again puts that back.":
      "Niczego nie przywrócono: ten fragment zmienił się w innym oknie po tym, jak go tu pokazano. Teraz widać go takim, jaki jest, a ponowne naciśnięcie przywróci go w tej postaci.",
    /* The copywriter's words, ea86b9ee. A paste named in words; since board 1016 item 7, the stack's card for its rows. */
    "Imported from pasted text": "Import z wklejonego tekstu",
    /* The copywriter's words, follows 5 and 7 of the paste triage: what a Land says it
       landed when the file was a paste, in words and not a file name; the triage's line under its heading for a paste;
       and what Cancel drops on a paste. */
    "Closes the import and drops the pasted text. Nothing is written.": "Zamyka import bez zachowania wklejonego tekstu. Nic nie trafia do katalogu.",
    /* ---- REVIEW IN PLACE (board 862), rows R1 to R17 of the same draft. "Review" is the heading above and
     * this the button's verb, told apart by the suffix the table never shows. */
    "A file from a team member": "Nowy plik od członka zespołu",
    "{DESK} proposes changes to {PROJECT}: {CHANGES}.": "{DESK} proponuje zmiany w katalogu {PROJECT}: {CHANGES}.",
    "{DESK} reports an issue with a reply in {PROJECT}.": "{DESK} zgłasza odpowiedź z\u00a0problemem w\u00a0katalogu {PROJECT}.",
    "{DESK} reports an issue with {N} replies in {PROJECT}.": "{DESK} zgłasza odpowiedzi z\u00a0problemem w\u00a0katalogu {PROJECT}: {N}.",
    "Reported replies: {N}.": "Zgłoszone odpowiedzi: {N}.",
    "Later": "Później",
    "Review ##verb": "Przejrzyj",
    "Decided": "Rozstrzygnięte",
    /* ---- THE STACK, the Review door's screen: the copywriter's, as
     * written. A key ending " ##door", " ##card" or " ##tag" is her word where the same English already says another
     * Polish elsewhere. */
    /* What an answer saved or Undo took back, said in the Undo line. */
    "Saved to the draft: {TITLE}": "Zapisano w szkicu: {TITLE}",
    "Replies saved to the draft: {N}": "Odpowiedzi zapisane w szkicu: {N}",
    /* The bubble at a row, where a reply came in without its category or scenario. */
    "Its category is not in the catalog, so this reply is in “No category”.": "Jej kategorii nie ma w katalogu, więc odpowiedź jest w kategorii „Bez kategorii”.",
    "That category is not in the catalog, so this reply stays where it was.": "Tej kategorii nie ma w katalogu, więc odpowiedź zostaje tam, gdzie była.",
    "Its scenario is not in the catalog, so this reply is saved without it.": "Jej sytuacji nie ma w katalogu, więc odpowiedź zapisano bez niej.",
    "Its next reply is not in the catalog, so this reply is saved without it.": "Jej kolejnej odpowiedzi nie ma w\u00a0katalogu, więc odpowiedź zapisano bez niej.",
    "Replies in “No category”: {N}.": "Odpowiedzi w kategorii „Bez kategorii”:\u00a0{N}.",
    "Replies left in their category: {N}.": "Odpowiedzi pozostawione w swojej kategorii:\u00a0{N}.",
    "Stayed where it was": "Została tam, gdzie była",
    "Stayed where it was: {TITLE}": "Została tam, gdzie była: {TITLE}",
    "Marked as a commitment": "Oznaczono jako zobowiązanie",
    "No longer a commitment": "Już nie jest zobowiązaniem",
    "No longer retired": "Już nie jest wycofana",
    "Marked as a sample catalog": "Oznaczono jako katalog przykładowy",
    "No longer a sample catalog": "Już nie jest katalogiem przykładowym",
    "Only spacing or line breaks change.": "Zmieniają się tylko odstępy lub podziały wierszy.",
    "Only part was saved, and that part could not be undone: {PARTS}.": "Zapisano tylko część i nie udało się jej cofnąć: {PARTS}.",
    "Only part was undone: {PARTS}.": "Cofnięto tylko część: {PARTS}.",
    "Marked as a supporting category": "Oznaczono jako kategorię wspierającą",
    "No longer a supporting category": "Już nie jest kategorią wspierającą",
    "Changed: {FIELD}": "Zmieniono: {FIELD}",
    "Replies saved without a scenario: {N}.": "Odpowiedzi zapisane bez sytuacji:\u00a0{N}.",
    "Replies saved without a next reply: {N}.": "Odpowiedzi zapisane bez kolejnej:\u00a0{N}.",
    "Rejected: {TITLE}": "Odrzucono: {TITLE}",
    "Left as it is: {TITLE}": "Bez zmian: {TITLE}",
    "Marked as a commitment: {TITLE}": "Oznaczono jako zobowiązanie: {TITLE}",
    "Not a commitment: {TITLE}": "To nie zobowiązanie: {TITLE}",
    "Undone: {TITLE}": "Cofnięto: {TITLE}",
    /* Said where an Undo of several is refused in part. Words: placeholder. */
    "Replies that could not be undone: {N}.": "Odpowiedzi, których nie udało się cofnąć: {N}.",
    /* A close, a sign-out or a restart past its 10 s wait for Review's answers. Words: placeholder. */
    "Your answers in Review are still being saved. Pressing again goes on without waiting.": "Odpowiedzi z części Do przejrzenia wciąż się zapisują. Ponowne naciśnięcie pominie czekanie.",
    "Changed ##card": "Zmieniona",
    "Removed ##card": "Usunięta",
    "Check first ##card": "Najpierw sprawdzić",
    "This suggestion was written over an earlier version, so accepting it may undo a later change.": "Ta propozycja powstała na podstawie wcześniejszej wersji, więc jej przyjęcie może cofnąć późniejszą zmianę.",
    "It is not known which version this suggestion was written over, so accepting it may undo a later change.": "Nie wiadomo, na podstawie której wersji powstała ta propozycja, więc jej przyjęcie może cofnąć późniejszą zmianę.",
    "The catalog was changed here after the import was read, so accepting this may undo that change.": "Po odczytaniu importu zmieniono katalog w\u00a0tym miejscu, więc przyjęcie może cofnąć tę zmianę.",
    "This was removed from the catalog. Accepting it brings it back.": "Tę pozycję usunięto z\u00a0katalogu. Przyjęcie ją przywróci.",
    "Later ##tag": "Na później",
    "from {DESK}": "od: {DESK}",
    "from a team member": "od członka zespołu",
    "Also reported by {N} more.": "Inne osoby, które też to zgłosiły: {N}.",
    /* A flagged reply edited since the desk saw it. */
    "This reply has changed since it was reported.": "Odpowiedź zmieniono po zgłoszeniu.",
    "Accept ##door": "Przyjmij",
    "Correct the reply": "Popraw odpowiedź",
    /* A finding's first act, by what it mends (the designer's words). */
    "Correct the scenario": "Popraw sytuację",
    "Correct the category": "Popraw kategorię",
    "Correct the variable": "Popraw zmienną",
    "Correct in Catalog details": "Popraw w Szczegółach katalogu",
    "Add a category": "Dodaj kategorię",
    "Correct in Quick facts": "Popraw w Szybkich faktach",
    "Leave as it is": "Zostaw bez zmian",
    /* A damaged catalog file, the catalog's state in the status text and the Library's Checks: the designer's. */
    "Open the Archive": "Otwórz Archiwum",
    "{CATALOG} · the file is damaged": "{CATALOG} · plik jest uszkodzony",
    "{CATALOG} · the damaged file was replaced without the latest changes. The damaged one is kept as {FILE}.":
      "{CATALOG} · uszkodzony plik zastąpiono wersją bez ostatnich zmian. Uszkodzony zachowano jako {FILE}.",
    "file damaged": "plik uszkodzony",
    /* Studio's own fault, which stops the publish, in the publish window and in the status text: the designer's. */
    "Copy the details": "Skopiuj szczegóły",
    "Details copied": "Skopiowano szczegóły",
    "{CATALOG} · Studio's own error stops publishing": "{CATALOG} · błąd Studia wstrzymuje publikację",
    /* A publish that could not read the flag settlement store: the designer's. */
    "The team leaders' answers could not be read, so this revision went out without them. They return with the next publish once {FILE} can be read again.":
    "Nie udało się odczytać odpowiedzi liderów zespołu, więc ta wersja wyszła bez nich. Wrócą przy następnej publikacji, gdy plik {FILE} znów da się odczytać.",
    /* A Keep refused because the flag settlement store cannot be read: the designer's. */
    "{FILE} could not be read, so this answer was not saved. Publishing still works, only without the answers to proposals. Check that the catalog's folder can be reached and that no other program has the file open, then press {KEEP} again.":
    "Nie udało się odczytać pliku {FILE}, więc tej odpowiedzi nie zapisano. Publikowanie nadal działa, tylko bez odpowiedzi na propozycje. Należy sprawdzić, czy folder katalogu jest dostępny i czy żaden inny program nie ma otwartego tego pliku, a potem ponownie kliknąć {KEEP}.",
    "found by Studio": "wykryło Studio",
    /* ---- REVIEW AS ONE PAGE: the product designer's drawing, its sentences completed by the designer. */
    "Why it is here": "Dlaczego tu jest",
    "The marked words promise the customer something. Once marked as a commitment, the reply carries a stamp on every desk.": "Zaznaczone słowa coś klientowi obiecują. Odpowiedź oznaczona jako zobowiązanie ma na każdym stanowisku pieczątkę.",
    "{LANG}, unchanged": "{LANG}, bez zmian",
    "{N} decision waits": "Decyzje do podjęcia:\u00a0{N}",
    "{N} decisions wait": "Decyzje do podjęcia:\u00a0{N}",
    "{N} from {WHO}": "{WHO}:\u00a0{N}",
    "{N} from {M} team members": "propozycje członków zespołu:\u00a0{N}",
    "{N} imported from {WHO}": "odpowiedzi z importu {WHO}:\u00a0{N}",
    "{N} imported": "odpowiedzi z importu:\u00a0{N}",
    "{N} found by Studio": "znalezione przez Studio:\u00a0{N}",
    "{N} reported by the team": "zgłoszone przez zespół:\u00a0{N}",
    "{N} drafted by AI": "szkice AI:\u00a0{N}",
    "in the draft: {N}": "w szkicu:\u00a0{N}",
    "rejected: {N}": "odrzucone:\u00a0{N}",
    "left as they are: {N}": "bez zmian:\u00a0{N}",
    "Nothing waits for you.": "Nic nie czeka na decyzję.",
    "Changes the team suggests and replies it reports are shown here.": "Tu pojawiają się zmiany proponowane przez zespół i zgłoszone odpowiedzi.",
    "{PERSON} writes this catalog, so only they can accept a change to it.": "Autor: {PERSON}. Zmianę w tym katalogu może przyjąć tylko autor.",
    "{PERSON} no longer sends this catalog, so a change to it cannot be accepted.": "Autor: {PERSON}. Nowe wersje tego katalogu już nie przychodzą, więc nie można przyjąć w nim zmiany.",
    "The author no longer sends this catalog, so a change to it cannot be accepted.": "Autor nie wysyła już nowych wersji tego katalogu, więc nie można przyjąć w nim zmiany.",
    "Somebody else writes this catalog, so only they can accept a change to it.": "Ten katalog pisze ktoś inny. Zmianę może w nim przyjąć tylko autor.",
    "Changes the team suggests, replies it reports, imported replies and what Studio finds are shown here.": "Tu pojawiają się zmiany proponowane przez zespół, zgłoszone odpowiedzi, odpowiedzi z importu i to, co znajdzie Studio.",
    "Everything is decided.": "Wszystko rozstrzygnięte.",
    "Left for later": "Na później",
    "{NAME} brings {N} new replies": "{NAME} wnosi nowe odpowiedzi:\u00a0{N}",
    "{NAME} suggests {N} changes": "{NAME} proponuje zmiany:\u00a0{N}",
    "{NAME} found a promise that is not marked": "{NAME} znalazło nieoznaczoną obietnicę",
    "{NAME} found {N} promises that are not marked": "{NAME} znalazło nieoznaczone obietnice:\u00a0{N}",
    "{NAME} found a place to check": "{NAME} znalazło miejsce do sprawdzenia",
    "{NAME} found {N} places to check": "{NAME} znalazło miejsca do sprawdzenia:\u00a0{N}",
    "{NAME} reports an issue with {N} replies": "{NAME} zgłasza odpowiedzi z\u00a0problemem:\u00a0{N}",
    "{NAME} drafted a text": "{NAME}: 1",
    "{NAME} drafted {N} texts": "{NAME}:\u00a0{N}",
    "AI ##head": "Szkice AI",
    "A commitment": "Zobowiązanie",
    "Left as it is": "Bez zmian",
    "Rejected ##state": "Odrzucono",
    "Decided: {N}": "Rozstrzygnięte:\u00a0{N}",
    "Accept all {N}": "Zaakceptuj wszystkie:\u00a0{N}",
    "Accept {N}, leave {M} to check": "Zaakceptuj:\u00a0{N}, do sprawdzenia: {M}",
    "Not saved.": "Nie zapisano.",
    "The decision can be made again.": "Decyzję można podjąć ponownie.",
    /* placeholder: the designer's words wanted, for the pasted import's name and three singular forms. */
    "Pasted text": "Wklejony tekst",
    "{NAME} brings a new reply": "{NAME} wnosi nową odpowiedź",
    "{NAME} suggests a change": "{NAME} proponuje zmianę",
    "{NAME} reports an issue with one reply": "{NAME} zgłasza odpowiedź z\u00a0problemem",
    "Changed since you saw it": "Zmienione od ostatniego wyświetlenia",
    "Newer text from {DESK}.": "Nowszy tekst: {DESK}.",
    "it changed after it was opened": "wiersz zmienił się po otwarciu",
    "{ANSWER}: {TITLE}. Waiting: {N}.": "{ANSWER}: {TITLE}. Czeka: {N}.",
    "Moved to the end": "Przeniesiono na koniec",
    /* ---- THE VISION IDEAS OF THE DESIGNER (board 862): the copywriter's
     * landed as written. */
    "Moved “{TITLE}” to “{CATEGORY}”.": "Przeniesiono odpowiedź „{TITLE}” do kategorii „{CATEGORY}”.",
    "Found: {CARDS}, in one category.": "Znaleziono: {CARDS}; kategorie: 1.",
    "Found: {CARDS}, in {N} categories.": "Znaleziono: {CARDS}; kategorie: {N}.",
    /* In the margin, N1 to N10; N2 and N9 are the lint's own, already here. The kind names follow "jak" as written. */
    "Reads like {KIND}.": "Brzmi jak {KIND}.",
    "If the reply commits the firm, mark it, and desks show it with a stamp.": "Jeśli odpowiedź zobowiązuje firmę, warto ją oznaczyć: stanowiska pokażą ją wtedy z pieczątką.",
    "Mark as a commitment": "Oznacz jako zobowiązanie",
    "Not a commitment": "To nie zobowiązanie",
    "{AT} of {ALL} · F8: next": "{AT} z {ALL} · F8: następna",
    "Marked as a commitment. Still to answer: {N}. F8: next": "Oznaczono jako zobowiązanie. Do rozstrzygnięcia: {N}. F8: następna",
    "Noted: not a commitment. Still to answer: {N}. F8: next": "Odnotowano: to nie zobowiązanie. Do rozstrzygnięcia: {N}. F8: następna",
    "Every finding is answered.": "Wszystkie uwagi są rozstrzygnięte.",
    /* The language is named in the interface's language, in the form that needs no case (a colon, then the name). */
    "Finding {AT} of {ALL}: “{TITLE}”, {LANG} text.": "Uwaga {AT} z {ALL}: „{TITLE}”, język: {LANG}.",
    /* THE LIVE NOTE (the field hints): a field or variable name the catalog does not fill, with the near name offered, and one language left
       untouched while the other was edited. */
    "the greeting for the time of day": "powitanie dobrane do pory dnia",
    "the customer's name": "imię klienta",
    /* A variable's plain name on a reply's row: the desk's own words for an empty place. */
    "customer's name": "imię klienta",
    "customer's name (genitive)": "imię klienta (dopełniacz)",
    "customer's name (nominative)": "imię klienta (mianownik)",
    "gender": "płeć",
    "your initials": "Twoje inicjały",
    "your name": "Twoje imię",
    "time of day": "pora dnia",
    "scenario": "sytuacja",
    "action": "czynność",
    "the customer's full name": "imię i nazwisko klienta",
    "the customer's first name, as written": "imię klienta bez odmiany",
    "the name customers see": "nazwa, którą widzą klienci",
    "the initials of the name customers see": "inicjały nazwy, którą widzą klienci",
    "the role of the person on the chat": "rola osoby na czacie",
    "what was done, for internal comments": "co zostało zrobione, do komentarzy wewnętrznych",
    "the chosen scenario's name": "nazwa wybranej sytuacji",
    "words chosen by the time of day": "słowa dobrane do pory dnia",
    "words chosen by the customer's gender": "słowa dobrane do płci klienta",
    "a variable this catalog fills": "zmienna wypełniana przez katalog",
    "Perhaps {SUGGESTED}, {WHAT}?": "Może {SUGGESTED}, czyli {WHAT}?",
    /* THE TOKEN BUBBLE (the designer's sheet): the example's two lead-ins and the scenario pair's lines under the rule. */
    "In this catalog, for example:": "W tym katalogu na przykład:",
    "Now:": "Teraz:",
    "For a customer named Anna Nowak:": "Gdy klientka nazywa się Anna Nowak:",
    "For example:": "Na przykład:",
    "Its options:": "Do wyboru:",
    "Write a plain z before it in Polish; Etiuda turns it into ze where needed.": "Wystarczy przed nią samo z: Etiuda sama zmieni je na ze, gdy trzeba.",
    "A scenario with no wording for a sentence puts its name here.": "Sytuacja bez formy do zdania wstawi tu swoją nazwę.",
    "A scenario with no name puts its wording for a sentence here.": "Sytuacja bez nazwy wstawi tu formę do zdania.",
    "{TOKEN} is not a variable this catalog fills, so the customer would see it as typed, braces and all.": "Zmiennej {TOKEN} katalog nie wypełnia, więc klient zobaczyłby ją dosłownie, razem z nawiasami.",
    "{TOKEN} reaches the customer exactly as typed": "{TOKEN} trafi do klienta dosłownie",
    "This catalog fills no variable by that name.": "Katalog nie wypełnia zmiennej o tej nazwie.",
    "Change it to {SUGGESTED}": "Zamień na {SUGGESTED}",
    "{TAB} still has the previous text": "W karcie {TAB} jest jeszcze poprzedni tekst",
    "In that language, the reply still goes out as it was before this edit.": "W tym języku odpowiedź nadal wychodzi w postaci sprzed tej zmiany.",
    "Open {TAB}": "Otwórz {TAB}",
    "Changed to {SUGGESTED}. Still to answer: {N}. F8: next": "Zamieniono na {SUGGESTED}. Do rozstrzygnięcia: {N}. F8: następna",
    "Left as it is. Still to answer: {N}. F8: next": "Zostawiono bez zmian. Do rozstrzygnięcia: {N}. F8: następna",
    "Deleted. Still to answer: {N}. F8: next": "Usunięto. Do rozstrzygnięcia: {N}. F8: następna",
    "Finding: {HEADING}": "Uwaga: {HEADING}",
    "Finding {AT} of {ALL}: {HEADING}": "Uwaga {AT} z {ALL}: {HEADING}",
    /* By kind, from K1 to K17; K1, K6 and K15 are already here. The counted forms of a finding (usterka) and of a kind in
     * the locative are this seat's, from her notes to N5 and K3; the quotation marks around a phrase and the undo bar's
     * line after a mark, which is K16's first sentence, likewise. */
    "{N} finding": "{N} uwaga",
    "{N} findings": "{N} uwag",
    "{PHRASE}, and {N} more": "{PHRASE} i jeszcze {N}",
    "Marked as commitments: {N}.": "Oznaczono jako zobowiązania: {N}.",
    /* The tray, Y1 to Y13; Y1, Y3's reused four, Y6, Y7, Y9 and Y12 are already here. */
    "Replace in these": "Zamień w zaznaczonych",
    /* The bar of the rows selected, in any list: the sheet's words. */
    "Clear ##selection": "Odznacz wszystkie",
    "Show ##selection": "Pokaż",
    "Show ##orders": "Pokaż",
    "{N} of them not shown": "w\u00a0tym niewidoczne: {N}",
    "More": "Więcej",
    "Selected: {N}": "Zaznaczone: {N}",
    "Find in the selected replies": "Szukaj w zaznaczonych odpowiedziach",
    "Selected: {CARDS}": "Zaznaczone: {CARDS}",
    "{PLACES} in {N} of the {M} selected replies": "{PLACES} w {N} z {M} zaznaczonych odpowiedzi",
    "{PLACES} in the one selected reply": "{PLACES} w jedynej zaznaczonej odpowiedzi",
    /* Since the last edition, C1 to C23; C1, C4, C6, C9, C14, C15, C20 and C21 are already here. Four lines of the list
     * are this seat's, for changes her rows do not name: a card added, restored or otherwise changed, and the quick facts. */
    "Edited the {LANG} of “{TITLE}”": "Zmieniono treść {CODE} odpowiedzi „{TITLE}”",
    "Replaced “{WAS}” with “{NOW}”": "Zamieniono „{WAS}” na „{NOW}”",
    "Deleted “{WAS}”": "Usunięto „{WAS}”",
    "Renamed the old customer-name variable to {NAME}": "Zmieniono nazwę starej zmiennej imienia klienta na {NAME}",
    "Kept as it was where the new name would change the words: {N}.": "Bez zmiany tam, gdzie nowa nazwa zmieniłaby słowa: {N}.",
    "Kept the old customer-name variable where the new name would change the words: {N}.": "Zostawiono starą zmienną imienia klienta tam, gdzie nowa nazwa zmieniłaby słowa: {N}.",
    "Marked “{TITLE}” as a commitment": "Oznaczono odpowiedź „{TITLE}” jako zobowiązanie",
    "Retired the reply “{TITLE}”": "Wycofano odpowiedź „{TITLE}”",
    "{N} word": "{N} słowo",
    "{N} words": "{N} słów",
    "{PLACES} in {N} reply": "{PLACES} w {N} odpowiedzi",
    "{PLACES} in {N} replies": "{PLACES} w {N} odpowiedziach",
    "Undo here": "Cofnij w tym miejscu",
    "Open {N} editors?": "Otworzyć edytory: {N}?",
    "Each selected reply opens in an editor of its own.": "Każda zaznaczona odpowiedź otworzy się we własnym edytorze.",
    "Each selected scenario opens in an editor of its own.": "Każda zaznaczona sytuacja otworzy się we własnym edytorze.",
    "Undo for all {N} replies": "Cofnij we wszystkich odpowiedziach ({N})",
    "Restore {N} categories": "Przywróć kategorie ({N})",
    "Restore {N} scenarios": "Przywróć sytuacje ({N})",
    "Undo the whole change": "Cofnij całą zmianę",
    "Bring back {LANG}": "Przywróć język {LANG}",
    "Greetings": "Powitania",
    "Words that search skips": "Słowa pomijane w\u00a0wyszukiwaniu",
    "{LANG} becomes the primary language.": "Językiem głównym będzie {LANG}.",
    "undone": "cofnięte",
    "and {PLACES} more": "i jeszcze {PLACES}",
    "Undone: {LINE}": "Cofnięto: {LINE}",
    "Added the reply “{TITLE}”": "Dodano odpowiedź „{TITLE}”",
    "Restored the reply “{TITLE}”": "Przywrócono odpowiedź „{TITLE}”",
    "Changed the reply “{TITLE}”": "Zmieniono odpowiedź „{TITLE}”",
    "Edited the quick facts": "Zmieniono szybkie fakty",
    "Changed the categories": "Zmieniono kategorie",
    "Changed the scenarios": "Zmieniono sytuacje",
    "Changed the languages": "Zmieniono języki",
    "Removed the language {LANG}": "Usunięto język {LANG}",
    "Changed the variables": "Zmieniono zmienne",
    "Changed the catalog beyond its replies": "Zmieniono katalog poza odpowiedziami",

    /* The object menus, the rename in place and a project moved to the Recycle Bin (board 901). Drafted with the build,
       each Polish line written from what the row does rather than from the English; the copywriter's to replace. */
    "Actions": "Działania",
    "Show in folder": "Pokaż w folderze",
    "Copy the name": "Kopiuj nazwę",
    "Copy the path": "Kopiuj ścieżkę",
    "Copy the title": "Kopiuj tytuł",
    "Copy the text": "Kopiuj treść",
    "Copy the id": "Kopiuj identyfikator",
    "Copy the finding": "Kopiuj uwagę",
    "Copy the reply's title": "Kopiuj tytuł odpowiedzi",
    "Copy the code": "Kopiuj kod",
    "Copy the variable": "Kopiuj zmienną",
    "Copy the change": "Kopiuj opis zmiany",
    "Copied.": "Skopiowano.",
    /* The sign-in's Copy button, for a moment after a copy (ui/app.js signInCopyBtn): a label, no full stop. */
    "Copied": "Skopiowano",
    "Nothing was copied.": "Nic nie skopiowano.",
    "Rename": "Zmień nazwę",
    "Close the other catalogs": "Zamknij pozostałe katalogi",
    "Reply title": "Tytuł odpowiedzi",
    "Enter keeps the name, Esc leaves it as it was.": "Enter zatwierdza nazwę, Esc zostawia ją bez zmian.",
    "Removed “{NAME}”. Its folder goes to the Recycle Bin.": "Usunięto „{NAME}”. Folder katalogu trafi do Kosza.",
    "Removed “{NAME}”. Its folder goes to the Recycle Bin, and other leaders' teams stop receiving the catalog. Restoring the folder does not start that again.":
      "Usunięto „{NAME}”. Folder katalogu trafi do Kosza, a zespoły innych liderów przestaną otrzymywać ten katalog. Przywrócenie folderu tego nie wznowi.",
    "“{NAME}” is back.": "Katalog „{NAME}” wrócił na listę.",
    "{NAME} could not be moved to the Recycle Bin, so it stays where it is.":
      "Nie udało się przenieść katalogu {NAME} do Kosza, więc został na miejscu.",
    "{NAME} is not a catalog in Studio's catalogs folder, so it stays where it is.":
      "{NAME} nie jest katalogiem z folderu katalogów Studia, więc zostaje tam, gdzie jest.",
    "The folder the team reads from is inside {NAME}, so the catalog stays where it is.":
      "Folder, z którego czyta zespół, leży wewnątrz katalogu {NAME}, więc katalog zostaje na miejscu.",
    "The folder the team of {OTHER} reads from is inside {NAME}, so the catalog stays where it is.":
      "Folder, z którego czyta zespół katalogu {OTHER}, leży wewnątrz katalogu {NAME}, więc katalog zostaje na miejscu.",
    "{P} is not there any more.": "Tego już tu nie ma: {P}.",

    /* THE LICENCE COVER AND ITS REFUSALS (board 936, S6): A DRAFT, the engineer's, written from purpose in both languages,
       for the copywriter to replace. "Miejsce" is a seat and "stanowisko" a desk, as everywhere here; the relay is
       "przekaźnik Etiudy", as the team cover has it. The refusals are the shell's (shell/main.js LICENCE_SAID). */
    "Licence…": "Licencja…",
    "Licence": "Licencja",
    "Access to Etiuda's servers": "Dostęp do serwerów Etiudy",
    "Team licences": "Licencje zespołów",
    /* The server's own refusals, said by reason code in src/relay.mjs SERVER_SAID: the designer's words. */
    "The connection to Etiuda's servers was not accepted. Studio will try again.": "Serwery Etiudy nie przyjęły połączenia. Studio spróbuje ponownie.",
    "That file is larger than the server accepts.": "Ten plik jest większy, niż przyjmuje serwer.",
    "That desk already has as many items waiting as the server holds.": "Na to stanowisko czeka już tyle plików, ile serwer może przechować.",
    "The team has reached the space the server keeps.": "Zespół wykorzystał całe miejsce, jakie ma na serwerze.",
    "This signing key already holds as many teams as the server allows.": "Ten klucz podpisu prowadzi już tyle zespołów, na ile pozwala serwer.",
    "That many uploads in a minute is more than the server accepts.": "W ciągu minuty wysłano więcej plików, niż przyjmuje serwer.",
    "The server has no such file.": "Na serwerze nie ma takiego pliku.",
    "The licence could not be confirmed, so this was not done.": "Nie udało się potwierdzić licencji, więc tej czynności nie wykonano.",
    "This team's licence is waiting for its renewal, so that was not done.": "Licencja tego zespołu czeka na odnowienie, więc tej czynności nie wykonano.",
    "The licence could not be confirmed. Sign in again.": "Nie udało się potwierdzić licencji. Należy zalogować się ponownie.",
    "This computer's seat could not be confirmed. Sign in again.": "Nie udało się potwierdzić miejsca tego komputera. Należy zalogować się ponownie.",
    "The server could not answer that.": "Serwer nie mógł na to odpowiedzieć.",
    "None for this Studio": "Brak dostępu dla tego Studia",
    "Until {DATE}": "Do {DATE}",
    "Until {DATE}, for the trial": "Do {DATE}, na okres próbny",
    "Renewed automatically while the licence is paid.": "Odnawia się automatycznie, dopóki licencja jest opłacona.",
    "Checked": "Sprawdzono",
    "not yet": "jeszcze nie",
    "Check now": "Sprawdź teraz",
    /* WHERE A TEAM ON THE RELAY STANDS (board 935, G2 on Studio's side): the copywriter's words, in both languages. Each says
       the step, what comes next with its dates, that nothing on the desks or in Studio goes, and where a licence is renewed; the
       Polish keeps to no second person and puts every date behind "dnia". */
    "This team's licence ended on {UNTIL}. Its team members work as before until {READONLY}; after that they can only read what is on Etiuda's servers, and on {SWEPT} the team's copy is deleted from them. Nothing on the team's computers or in Studio is ever deleted. A licence is bought or renewed by the person who orders for the organisation: from the Menu, under Settings, then Account.":
      "Licencja tego zespołu wygasła dnia {UNTIL}. Do dnia {READONLY} zespół działa jak dotąd; potem może tylko odczytywać to, co jest na serwerach Etiudy, a dnia {SWEPT} jego kopia zostanie z nich usunięta. Z komputerów zespołu i ze Studia nic nie zostanie usunięte. Licencję kupuje lub przedłuża osoba, która składa zamówienia w organizacji: z menu, w Ustawieniach, w części Konto.",
    /* Read-only, a licence's or a trial's lapse and the deletion are said in parts: the sentence with a date that stands alone is a
       string of its own, left out where the relay told no such date (ui/app.js lapseSaid). Her words, split at her own full stops. */
    "This team's licence ended on {UNTIL}, and since {READONLY} the team can only read what is on Etiuda's servers: nothing new passes through them, from Studio or from a team member, so publishing waits for the renewal.":
      "Licencja tego zespołu wygasła dnia {UNTIL}, a od dnia {READONLY} zespół może tylko odczytywać to, co jest na serwerach Etiudy: nic nowego przez nie nie przechodzi, ani ze Studia, ani od członków zespołu, więc publikacja czeka na odnowienie.",
    "On {SWEPT} the team's copy is deleted from Etiuda's servers.": "Dnia {SWEPT} kopia zespołu zostanie usunięta z serwerów Etiudy.",
    "Nothing on the team's computers or in Studio is ever deleted. A licence is bought or renewed by the person who orders for the organisation: from the Menu, under Settings, then Account.":
      "Z komputerów zespołu i ze Studia nic nie zostanie usunięte. Licencję kupuje lub przedłuża osoba, która składa zamówienia w organizacji: z menu, w Ustawieniach, w części Konto.",
    "This team's licence or trial ended on {UNTIL}, and Etiuda's servers no longer carry its revisions.":
      "Licencja albo okres próbny tego zespołu skończyły się dnia {UNTIL} i serwery Etiudy nie przenoszą już jego wersji.",
    "Nothing on the team's computers or in Studio is ever deleted. For the team to go on, this Studio needs a licence: signing in, from the Menu, under Settings, then Account, brings one.":
      "Z komputerów zespołu i ze Studia nic nie zostanie usunięte. Aby zespół mógł działać dalej, to Studio potrzebuje licencji: daje ją zalogowanie się z menu, w Ustawieniach, w części Konto.",
    "This team's copy was deleted from Etiuda's servers on {SWEPT}, after its licence ended.": "Kopia zespołu została usunięta z serwerów Etiudy dnia {SWEPT}, po wygaśnięciu licencji.",
    "Nothing on the team's computers or in Studio was deleted.": "Z komputerów zespołu i ze Studia nic nie zostało usunięte.",
    /* THE RELAY BUBBLE (ui/settings-and-signin.js lapseParas): the designer's drawing, her words in both languages. The team is named in
       the title; the text is three short paragraphs, and the way through the Menu is left to the bubble's Licence button. */
    "Team licence: {TEAM}": "Licencja zespołu: {TEAM}",
    "The team's licence": "Licencja zespołu",
    "This team's licence ended on {UNTIL}.": "Licencja tego zespołu wygasła dnia {UNTIL}.",
    "Its team members work as before until {READONLY}; after that they can only read what is on Etiuda's servers, and on {SWEPT} the team's copy is deleted from them.":
      "Do dnia {READONLY} zespół działa jak dotąd; potem może tylko odczytywać to, co jest na serwerach Etiudy, a dnia {SWEPT} jego kopia zostanie z nich usunięta.",
    "The licence or trial ended on {UNTIL}, and Etiuda's servers no longer carry this team's revisions.":
      "Licencja albo okres próbny skończyły się dnia {UNTIL} i serwery Etiudy nie przenoszą już wersji tego zespołu.",
    "Nothing on the team's computers or in Studio is ever deleted.": "Z komputerów zespołu i ze Studia nic nie zostanie usunięte.",
    "For the team to go on, this Studio needs a licence.": "Aby zespół mógł działać dalej, to Studio potrzebuje licencji.",
    /* The steps without the three-part shape, cut at their own full stops. */
    "The team's licence is being renewed. This normally takes minutes, at most an hour.": "Trwa odnawianie licencji zespołu. Zwykle zajmuje to kilka minut, najwyżej godzinę.",
    "The team's licence could not be renewed yet. Studio retries each time it opens.": "Nie udało się jeszcze odnowić licencji zespołu. Studio ponawia próbę przy każdym uruchomieniu.",
    "Until then nothing new reaches the team, and Studio cannot publish.": "Do tego czasu nic nowego nie dociera do zespołu, a Studio nie może publikować.",
    "Renewing the licence lets the team go on.": "Odnowienie licencji pozwala zespołowi działać dalej.",
    "Renewing the licence brings the team back: at the next sync Studio puts it on Etiuda's servers again with its latest revision, and the team members on the team's list rejoin by themselves.":
      "Po odnowieniu licencji zespół wróci sam: przy następnej synchronizacji Studio ponownie umieści go na serwerach Etiudy z najnowszą wersją, a członkowie z listy zespołu dołączą sami.",
    /* The same refusal for an administrator's Studio without the Team leader role: placeholder words. */
    "Nothing was changed: leading a team needs the Team leader role, assigned in the organisation's Entra by its IT department. Once it is assigned, sign in again under Account.":
      "Nic nie zmieniono: prowadzenie zespołu wymaga roli Lider zespołu, którą przydziela dział IT organizacji w Entra. Po jej przydzieleniu należy zalogować się ponownie w części Konto.",
    /* The relay refusing a lead's call for want of a current certificate of the team's licence. */
    "Nothing was changed: this account no longer leads a team on this licence, or its seat has ended. Sign in again to renew it. If the seat was withdrawn, ask the licence owner.":
      "Nic nie zmieniono: to konto nie jest już liderem zespołu w\u00a0tej licencji albo straciło w\u00a0niej miejsce. Aby je odnowić, należy zalogować się ponownie. Jeśli miejsce zostało odebrane, należy zwrócić się do właściciela licencji.",
    /* A first create refused because another key already holds the team's id: the copywriter's words. */
    "This team cannot be renewed from this Studio. Start a new team and invite its team members again.":
      "Tego zespołu nie można odnowić z tego Studia. Należy założyć nowy zespół i ponownie zaprosić członków zespołu.",
    "This team could not be set up. Start a new team and invite its team members.":
      "Nie udało się utworzyć tego zespołu. Należy założyć nowy zespół i zaprosić członków zespołu.",
    /* The copywriter's words. */
    "This team was made on another computer. Sign in again to work with it here, or select Start a new team here on the Team page and invite its team members again.":
      "Ten zespół utworzono na innym komputerze. Aby pracować z nim tutaj, należy zalogować się ponownie albo wybrać Załóż tu nowy zespół na stronie Zespół i ponownie zaprosić członków zespołu.",
    /* A team gone from the relay for good: either cause, ended on another computer, removed after its licence. The copywriter's words. */
    "This team is no longer on Etiuda's service. If you ended it on another computer, end it here too. Otherwise, start a new team and invite its members again.":
      "Tego zespołu nie ma już w\u00a0usłudze Etiudy. Jeśli został rozwiązany na innym komputerze, należy rozwiązać go także tutaj. W\u00a0przeciwnym razie należy utworzyć nowy zespół i\u00a0ponownie zaprosić jego członków.",
    "This team was ended on another computer. End it here too.":
      "Ten zespół został rozwiązany na innym komputerze. Należy rozwiązać go także tutaj.",
    "This team was removed from Etiuda's service: a team is removed 90 days after its licence ends, or 30 days after a trial ends. Its catalogs on this computer are kept. To lead a team again, start a new one and invite its members again.":
      "Ten zespół został usunięty z\u00a0usługi Etiudy: zespół jest usuwany 90 dni po wygaśnięciu licencji albo 30 dni po zakończeniu okresu próbnego. Jego katalogi na tym komputerze pozostają. Aby znów prowadzić zespół, należy utworzyć nowy i\u00a0ponownie zaprosić jego członków.",
    /* The relay refused the key that signed this team's grant. The copywriter's words, by state: fetching, then nothing found yet. */
    "The team's licence is being renewed. This normally takes minutes, at most an hour. Until then nothing new reaches the team, and Studio cannot publish.":
      "Trwa odnawianie licencji zespołu. Zwykle zajmuje to kilka minut, najwyżej godzinę. Do tego czasu nic nowego nie dociera do zespołu, a Studio nie może publikować.",
    "The team's licence could not be renewed yet. Studio retries each time it opens. Until then nothing new reaches the team, and Studio cannot publish.":
      "Nie udało się jeszcze odnowić licencji zespołu. Studio ponawia próbę przy każdym uruchomieniu. Do tego czasu nic nowego nie dociera do zespołu, a Studio nie może publikować.",
    /* After the deletion, what a renewal does (the ruling, option (b)): the copywriter's words. */
    "Renewing the licence brings the team back: at the next sync Studio puts it on Etiuda's servers again with its latest revision, and the team members on the team's list rejoin by themselves. To renew: Menu, then Settings, then Account.":
      "Po odnowieniu licencji zespół wróci sam: przy następnej synchronizacji Studio ponownie umieści go na serwerach Etiudy z najnowszą wersją, a członkowie z listy zespołu dołączą sami. Licencję można odnowić z menu, w Ustawieniach, w części Konto.",
    "Unnamed team": "Zespół bez nazwy",
    /* Handing a team to the new signing key (board 931 (7)); the copywriter's words. */
    "Hand the team to the new signing key": "Przekaż zespół nowemu kluczowi podpisu",
    "Move the team to this Studio?": "Przenieść zespół do tego Studia?",
    "The team moves to this Studio and keeps its paid time. Team members' desks follow automatically. If the earlier computer may be compromised, start a new team instead.":
      "Zespół przejdzie do tego Studia i zachowa opłacony czas. Stanowiska członków zespołu zaktualizują się automatycznie. Jeśli poprzedni komputer mógł zostać przejęty, należy zamiast tego założyć nowy zespół.",
    "The team moves to this Studio. Team members' desks follow automatically. If the earlier computer may be compromised, start a new team instead.":
      "Zespół przejdzie do tego Studia. Stanowiska członków zespołu zaktualizują się automatycznie. Jeśli poprzedni komputer mógł zostać przejęty, należy zamiast tego założyć nowy zespół.",
    /* The handover asks why (the ruling); the copywriter's words. */
    "Why is the team moving to the new key?": "Dlaczego zespół przechodzi pod nowy klucz?",
    "A new computer": "Nowy komputer",
    "The team now uses this Studio. Every team member's desk updates automatically, including any that are off.":
      "Zespół korzysta teraz z tego Studia. Stanowiska wszystkich członków zespołu zaktualizują się automatycznie, również te wyłączone.",
    "The old key may be in other hands": "Stary klucz mógł trafić w cudze ręce",
    "Studio guards the team's keys anew, so once they next change, the old key opens nothing published after that. A team member switched off across the handover and that change will need a new invitation, and Studio names each one. The old key can still sign, so if it is surely in other hands, a new team is the safe way.":
      "Studio zabezpieczy klucze zespołu od nowa, więc gdy następnym razem się zmienią, stary klucz nie otworzy niczego, co zostanie opublikowane potem. Członek zespołu wyłączony w czasie przekazania i tej zmiany będzie potrzebował nowego zaproszenia, a Studio wskaże każde z nazwy. Stary klucz nadal może jednak podpisywać, więc jeśli na pewno jest w cudzych rękach, bezpieczną drogą jest nowy zespół.",
    "These team members have not taken the change and will need a new invitation: {NAMES}.":
      "Nowego zaproszenia będą potrzebować ci, którzy nie przyjęli zmiany: {NAMES}.",
    "Every team member has taken the change, so none needs a new invitation.":
      "Cały zespół przyjął zmianę, więc nikt nie potrzebuje nowego zaproszenia.",
    "Handing the team to the new signing key. If Studio closes before this ends, it carries on from where it stopped when it next starts.":
      "Trwa przekazywanie zespołu nowemu kluczowi podpisu. Jeśli Studio zamknie się wcześniej, po ponownym uruchomieniu dokończy od miejsca, w którym przerwało.",
    "The team now uses this Studio.":
      "Zespół korzysta teraz z tego Studia.",
    /* The catalogs a handover could not sign again under the new key; the designer's words. */
    "Desks can open these catalogs again once they are published: {NAMES}.":
      "Stanowiska otworzą te katalogi po ich ponownym opublikowaniu: {NAMES}.",
    "The team's licence has ended and Etiuda's servers no longer keep the team, so it was not handed over and nothing changed. To go on with the new key, sign in with an account that holds a licence, from the Menu, under Settings, then Account, and start a new team here on the Team page.":
      "Licencja zespołu wygasła i nie ma go już na serwerach Etiudy, więc zespołu nie przekazano i nic się nie zmieniło. Aby pracować dalej z nowym kluczem, trzeba zalogować się kontem z licencją, z menu, w Ustawieniach, w części Konto, i założyć tu nowy zespół na stronie Zespół.",
    "The handover did not complete, as no licence was issued for it. Sign in again under Account, then try again.":
      "Przekazanie nie zostało ukończone, ponieważ nie wydano dla niego licencji. Należy zalogować się ponownie w części Konto i spróbować jeszcze raz.",
    "The new signing key already leads 25 teams, the most it may, so this team was not handed over and stays as it was, under the old key. A place opens when a team's copy is deleted from Etiuda's servers after its licence ends, or write to us through etiuda.dev.":
      "Nowy klucz podpisu prowadzi już 25 zespołów, czyli najwięcej, ile może, więc tego zespołu nie przekazano; zostaje bez zmian, przy starym kluczu. Miejsce zwalnia się, gdy kopia zespołu zostanie usunięta z serwerów Etiudy po wygaśnięciu jego licencji; można też napisać do nas przez etiuda.dev.",
    "The handover did not complete. Try again shortly.":
      "Przekazanie nie zostało ukończone. Należy spróbować ponownie za chwilę.",
    "The team's handover is not complete. Its last step needs the computer that led the team before.":
      "Przekazanie zespołu nie zostało ukończone. Ostatni krok wymaga komputera, który wcześniej prowadził zespół.",
    /* draft words: copywriter */
    "The handover cannot be completed from this computer. Start a new team on the Team page instead.":
      "Nie można ukończyć przekazania z tego komputera. Należy zamiast tego założyć nowy zespół na stronie Zespół.",
    "This signing key has led the team before, so the team cannot be handed to it again. Nothing was changed.":
      "Ten klucz podpisu już prowadził ten zespół, więc nie można mu go ponownie przekazać. Nic nie zmieniono.",
    "This team has been handed to a new key 8 times, the most a team can be. A further key leads a new team: on the Team page, Start a new team here. Nothing was changed.":
      "Ten zespół przekazano już nowemu kluczowi 8 razy, czyli najwięcej, ile można. Kolejny klucz może prowadzić nowy zespół: na stronie Zespół, Załóż tu nowy zespół. Nic nie zmieniono.",
    /* Sign-in in place of the purchase key, the address's code and the trial by code: the copywriter's words. */
    /* What the licence service said when it did answer, for the Administration tab's acts: the designer's words. */
    "This concerns the licence owner, so only they can do it. Nothing was changed.":
      "Ta zmiana dotyczy właściciela licencji, więc może ją wprowadzić tylko on. Nic się nie zmieniło.",
    "This person is no longer on the licence, or this account no longer administers it. Nothing was changed.":
      "Tej osoby nie ma już w licencji albo to konto już nią nie zarządza. Nic się nie zmieniło.",
    "This person is no longer a co-administrator, so ownership was not transferred.":
      "Ta osoba nie jest już współadministratorem, więc własność nie została przeniesiona.",
    "The ownership of a trial licence cannot be transferred, so nothing was changed.":
      "Własności licencji próbnej nie można przenieść, więc nic się nie zmieniło.",
    "The transfer was already completed or cancelled, so nothing was changed.":
      "Przeniesienie zostało już zakończone lub anulowane, więc nic się nie zmieniło.",
    "The team or its leader changed while this was open, so nothing was changed. Start again from the current list.":
      "Zespół lub jego lider zmienili się, gdy to okno było otwarte, więc nic nie zapisano. Należy zacząć od nowa, na aktualnej liście.",
    "This computer must sign in again before this can be done. Nothing was changed.":
      "Ten komputer musi się najpierw ponownie zalogować. Nic się nie zmieniło.",
    "The licence service has a fault, so nothing was changed. Try again later.":
      "W usłudze licencji wystąpił błąd, więc nic się nie zmieniło. Należy spróbować później.",
    "The licence service did not accept this, so nothing was changed. Try again; if it happens again, write to us through etiuda.dev.":
      "Usługa licencji tego nie przyjęła, więc nic się nie zmieniło. Można spróbować ponownie; jeśli to się powtórzy, prosimy o wiadomość przez etiuda.dev.",
    /* A Remove from the licence of a person who became a co-administrator meanwhile. */
    "This person has become a co-administrator, so they were not removed. Take away their co-administrator role first; the owner or any co-administrator can.":
      "Ta osoba została w międzyczasie współadministratorem, więc nie usunięto jej. Najpierw trzeba odebrać jej tę rolę; może to zrobić właściciel albo każdy współadministrator.",
    /* An act asked from a sheet of a licence this Studio no longer acts on. */
    "The licence shown changed while this was open, so nothing was sent. Start again.":
      "Wyświetlana licencja zmieniła się w międzyczasie, więc nic nie wysłano. Należy zacząć jeszcze raz.",
    "This computer's clock is more than five minutes out, so the licence service did not take the request. Nothing changed. Once the clock is right, try again.":
      "Zegar tego komputera różni się o ponad pięć minut, więc usługa licencji nie przyjęła prośby. Nic nie zmieniono. Gdy zegar będzie ustawiony dobrze, można spróbować ponownie.",
    "There have been too many tries in the last hour. Try again later.": "W ostatniej godzinie było za dużo prób. Można spróbować ponownie później.",
    "The licence service answered with nothing this Studio accepts, so nothing was kept. Write to us through etiuda.dev.":
      "Usługa licencji odpowiedziała czymś, czego to Studio nie przyjmuje, więc nic nie zapisano. Prosimy o wiadomość przez etiuda.dev.",
    "The licence service could not be reached, so nothing was changed. Try again later.":
      "Nie udało się połączyć z usługą licencji, więc nic nie zmieniono. Można spróbować ponownie później.",
    /* Sign-in (board 980, stage 2): the copywriter's words in both languages. */
    "This Studio could not renew its sign-in. Sign in again below.":
      "To Studio nie mogło odnowić logowania. Należy zalogować się ponownie poniżej.",
    "That sign-in provider is not offered by this Studio, so nothing was changed.": "To Studio nie oferuje tego dostawcy logowania, więc nic nie zmieniono.",
    "The sign-in was cancelled, so nothing was changed.": "Logowanie anulowano, więc nic nie zmieniono.",
    "No browser could be opened for the sign-in, so nothing was changed. Try again once this computer has a browser set to open links.":
      "Nie udało się otworzyć przeglądarki do logowania, więc nic nie zmieniono. Można spróbować ponownie, gdy ten komputer będzie miał przeglądarkę ustawioną do otwierania linków.",
    "The sign-in provider ended the sign-in without an answer Studio can use, so nothing was changed. Try again.":
      "Dostawca logowania zakończył je bez odpowiedzi, której Studio może użyć, więc nic nie zmieniono. Można spróbować ponownie.",
    "The browser came back with an answer that was not this sign-in's, so it was not used. Try again.":
      "Przeglądarka wróciła z odpowiedzią, która nie należała do tego logowania, więc jej nie użyto. Można spróbować ponownie.",
    "The sign-in's answer had expired by the time Studio used it, so nothing was changed. Try again.":
      "Odpowiedź logowania wygasła, zanim Studio jej użyło, więc nic nie zmieniono. Można spróbować ponownie.",
    "No sign-in came back from the browser within five minutes, so nothing was changed. Try again.":
      "Przez pięć minut z przeglądarki nie wróciło żadne logowanie, więc nic nie zmieniono. Można spróbować ponownie.",
    "This account's sign-in was not accepted, so nothing was changed. Try again; if it happens again, write to us through etiuda.dev.":
      "Logowania tym kontem nie przyjęto, więc nic nie zmieniono. Można spróbować ponownie, a jeśli to się powtórzy, prosimy o wiadomość przez etiuda.dev.",
    /* A desk's seat (board 980, stage 3): the Desks screen and the shell's refusals. */
    "Release seat": "Zwolnij miejsce",
    "{NAME} is a co-administrator of this licence, so nothing was changed. Only the licence's owner or another administrator can do this.":
      "{NAME} współadministruje tą licencją, więc nic nie zmieniono. Może to zrobić tylko właściciel licencji albo inny administrator.",
    "A removal was refused because that person is a co-administrator of this licence, so nothing was changed. Only the licence's owner or another administrator can do this.":
      "Usunięcie odrzucono, ponieważ ta osoba współadministruje tą licencją, więc nic nie zmieniono. Może to zrobić tylko właściciel licencji albo inny administrator.",
    "This account no longer leads a team on this licence, or its seat has ended. Sign in again under Account to take one, if the licence still has one for this account.": "To konto nie jest już liderem zespołu w\u00a0tej licencji albo straciło w\u00a0niej miejsce. Aby je odzyskać, należy zalogować się ponownie w części Konto, jeśli licencja nadal przewiduje je dla tego konta.",
    /* Sign-in as the person's own (board 980): Studio's door, Settings' Account, the paid acts and the Team screen's list, the
       copywriter's final words. Her rule for Studio is applied where her line names Etiuda doing
       what Studio does ("Studio carries on"); her lead seat line leaves out "All {N} are in use.", which no answer can fill. */
    /* THE SIGN-IN SCREENS (the door redrawn as the product designer's handoff of the sign-in screens): the copywriter's pass, both
       languages, word for word. The managed list's Polish ties "z działu IT" and "okresu próbnego" with no-break spaces, so a one-letter
       word never ends a line and the last line never holds one word alone. */
    "Sign in to Etiuda Studio": "Logowanie do Etiudy Studio",
    "Sign in with a work or personal account to use its licence or start a 14-day trial.":
      "Logowanie kontem służbowym lub osobistym daje dostęp do jego licencji albo rozpoczyna 14-dniowy okres próbny.",
    "One person, on up to three computers.": "Jedna osoba, najwyżej na trzech komputerach.",
    "What signing in does": "Co daje logowanie",
    "Show less": "Zwiń",
    "The sign-in is checked at etiuda.dev.": "Logowanie jest sprawdzane na etiuda.dev.",
    "The licence's owner and administrators see the account's name, email address and picture. Other team leaders and the people on your teams see the name only.": "Imię, nazwisko, adres e-mail i zdjęcie z tego konta widzą właściciel i administratorzy licencji. Pozostali liderzy i osoby z prowadzonych zespołów widzą tylko imię i nazwisko.",
    "If the account has no licence, signing in starts a 14-day trial.":
      "Jeśli konto nie ma licencji, logowanie rozpoczyna 14-dniowy okres próbny.",
    "A work, school or personal account.": "Konto służbowe, szkolne lub osobiste.",
    "Studio completes the sign-in once the account is chosen.": "Po wybraniu konta Studio zakończy logowanie.",
    "The browser opens the sign-in page.": "W przeglądarce otwiera się strona logowania.",
    "The account is chosen there.": "Tam wybiera się konto.",
    "Studio completes the sign-in.": "Studio kończy logowanie.",
    "{PROVIDER} sign-in did not complete.": "Logowanie kontem {PROVIDER} nie powiodło się.",
    "Cannot reach the licence service.": "Nie można połączyć się z usługą licencji.",
    "This computer's clock is more than five minutes wrong. Correct it and try again.": "Zegar tego komputera różni się o ponad pięć minut. Należy go poprawić i spróbować ponownie.",
    "Signing in needs an internet connection. The sign-in buttons appear when this computer is online.":
      "Logowanie wymaga połączenia z internetem. Przyciski logowania pojawią się, gdy komputer połączy się z internetem.",
    "Etiuda Studio's trial ended on {STUDIO_END}. Catalogs open again once a licence is bought. Each catalog's draft can be saved as a file meanwhile.":
      "Okres próbny Etiudy Studio zakończył się {STUDIO_END}. Katalogi otworzą się ponownie po zakupie licencji. Do tego czasu szkic każdego katalogu można zapisać jako plik.",
    "Catalogs open only for an account with a seat. The licence is managed from the Menu, under Settings, then Account.":
      "Katalogi otwierają się tylko na koncie z miejscem w licencji. Licencją zarządza się z menu, w Ustawieniach, w części Konto.",
    "Sign in with a work Microsoft account. The organisation's IT department decides who uses Etiuda.":
      "Należy zalogować się służbowym kontem Microsoft. O tym, kto korzysta z Etiudy, decyduje dział IT organizacji.",
    "The organisation's Etiuda administrator and the leader of a team you join or ask to join see your name, work address and picture. Other team leaders and people on your team see the name only. Without a role or team, all three are deleted 30 days after the last sign-in.":
      "Imię, nazwisko, adres służbowy i zdjęcie widzą administrator Etiudy w organizacji i lider zespołu, do którego konto należy lub prosi o przyjęcie. Pozostali liderzy i osoby z tego samego zespołu widzą tylko imię i nazwisko. Bez roli i zespołu dane są usuwane 30 dni po ostatnim logowaniu.",
    "The organisation holds the licence. Its IT department gives access by assigning an Etiuda role.":
      "Licencja należy do organizacji. Dostęp nadaje jej dział IT, przypisując kontu rolę Etiudy.",
    "Your organisation has not assigned this account an Etiuda role, so it cannot sign in here. Your IT department can assign one.":
      "Organizacja nie przypisała temu kontu roli Etiudy, więc nie może się ono tu zalogować. Rolę może przypisać dział IT organizacji.",
    /* Studio's door: the way out and placeholders for unworded states. */
    "Save the drafts as files…": "Zapisz szkice jako pliki…",
    "The files hold the drafts as last saved, without the unsaved text in open editors. That text stays in the editors until Studio is closed or restarted or this account signs out, and can be reached once this account has a working licence and a seat.": "Pliki zawierają szkice w ostatnio zapisanej postaci, bez niezapisanego tekstu z otwartych edytorów. Ten tekst pozostaje w edytorach do zamknięcia lub ponownego uruchomienia Studia albo do wylogowania tego konta i będzie dostępny, gdy to konto będzie mieć działającą licencję i miejsce w niej.",
    "Each catalog's draft can still be saved to a chosen folder as a catalog file, with its replies as a CSV file. Published revisions are already files in each catalog's archive on this computer.":
      "Szkic każdego katalogu można nadal zapisać w wybranym folderze jako plik katalogu, a jego odpowiedzi jako plik CSV. Opublikowane wersje są już plikami w archiwum każdego katalogu na tym komputerze.",
    "This account manages the licence but has no seat on it.": "To konto zarządza licencją, ale nie ma w niej miejsca.",
    /* The copywriter's lines for the first-hour finding 17: the door says catalog, never project. */
    "The trial has ended. Catalogs open again once a licence is bought.":
      "Okres próbny zakończył się. Katalogi otworzą się ponownie po zakupie licencji.",
    "This account holds no licence on this computer, so no catalog opens yet.":
      "To konto nie ma licencji na tym komputerze, więc żaden katalog się jeszcze nie otworzy.",
    /* A seat held but not taken (unseatedWords): the copywriter's words. */
    "This account's seat needs a newer version of Studio, so catalogs cannot be opened. Install the latest version.":
      "Miejsce tego konta wymaga nowszej wersji Studia, więc nie można otwierać katalogów. Należy zainstalować najnowszą wersję.",
    "This account's seat on this computer could not be confirmed, so catalogs cannot be opened. Check now tries again.":
      "Nie udało się potwierdzić miejsca tego konta na tym komputerze, więc nie można otwierać katalogów. Przycisk Sprawdź teraz ponawia próbę.",
    "This account's seat on this computer has lapsed, so catalogs cannot be opened. Check now renews it.":
      "Miejsce tego konta na tym komputerze wygasło, więc nie można otwierać katalogów. Przycisk Sprawdź teraz je odnowi.",
    "Catalogs open again after a fresh sign-in on this computer.":
      "Katalogi będzie można otworzyć po ponownym zalogowaniu się na tym komputerze.",
    "The licence for this account has ended, so catalogs do not open. Studio checks the licence each time it opens.": "Licencja tego konta wygasła, więc katalogi się nie otwierają. Studio sprawdza licencję przy każdym uruchomieniu.",
    "Sign in to use Etiuda Studio.": "Aby korzystać z Etiudy Studio, należy się zalogować.",
    "Sign in with Microsoft": "Zaloguj się kontem Microsoft",
    "Sign in with Google": "Zaloguj się kontem Google",
    /* The sign-in lab's provider (src/signin-lab.cjs), drawn only in a development Studio: placeholder: the copywriter. */
    "Sign in with {PROVIDER}": "Zaloguj się przez {PROVIDER}",
    "Microsoft: a work, school or personal account.": "Microsoft: konto służbowe, szkolne lub osobiste.",
    "Google: a Workspace or personal account.": "Google: konto Workspace lub osobiste.",
    "Finish signing in in the browser": "Logowanie trzeba dokończyć w przeglądarce",
    "Waiting for {PROVIDER}; Studio carries on by itself when you come back.": "Oczekiwanie na {PROVIDER}; Studio samo przejdzie dalej po powrocie.",
    "Open the browser again": "Otwórz przeglądarkę ponownie",
    "The sign-in service could not be reached.": "Nie udało się połączyć z usługą logowania.",
    "Nothing changed: this computer is not signed in, and Studio works as before.": "Nic się nie zmieniło: ten komputer nie jest zalogowany, a Studio działa jak dotąd.",
    "This account's organisation has not allowed Etiuda at its sign-in provider.": "Organizacja tego konta nie dopuściła Etiudy u swojego dostawcy logowania.",
    "Its IT department can allow it; another account can be used meanwhile.": "Może to zmienić jej dział IT; do tego czasu można użyć innego konta.",
    "No Etiuda licence has a seat for this account.": "Żadna licencja Etiudy nie ma miejsca dla tego konta.",
    "This licence has no free seat.": "Ta licencja nie ma wolnego miejsca.",
    "The licence's owner can release one in Studio, from the Menu, under Settings, then Account.":
      "Właściciel licencji może zwolnić jedno w Studiu, z menu, w Ustawieniach, w części Konto.",
    /* The relay's refusal of a trial's grant over a paid licence not yet run out (the Team page): the copywriter's words. */
    "The team keeps working on its paid licence until the paid time it already holds runs out, within 45 days.":
      "Zespół nadal działa na płatnej licencji do wyczerpania opłaconego już czasu, najdłużej przez 45 dni.",
    /* Another account than the one this computer's team licence belongs to: the copywriter's words. */
    "This computer's team licence belongs to another account.": "Licencja zespołu na tym komputerze należy do innego konta.",
    "Sign in with that account instead. To use this one here, first sign out, from the Menu, under Settings, then Account.":
      "Należy zalogować się tamtym kontem. Aby używać tu tego konta, najpierw należy się wylogować, z menu, w Ustawieniach, w części Konto.",
    /* The shell's sentences for the same moments, each the two halves above as one. */
    "This account's organisation has not allowed Etiuda at its sign-in provider. Its IT department can allow it; another account can be used meanwhile.":
      "Organizacja tego konta nie dopuściła Etiudy u swojego dostawcy logowania. Może to zmienić jej dział IT; do tego czasu można użyć innego konta.",
    "No Etiuda licence has a seat for this account. A trial, a purchase, or the licence owner assigning this account as team leader gives it one. Another account can be used instead.":
      "Żadna licencja Etiudy nie ma miejsca dla tego konta. Miejsce daje okres próbny, zakup albo przypisanie tego konta jako lidera zespołu przez właściciela licencji. Można też użyć innego konta.",
    "This licence has no free seat. The licence's owner can release one in Studio, from the Menu, under Settings, then Account.":
      "Ta licencja nie ma wolnego miejsca. Właściciel licencji może zwolnić jedno w Studiu, z menu, w Ustawieniach, w części Konto.",
    "The trial this account had a seat on has ended, and the licence bought after it has no free seat for this account. The licence's owner or an administrator can add seats or admit you again. Your work stays on this computer.":
      "Okres próbny, w którym to konto miało miejsce, zakończył się, a w kupionej potem licencji nie ma dla niego wolnego miejsca. Właściciel licencji albo administrator może dodać miejsca lub ponownie przyjąć to konto. Praca zostaje na tym komputerze.",
    "This computer's team licence belongs to another account. Sign in with that account instead. To use this one here, first sign out, from the Menu, under Settings, then Account.":
      "Licencja zespołu na tym komputerze należy do innego konta. Należy zalogować się tamtym kontem. Aby używać tu tego konta, najpierw należy się wylogować, z menu, w Ustawieniach, w części Konto.",
    "Not signed in": "Bez logowania",
    /* A managed installation (decision 49, held for a ruling): the copywriter's words of words-49 and the product designer's
       labels, each sentence without the organisation's name where the licence gives none, and her words for the policy half. */
    "Managed by your organisation": "Zarządzane przez organizację",
    "The organisation decides who uses Etiuda Studio here, and with which account. Its IT department can change that.":
      "Organizacja decyduje, kto korzysta tu z Etiudy Studio i jakim kontem. Zmienić to może jej dział IT.",
    "A shared computer: another person may sign in here, with an account of the organisation.": "Wspólny komputer: może się tu zalogować inna osoba, kontem organizacji.",
    "Sign-in": "Logowanie",
    "{PROVIDER} · work accounts of the organisation": "{PROVIDER} · konta służbowe organizacji",
    "{PROVIDER} · work accounts": "{PROVIDER} · konta służbowe",
    "{PROVIDER} · accounts the organisation allows": "{PROVIDER} · konta dopuszczone przez organizację",
    /* The same, naming the organisation where its signed licence gives the name: "organizacja" before it carries the case (her rule). */
    "{ORG} decides who uses Etiuda Studio here, and with which account. Its IT department can change that.":
      "Organizacja {ORG} decyduje, kto korzysta tu z Etiudy Studio i jakim kontem. Zmienić to może jej dział IT.",
    "A shared computer: another person may sign in here, with an account of {ORG}.": "Wspólny komputer: może się tu zalogować inna osoba, kontem organizacji {ORG}.",
    "{PROVIDER} · work accounts of {ORG}": "{PROVIDER} · konta służbowe organizacji {ORG}",
    "Set by your organisation": "Ustawione przez organizację",
    "Given to this account by your organisation.": "Przydzielone temu kontu przez organizację.",
    "Your organisation has not given this account access to Etiuda.": "Organizacja nie przyznała temu kontu dostępu do Etiudy.",
    "Its IT department can: asking them to assign the account is enough.": "Może to zrobić jej dział IT: wystarczy poprosić o przypisanie konta.",
    "To ask for access: {CONTACT}.": "W sprawie dostępu: {CONTACT}.",
    "This account has no Etiuda role in its organisation, so it holds no seat.": "To konto nie ma w swojej organizacji żadnej roli w Etiudzie, więc nie zajmuje miejsca w licencji.",
    "Its IT department assigns the roles.": "Role przydziela dział IT organizacji.",
    "An administrator has removed you from this licence.": "To konto zostało usunięte z\u00a0licencji przez administratora.",
    "To work on it again, ask them to add you back.": "Aby znów na niej pracować, należy poprosić go o ponowne dodanie.",
    "An administrator has removed you from this licence. To work on it again, ask them to add you back.":
      "To konto zostało usunięte z\u00a0licencji przez administratora. Aby znów na niej pracować, należy poprosić go o ponowne dodanie.",
    "An invitation is waiting for you. To accept it, sign in to Etiuda Desk with this account.": "Czeka na nie zaproszenie. Można je przyjąć w\u00a0Etiudzie Desk po zalogowaniu się tym kontem.",
    "An administrator has removed you from this licence. An invitation is waiting for you. To accept it, sign in to Etiuda Desk with this account.":
      "To konto zostało usunięte z\u00a0licencji przez administratora. Czeka na nie zaproszenie. Można je przyjąć w\u00a0Etiudzie Desk po zalogowaniu się tym kontem.",
    "An administrator has removed this person from the licence, so only an administrator can add them back.":
      "Ta osoba została usunięta z licencji przez administratora, więc ponownie dodać ją może tylko administrator.",
    "This account has the Agent role in its organisation, and Studio is for team leaders.": "To konto ma w swojej organizacji rolę Agent, a Studio jest przeznaczone dla liderów zespołów.",
    "The organisation's IT department assigns the Team leader role to its Microsoft accounts.": "Rolę Lider zespołu przydziela dział IT organizacji na jej kontach Microsoft.",
    /* The shell's sentences of the same (shell/main.js LICENCE_SAID). */
    "The organisation has not given this account access to Etiuda, so it cannot sign in. Its IT department can give access.":
      "Organizacja nie przyznała temu kontu dostępu do Etiudy, więc logowanie się nie powiodło. Dostęp może przyznać jej dział IT.",
    "Only the account already signed in can sign in again on this computer, and that was another account, so nothing was changed.":
      "Na tym komputerze może zalogować się ponownie tylko konto, które jest już zalogowane, a wybrano inne, więc nic nie zmieniono.",
    "Set by the organisation's IT department, so it cannot be changed here.": "Ustawione przez dział IT organizacji, więc nie można tego tutaj zmienić.",
    "The organisation's settings for Etiuda could not be read on this computer.": "Na tym komputerze nie udało się odczytać ustawień organizacji dla Etiudy.",
    "The organisation's settings for Etiuda could not be read on this computer, so they are not applied.": "Na tym komputerze nie udało się odczytać ustawień organizacji dla Etiudy, więc nie są stosowane.",
    "Signing in is not possible yet: this Windows account is not allowed to read the organisation's settings for Etiuda. The computer's administrator can allow it.":
      "Logowanie nie jest jeszcze możliwe: to konto Windows nie ma prawa odczytu ustawień organizacji dla Etiudy. Może je nadać administrator komputera.",
    "The organisation's settings could not be read just now. Etiuda Studio will try again.": "Nie udało się teraz odczytać ustawień organizacji. Etiuda Studio spróbuje ponownie.",
    /* The sign-in preview (shell/main.js signInOffer): the copywriter's two lines, the first in its two sentences, the shell's
       refusal the second. */
    "Preview only.": "Tylko podgląd.",
    "Sign-in is not set up yet, so nothing here is sent.": "Logowanie nie jest jeszcze uruchomione, więc nic stąd nie zostanie wysłane.",
    "Sign-in is not set up yet, so nothing was sent. This is a preview.": "Logowanie nie jest jeszcze uruchomione, więc nic nie wysłano. To tylko podgląd.",
    /* The sign-in link while the browser is awaited (ui/app.js signInLinkHtml), the copywriter's line in its two sentences. */
    "Browser did not open?": "Przeglądarka się nie otworzyła?",
    "Paste this link into a browser on this computer.": "Link można wkleić w przeglądarkę na tym komputerze.",
    // The person's store, the copywriter's words of the sync piece (Account's line and the notice; the act is drawn later).
    /* The two copies on Account and why a new team was refused, the designer's words; the hour is the licence service's own limit. */
    "This computer's teams and catalogs are not yet kept with the account. Sign in again, and they will be.": "Zespoły i katalogi z tego komputera nie są jeszcze przechowywane przy koncie. Wystarczy zalogować się ponownie.",
    "The keys to your synced copy were replaced on another computer. Sign in again in the browser to go on syncing. Changes made here that were not yet sent are kept, and are sent afterwards.":
      "Klucze do zsynchronizowanej kopii zostały wymienione na innym komputerze. Aby synchronizacja działała dalej, należy zalogować się ponownie w przeglądarce. Zmiany wprowadzone tutaj, a jeszcze niewysłane, zostają i zostaną wysłane po zalogowaniu.",
    "The organisation's policy keeps catalogs on this computer. The teams led from it can still be led from any computer this account signs in on.": "Zgodnie z zasadami organizacji katalogi pozostają na tym komputerze. Zespoły prowadzone z tego komputera nadal można prowadzić z każdego komputera, na którym to konto się zaloguje.",
    "No team was made. This account's teams are led with another key, from another computer. Make the team on that computer, or replace the keys to lead every team from here too.": "Zespół nie został utworzony. Zespoły tego konta są prowadzone innym kluczem, z innego komputera. Zespół można utworzyć na tamtym komputerze albo wymienić klucze, aby wszystkie zespoły prowadzić także stąd.",
    "No team was made. This computer's signing key is not yet kept with the account, and a team made now would be lost with the computer. Sign in again, then make the team.": "Zespół nie został utworzony. Klucz podpisu z tego komputera nie jest jeszcze przechowywany przy koncie, a zespół utworzony teraz przepadłby razem z komputerem. Należy zalogować się ponownie, a potem utworzyć zespół.",
    "No team was made. This account's keys were replaced on another computer. Sign in again, then make the team.":
      "Zespół nie został utworzony. Klucze tego konta zostały wymienione na innym komputerze. Należy zalogować się ponownie, a potem utworzyć zespół.",
    "No team was made, because this computer could not reach Etiuda's servers. Try again once it is online.": "Zespół nie został utworzony, ponieważ ten komputer nie połączył się z serwerami Etiudy. Należy spróbować ponownie po połączeniu z siecią.",
    "No team was made, because Etiuda's servers have not yet confirmed this computer's signing key. Try again in a few minutes.": "Zespół nie został utworzony, ponieważ serwery Etiudy nie potwierdziły jeszcze klucza podpisu z tego komputera. Należy spróbować ponownie za kilka minut.",
    "No team was made, because Etiuda's servers have not yet confirmed this computer's signing key. Try again in an hour.": "Zespół nie został utworzony, ponieważ serwery Etiudy nie potwierdziły jeszcze klucza podpisu z tego komputera. Należy spróbować ponownie za godzinę.",
    "No team was made. Etiuda's servers no longer hold the copy of this account's keys. Replace the keys, then make the team.": "Zespół nie został utworzony. Serwery Etiudy nie przechowują już kopii kluczy tego konta. Należy wymienić klucze, a potem utworzyć zespół.",
    /* The account's teams and this computer's key: the designer's words. */
    "This account leads teams, but their keys have not reached this computer. Open Etiuda Studio on the computer the teams were last led from and sign in there, so that it sends them. If that computer is gone, replace the keys.": "To konto prowadzi zespoły, ale ich klucze nie dotarły na ten komputer. Należy otworzyć Etiudę Studio na komputerze, z którego ostatnio prowadzono zespoły, i zalogować się tam, aby je przesłał. Jeśli tego komputera już nie ma, należy wymienić klucze.",
    "This account's other teams are led with another key, from another computer. This computer keeps its own key and the teams made here, and the others cannot be led from it.": "Pozostałe zespoły tego konta są prowadzone innym kluczem, z innego komputera. Ten komputer zachowuje własny klucz i utworzone na nim zespoły, a pozostałych nie można z niego prowadzić.",
    "To lead all of them from either computer, replace the keys: every team of this account then comes under one new key. The teams' members need to do nothing, and the other computer signs in again.": "Aby prowadzić wszystkie z każdego z tych komputerów, należy wymienić klucze: wszystkie zespoły tego konta przejdą wtedy pod jeden nowy klucz. Członkowie zespołów nie muszą nic robić, a na drugim komputerze trzeba zalogować się ponownie.",
    "A new computer signed in to this account: {SYSTEM}, {TIME}. If it was not you, sign it out and replace the keys, from the Menu, under Settings, then Account.": "Na to konto zalogował się nowy komputer: {SYSTEM}, {TIME}. Jeśli to nie było logowanie właściciela konta, należy wylogować ten komputer i wymienić klucze: z menu, w Ustawieniach, w części Konto.",
    "Taking your catalogs, edits and settings to your other computers needs a keyring, and none is open on this computer. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, makes it available.":
      "Przenoszenie własnych katalogów, zmian i ustawień na inne komputery wymaga magazynu kluczy, a na tym komputerze żaden nie jest otwarty. Po zainstalowaniu lub odblokowaniu GNOME Keyring albo Portfela KDE i ponownym otwarciu programu będzie to możliwe.",
    "Your catalogs, edits and settings are not being taken to your other computers: Windows could not seal them for this account. Signing out of Windows and back in, then reopening Etiuda Studio, may clear this.":
      "Własne katalogi, zmiany i ustawienia nie są przenoszone na inne komputery: system Windows nie mógł ich zapieczętować dla tego konta. Pomóc może wylogowanie z systemu Windows, ponowne zalogowanie i ponowne otwarcie programu.",
    /* Account's line for a catalog that does not travel. A key with " ##title" is a bubble's heading, whose Polish is a noun. */
    "Too large to sync, so on this computer only: {NAMES}.": "Za duże do synchronizacji, więc tylko na tym komputerze: {NAMES}.",
    /* SIGNED IN ON (Account): the computers this account is signed in on, each with Sign out. */
    "Computer": "Komputer",
    "That computer is signed out.": "Wybrany komputer został wylogowany.",
    /* The keys replaced: the window that asks, how it stands in Account, and the two places that point to it. The designer's words. */
    "Replace the keys?":
      "Wymienić klucze?",
    "First, secure the account.":
      "Najpierw należy zabezpieczyć konto.",
    "Change the password of your Google or Microsoft account and sign the lost computer out there. Otherwise whoever has it can sign in to Etiuda again and receive the new keys.":
      "Należy zmienić hasło konta Google lub Microsoft i wylogować tam utracony komputer. W przeciwnym razie osoba, która go ma, może znów zalogować się do Etiudy i otrzymać nowe klucze.",
    "What it does.":
      "Co się stanie.",
    "Etiuda makes new keys for your teams and your synced copy. Once it has finished, the old ones open nothing new anywhere. What a lost computer has already received stays on it; replacing the keys cannot delete that.":
      "Etiuda utworzy nowe klucze dla zespołów i zsynchronizowanej kopii. Po zakończeniu wymiany dotychczasowe nie otworzą już nigdzie niczego nowego. To, co utracony komputer zdążył otrzymać, na nim pozostaje; wymiana kluczy tego nie usunie.",
    "What it means for you.":
      "Co to oznacza.",
    "Every computer of yours will ask you to sign in again: Etiuda Desk on all of them, this one included, and Studio on the others.":
      "Na każdym komputerze trzeba będzie zalogować się ponownie: w Etiudzie Desk na wszystkich, także na tym, a w Studiu na pozostałych.",
    "Nothing of yours is deleted: your teams, their members and their catalogs stay as they are, and changes in Etiuda Desk that were not yet sent come back after you sign in.":
      "Nic nie zostanie usunięte: zespoły, ich członkowie i katalogi pozostaną bez zmian, a niewysłane jeszcze zmiany z Etiudy Desk wrócą po zalogowaniu.",
    "Nothing of yours is deleted: the teams led from this computer, their members and their catalogs stay as they are, and changes in Etiuda Desk that were not yet sent come back after you sign in.":
      "Nic nie zostanie usunięte: zespoły prowadzone z tego komputera, ich członkowie i katalogi pozostaną bez zmian, a niewysłane jeszcze zmiany z Etiudy Desk wrócą po zalogowaniu.",
    "The teams led from another computer ({NAMES}) come under the new key with their members. Each one's catalog comes back from a team member's computer; if no team member has it, it does not come back.":
      "Zespoły prowadzone z innego komputera ({NAMES}) przejdą pod nowy klucz razem z członkami. Katalog każdego z nich wróci z komputera któregoś z członków zespołu; jeśli żaden go nie ma, katalog nie wróci.",
    "Teams led from another computer come under the new key with their members. Each one's catalog comes back from a team member's computer; if no team member has it, it does not come back.":
      "Zespoły prowadzone z innego komputera przejdą pod nowy klucz razem z członkami. Katalog każdego z nich wróci z komputera któregoś z członków zespołu; jeśli żaden go nie ma, katalog nie wróci.",
    "Replace the keys…":
      "Wymień klucze…",
    "Sign out and replace the keys":
      "Wyloguj i wymień klucze",
    "The keys were replaced. Sign in again in Studio on your other computers, and in Etiuda Desk on every computer when it asks, which can take up to a day.":
      "Klucze zostały wymienione. Należy zalogować się ponownie w Studiu na pozostałych komputerach, a w Etiudzie Desk na każdym komputerze, gdy o to poprosi, co może potrwać do jednego dnia.",
    "The keys were not replaced, because the licence service did not answer in time. The old keys still work, also on a lost computer, so the replacement has to be started again.":
      "Klucze nie zostały wymienione, ponieważ usługa licencji nie odpowiedziała na czas. Dotychczasowe klucze nadal działają, także na utraconym komputerze, dlatego wymianę trzeba rozpocząć od nowa.",
    "Teams still waiting: {NAMES}. A file has not arrived from Etiuda's servers yet.":
      "Zespoły, które jeszcze czekają: {NAMES}. Jeden z\u00a0plików nie dotarł jeszcze z\u00a0serwerów Etiudy.",
    "Teams still waiting: {NAMES}. Etiuda's servers accept no files, because the licence has ended.":
      "Zespoły, które jeszcze czekają: {NAMES}. Serwery Etiudy nie przyjmują plików, ponieważ licencja wygasła.",
    "The new keys are in place, but these teams' files have not all been sent: {NAMES}. Etiuda's servers did not accept some of them.":
      "Nowe klucze już działają, ale nie wszystkie pliki tych zespołów zostały wysłane: {NAMES}. Serwery Etiudy nie przyjęły części z\u00a0nich.",
    "The new keys are in place, but these teams' files have not all been sent: {NAMES}. Etiuda's servers accept no files, because the licence has ended.":
      "Nowe klucze już działają, ale nie wszystkie pliki tych zespołów zostały wysłane: {NAMES}. Serwery Etiudy nie przyjmują plików, ponieważ licencja wygasła.",
    "The teams have new keys, but your own synced copy still has the old ones, because the organisation does not allow synced copies on this computer. A lost computer can still open that copy. To prevent this, replace the keys again on a computer where syncing is on, or delete the synced copy in Etiuda Desk on such a computer.":
      "Zespoły mają nowe klucze, ale własna zsynchronizowana kopia ma nadal dotychczasowe, ponieważ organizacja nie pozwala na synchronizację na tym komputerze. Utracony komputer nadal może otworzyć tę kopię. Aby temu zapobiec, należy na komputerze z włączoną synchronizacją ponownie wymienić klucze albo usunąć zsynchronizowaną kopię w Etiudzie Desk.",
    "The teams have new keys, but the organisation's synced copy still has the old ones, because the organisation does not allow synced copies on this computer. A lost computer can still open that copy. To prevent this, replace the keys again on a computer where syncing is on.":
      "Zespoły mają nowe klucze, ale zsynchronizowana kopia organizacji ma nadal dotychczasowe, ponieważ na tym komputerze organizacja nie pozwala na synchronizację. Utracony komputer nadal może otworzyć tę kopię. Aby temu zapobiec, należy ponownie wymienić klucze na komputerze z włączoną synchronizacją.",
    "The teams have new keys, but both synced copies, your own and the organisation's, still have the old ones, because the organisation does not allow synced copies on this computer. A lost computer can still open them. To prevent this, replace the keys again on a computer where syncing is on.":
      "Zespoły mają nowe klucze, ale obie zsynchronizowane kopie, własna i organizacji, mają nadal dotychczasowe, ponieważ organizacja nie pozwala na synchronizację na tym komputerze. Utracony komputer nadal może otworzyć te kopie. Aby temu zapobiec, należy ponownie wymienić klucze na komputerze z włączoną synchronizacją.",
    "These teams keep their old key, because they are on another licence or were being moved: {NAMES}. Until that changes, a computer that held the old key may still open these teams and act as their leader. Replace the keys again once it has changed.":
      "Te zespoły zachowują dotychczasowy klucz, ponieważ należą do innej licencji albo właśnie były przenoszone: {NAMES}. Dopóki to się nie zmieni, komputer, który miał dotychczasowy klucz, nadal może otwierać te zespoły i występować jako ich lider. Gdy to się zmieni, należy wymienić klucze ponownie.",
    "Replacing the keys… Teams and this computer go on working meanwhile.":
      "Trwa wymiana kluczy… Zespoły i ten komputer działają w tym czasie bez zmian.",
    "The keys are only partly replaced. Studio on your other computers and Etiuda Desk on all of them are already signed out, and your teams and this computer go on working. Until it is finished, a computer that held the old keys may still open your files and act as the leader of teams that have not been moved yet. If you have not yet changed the password of your Google or Microsoft account, do that first. Then sign in again in the browser to finish; Studio carries on from where it stopped.":
      "Klucze zostały wymienione tylko częściowo. Studio na pozostałych komputerach i Etiuda Desk na wszystkich są już wylogowane, a zespoły i ten komputer działają dalej. Do czasu dokończenia komputer, który miał dotychczasowe klucze, nadal może otwierać pliki i występować jako lider zespołów, których jeszcze nie przeniesiono. Jeśli hasło konta Google lub Microsoft nie zostało jeszcze zmienione, należy to zrobić najpierw. Następnie należy zalogować się ponownie w przeglądarce, aby dokończyć; Studio podejmie wymianę od miejsca, w którym ją przerwano.",
    "Sign in to finish":
      "Zaloguj się, aby dokończyć",
    "Change your Google or Microsoft password first.":
      "Najpierw należy zmienić hasło konta Google lub Microsoft.",
    /* Signing out another computer, asked first: the designer's words. The 30 days are PROOF_DAYS (service/licence/core.mjs): change both together. */
    "Sign out this computer?": "Wylogować ten komputer?",
    "{SYSTEM}, signed in {DATE}, last used {USED}": "{SYSTEM}, zalogowano {DATE}, ostatnio używany {USED}",
    "It is signed out of this account. Until the keys are replaced, it can still lead your teams and read their files. If the computer is lost or stolen, replace the keys too.":
      "Komputer zostanie wylogowany z tego konta. Dopóki klucze nie zostaną wymienione, nadal może prowadzić zespoły i odczytywać ich pliki. Jeśli został zgubiony lub skradziony, należy wymienić także klucze.",
    "It is signed out of this account. Until the keys are replaced, it can still open what it already holds, and for up to 30 days it can go on receiving new revisions from your teams. If the computer is lost or stolen, replace the keys too.":
      "Komputer zostanie wylogowany z tego konta. Dopóki klucze nie zostaną wymienione, nadal może otwierać to, co już ma, i najwyżej przez 30 dni otrzymywać nowe wersje z zespołów tej osoby. Jeśli został zgubiony lub skradziony, należy wymienić także klucze.",
    "Sign out ##computer": "Wyloguj",
    "Signed out on this computer. Until Studio next connects, the licence service still counts it as signed in.": "Wylogowano na tym komputerze. Do następnego połączenia Studia usługa licencji nadal uznaje ten komputer za zalogowany.",
    "That computer is still signed in. Signing it out needs a fresh sign-in in the browser.": "Wybrany komputer nadal jest zalogowany. Aby go wylogować, należy ponownie zalogować się w przeglądarce.",
    /* A placeholder for the copywriter: the team leader's signing key not on this computer yet (the Team page, K8). */
    "This computer cannot open the team's newest file until Studio is signed in to the account that leads the team. Until then it cannot publish or change the team's members.": "Ten komputer nie otworzy najnowszego pliku zespołu, dopóki Studio nie zostanie zalogowane na konto prowadzące zespół. Do tego czasu nie może publikować ani zmieniać członków zespołu.",
    /* The key's lines and covers with the backup copy cut out of them (the copywriter's own sentences, shortened where the copy went). */
    "{FILE} in {FOLDER} is not a signing key this Studio can read, so no new key was made over it. Once it is moved out of that folder, Studio can make a new key.": "{FILE} w folderze {FOLDER} nie jest kluczem podpisu, który to Studio potrafi odczytać, więc nie utworzono nowego klucza w miejsce tego pliku. Po przeniesieniu pliku poza ten folder Studio może utworzyć nowy klucz.",
    "This Studio's licence was issued before its signing changed. Sign in again to renew it.": "Licencję tego Studia wydano przed zmianą jego podpisu. Aby ją odnowić, należy zalogować się ponownie.",
    // The copywriter's words.
    "No keyring is open on this computer, so the sign-in is not kept and each renewal asks for it again. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, keeps it.":
      "Na tym komputerze nie jest otwarty żaden magazyn kluczy, więc logowanie nie jest zachowywane i każde odnowienie wymaga ponownego logowania. Po zainstalowaniu lub odblokowaniu GNOME Keyring albo Portfela KDE i ponownym otwarciu programu logowanie będzie zachowywane.",
    "The sign-in is not kept: Windows could not seal it for this account, so each renewal asks for it again.":
      "Logowanie nie jest zachowywane: system Windows nie mógł go zapieczętować dla tego konta, więc każde odnowienie wymaga ponownego logowania.",
    "The sign-in is not kept: Windows could not seal it for this account, so each renewal asks for it again. Signing out of Windows and back in, then reopening Etiuda Studio, may clear this.":
      "Logowanie nie jest zachowywane: system Windows nie mógł go zapieczętować dla tego konta, więc każde odnowienie wymaga ponownego logowania. Pomóc może wylogowanie z systemu Windows, ponowne zalogowanie i ponowne otwarcie programu.",
    "No keyring is open on this computer, so the sign-in is not kept and each renewal asks for it again.":
      "Na tym komputerze nie jest otwarty żaden magazyn kluczy, więc logowanie nie jest zachowywane i każde odnowienie wymaga ponownego logowania.",
    "Sign in": "Zaloguj się",
    "Account": "Konto",
    /* The account button's dot where a renewal asks for the sign-in: the designer's words. */
    "Sign in again": "Zaloguj się ponownie",
    "Who is signed in to this Studio, and the seat it holds.": "Kto jest zalogowany w tym Studiu i jakie miejsce zajmuje.",
    "Signed in with {PROVIDER}": "Zalogowano kontem {PROVIDER}",
    "service not reached just now": "usługa chwilowo nieosiągalna",
    "Use another account": "Użyj innego konta",
    "Sign out": "Wyloguj się",
    "Seat": "Miejsce w licencji",
    "Seat on this licence": "Miejsce w tej licencji",
    /* A managed tenant's person with a licence of their own (decision 49): placeholders for the copywriter. */
    "Your organisation's licence follows the roles its IT department assigns, and this account has none, so it keeps its seat on the licence bought before.": "Licencja organizacji wynika z ról przydzielanych przez jej dział IT, a to konto nie ma żadnej, więc zachowuje miejsce w licencji kupionej wcześniej.",
    "Your organisation has given this account a role, so it uses the organisation's licence; its seat on the licence bought before is not used meanwhile.": "Organizacja przydzieliła temu kontu rolę, więc korzysta ono z licencji organizacji; jego miejsce w licencji kupionej wcześniej nie jest do tego czasu używane.",
    "Last checked": "Ostatnie sprawdzenie",
    "The sign-in service cannot be reached just now. Studio keeps working with the catalogs it has.":
      "Usługa logowania jest teraz nieosiągalna. Studio działa dalej na katalogach, które już ma.",
    "{HELD} of {OF} in use": "W użyciu: {HELD} z {OF}",
    "free": "wolne",
    "Account settings": "Ustawienia konta",
    "Publishing to a team waits for sign-in.": "Publikowanie dla zespołu czeka na logowanie.",
    "Statistics wait for sign-in.": "Statystyki czekają na logowanie.",
    "Taking proposals waits for sign-in.": "Przyjmowanie propozycji czeka na logowanie.",
    "Reported issues can be answered after signing in.": "Odpowiadanie na zgłoszenia czeka na logowanie.",
    "Studio works after signing in with a trial or a licence, so nothing was done.":
      "Studio działa po zalogowaniu na konto z okresem próbnym lub licencją, więc nic nie zostało zrobione.",
    "Admit ##person": "Przyjmij",
    /* The admitted row on a relay team, the copywriter's relay case (words-studio-placeholders-7c17a75d): true while a new computer
       still finds a relay team by an invitation, the way it learns the team's door being still to be ruled. */
    /* The copywriter's words for the heading, the paid act's second half, the admitted row and the lead's refusal. */
    "The sign-in did not finish.": "Logowanie nie dobiegło końca.",
    "Inviting people needs this Studio signed in and this catalog shared with a team, so nobody was invited.":
      "Do zapraszania osób potrzeba, by to Studio było zalogowane, a ten katalog udostępniony zespołowi, więc nikogo nie zaproszono.",
    "Withdrawing an invitation needs this Studio signed in and this catalog shared with a team, so the invitation still stands.":
      "Do wycofania zaproszenia potrzeba, by to Studio było zalogowane, a ten katalog udostępniony zespołowi, więc zaproszenie nadal obowiązuje.",
    "Confirming people needs this Studio signed in and this catalog shared with a team, so nobody was confirmed.":
      "Do potwierdzania osób potrzeba, by to Studio było zalogowane, a ten katalog udostępniony zespołowi, więc nikogo nie potwierdzono.",
    "Declining a request needs this Studio signed in and this catalog shared with a team, so the request still waits.":
      "Do odrzucenia prośby potrzeba, by to Studio było zalogowane, a ten katalog udostępniony zespołowi, więc prośba nadal czeka.",
    "This team has no active team leader, so nobody was confirmed. The request still waits: confirm it from a team that has one, or decline it.":
      "Ten zespół nie ma aktywnego lidera, więc nikogo nie potwierdzono. Prośba nadal czeka: można ją potwierdzić w zespole, który ma lidera, albo odrzucić.",
    "Admitting people needs this Studio signed in and this catalog shared with a team, so nobody was admitted.":
      "Do przyjmowania osób potrzeba, by to Studio było zalogowane, a ten katalog udostępniony zespołowi, więc nikogo nie przyjęto.",
    /* The sign-in's code and the owner's lead seats (decision 15 (b) and (c)): the copywriter's words. A seat is "miejsce w licencji"
       throughout, since "stanowisko" is the desk. */
    "released": "zwolnione",
    /* A team is its lead's own (decision 47, held for a ruling): the copywriter's,
       2026-11-13. */
    "Your organisation has an Etiuda licence": "Organizacja ma licencję Etiudy",
    /* A seat that left a team for a licence its person bought: the person's bubble from the account button, with the team's name and without
       it, and the line on the team leader's Team screen (the designer's words). */
    "This account now works on its own licence and has left {TEAM}. Ending that licence's subscription returns it to {TEAM} while the team's trial lasts.": "To konto działa teraz na własnej licencji i opuściło zespół {TEAM}. Zakończenie subskrypcji tej licencji przywraca je do zespołu {TEAM}, dopóki trwa okres próbny zespołu.",
    "This account now works on its own licence and has left the team it was on. Ending that licence's subscription returns it to that team while the team's trial lasts.": "To konto działa teraz na własnej licencji i opuściło zespół, w którym było. Zakończenie subskrypcji tej licencji przywraca je do tego zespołu, dopóki trwa jego okres próbny.",
    "{PERSON} is no longer on {TEAM}: they bought their own licence.": "{PERSON} nie należy już do zespołu {TEAM}: to konto ma teraz własną licencję.",
    /* A trial's people the licence bought after it had no seat for (the service's "no-seat" and "trial-full"): the designer's words. */
    "The licence you bought has fewer seats than the trial had people. Left without a seat: {NAMES}. Adding seats or admitting them again brings them back.": "Kupiona licencja ma mniej miejsc, niż było osób w okresie próbnym. Bez miejsca: {NAMES}. Powrót jest możliwy po dokupieniu miejsc albo po ponownym przyjęciu.",
    "The trial this account had a seat on has ended, and the licence bought after it has no free seat for this account.": "Okres próbny, w którym to konto miało miejsce, zakończył się, a w kupionej potem licencji nie ma dla niego wolnego miejsca.",
    "The licence's owner or an administrator can add seats or admit you again.": "Właściciel licencji albo administrator może dodać miejsca lub ponownie przyjąć to konto.",
    "Your work stays on this computer.": "Praca zostaje na tym komputerze.",
    /* Account's Seat row for Studio trials (states 4, 5, 6 and 6a). */
    "Trial, day {N} of 14": "Okres próbny, dzień {N} z 14",
    "Trial until {DATE}": "Okres próbny do {DATE}",
    "Etiuda Studio's own fourteen days, until {STUDIO_END}. Etiuda Desk on this account runs on them too: its own fourteen days ended on {DESK_END}.":
      "Własne czternaście dni Etiudy Studio, do {STUDIO_END}. Etiuda Desk na tym koncie też z nich korzysta: jej własne czternaście dni skończyły się {DESK_END}.",
    "Trial ended": "Okres próbny skończony",
    "Etiuda Studio's trial ended on {STUDIO_END}, and Etiuda Desk's on {DESK_END}. Catalogs open again once a licence is bought. Each catalog's draft can be saved as a catalog file meanwhile.":
      "Okres próbny Etiudy Studio zakończył się {STUDIO_END}, a Etiudy Desk {DESK_END}. Katalogi otworzą się ponownie po zakupie licencji. Do tego czasu szkic każdego katalogu można zapisać jako plik katalogu.",
    "Etiuda Studio's trial ended on {STUDIO_END}. Catalogs open again once a licence is bought. Each catalog's draft can be saved as a catalog file meanwhile.":
      "Okres próbny Etiudy Studio zakończył się {STUDIO_END}. Katalogi otworzą się ponownie po zakupie licencji. Do tego czasu szkic każdego katalogu można zapisać jako plik katalogu.",
    /* Trial-ended without an end date: the copywriter's line (finding 17). */
    "Etiuda Studio's trial has ended. Catalogs open again once a licence is bought. Each catalog's draft can be saved as a catalog file meanwhile.":
      "Okres próbny Etiudy Studio zakończył się. Katalogi otworzą się ponownie po zakupie licencji. Do tego czasu szkic każdego katalogu można zapisać jako plik katalogu.",
    "Seat on the organisation's licence": "Miejsce w licencji organizacji",
    "Seat on a licence this account does not own": "Miejsce w licencji, której to konto nie jest właścicielem",
    "This account's licence": "Licencja tego konta",
    /* Buy (board 1020): the copywriter's lines, in the
       office. */
    "The order page opens in the browser, and the licence bought there is this account's.":
      "Strona zamówienia otworzy się w przeglądarce, a kupiona tam licencja będzie należeć do tego konta.",
    "This account already pays for its licence, so this opens its subscription at {PROVIDER} instead of a second order; seats are added there.":
      "To konto już płaci za licencję, więc ten przycisk otwiera jego subskrypcję w serwisie {PROVIDER} zamiast drugiego zamówienia; tam dodaje się miejsca.",
    "Add seats…": "Dodaj miejsca…",
    "This account pays for a licence it no longer owns. The subscription goes on until it is ended at {PROVIDER}.":
      "To konto płaci za licencję, której nie jest już właścicielem. Subskrypcja trwa, dopóki nie zostanie zakończona w serwisie {PROVIDER}.",
    "Open subscription": "Otwórz subskrypcję",
    "This account already pays for its licence, and a licence holds one subscription, so no second order is taken.":
      "To konto już płaci za licencję, a jedna licencja ma jedną subskrypcję, więc drugiego zamówienia nie ma.",
    "A second payment from this account, of {DATE}, is held: the licence it already pays for takes more seats at {PROVIDER} instead, and the second payment is refunded.":
      "Druga płatność z tego konta, z {DATE}, jest wstrzymana: licencja, za którą to konto już płaci, przyjmuje dodatkowe miejsca w serwisie {PROVIDER}, a druga płatność zostanie zwrócona.",
    "A payment from this account, of {DATE}, is under manual review, because its organisation already holds a licence. It will be refunded or attached to that licence.":
      "Płatność z tego konta z {DATE} czeka na ręczne sprawdzenie, ponieważ organizacja ma już licencję. Zostanie zwrócona albo przypisana do tej licencji.",
    "A payment from this account, of {DATE}, is under manual review. It will be refunded or attached to a licence.":
      "Płatność z tego konta z {DATE} czeka na ręczne sprawdzenie. Zostanie zwrócona albo przypisana do licencji.",
    "{PROVIDER} has not yet confirmed the payment of {DATE}. The licence starts once it does.":
      "{PROVIDER} nie potwierdził jeszcze płatności z {DATE}. Licencja zacznie obowiązywać po potwierdzeniu.",
    "Licence for a team": "Licencja dla zespołu",
    "The organisation holds the Etiuda licence for this account. Its IT department assigns the seat.":
      "Licencja Etiudy dla tego konta należy do organizacji. Miejsce przydziela jej dział IT.",
    /* The door where Buy goes nowhere: the copywriter's line (addendum). */
    "Buying is not available in this build of Etiuda Studio. A licence owner can give this account a seat, which then appears under Account.":
      "Zakup nie jest dostępny w tej wersji Etiudy Studio. Właściciel licencji może przydzielić temu kontu miejsce, które pojawi się wtedy w sekcji Konto.",
    "Buy": "Kup",
    "Payment": "Płatność",
    /* A licence whose seats follow Microsoft Entra, and its administrator's view (decision 49, held for a ruling): the
       copywriter's words; with no organisation's name to show, a sentence
       keeps "the organisation" / "organizacja", her rule for that case. */
    "Microsoft · work accounts of {ORG}": "Microsoft · konta służbowe organizacji {ORG}",
    "Microsoft · work accounts of the organisation": "Microsoft · konta służbowe organizacji",
    "No seat": "Bez miejsca w licencji",
    "This account administers the licence and writes no catalogs, so it holds no seat.":
      "To konto administruje licencją i nie pisze katalogów, więc nie zajmuje miejsca.",
    "assigned beyond those bought: {N}. They are seated as seats come free.": "przydzielone ponad kupione: {N}. Te osoby dostaną miejsce, gdy któreś się zwolni.",
    "Paid until": "Opłacona do",
    "Newer versions until": "Nowsze wersje do",
    "Who holds a seat": "Kto zajmuje miejsce",
    "Roles in Microsoft Entra": "Role w Microsoft Entra",
    "Agent, Team leader and Administrator roles are assigned in your organisation's Entra. Removing a person there removes their seat within seven days.":
      "Role Agent, Lider zespołu i Administrator przydziela się w Entra organizacji. Usunięcie osoby w Entra odbiera jej miejsce w ciągu siedmiu dni.",
    "This account has no Etiuda role in its organisation, so it holds no seat. Its IT department assigns the roles.":
      "To konto nie ma w swojej organizacji żadnej roli w Etiudzie, więc nie zajmuje miejsca w licencji. Role przydziela dział IT organizacji.",
    "This account has the Agent role in its organisation, and Studio is for team leaders. The organisation's IT department assigns the Team leader role to its Microsoft accounts.":
      "To konto ma w swojej organizacji rolę Agent, a Studio jest przeznaczone dla liderów zespołów. Rolę Lider zespołu przydziela dział IT organizacji na jej kontach Microsoft.",
    "Seats on this licence follow the roles the organisation's IT department assigns, so nothing was changed here.":
      "Miejsca w tej licencji wynikają z ról przydzielonych przez dział IT organizacji, więc nic tu nie zmieniono.",
    /* Board 1017, a lead named and a member invited by email address: the copywriter's words
    and the lead engineer's placeholders where marked, for her. */
    "Withdraw": "Wycofaj",
    "Decline": "Odrzuć",
    "The licence's owner names it by this account's email address, and this Studio then asks before moving to the organisation's licence. Until then it sees no team but its own.":
      "Właściciel licencji wskazuje je po adresie e-mail tego konta, a to Studio pyta wtedy, zanim przejdzie na licencję organizacji. Do tego czasu nie widzi żadnego zespołu poza własnym.",
    "Signed in. A licence bought by this account, or a team leader's assignment or invitation to its email address, gives it a seat. Another account can be used instead.":
      "Zalogowano. Miejsce daje licencja kupiona na to konto albo przypisanie lub zaproszenie od lidera zespołu na jego adres e-mail. Można też użyć innego konta.",
    /* The copywriter's last section of the same file: the builder's placeholders worded, and the named person waiting. */
    "More than one person accepted this invitation, so confirm only the person you invited.":
      "Zaproszenie zostało przyjęte przez więcej niż jedną osobę, więc należy potwierdzić tylko tę, którą zaproszono.",
    "That is not an email address, so nobody was named.": "To nie jest adres e-mail, więc nikt nie został wskazany.",
    "Another team leader on this licence has already invited this address, so this invitation was not made.":
      "Inny lider zespołu tej licencji już zaprosił ten adres, więc to zaproszenie nie zostało utworzone.",
    "Another team leader on this licence, {NAME}, has already invited this address, so this invitation was not made.":
      "Ten adres został już zaproszony przez innego lidera zespołu tej licencji ({NAME}), więc to zaproszenie nie zostało utworzone.",
    "Several accounts use this email address, so no one was invited.": "Tego adresu e-mail używa kilka kont, więc nikogo nie zaproszono.",
    "This person can no longer be invited.": "Tej osoby nie można już zaprosić.",
    "No one was invited. An invitation needs a recent sign-in to Etiuda with this email address, on an account the organisation has given access to Etiuda.":
      "Nikogo nie zaproszono. Zaproszenie wymaga niedawnego logowania do Etiudy z tym adresem e-mail, na koncie, któremu organizacja przyznała dostęp do Etiudy.",
    "Your team": "Zespół",
    /* Account in the desk's Catalog & data form, the person's own (the designer's notes of 15 December). */
    "Seat ##cell": "Miejsce",
    "Computers with Studio": "Komputery ze Studiem",
    "{N} of {TOTAL} ##computers": "{N} z {TOTAL}",
    "A fourth computer takes the place of the one unused longest.": "Czwarty komputer zajmuje miejsce tego, który najdłużej nie był używany.",
    "Where this account is signed in to Etiuda Studio.": "Komputery, na których to konto jest zalogowane w Etiudzie Studio.",
    "Last used ##computer": "Ostatnio używany",
    "This computer": "Ten komputer",
    "Seats held: {N}": "Zajęte miejsca: {N}",
    "Open the Team page": "Otwórz stronę Zespół",
    "All teams share the licence's seats: {HELD} of {OF} in use.": "Wszystkie zespoły korzystają ze wspólnych miejsc licencji: zajęte {HELD} z {OF}.",
    "The licence's owner assigns team leaders.": "Liderów zespołów wyznacza właściciel licencji.",
    "The licence": "Licencja",
    "Its owner can name this account a team leader": "Właściciel licencji może wskazać to konto jako lidera zespołu",
    "The sign-in on this computer was ended. The work is still here, kept for the account that was signed in.":
      "Logowanie na tym komputerze zostało zakończone. Praca jest tu nadal, zachowana dla konta, które było zalogowane.",
    "Your organisation no longer gives this account access to Etiuda.": "Organizacja nie przyznaje już temu kontu dostępu do Etiudy.",
    "This desk keeps its catalog and works with it as before, but new revisions from the team no longer reach it. The organisation's IT department can give access again.": "To stanowisko zachowuje swój katalog i działa z nim jak dotąd, ale nowe wersje od zespołu już do niego nie trafiają. Dostęp może przywrócić dział IT organizacji.",
    "This account's sign-in needs renewing.": "Logowanie tego konta wymaga odnowienia.",
    "This desk keeps its catalog and works with it as before. Signing in again, under Account, brings the team's new revisions back.": "To stanowisko zachowuje swój katalog i działa z nim jak dotąd. Po ponownym zalogowaniu się w części Konto nowe wersje od zespołu znów zaczną docierać.",
    "Who may take a seat":
      "Kto może zająć miejsce",
    "Statistics team leaders see":
      "Statystyki dla liderów zespołów",
    "Whole team and each person":
      "Cały zespół i\u00a0każda osoba",
    "Whole team only":
      "Tylko cały zespół",
    "Keep this choice": "Zachowaj ten wybór",
    "Only the licence's owner can change who may take a desk seat, so nothing was changed.": "Tylko właściciel licencji może zmienić, kto zajmuje miejsca dla stanowisk, więc nic nie zmieniono.",
    "The licence service could not confirm this request against this Studio's key, so nothing was changed. Try again; if it happens again, write to us through etiuda.dev.":
      "Usługa licencji nie potwierdziła tej prośby kluczem tego Studia, więc nic nie zmieniono. Można spróbować ponownie, a jeśli to się powtórzy, prosimy o wiadomość przez etiuda.dev.",
    "The licence service had already received this same request, most likely from this computer's own retry, so it did not take it twice. Try again.":
      "Usługa licencji otrzymała już tę samą prośbę, najpewniej przy ponownej próbie tego komputera, więc nie przyjęła jej drugi raz. Można spróbować jeszcze raz.",
    "The licence service could not read this request, so nothing was changed. A newer version of Studio may be needed: look on etiuda.dev, or write to us there.":
      "Usługa licencji nie mogła odczytać tej prośby, więc nic nie zmieniono. Być może potrzebna jest nowsza wersja Studia: warto zajrzeć na etiuda.dev albo napisać do nas przez tę stronę.",
    "This team has more than 1,000 computers, the most a team can have. Those added last cannot sync until others are removed.":
      "Zespół ma ponad 1000 komputerów, a\u00a0więcej mieć nie może. Komputery dodane jako ostatnie nie będą synchronizowane, dopóki inne nie zostaną usunięte.",
    "Sync did not complete: the team's storage is full (4096 files). Write to us through etiuda.dev.":
      "Synchronizacja nie została ukończona: miejsce zespołu jest pełne (4096 plików). Można napisać do nas przez etiuda.dev.",
    "This computer's latest upload did not match the team's current state. Studio sends it again within a few minutes.":
      "Ostatnia wysyłka z tego komputera nie zgadzała się z bieżącym stanem zespołu. Studio wyśle ją ponownie w ciągu kilku minut.",
    "This computer's uploads were refused three times in a row as not matching the team's current state, so the team does not yet have its latest changes. A newer version of Studio may resolve this. See etiuda.dev, and write to us there if it continues.":
      "Wysyłki z tego komputera zostały trzy razy z rzędu odrzucone jako niezgodne z bieżącym stanem zespołu, więc zespół nie ma jeszcze najnowszych zmian. Problem może rozwiązać nowsza wersja Studia. Więcej na etiuda.dev, gdzie można też napisać, jeśli problem się powtarza.",
    "This computer is loading the team's newest file. Until then it cannot publish or change the team's members.":
      "Ten komputer pobiera najnowszy plik zespołu. Do tego czasu nie może publikować ani zmieniać członków zespołu.",
    /* THE TEAM PAGE, ROWS THAT OPEN: the copywriter's words for treatment A, its register pass and the sweep's "not imported"
       (state/queue's copywriter-team-page file, sections "Treatment A", "team member, whole", "The register", "Breaks, and the
       words of sheet 7" and "An import that did not happen"), the single-letter words tied as the design's words file ties them. */
    "Team members": "Członkowie zespołu",
    "Team settings": "Ustawienia zespołu",
    "Created {DATE} by {PERSON}": "Utworzono {DATE} z\u00a0konta: {PERSON}",
    "Created {DATE}": "Utworzono {DATE}",
    "Created by {PERSON}": "Utworzono z\u00a0konta: {PERSON}",
    "Rename…": "Zmień nazwę…",
    "New team…": "Nowy zespół…",
    /* The Team page's sentences, its Add people bubble and what an answer says. */
    "{PROVIDER} account: {WHO}": "konto {PROVIDER}: {WHO}",
    "Account: {WHO}": "Konto: {WHO}",
    "Who is waiting could not be read just now.": "Nie udało się teraz odczytać, kto czeka.",
    "No seat is free: the <b>{K}</b> seat on the licence is taken. Only people who already have a seat can join until one is free or added.": "Brak wolnych miejsc: jedyne miejsce w licencji (<b>{K}</b>) jest zajęte. Dopóki się nie zwolni lub nie dojdzie kolejne, dołączyć mogą tylko osoby, które mają już miejsce.",
    "No seat is free: all <b>{K}</b> on the licence are taken. Only people who already have a seat can join until one is free or added.": "Brak wolnych miejsc: wszystkie w licencji (<b>{K}</b>) są zajęte. Dopóki któreś się nie zwolni lub nie dojdzie kolejne, dołączyć mogą tylko osoby, które mają już miejsce.",
    "The licence's owner can add seats.": "Miejsca może dodać osoba, do której należy licencja.",
    "<b>{K}</b> person has accepted an invitation, but the address is not verified. Admit the person if you know them.": "Zaproszenie z niepotwierdzonego adresu przyjęła <b>{K}</b> osoba. Należy ją przyjąć, jeśli jest znana.",
    "<b>{K}</b> people have accepted an invitation, but the address is not verified. Admit each person you know. ##few": "Zaproszenie z niepotwierdzonego adresu przyjęły <b>{K}</b> osoby. Należy przyjąć te, które są znane.",
    "<b>{K}</b> people have accepted an invitation, but the address is not verified. Admit each person you know.": "Zaproszenie z niepotwierdzonego adresu przyjęło <b>{K}</b> osób. Należy przyjąć te, które są znane.",
    "<b>{K}</b> person who left the team has asked to join again.": "<b>{K}</b> osoba, która opuściła zespół, prosi o ponowne dołączenie.",
    "<b>{K}</b> people who left the team have asked to join again. ##few": "<b>{K}</b> osoby, które opuściły zespół, proszą o ponowne dołączenie.",
    "<b>{K}</b> people who left the team have asked to join again.": "<b>{K}</b> osób, które opuściły zespół, prosi o ponowne dołączenie.",
    "<b>{K}</b> invitation has not been accepted yet.": "Jeszcze nieprzyjęte zaproszenie: <b>{K}</b>.",
    "<b>{K}</b> invitations have not been accepted yet.": "Jeszcze nieprzyjęte zaproszenia: <b>{K}</b>.",
    "Admitted: {N}.": "Przyjęto: {N}.",
    "Admitted: {NAME}.": "Przyjęto: {NAME}.",
    "Invited: {N}.": "Zaproszono: {N}.",
    "Invitations withdrawn: {N}.": "Wycofane zaproszenia: {N}.",
    "Show fewer": "Pokaż mniej",
    "Ending the team": "Rozwiązanie zespołu",
    "Nobody is on it and no catalog reaches it.": "Nikt do niego nie należy i nie trafia do niego żaden katalog.",
    "Possible once nobody is on it and no catalog reaches it.": "Możliwe, gdy nikt do niego nie należy i nie trafia do niego żaden katalog.",
    "to admit: {N}": "do przyjęcia: {N}",
    "Search teams": "Szukaj zespołów",
    "Add people…": "Dodaj osoby…",
    "Nobody is on this team yet.": "Nikt jeszcze nie należy do tego zespołu.",
    "All <b>{N}</b> people are signed in, with an older revision.": "Wszystkie osoby w zespole (<b>{N}</b>) są zalogowane, ze starszą wersją.",
    "<b>1</b> person, signed in and up to date.": "<b>1</b> osoba, zalogowana, z aktualnym katalogiem.",
    "<b>1</b> person, signed in.": "<b>1</b> osoba, zalogowana.",
    "All <b>{N}</b> people are signed in and up to date.": "Wszystkie osoby w zespole (<b>{N}</b>) są zalogowane i mają aktualny katalog.",
    "All <b>{N}</b> people are signed in.": "Wszystkie osoby w zespole (<b>{N}</b>) są zalogowane.",
    "<b>{K}</b> of 1 person is signed in and up to date.": "Zalogowane i z aktualnym katalogiem: <b>{K}</b> z 1 osoby.",
    "<b>{K}</b> of 1 person is signed in.": "Zalogowane: <b>{K}</b> z 1 osoby.",
    "<b>{K}</b> of {N} people is signed in and up to date.": "Zalogowane i z aktualnym katalogiem: <b>{K}</b> z {N} osób.",
    "<b>{K}</b> of {N} people is signed in.": "Zalogowane: <b>{K}</b> z {N} osób.",
    "<b>{K}</b> of {N} people are signed in and up to date.": "Zalogowane i z aktualnym katalogiem: <b>{K}</b> z {N} osób.",
    "<b>{K}</b> of {N} people are signed in.": "Zalogowane: <b>{K}</b> z {N} osób.",
    "Up to date": "Z aktualnym katalogiem",
    "Not everyone could be answered.": "Nie udało się odpowiedzieć wszystkim.",
    "Inviting: <b>{K}</b> of {N}.": "Zapraszanie: <b>{K}</b> z {N}.",
    "<b>{K}</b> of 1 person was not added.": "Nie dodano: <b>{K}</b> z 1.",
    "<b>{K}</b> of {N} people were not added.": "Nie dodano: <b>{K}</b> z {N}.",
    "No catalog reaches this team yet.": "Do tego zespołu nie trafia jeszcze żaden katalog.",
    "Choose one under Catalogs": "Wybierz w części Katalogi",
    "The team receives {LIST} and {LAST}.": "Zespół otrzymuje katalogi {LIST} i {LAST}.",
    "The team receives {LIST}.": "Zespół otrzymuje katalog {LIST}.",
    "This team has no team leader. Its people keep the catalogs they have, but nobody can be added or removed.": "Ten zespół nie ma lidera. Członkowie zespołu zachowują swoje katalogi, ale nikogo nie można dodać ani usunąć.",
    "Choose a team leader…": "Wybierz lidera zespołu…",
    "An administrator of the licence chooses one.": "Wybiera go administrator licencji.",
    "seat released": "miejsce zwolnione",
    "sign-in refused": "logowanie odrzucone",
    "no seat free": "brak wolnego miejsca",
    "Colleagues who have already signed in need no invitation:": "Osoby z organizacji, które już się zalogowały, nie potrzebują zaproszenia:",
    "Nobody by that name has signed in.": "Nikt o tym imieniu i nazwisku się nie zalogował.",
    "Not an email address: {LIST}": "To nie jest adres e-mail: {LIST}",
    "To be added: <b>{N}</b>": "Do dodania: <b>{N}</b>",
    "Seats free on the licence: <b>{N}</b>. Beyond that, people who have no seat join as seats are freed or added.": "Wolne miejsca w licencji: <b>{N}</b>. Pozostałe osoby bez miejsca dołączą, gdy miejsca się zwolnią lub zostaną dodane.",
    "No seat is free, so anyone added now who has no seat joins once one is.": "Brak wolnych miejsc: osoby bez miejsca dodane teraz dołączą, gdy któreś się zwolni.",
    "Add people to {TEAM}": "Dodaj osoby do zespołu {TEAM}",
    "Email addresses, one or a whole list, or a colleague's name": "Adresy e-mail, jeden lub cała lista, albo imię i nazwisko",
    "Each person gets an email with the steps. The invitation waits in Etiuda Desk until they sign in with that address.": "Każda osoba dostanie e-mail z instrukcją. Zaproszenie czeka w Etiudzie Desk do zalogowania na ten adres.",
    "email sent {DATE}": "e-mail wysłany: {DATE}",
    "Email not sent": "E-mail nie został wysłany",
    "Send again": "Wyślij ponownie",
    "Copy message": "Skopiuj wiadomość",
    "Today's limit is reached. It can be sent tomorrow.": "Dzisiejszy limit został wyczerpany. Można wysłać jutro.",
    "Not emailed today: {N}.": "Niewysłane dziś e-maile: {N}.", "Today's limit is reached. The emails can be sent tomorrow.": "Dzisiejszy limit został wyczerpany. E-maile można wysłać jutro.",
    "Etiuda does not email this address yet.": "Etiuda nie wysyła jeszcze e-maili na ten adres.", "Etiuda does not email this address. The message can be copied and sent by hand.": "Etiuda nie wysyła e-maili na ten adres. Wiadomość można skopiować i wysłać samodzielnie.",
    "No email is sent. The invitation appears in Etiuda Desk when the person signs in with that address.": "Żadna wiadomość nie jest wysyłana. Zaproszenie pojawia się w Etiudzie Desk po zalogowaniu na ten adres.",
    "Invitation to a team in Etiuda: “{TEAM}”.": "Zaproszenie do zespołu w Etiudzie: „{TEAM}”.",
    "“{NAME}” invites you to the team “{TEAM}”.": "„{NAME}” zaprasza do zespołu „{TEAM}”.",
    "The email shows your sign-in address: {ADDRESS}.": "E-mail pokazuje adres logowania osoby zapraszającej: {ADDRESS}.",
    "The team's ready replies to customers are in Etiuda Desk, a program for your computer.": "Gotowe odpowiedzi zespołu dla klientów są w Etiudzie Desk, programie na komputer.",
    "Install Etiuda Desk from etiuda.dev. If your company installs programs for you, ask its IT department.": "Zainstalować Etiudę Desk ze strony etiuda.dev. Jeśli programy instaluje firma, należy poprosić o to dział IT.",
    "Sign in with this address: {ADDRESS}.": "Zalogować się na ten adres: {ADDRESS}.",
    "Press Join on the invitation.": "Nacisnąć „Dołącz” przy zaproszeniu.",
    "With some accounts, such as a personal Microsoft account, your team leader also has to confirm you after you press Join.":
      "W\u00a0przypadku niektórych kont, na przykład osobistego konta Microsoft, po naciśnięciu „Dołącz” dołączenie musi jeszcze potwierdzić lider zespołu.",
    "Not expecting this? You can ignore it. Nobody joins unless they sign in with this address and press Join.": "Zaproszenie przyszło przez pomyłkę? Można je zignorować. Do zespołu dołącza tylko ten, kto zaloguje się na ten adres i naciśnie „Dołącz”.",
    "{DOMAIN} is not among the domains your organisation allows. The licence's owner can add it in Administration.": "Domeny {DOMAIN} nie ma wśród dozwolonych w organizacji. Może ją dodać właściciel licencji w Administracji.",
    "{DOMAIN} is a public mail service, so this address was not invited. Use a work address.": "{DOMAIN} to publiczny serwis pocztowy, więc tego adresu nie zaproszono. Potrzebny jest adres służbowy.",
    "{DOMAIN} is a public mail service, so it cannot be added. The list was not changed.": "{DOMAIN} to publiczny serwis pocztowy, więc nie można go dodać. Lista nie została zmieniona.",
    "Write domains such as example.com, separated by commas.": "Należy wpisać domeny, np. example.com, oddzielone przecinkami.",
    "Other domains that can be invited": "Inne domeny, do których można wysyłać zaproszenia",
    "The organisation's own domains are always allowed.": "Domeny organizacji są zawsze dozwolone.",
    "“{NAME}” is neither an email address nor a ticked name.": "„{NAME}” nie jest adresem e-mail ani zaznaczoną osobą.",
    "A catalog is published to a team and reaches everyone on it.": "Katalog publikuje się zespołowi i trafia on do każdego, kto do niego należy.",
    "New team": "Nowy zespół",
    "End team…": "Rozwiąż zespół…",
    /* The head's three asks as bubbles: "Confirm" is the desk's pair; the End question is a placeholder for the copywriter. */
    "Confirm": "Potwierdź",
    "End the team?": "Rozwiązać zespół?",
    "End {TEAM}?": "Rozwiązać zespół {TEAM}?",
    "This cannot be undone. ##team": "Tej operacji nie można cofnąć.",
    /* A list of invitations pasted into the field: the designer's words; the one marked placeholder awaits hers. */
    "Invited": "Zaproszono",
    "Removed from the licence earlier, so not invited. To add this person back, invite this address on its own.": "Tę osobę usunięto wcześniej z licencji, więc jej nie zaproszono. Aby ją przywrócić, należy zaprosić ten adres osobno.",
    "Already invited by {NAME}": "Zaproszono już przez: {NAME}",
    "Already invited by another team leader": "Zaproszono już przez innego lidera zespołu",
    "Already invited, waiting for an answer": "Już zaproszono, oczekuje na odpowiedź",
    "Already on the team": "Jest już w zespole",
    "More than once in the list, counted once": "Kilka razy na liście, uwzględniono raz",
    "Not sent: the limit for one hour has been reached": "Nie wysłano: osiągnięto limit na godzinę",
    "Not sent": "Nie wysłano",
    "Not an email address": "To nie jest adres e-mail",
    "Several accounts use this address, so no one was invited": "Tego adresu używa kilka kont, więc nikogo nie zaproszono",
    "No recent sign-in to Etiuda with this address": "Brak niedawnego logowania do Etiudy z tym adresem",
    "Can no longer be invited": "Tej osoby nie można już zaprosić",
    "Not sent: Etiuda's servers did not answer": "Nie wysłano: serwery Etiudy nie odpowiedziały",
    "Signed in": "Zalogowano",
    "Not signed in ##team": "Nie zalogowano",
    "Admitted, no computer yet": "Przyjęto, jeszcze bez komputera",
    "Admitted, computer not known": "Przyjęto, komputer nieustalony",
    "No longer admitted to the team: {NAMES}.": "Cofnięto przyjęcie do zespołu: {NAMES}.",
    "Studio does not know whose these computers are: {COMPUTERS}. If one belongs to someone removed, remove it too.":
      "Studio nie wie, do kogo należą te komputery: {COMPUTERS}. Komputery osób usuniętych z zespołu też należy usunąć.",
    "Removal pending": "Usunięcie w\u00a0toku",
    /* The copywriter's words: one state for a person who cannot sign in, its reason in the opened row; revision, never edition. */
    "Cannot sign in": "Nie można się zalogować",
    "Their seat was released. Signing in again takes a seat while one is free.": "Miejsce zostało zwolnione. Ponowne logowanie zajmie miejsce, jeśli któreś będzie wolne.",
    "Every desk seat on the licence is taken.": "Wszystkie miejsca stanowisk w licencji są zajęte.",
    "The sign-in was refused.": "Logowanie zostało odrzucone.",
    "On an older revision": "Ze starszą wersją",
    "{K} of {N}": "{K} z\u00a0{N}",
    "unknown": "nieznany",
    "older revision": "starsza wersja",
    "changed copy": "zmieniona kopia",
    "personal": "osobisty",
    "rev {N} ##short": "wer. {N}",
    "personal catalog": "katalog osobisty",
    "draft": "szkic",
    "in use": "w\u00a0użyciu",
    "imported": "zaimportowany",
    "not imported": "nie zaimportowano",
    "requested {DATE}": "poproszono {DATE}",
    "arrives when their desk next starts": "dotrze po uruchomieniu stanowiska",
    "Import ##catalog": "Importuj",
    "Catalogs on this desk": "Katalogi na tym stanowisku",
    "Catalogs on their computers": "Katalogi na komputerach tej osoby",
    "Joined {DATE}, by invitation": "Dołączenie: {DATE}, z\u00a0zaproszenia",
    "Joined {DATE}, on request": "Dołączenie: {DATE}, na prośbę",
    "Last seen {WHEN}": "Ostatnio online: {WHEN}",
    "Last seen {WHEN} · Etiuda Desk {V}": "Ostatnio online: {WHEN} · Etiuda Desk {V}",
    "Etiuda Desk {V}": "Etiuda Desk {V}",
    "Computers with Desk: {N} of 3": "Komputery z Etiudą Desk: {N} z\u00a03",
    "computer {N}": "komputer {N}",
    "Takes effect once this computer is online and up to date with the team.":
      "Nastąpi, gdy ten komputer połączy się z\u00a0siecią i\u00a0pobierze aktualną listę członków zespołu.",
    "Remove from team": "Usuń z\u00a0zespołu",
    "invited {DATE}": "zaproszenie: {DATE}",
    "On another team until they join.": "Do czasu dołączenia w\u00a0innym zespole.",
    "Files a team member exports": "Pliki eksportowane przez członków zespołu",
    "Sealed files open only inside the team.": "Zapieczętowane pliki otwierają się tylko w\u00a0zespole.",
    "Plain ##team": "Zwykłe",
    "Sharing replies between team members": "Udostępnianie odpowiedzi między członkami zespołu",
    "Team members can send individual replies to named colleagues.": "Członkowie zespołu mogą wysyłać pojedyncze odpowiedzi wybranym osobom.",
    "Plain copy of the latest revision": "Zwykła kopia najnowszej wersji",
    "Export…": "Eksportuj…",
    "A policy template that ties every desk to this team leader.": "Szablon zasad, który wiąże każde stanowisko z\u00a0tym liderem zespołu.",
    "The current list of team members lacks people added on one of the computers this team is led from. They wait to be admitted again: {NAMES}.":
      "Na obecnej liście członków zespołu brakuje osób dodanych na jednym z komputerów, z których prowadzony jest ten zespół. Czekają na ponowne przyjęcie: {NAMES}.",
    /* A thing of the team changed on two computers at once: the copywriter's words. */
    "“{WHAT}” was changed on this computer and on another at about the same time. The other computer's change stands, and the one made here was not kept.":
      "Ustawienie „{WHAT}” zmieniono na tym komputerze i\u00a0na innym mniej więcej w\u00a0tym samym czasie. Obowiązuje zmiana z\u00a0innego komputera, a\u00a0zmiana wprowadzona tutaj nie została zachowana.",
    "“{WHAT}” was changed on this computer and on another at about the same time. The change made here stands, and the other computer's was not kept.":
      "Ustawienie „{WHAT}” zmieniono na tym komputerze i\u00a0na innym mniej więcej w\u00a0tym samym czasie. Obowiązuje zmiana wprowadzona tutaj, a\u00a0zmiana z\u00a0innego komputera nie została zachowana.",
    "The team's name was changed on this computer and on another at about the same time. The other computer's name stands. The name given here was “{NAME}”.":
      "Nazwę zespołu zmieniono na tym komputerze i\u00a0na innym mniej więcej w\u00a0tym samym czasie. Obowiązuje nazwa z\u00a0innego komputera. Tutaj podano nazwę „{NAME}”.",
    "The team's name was changed on this computer and on another at about the same time. The name given here stands. The other computer gave “{NAME}”.":
      "Nazwę zespołu zmieniono na tym komputerze i\u00a0na innym mniej więcej w\u00a0tym samym czasie. Obowiązuje nazwa podana tutaj. Na innym komputerze podano „{NAME}”.",
    "{PERSON}'s details were changed on this computer and on another at about the same time. The other computer's change stands, and the one made here was not kept.":
      "Dane osoby {PERSON} zmieniono na tym komputerze i\u00a0na innym mniej więcej w\u00a0tym samym czasie. Obowiązuje zmiana z\u00a0innego komputera, a\u00a0zmiana wprowadzona tutaj nie została zachowana.",
    "{PERSON}'s details were changed on this computer and on another at about the same time. The change made here stands, and the other computer's was not kept.":
      "Dane osoby {PERSON} zmieniono na tym komputerze i\u00a0na innym mniej więcej w\u00a0tym samym czasie. Obowiązuje zmiana wprowadzona tutaj, a\u00a0zmiana z\u00a0innego komputera nie została zachowana.",
    "Too many uploads in a short time. Studio sends again shortly.":
      "Zbyt wiele wysyłek w krótkim czasie. Studio wkrótce wyśle je ponownie.",
    "This team is on Etiuda's test service, made there by the Test Service build; this build does not reach it, so it will not answer here.":
      "Ten zespół działa w testowej usłudze Etiudy, gdzie utworzyła go wersja Test Service; obecna wersja do niej nie sięga, więc zespół tu nie odpowie.",
    "Its data is kept, and nothing is sent.":
      "Jego dane zostają, a nic nie jest wysyłane.",
    "Sync did not complete, for a reason Studio does not recognise. Studio retries within a few minutes. If it continues, write to us through etiuda.dev with this answer: {STATUS} {ERROR}.":
      "Synchronizacja nie została ukończona z powodu, którego Studio nie rozpoznaje. Studio ponowi próbę w ciągu kilku minut. Jeśli to się powtarza, można napisać do nas przez etiuda.dev, podając tę odpowiedź: {STATUS} {ERROR}.",
    "Sync did not complete, and no reason was given. Studio retries within a few minutes. If it continues, write to us through etiuda.dev with this answer: {STATUS}.":
      "Synchronizacja nie została ukończona i nie podano powodu. Studio ponowi próbę w ciągu kilku minut. Jeśli to się powtarza, można napisać do nas przez etiuda.dev, podając tę odpowiedź: {STATUS}.",
    "This team was not made: this Studio already leads 25 teams, the most allowed. A place opens when an ended team's copy is deleted, or write to us through etiuda.dev.":
      "Nie utworzono zespołu: to Studio prowadzi już 25 zespołów, czyli najwięcej, ile można. Miejsce zwolni się po usunięciu kopii zespołu, którego licencja wygasła. Można też napisać do nas przez etiuda.dev.",
    "Not sent. This Studio cannot sign on this computer. Sign in again to restore signing.":
      "Nie wysłano. To Studio nie może podpisywać na tym komputerze. Należy zalogować się ponownie, aby przywrócić podpisywanie.",
    "Studio's settings file could not be written, so nothing was restored.":
      "Nie udało się zapisać pliku ustawień Studia, więc niczego nie przywrócono.",
    "The disk is full.": "Dysk jest pełny.",
    "The settings file is in use by another program.": "Plik ustawień jest używany przez inny program.",
    "There is no permission to write the file.": "Brak uprawnień do zapisu pliku.",
    "The settings file could not be written.": "Nie udało się zapisać pliku ustawień.",
    "The invitation was sent, but the address was not saved on this computer.": "Zaproszenie wysłano, ale adresu nie zapisano na tym komputerze.",
    "Windows did not accept the change.": "System Windows nie przyjął zmiany.",
    "The system did not accept the change.": "System nie przyjął zmiany.",
    "The reset was pointed at a folder outside Studio's own data, so nothing was reset.":
      "Reset wskazywał folder spoza własnych danych Studia, więc nic nie zresetowano.",
    "Technical details": "Szczegóły techniczne",
    "What support may ask for about a team.": "Dane zespołu, o które może poprosić pomoc techniczna.",
    "Server address": "Adres serwera",
    "Team id": "Identyfikator zespołu",
    "Copy for support": "Kopiuj dla pomocy technicznej",
    "Copies these details as plain text, to paste into a message to support.": "Kopiuje te dane jako zwykły tekst do wklejenia w wiadomości do pomocy technicznej.",
    "Every seat on the licence is taken, so {NAME} was not invited. The licence's owner can add seats or release one, from the Menu, under Settings, then Account.":
      "Wszystkie miejsca w licencji są zajęte, więc nie zaproszono tej osoby ({NAME}). Właściciel licencji może dodać miejsca albo zwolnić jedno z menu, w Ustawieniach, w części Konto.",
    "The teams file cannot be read, so no invitation was made.": "Nie udało się odczytać pliku zespołów, więc zaproszenia nie utworzono.",
    "A name and a role. It is kept in the team file and shown to every team member.": "Imię i nazwisko oraz stanowisko służbowe. Zostaje zapisane w pliku zespołu i jest widoczne dla każdego członka zespołu.",
    "no team yet": "jeszcze bez zespołu",
    "Team": "Zespół",
    "catalogs": "katalogi",
    /* ---- THE OVERVIEW AS THE CANVAS: the copywriter's words (strings 1 to 25 and
       42 to 46). Every count follows a colon, so neither language needs a plural form. The last four pairs are the lead engineer's
       placeholders, in her pattern, until she has read them: the head's three totals besides the cards, and the Overview tab's title. */
    "Your open catalogs, the teams they are published to, and what waits for you in each.": "Otwarte katalogi tego Studia, zespoły, do których trafiają, i to, co w każdym z nich czeka.",
    "catalogs needing you: {N}": "katalogi wymagające uwagi: {N}",
    "catalogs needing you: still counting": "katalogi wymagające uwagi: trwa liczenie",
    "catalogs needing you: not all counted": "katalogi wymagające uwagi: nie wszystkie policzone",
    "replies: {N}": "odpowiedzi: {N}",
    "rev {N} · {DATE}": "wersja {N} · {DATE}",
    "not published yet": "jeszcze nieopublikowany",
    "to {TEAM}": "do zespołu: {TEAM}",
    "to {TEAMS}": "do zespołów: {TEAMS}",
    "to its team": "do swojego zespołu",
    "Review: {N}": "Do przejrzenia: {N}",
    "Review: not counted": "Do przejrzenia: nie policzono",
    "on no team yet": "jeszcze bez zespołu",
    "computers: {N}": "komputery: {N}",
    "Not in view": "Poza widokiem",
    "more: {N}": "więcej: {N}",
    "published": "opublikowane",
    "changes to publish": "zmiany do publikacji",
    "desk has the new revision": "stanowisko ma nową wersję",
    "desk has an older one": "stanowisko ma starszą wersję",
    "Catalog {NAME}. {CHIPS}. Enter opens it.": "Katalog {NAME}. {CHIPS}. Enter otwiera katalog.",
    "Catalog {NAME}, closed. {CHIPS}.": "Katalog {NAME}, zamknięty. {CHIPS}.",
    "{TEAM}. Computers: {N}. Computers with the new revision: {K}. Enter opens Team.": "{TEAM}. Komputery: {N}. Komputery z nową wersją: {K}. Enter otwiera Zespół.",
    /* Publishing, one dot a computer (the designer's words): under the field on the Overview's team card. */
    "{K} of {N} computers have it": "Komputery, które mają tę wersję: {K} z {N}",
    "{K} of 1 computer has it": "Komputer z tą wersją: {K} z 1",
    "All {N} computers have it": "Tę wersję mają wszystkie komputery ({N})",
    "Saved on this computer. Studio sends it when it next connects, unless another computer publishes a revision before then.":
      "Zapisano na tym komputerze. Studio wyśle wersję przy najbliższym połączeniu, chyba że wcześniej nową opublikuje inny komputer.",
    "The team's one computer has it": "Jedyny komputer w zespole ma tę wersję",
    "{DESK}: rev {N}, the newest": "{DESK}: wersja {N}, najnowsza",
    "{DESK}: rev {N}, an older one": "{DESK}: wersja {N}, starsza",
    "catalogs: {N}": "katalogi: {N}",
    "revisions kept: {N}": "zachowane wersje: {N}",
    "computers on the team: {N}": "komputery w zespole: {N}",
    "Repertoire": "Repertuar",
    "Repertoire ({KEY})": "Repertuar ({KEY})",
    /* THE ADMINISTRATION TAB: the licence's owner sees the organisation as a tree and gives a team a new team leader. */
    "Administration": "Administracja",
    "Open Administration": "Otwórz Administrację",
    "Etiuda Studio administration": "Administracja Etiudy Studio",
    "Administrators": "Administratorzy",
    "Organisation": "Organizacja",
    "Owner": "Właściciel",
    "Seats": "Miejsca",
    "Team leader": "Lider zespołu",
    "Team member": "Członek zespołu",
    "Needs a decision": "Wymaga decyzji",
    "No team leader": "Bez lidera zespołu",
    "Leads no team": "Nie prowadzi zespołu",
    /* Several licences, a transfer and an address that wait, and what lapsed: the designer's templates. */
    "Co-administrator": "Współadministrator",
    "Directory administrator": "Administrator z systemu kont firmy",
    "Organisation not named": "Organizacja bez nazwy",
    "Uses no seat": "Nie zajmuje miejsca",
    "Becomes the owner on opening Studio before {DATE}": "Przejmie własność po otwarciu Studia przed {DATE}",
    "Cancel transfer": "Anuluj przeniesienie",
    "Becomes a co-administrator on signing in with a work account or Gmail before {DATE}": "Dołączy do administratorów po zalogowaniu kontem służbowym lub Gmail przed {DATE}",
    "The transfer to {PERSON} lapsed: they did not open Studio within 30 days.": "Przeniesienie własności wygasło: {PERSON}. Przez 30 dni ta osoba nie otworzyła Studia.",
    "{ADDRESS} was not added: nobody signed in with it as a work account or Gmail within 30 days.": "Nie dodano {ADDRESS}: w\u00a0ciągu 30 dni nikt nie zalogował się tym adresem jako kontem służbowym lub Gmail.",
    "Address added on another computer": "Adres dodany na innym komputerze",
    "A co-administrator address added on {DATE} lapsed: nobody signed in with it as a work account or Gmail within 30 days.": "Adres współadministratora dodany {DATE} wygasł: w\u00a0ciągu 30 dni nikt nie zalogował się nim jako kontem służbowym lub Gmail.",
    /* The acts on one person: the designer's templates; the matches' empty line is the lead engineer's, for the copywriter. */
    "Find a person": "Znajdź osobę",
    "Remove from licence": "Usuń z licencji",
    "Remove {PERSON} from the licence": "Usunięcie z licencji: {PERSON}",
    "This person loses access to Etiuda, and their seat on the licence becomes available to someone else at once. Etiuda stops working on their computers within the hour, or the next time they go online. Their work stays on their computers, and its synced copy is kept on our service for about 90 days. The team's catalogs do not change, and the licence's owner or an administrator can add them again.":
      "Ta osoba straci dostęp do Etiudy, a jej miejsce w licencji od razu będzie dostępne dla kogoś innego. Na jej komputerach Etiuda przestanie działać w ciągu godziny albo przy najbliższym połączeniu z internetem. Jej praca zostaje na jej komputerach, a zsynchronizowana kopia w naszej usłudze jest przechowywana jeszcze przez około 90 dni. Katalogi zespołu się nie zmieniają, a ponownie dodać tę osobę może właściciel licencji lub administrator.",
    /* Sign out everywhere on one person, from their row or a member's chip: the designer's button, the bubble's title and the live-timing
       words of an ordinary licence; the title in Polish takes the Remove title's form, since a name is not declined. */
    "Sign out everywhere": "Wyloguj wszędzie",
    "Sign out {PERSON} everywhere": "Wylogowanie wszędzie: {PERSON}",
    /* On a licence of the directory's seats: the designer's words for its body, the line before a browser sign-in and the refusals. */
    "Etiuda asks them to sign in again within the hour, or the next time they go online. Signing in brings them back while your company's Microsoft sign-in still gives them access to Etiuda, so to keep them out, remove that access there. Nothing of theirs is deleted, and their seat stays.":
      "Etiuda poprosi tę osobę o ponowne zalogowanie w ciągu godziny albo przy najbliższym połączeniu z internetem. Zalogowanie przywraca dostęp, dopóki daje go system kont firmy, więc to tam należy go odebrać. Miejsce i praca tej osoby pozostają.",
    "This work account does not hold Etiuda's administrator role (Etiuda.Admin) in your company's Microsoft sign-in, so no one was signed out. Whoever manages the directory can give the role.":
      "To konto służbowe nie ma roli administratora Etiudy (Etiuda.Admin) w systemie kont firmy, więc nikogo nie wylogowano. Rolę może nadać osoba zarządzająca systemem kont.",
    "The sign-in with your work account has expired and could not be renewed, so no one was signed out. Sign in again, then repeat this.":
      "Logowanie kontem służbowym wygasło i nie udało się go odnowić, więc nikogo nie wylogowano. Należy zalogować się ponownie i powtórzyć tę czynność.",
    "Your company's Microsoft sign-in could not be reached, so no one was signed out. Try again in a few minutes.":
      "Nie udało się połączyć z systemem kont firmy, więc nikogo nie wylogowano. Można spróbować ponownie za kilka minut.",
    "This work account belongs to a different company's directory from this licence's, so no one was signed out. Sign in with a work account from the company that holds this licence.":
      "To konto służbowe należy do systemu kont innej firmy niż ta licencja, więc nikogo nie wylogowano. Należy zalogować się kontem służbowym firmy, która ma tę licencję.",
    "Etiuda asks them to sign in again within the hour, or the next time they go online. Signing in brings them back. To keep them out, use Remove from licence.":
      "Etiuda poprosi tę osobę o ponowne zalogowanie w ciągu godziny albo przy najbliższym połączeniu z internetem. Zalogowanie przywraca dostęp, więc aby go zablokować, należy usunąć tę osobę z licencji.",
    "Add a co-administrator": "Dodaj współadministratora",
    "takes effect at once · uses no seat": "od razu · nie zajmuje miejsca",
    "co-administrator since {DATE}": "współadministrator od {DATE}",
    "{PERSON} loses access to this tab at once. Their teams and work are unchanged.": "{PERSON} od razu traci dostęp do tej karty. Zespoły i praca pozostają bez zmian.",
    "Remove co-administrator": "Usuń współadministratora",
    "Co-administrator removed: {PERSON}": "Usunięto współadministratora: {PERSON}",
    "Co-administrator addresses added by {PERSON} and not yet used to sign in were removed too:\u00a0{N}.": "Usunięto też dodane przez tę osobę adresy współadministratorów, którymi nikt się jeszcze nie zalogował:\u00a0{N}.",
    "Co-administrators added by {PERSON} who still administer the licence:\u00a0{N}.": "Współadministratorzy dodani przez tę osobę, którzy nadal zarządzają licencją:\u00a0{N}.",
    "Transfer ownership of {ORG}": "Przeniesienie własności licencji: {ORG}",
    /* A licence whose owner was erased: the designer's words. */
    "This licence has no owner": "Licencja nie ma właściciela",
    "The owner's account was deleted. Any co-administrator can take ownership.": "Konto właściciela zostało usunięte. Własność może przejąć każdy współadministrator.",
    "Take ownership": "Przejmij własność",
    "Take ownership of {ORG}": "Przejęcie własności licencji: {ORG}",
    "This account becomes the licence's owner at once. The other co-administrators keep their role and see the change in Administration.":
      "To konto od razu stanie się właścicielem licencji. Pozostali współadministratorzy zachowają swoją rolę i zobaczą zmianę w Administracji.",
    "This account becomes the licence's owner at once.": "To konto od razu stanie się właścicielem licencji.",
    /* An owner who does not sign in, and the ownership asked for: the designer's words where they gave them. */
    "owner away": "właściciel nieobecny",
    "The owner has not signed in for {N} days": "Właściciel nie loguje się od {N} dni",
    "A co-administrator can ask for ownership. The owner then has 7 days to sign in and keep it.":
      "O własność może poprosić współadministrator. Właściciel ma wtedy 7 dni, żeby się zalogować i ją zachować.",
    "Request ownership": "Poproś o własność",
    "Request ownership of {ORG}": "Prośba o przeniesienie własności licencji: {ORG}",
    "{OWNER} · last signed in {DATE}": "{OWNER} · ostatnie logowanie: {DATE}",
    "{OWNER} is emailed now. Unless they sign in within 7 days, ownership transfers to you.":
      "{OWNER} dostaje teraz e-mail. Jeśli ta osoba nie zaloguje się w ciągu 7 dni, własność licencji przejdzie na to konto.",
    "This account asked for ownership on {ASKED}. It passes to this account after {ENDS}, unless the owner signs in first.":
      "To konto poprosiło o własność {ASKED}. Własność przejdzie na nie po {ENDS}, chyba że właściciel zaloguje się wcześniej.",
    "{PERSON} asked for ownership on {ASKED}. It passes to them after {ENDS}, unless the owner signs in first.":
      "O własność prosi {PERSON} (od {ASKED}). Własność przejdzie na tę osobę po {ENDS}, chyba że właściciel zaloguje się wcześniej.",
    "The owner was emailed.": "Do właściciela wysłano e-mail.",
    "This account asked for ownership on {ASKED}.": "To konto poprosiło o własność {ASKED}.",
    "{PERSON} asked for ownership on {ASKED}.": "O własność prosi {PERSON} (od {ASKED}).",
    "The email to the owner may not have been sent, so the 7 days have not started. Etiuda tries again each day.":
      "E-mail do właściciela mógł nie zostać wysłany, więc 7 dni jeszcze nie biegnie. Etiuda codziennie ponawia próbę.",
    "The owner has signed in, so nothing was requested.": "Właściciel już się zalogował, więc prośby nie wysłano.",
    "Another co-administrator has already asked for ownership, so nothing was requested.":
      "O własność poprosił już inny współadministrator, więc kolejnej prośby nie wysłano.",
    "A transfer of ownership is already open, so nothing was requested.": "Przeniesienie własności jest już w toku, więc prośby nie wysłano.",
    "The owner cannot be emailed, so nothing was requested.": "Do właściciela nie można wysłać e-maila, więc prośby nie wysłano.",
    /* What came of it, said once at the start to the owner who came back, to the one who asked and to the owner it passed from. */
    "{PERSON} asked to become the owner of the licence: {ORG}. This account has signed in, so the request has ended and nothing changed.":
      "Prośba o własność licencji: {ORG}. Od: {PERSON}. To konto się zalogowało, więc prośba wygasła i nic się nie zmieniło.",
    "The owner has signed in, so the request for ownership of {ORG} has ended.": "Właściciel się zalogował, więc prośba o własność licencji wygasła: {ORG}.",
    "Ownership of {ORG} passed to {PERSON} on {DATE}, because this account had not signed in for 45 days, nor within 7 days of the request.":
      "{PERSON} ma własność licencji {ORG} od {DATE}, ponieważ to konto nie logowało się przez 45 dni ani w ciągu 7 dni od prośby.",
    "This account is now a co-administrator.": "To konto jest teraz współadministratorem.",
    "This account still pays for the licence, and the subscription goes on until it is ended.":
      "To konto nadal płaci za licencję, a subskrypcja trwa, dopóki nie zostanie zakończona.",
    "This account has owned the licence since {DATE}: {ORG}.": "To konto ma własność licencji od {DATE}: {ORG}.",
    "{PERSON} took ownership of the licence on {DATE}, because the previous owner's account was deleted.":
      "{PERSON} ma własność licencji od {DATE}, ponieważ konto poprzedniego właściciela zostało usunięte.",
    "{PERSON} has already taken ownership, so nothing was changed.":
      "Własność ma już {PERSON}, więc nic nie zmieniono.",
    "A co-administrator took ownership of the licence on {DATE}, because the previous owner's account was deleted.":
      "Współadministrator ma własność licencji od {DATE}, ponieważ konto poprzedniego właściciela zostało usunięte.",
    "Another co-administrator has already taken ownership, so nothing was changed.":
      "Własność przejął już inny współadministrator, więc nic nie zmieniono.",
    "The licence is paid until {DATE}, on the previous owner's account.":
      "Licencja jest opłacona do {DATE} z konta poprzedniego właściciela.",
    "The paid time has ended. Without a renewal, Etiuda Desk and Etiuda Studio work until {DATE}.":
      "Opłacony czas minął. Bez odnowienia licencji Etiuda Desk i\u00a0Etiuda Studio działają do {DATE}.",
    "The paid time has ended. Without a renewal, Etiuda Studio works until {DATE}.":
      "Opłacony czas minął. Bez odnowienia licencji Etiuda Studio działa do {DATE}.",
    "This licence has no owner, so nothing was changed. Take ownership in Administration first.":
      "Licencja nie ma właściciela, więc nic nie zmieniono. Najpierw trzeba przejąć własność w Administracji.",
    "Co-administrator · teams led: {N}": "Współadministrator · lider zespołów: {N}",
    "Co-administrator · uses no seat": "Współadministrator · nie zajmuje miejsca",
    "{PERSON} becomes the owner when they next open Studio. Until then you remain the owner and can cancel; afterwards, a co-administrator.":
      "{PERSON} przejmuje własność przy następnym uruchomieniu Studia. Do tego czasu właściciel się nie zmienia i może przeniesienie anulować, a potem zostaje współadministratorem.",
    "Leads {TEAM}": "Prowadzi zespół: {TEAM}",
    "Teams led: {N}": "Prowadzone zespoły: {N}",
    "Change team leader": "Zmień lidera zespołu",
    "Choose a team leader": "Wybierz lidera zespołu",
    "Change the team leader of {TEAM}": "Zmiana lidera zespołu: {TEAM}",
    "Give {TEAM} a team leader": "Nowy lider dla zespołu: {TEAM}",
    "Find another team leader": "Wyszukaj innego lidera zespołu",
    "{NEW} becomes team leader once their Studio takes the team over.": "Po przejęciu zespołu w swoim Studiu prowadzi go: {NEW}.",
    "The licence's teams could not be read.": "Nie udało się odczytać zespołów licencji.",
    "Reading the licence's teams.": "Trwa odczyt zespołów licencji.",
    "The licence service did not confirm that the computer was signed out. Try again.": "Usługa licencji nie potwierdziła wylogowania komputera. Należy spróbować ponownie.",
    "The licence service did not confirm the change. The list of administrators shows whether this person was added.":
      "Usługa licencji nie potwierdziła zmiany. Lista administratorów pokazuje, czy tę osobę dodano.",
    "The licence service did not confirm the change. The list shows whether this person still has a seat.":
      "Usługa licencji nie potwierdziła zmiany. Lista pokazuje, czy ta osoba nadal ma miejsce.",
    "The licence service did not confirm the change, and it cannot be reached now. Whether the change was made will be visible here once the connection returns.":
      "Usługa licencji nie potwierdziła zmiany, a teraz nie można się z nią połączyć. Gdy połączenie wróci, będzie tu widać, czy zmianę wprowadzono.",
    "The licence service did not confirm the change. This page now shows whether it was made.":
      "Usługa licencji nie potwierdziła zmiany. Ta strona pokazuje teraz, czy ją wprowadzono.",
    "The licence service did not confirm the change. If in doubt, it can safely be done again.":
      "Usługa licencji nie potwierdziła zmiany. W razie wątpliwości można ją bezpiecznie powtórzyć.",
    /* A team's default name until it is renamed: standing alone, and inside a Polish sentence. */
    "{PERSON}'s team": "Zespół: {PERSON}",
    "{PERSON}'s team ##slot": "„{PERSON}”",
    /* The Administration page (ui/org-page.js): the panel, the head and the board. */
    "no leader": "bez lidera",
    "lapsed": "wygasło",
    "no owner": "bez właściciela",
    "choose": "do wyboru",
    "over": "ponad limit",
    "Ownership": "Własność",
    "More seats are in use than bought": "Zajętych miejsc jest więcej niż kupionych",
    "teams: {N} · team leaders: {N} · people: {N}": "zespoły: {N} · liderzy zespołów: {N} · osoby: {N}",
    "seats in use: {N} of {M}": "zajęte miejsca: {N} z {M}",
    "co-administrators: {N} · invited: {N}": "współadministratorzy: {N} · zaproszeni: {N}",
    "change of team leader under way": "trwa zmiana lidera zespołu",
    "Choose another licence": "Wybierz inną licencję",
    "{PERSON}, continued": "{PERSON}, ciąg dalszy",
    "teams: {N}": "zespoły: {N}",
    "Lead no team": "Bez zespołu",
    "{TEAM} stands with {LEADER}'s other teams": "{TEAM}: zobacz pod nazwiskiem lidera, {LEADER}",
    "This licence follows your company's Microsoft sign-in. Seats and roles are shown here and changed there.":
      "Ta licencja korzysta z logowania Microsoft firmy. Miejsca i role są tu widoczne, a zmienia się je tam.",
    /* A team, or everyone under a leader. */
    "Show the organisation beside the list": "Pokaż organizację obok listy",
    "Use the whole width": "Użyj całej szerokości",
    "Clear the search": "Wyczyść wyszukiwanie",
    /* The licence, over the list of people. */
    "Anyone your company's Microsoft sign-in allows": "Każdy, komu pozwala na to logowanie Microsoft w firmie",
    "More seats are in use than bought: {N} of {M}": "Zajętych miejsc jest więcej niż kupionych: {N} z {M}",
    "Release {N} here, or buy more in Settings, Account. Otherwise the service keeps the owner, the people chosen to stay and then those seated longest.":
      "Wystarczy zwolnić tutaj miejsca ({N}) albo dokupić je w Ustawieniach, w sekcji Konto. W przeciwnym razie miejsca zachowają kolejno: właściciel, osoby wybrane do pozostania i osoby zajmujące miejsce najdłużej.",
    "Who may take a seat is asked once, when the licence arrives": "Kto może zająć miejsce: to pytanie pada raz, gdy licencja zaczyna działać",
    "Choose above, or keep the choice as it stands. It can be changed at any time.":
      "Można wybrać powyżej albo zostawić obecne ustawienie. Zmiana jest możliwa w każdej chwili.",
    /* The questions before an act, and what is said after it. */
    "{PERSON} is the owner": "{PERSON} (właściciel)",
    "this is your own account": "używane teraz konto",
    "{PERSON} is a co-administrator": "{PERSON} (współadministrator)",
    "{N} seats are released already": "miejsca już zwolnione: {N}",
    "1 seat is released already": "miejsca już zwolnione: 1",
    "{PERSON} is no longer on this licence": "{PERSON} (już poza licencją)",
    "{N} are no longer on this licence": "już poza licencją: {N}",
    "Left out: {LIST}.": "Pominięto: {LIST}.",
    "The owner and your own account cannot be signed out here.": "Nie można tu wylogować właściciela ani używanego teraz konta.",
    "None of the selected seats can be released.": "Żadnego z zaznaczonych miejsc nie można zwolnić.",
    "The owner, co-administrators and your own account cannot be removed here.": "Nie można tu usunąć właściciela, współadministratorów ani używanego teraz konta.",
    "Sign {N} people out everywhere": "Wylogowanie wszędzie, osoby: {N}",
    "Release {N} seats": "Zwolnienie miejsc: {N}",
    "Remove {N} people from the licence": "Usunięcie z licencji, osoby: {N}",
    "No team leader by that name. Team leaders are chosen in your company's Microsoft sign-in.":
      "Nie ma lidera zespołu o tym nazwisku. Rolę lidera nadaje się w logowaniu Microsoft firmy.",
    "{NEW} becomes team leader once their Studio takes the team over. Until then {OLD} leads it.":
      "Nowy lider: {NEW}. Zmiana nastąpi, gdy ta osoba przejmie zespół w swoim Studiu. Do tego czasu zespół prowadzi: {OLD}.",
    "Until then the team has no team leader.": "Do tego czasu zespół pozostaje bez lidera.",
    "The people on the team keep the catalogs they have. New revisions wait until {NEW} publishes one.":
      "Członkowie zespołu zachowują obecne katalogi. Kolejna wersja pojawi się, gdy opublikuje ją nowy lider: {NEW}.",
    "{ADDRESS} becomes a co-administrator on signing in with a work account or Gmail before {DATE}. Anyone with another account can be chosen from the list once they have a seat. No mail is sent, so tell them yourself.":
      "{ADDRESS} dołączy do administratorów po zalogowaniu kontem służbowym lub Gmail przed {DATE}. Osobę z\u00a0innym kontem można wybrać z\u00a0listy, gdy ma już miejsce w\u00a0licencji. Etiuda nie wysyła wiadomości, więc tę osobę trzeba powiadomić samodzielnie.",
    "{NAME} can then act on anyone here except the owner, and add or remove co-administrators.":
      "Ta osoba będzie mogła zarządzać wszystkimi poza właścicielem oraz dodawać i usuwać współadministratorów.",
    "You may first be asked to sign in in the browser.": "Najpierw może być potrzebne zalogowanie w przeglądarce.",
    "The seats are free at once, and Etiuda signs these people out at its next check. Their catalogs and teams stay where they are, and without a seat the synced copy of their work is kept for about 90 days.":
      "Miejsca zwolnią się od razu, a\u00a0Etiuda wyloguje te osoby przy najbliższym sprawdzeniu. Zwolnienie miejsc nie usuwa ich katalogów ani zespołów, a\u00a0zsynchronizowana kopia pracy osoby bez miejsca będzie przechowywana przez około 90\u00a0dni.",
    "Signing in takes a seat again, while one is free. To keep someone out, use Remove from licence.":
      "Zalogowanie ponownie zajmuje miejsce, jeśli któreś jest wolne. Aby zablokować dostęp, należy usunąć osobę z licencji.",
    "These people lose access to Etiuda, and their seats on the licence become available to others at once. Etiuda stops working on their computers within the hour, or the next time they go online. Their work stays on their computers, and its synced copy is kept on our service for about 90 days. The teams' catalogs do not change, and the licence's owner or an administrator can add them again.":
      "Te osoby stracą dostęp do Etiudy, a ich miejsca w licencji od razu będą dostępne dla innych. Na ich komputerach Etiuda przestanie działać w ciągu godziny albo przy najbliższym połączeniu z internetem. Ich praca zostaje na ich komputerach, a zsynchronizowana kopia w naszej usłudze jest przechowywana jeszcze przez około 90 dni. Katalogi zespołów się nie zmieniają, a ponownie dodać te osoby może właściciel licencji albo administrator.",
    "{TEAMS} will have no team leader until one is chosen.": "Bez lidera, do czasu wyboru nowego, zostaną zespoły: {TEAMS}.",
    "You lose access to this tab at once. Your teams and work are unchanged.": "To konto od razu straci dostęp do tej karty. Zespoły i praca pozostają bez zmian.",
    "Waiting for {PERSON} to take {TEAM} over": "Zespół {TEAM} czeka na przejęcie: {PERSON}",
    "{N} people asked to sign in again": "Poproszono o ponowne zalogowanie, osoby: {N}",
    "{N} seats released": "Zwolnione miejsca: {N}",
    "{N} people removed from the licence": "Usunięto z licencji, osoby: {N}",
    "{N} people written to {FILE}": "Zapisano w pliku {FILE}, osoby: {N}",
    "1 person asked to sign in again": "Poproszono o ponowne zalogowanie, osoby: 1",
    "1 seat released": "Zwolnione miejsca: 1",
    "1 person removed from the licence": "Usunięto z licencji, osoby: 1",
    "1 person written to {FILE}": "Zapisano w pliku {FILE}, osoby: 1",
    "{N} teams written to {FILE}": "Zapisano w pliku {FILE}, zespoły: {N}",
    "1 team written to {FILE}": "Zapisano w pliku {FILE}, zespoły: 1",
    /* THE PEOPLE OF ANOTHER LEADER'S TEAM: the copywriter's words. Where several are chosen the Polish title gives their number. */
    "Add to a team": "Dodaj do zespołu",
    "Move from {TEAM} to another team": "Przenieś do innego zespołu z: {TEAM}",
    "Move to another team": "Zmień zespół",
    "Clear ##people": "Odznacz",
    "Move ##team": "Przenieś",
    "Remove from {TEAM}": "Usuń z zespołu: {TEAM}",
    "Add {PERSON} to a team": "Dodanie do zespołu: {PERSON}",
    "Add {N} people to a team": "Dodanie do zespołu, osoby: {N}",
    "Move {PERSON} from {TEAM}": "Przeniesienie z zespołu {TEAM}: {PERSON}",
    "Move {N} people from {TEAM}": "Przeniesienie z zespołu {TEAM}, osoby: {N}",
    "Remove {PERSON} from {TEAM}": "Usunięcie z zespołu {TEAM}: {PERSON}",
    "Remove {N} people from {TEAM}": "Usunięcie z zespołu {TEAM}, osoby: {N}",
    "Find a team": "Szukaj zespołu",
    "No team leader, so nobody can let them in": "Zespół bez lidera, więc nie ma kto przyjąć nowych osób",
    "{PERSON} gets {TEAM}'s catalogs once {LEADER}'s Studio lets them in.": "Katalogi zespołu {TEAM} pojawią się, gdy tę osobę przyjmie Studio lidera ({LEADER}).",
    "They get {TEAM}'s catalogs once {LEADER}'s Studio lets them in.": "Katalogi zespołu {TEAM} pojawią się, gdy te osoby przyjmie Studio lidera ({LEADER}).",
    "{PERSON} gets {NEW}'s catalogs once its team leader's Studio lets them in, and leaves {OLD} once that team's Studio takes them off.": "Katalogi zespołu {NEW} pojawią się, gdy tę osobę przyjmie Studio jego lidera. Z zespołu {OLD} usunie ją Studio tamtego lidera.",
    "They get {NEW}'s catalogs once its team leader's Studio lets them in, and leave {OLD} once that team's Studio takes them off.": "Katalogi zespołu {NEW} pojawią się, gdy te osoby przyjmie Studio jego lidera. Z zespołu {OLD} usunie je Studio tamtego lidera.",
    "{PERSON} stays on the licence and keeps the seat. From now on the team's catalogs reach no new computer of theirs. Their computers keep what they have and get no new revision once {LEADER}'s Studio takes them off.": "Ta osoba pozostaje w licencji i zachowuje miejsce. Od teraz katalogi zespołu nie trafią na żaden jej nowy komputer. Jej komputery zachowają to, co już mają, i przestaną otrzymywać nowe wersje, gdy usunie ją z zespołu Studio lidera ({LEADER}).",
    "They stay on the licence and keep their seats. From now on the team's catalogs reach no new computer of theirs. Their computers keep what they have and get no new revision once {LEADER}'s Studio takes them off.": "Te osoby pozostają w licencji i zachowują miejsca. Od teraz katalogi zespołu nie trafią na żaden ich nowy komputer. Ich komputery zachowają to, co już mają, i przestaną otrzymywać nowe wersje, gdy usunie je z zespołu Studio lidera ({LEADER}).",
    "This is their only team: without a team, they receive no team catalogs.": "To jej jedyny zespół, a poza zespołem nie otrzymuje się katalogów zespołu.",
    "1 of them is on no other team: without a team, they receive no team catalogs.": "Osoby bez innego zespołu: 1. Poza zespołem nie otrzymuje się katalogów zespołu.",
    "{N} of them are on no other team: without a team, they receive no team catalogs.": "Osoby bez innego zespołu: {N}. Poza zespołem nie otrzymuje się katalogów zespołu.",
    "{N} waiting": "czeka: {N}",
    "1 change to its people waits for {LEADER}'s Studio. Asked {DATE}.": "Zmiana w składzie zespołu czeka na Studio lidera ({LEADER}). Zlecono {DATE}.",
    "{N} changes to its people wait for {LEADER}'s Studio. Asked {DATE}.": "Zmiany w składzie zespołu czekają na Studio lidera ({LEADER}): {N}. Zlecono {DATE}.",
    "Withdraw them": "Wycofaj je",
    "Still waiting since {DATE}. {LEADER}'s Studio makes the changes when it next opens.": "Czeka od {DATE}. Studio lidera ({LEADER}) wprowadzi zmiany, gdy zostanie otwarte.",
    "joining · waiting for {LEADER}'s Studio": "dołącza · oczekiwanie na Studio lidera ({LEADER})",
    "leaving · waiting for {LEADER}'s Studio": "odchodzi · oczekiwanie na Studio lidera ({LEADER})",
    "joining": "dołącza",
    "leaving": "odchodzi",
    "joining · waiting for a team leader": "dołącza · zespół czeka na lidera",
    "leaving · waiting for a team leader": "odchodzi · zespół czeka na lidera",
    "{PEOPLE}: team leader of {TEAM}": "{PEOPLE}: lider zespołu {TEAM}",
    "{PEOPLE}: a change in {TEAM} is already waiting": "{PEOPLE}: zmiana w zespole {TEAM} już czeka",
    "{PEOPLE}: already on a team, so can only be moved": "{PEOPLE}: już w zespole, możliwe jest tylko przeniesienie",
    "{PEOPLE}: already on {TEAM}": "{PEOPLE}: już w zespole {TEAM}",
    "{PEOPLE}: already on another team {LEADER} leads": "{PEOPLE}: już w innym zespole tego lidera ({LEADER})",
    "{PEOPLE}: no longer on {TEAM}": "{PEOPLE}: już poza zespołem {TEAM}",
    "{PEOPLE}: the change is already completed": "{PEOPLE}: zmiana już wykonana",
    "{PEOPLE}: a later change has been made": "{PEOPLE}: wprowadzono już późniejszą zmianę",
    "{PEOPLE}: the previous team is changing its team leader": "{PEOPLE}: w poprzednim zespole trwa zmiana lidera",
    "{PEOPLE}: the previous team no longer exists": "{PEOPLE}: poprzedni zespół już nie istnieje",
    "{PEOPLE}: the licence service did not make this change": "{PEOPLE}: usługa licencji nie wykonała tej zmiany",
    "Up to 50 people can be changed at a time with a work account.": "Na koncie służbowym można zmienić zespół najwyżej 50 osobom jednocześnie.",
    "Change of team leader": "Zmiana lidera zespołu",
    "Asked to sign in again": "Poproszono o ponowne zalogowanie",
    "Transfer ownership": "Przenieś własność",
    "Make team leader": "Ustanów liderem zespołu",
    "Remove as team leader": "Odbierz rolę lidera zespołu",
    "{PERSON}'s access as team leader ends at once.": "Dostęp tej osoby jako lidera zespołu kończy się od razu.",
    "Until a new team leader is chosen, nobody can join the team. Members keep the catalogs they have. Without a new team leader, sharing between them may stop in time.":
      "Dopóki nie zostanie wybrany nowy lider, nikt nie może dołączyć do zespołu. Członkowie zachowują katalogi, które mają. Bez nowego lidera wymiana odpowiedzi między nimi może z\u00a0czasem ustać.",
    "Until new team leaders are chosen, nobody can join these teams. Members keep the catalogs they have. Without a new team leader, sharing within a team may stop in time.":
      "Dopóki nie zostaną wybrani nowi liderzy, nikt nie może dołączyć do tych zespołów. Członkowie zachowują katalogi, które mają. W\u00a0zespole bez nowego lidera wymiana odpowiedzi może z\u00a0czasem ustać.",
    "The change of team leader for {TEAM} is withdrawn, and {LEADER} stays its team leader.": "Zmiana lidera zespołu {TEAM} zostanie wycofana. Liderem pozostanie {LEADER}.",
    "The changes of team leader for {TEAMS} are withdrawn, and these teams keep their team leaders.": "Zmiany liderów zostaną wycofane. Dotychczasowych liderów zachowają zespoły: {TEAMS}.",
    "The change of team leader for {TEAM} is withdrawn.": "Zmiana lidera zespołu {TEAM} zostanie wycofana.",
    "The changes of team leader for {TEAMS} are withdrawn.": "Zmiany liderów zostaną wycofane w\u00a0zespołach: {TEAMS}.",
    "This makes {PERSON} a team leader.": "Ta osoba otrzyma rolę lidera zespołu.",
    "On this team, not a team leader yet": "W tym zespole, bez roli lidera",
    "Not a team leader yet": "Bez roli lidera",
    "Find anyone on the licence": "Szukaj wśród osób z licencji",
    "Make {PERSON} a team leader": "Nowa rola, lider zespołu: {PERSON}",
    "Remove {PERSON} as team leader": "Odebranie roli lidera zespołu: {PERSON}",
    "{PERSON} can then be given teams to lead.": "Tej osobie będzie można powierzyć prowadzenie zespołów.",
    "{PERSON} leads no team, so no team is affected.": "Ta osoba nie prowadzi zespołu, więc żaden zespół się nie zmieni.",
    "They stay on the licence and on the teams they are a member of.": "Miejsce w licencji i członkostwo w zespołach pozostają.",
    "No one on this team yet.": "W tym zespole nie ma jeszcze nikogo.",
    "No one matches.": "Brak pasujących osób.",
    "Withdraw the change of team leader": "Wycofaj zmianę lidera zespołu",
    "Show its people": "Pokaż osoby z zespołu",
    "Copy the team's name": "Kopiuj nazwę zespołu",
    /* Several people at once: the act sent in parts. */
    "{N} of {M} done": "Wykonano: {N} z {M}",
    "Stop after this part": "Zatrzymaj po tej części",
    "Stopped after {N} of {M}. The other {K} are still selected, and nothing was done to them.":
      "Zatrzymano po wykonaniu {N} z {M}. Pozostałe osoby ({K}) są nadal zaznaczone i nic się z nimi nie stało.",
    "The licence service did not answer for {K} people. The list has been read again and shows who was done.":
      "Usługa licencji nie odpowiedziała w sprawie części osób ({K}). Lista została odczytana ponownie i pokazuje, kogo zmiana objęła.",
    "At most 50 people can be signed out here at a time, because Studio does not keep your work account's sign-in.":
      "Tutaj można wylogować najwyżej 50 osób jednocześnie, ponieważ Studio nie przechowuje logowania konta służbowego.",
    "A team with no leader": "Zespół bez lidera",
    "not known": "brak danych",
    "The teams could not be read, so these numbers are not known.": "Nie udało się odczytać zespołów, więc te liczby nie są znane.",
    "The licence's seats could not be read.": "Nie udało się odczytać miejsc w licencji.",
    /* The licence's seats, on Administration: who may take one, and everyone with a seat (the designer's notes of 15 December). */
    "People a team leader adds": "Osoby dodane przez lidera",
    "Anyone at the company": "Każdy z\u00a0firmy",
    "Guests and people from other companies in the Microsoft directory get a seat once a team leader accepts them.":
      "Goście i\u00a0osoby z\u00a0innych firm w\u00a0katalogu Microsoft dostają miejsce, gdy przyjmie je lider zespołu.",
    "Name ##person": "Imię i nazwisko",
    "Email address": "Adres e-mail",
    "On no team": "Poza zespołami",
    "This account": "To konto",
    "Release {PERSON}'s seat": "Zwolnienie miejsca: {PERSON}",
    "The seat is free at once, and Etiuda signs this person out at its next check. Their catalogs and teams stay where they are, and without a seat the synced copy of their work is kept for about 90 days.":
      "Miejsce zwolni się od razu, a\u00a0Etiuda wyloguje tę osobę przy najbliższym sprawdzeniu. Zwolnienie miejsca nie usuwa jej katalogów ani zespołów, a\u00a0zsynchronizowana kopia pracy osoby bez miejsca będzie przechowywana przez około 90\u00a0dni.",
    "Signing in takes a seat again, while one is free. To keep this person out, use Remove from licence.":
      "Ponowne zalogowanie znów zajmuje miejsce, o ile jakieś jest wolne. Aby zablokować dostęp, należy usunąć tę osobę z licencji.",
    "Copy the name ##person": "Kopiuj imię i nazwisko",
    "Copy the email address": "Kopiuj adres e-mail",
    "Show the team": "Pokaż zespół",
    /* A change of team leader the team still waits on: the tile's mark, the bubble's line and its one act; the copywriter's. */
    "Waiting for {NEW} to take the team over.": "Zespół czeka na przejęcie. Nowy lider zespołu: {NEW}.",
    "Withdraw the change": "Wycofaj zmianę",
    /* A COPY'S CHIP, the Library and the Overview: the copywriter's words. */
    "your own copy": "własna kopia",
    "Every catalog this Studio holds.": "Wszystkie katalogi tego Studia.",
    "With changes to publish": "Ze zmianami do publikacji",
    "Draft": "Szkic",
    "Changes to publish: {N}": "Zmiany do publikacji: {N}",
    "The first category needs a name.": "Pierwsza kategoria musi mieć nazwę.",
    "To publish: {N}": "Do publikacji: {N}",
    /* The Library's Findings cell: none, or the count after the word in every form, the designer's words. */
    "{COUNT} finding ##cell": "Uwagi: {COUNT}",
    "{COUNT} findings ##cell": "Uwagi: {COUNT}",
    "Reaches": "Trafia do",
    "nobody yet": "jeszcze do nikogo",
    "not published": "nieopublikowany",
    "reaches: {TEAMS}": "trafia do: {TEAMS}",
    "reaches nobody yet": "nie trafia jeszcze do nikogo",
    "Last edited": "Ostatnia zmiana",
    "Teams": "Zespoły",
    "This Studio leads no team yet.": "To Studio nie prowadzi jeszcze żadnego zespołu.",
    "No catalog is open": "Żaden katalog nie jest otwarty",
    "Make a catalog": "Utwórz katalog",
    "Open a catalog": "Otwórz katalog",
    "Rename the team": "Zmiana nazwy zespołu",
    "Team name": "Nazwa zespołu",
    "A team's name needs at least one letter. Nothing was changed.": "Nazwa zespołu musi mieć co najmniej jedną literę. Nic nie zostało zmienione.",
    "A team's name is at most {MAX} characters, and this one has {N}. Nothing was changed.": "Nazwa zespołu może mieć najwyżej {MAX} znaków, a ta ma {N}. Nic nie zostało zmienione.",
    "A team's name cannot hold a line break or a character that does not show. Nothing was changed.": "Nazwa zespołu nie może zawierać podziału wiersza ani niewidocznego znaku. Nic nie zostało zmienione.",
    "A team's name has one space between words and none at either end. Nothing was changed.": "W nazwie zespołu między słowami stoi jedna spacja, a na początku i na końcu żadna. Nic nie zostało zmienione.",
    "A team's name is text. Nothing was changed.": "Nazwa zespołu jest tekstem. Nic nie zostało zmienione.",
    "A team's name has at most two accents on one letter, and none standing alone. Nothing was changed.": "Nazwa zespołu ma najwyżej dwa znaki diakrytyczne na jednej literze i żadnego osobno. Nic nie zostało zmienione.",
    "A team's name needs at least one letter or digit. Nothing was changed.": "Nazwa zespołu musi mieć co najmniej jedną literę lub cyfrę. Nic nie zostało zmienione.",
    "What the team receives": "Co otrzymuje zespół",
    "This team's revision was signed with the author's earlier key, so no copy was made. A copy can be made once the author publishes a new revision.":
      "Wersja w tym zespole jest podpisana poprzednim kluczem autora, więc nie utworzono kopii. Będzie to możliwe, gdy autor opublikuje nową wersję.",
    "the team has no revision of that catalog that opens on this computer, so no copy was made":
      "zespół nie ma wersji tego katalogu, którą można otworzyć na tym komputerze, więc nie utworzono kopii",
    "The licence ended on {DATE}.": "Licencja wygasła dnia {DATE}.",
    /* Seat reduction and the person waiting on a full licence, Team screen (pieces c and d): the copywriter's words, section 7. */
    "From {DATE}, seats on this licence: {COUNT}. Seated now: {SEATED}.":
      "Od {DATE} miejsca w tej licencji: {COUNT}. Zajęte teraz: {SEATED}.",
    "From {DATE}, the seats of those not chosen are not renewed: each of their desks and Studios works until its last confirmation runs out, then stops.":
      "Od {DATE} miejsca osób niewybranych nie są odnawiane: każde ich stanowisko i Studio działa do wygaśnięcia ostatniego potwierdzenia, a potem się zatrzymuje.",
    "stays": "zostaje",
    "Keeps a seat": "Zachowuje miejsce",
    "Save who stays": "Zapisz, kto zostaje",
    "Who stays is saved.": "Zapisano, kto zostaje.",
    "More people are chosen than the licence will have seats for, so nothing was changed.":
      "Wybrano więcej osób, niż licencja będzie mieć miejsc, więc nic nie zostało zmienione.",
    "One of the people chosen no longer holds a seat on this licence, so nothing was changed.":
      "Jedna z wybranych osób nie ma już miejsca w tej licencji, więc nic nie zostało zmienione.",
    "waiting for a free seat": "czeka na wolne miejsce",
    /* ONE SEARCH BAR IN EVERY TAB: the designer's words from her sheet of 15 December, each tab's placeholder and its empty line, and
       the two headings of Administration's found page from her frames. The eraser's title is the desk's own pair, checked with
           grep -o '"Clear search text":"[^"]*"' engine/pinned/src/modules/ui-lang.js */
    "Search team members": "Szukaj członków zespołu",
    "Search people and teams": "Szukaj osób i zespołów",
    "Search maintenance": "Szukaj w Konserwacji",
    "No search on this page": "Na tej stronie nie ma wyszukiwania",
    "No catalog matches this search.": "Żaden katalog nie pasuje do tego wyszukiwania.",
    "No team member matches this search.": "Żaden członek zespołu nie pasuje do tego wyszukiwania.",
    "Nothing in Maintenance matches this search.": "Nic w Konserwacji nie pasuje do tego wyszukiwania.",
    "People": "Osoby",
    "Clear search text": "Wyczyść tekst wyszukiwania",
    /* THE ADMINISTRATION PAGE'S PEOPLE LIST (ui/org-people.js): the copywriter's words of the new page, both languages, as she gave them. */
    "All ##people": "Wszyscy",
    "Team leaders": "Liderzy zespołów",
    "Seat lapsed": "Miejsce wygasło",
    "Seat released": "Miejsce zwolnione",
    "No seat yet": "Jeszcze bez miejsca",
    "On several teams": "W kilku zespołach",
    "A co-administrator is removed in two steps: take the role away first.": "Współadministratora usuwa się w dwóch krokach: najpierw trzeba odebrać tę rolę.",
    "team leader": "lider zespołu",
    "In use": "Zajęte",
    "Released": "Zwolnione",
    "Leads": "Prowadzi",
    "Signed in ##column": "Logowanie",
    "Seat ##excel": "Miejsce",
    "people: {N}": "osoby: {N}",
    /* The foot of the list; the names of the two keys stand in key caps. */
    "listed: {N}": "na liście: {N}",
    "listed: {N} of {M}": "na liście: {N} z {M}",
    "Space selects · Enter opens · right-click for more": "Spacja zaznacza · Enter otwiera · prawy przycisk myszy: więcej",
    /* Where no team's name fits in the row. */
    "other teams: {N}": "inne zespoły: {N}",
    "Export to Excel": "Eksportuj do Excela",
    "in use: not known, bought: {N}": "zajęte: brak danych, kupione: {N}",
    "{N} of {M} in use, {F} free": "Zajęte: {N} z {M}, wolne: {F}",
    "{N} of {M} in use, {F} more than bought": "Zajęte: {N} z {M}, ponad liczbę kupionych: {F}",
    "{N} released": "zwolnione: {N}",
    "{N} lapsed": "wygasłe: {N}",
    "Only the owner changes the team leader of a team the owner leads.": "Lidera zespołu, który prowadzi właściciel, może zmienić tylko właściciel.",
    "Waiting for {PERSON}": "Oczekiwanie na przejęcie: {PERSON}",
    "Asked {WHEN}. {LEADER} leads the team until their Studio takes it over.": "Prośbę wysłano {WHEN}. Do przejęcia zespół prowadzi: {LEADER}.",
    "Asked {WHEN}. The team has no team leader until their Studio takes it over.": "Prośbę wysłano {WHEN}. Do przejęcia zespół pozostaje bez lidera.",
    "The change to {PERSON} lapsed {WHEN}: their Studio did not take the team over.": "Zmiana lidera wygasła {WHEN}, bo zespół nie został przejęty w Studiu. Wybrana osoba: {PERSON}.",
    "Select everyone listed": "Zaznacz wszystkich z listy",
    "Remove as co-administrator": "Odbierz rolę współadministratora",
    "under {LEADER}": "lider zespołu: {LEADER}",
    "no team leader": "bez lidera zespołu",
    "Seat released; they take one again by signing in while one is free": "Miejsce zwolnione; ta osoba zajmie je ponownie po zalogowaniu, jeśli któreś będzie wolne",
    "This is your own account: you cannot sign it out or remove it here.": "To konto jest teraz używane, więc nie można go tu wylogować ani usunąć.",
    "The owner cannot be signed out or removed. Ownership can be transferred to a co-administrator.": "Właściciela nie można wylogować ani usunąć. Własność można przenieść na współadministratora.",
    "Seats, roles and removal follow your company's Microsoft sign-in, and are changed there.": "Miejsca, role i usuwanie osób wynikają z logowania Microsoft firmy i tam się je zmienia.",
    "Teams · {N}": "Zespoły · {N}",
    "Lapsed: the seat is no longer counted, and signing in takes one again while one is free.": "Miejsce wygasło i nie jest już liczone. Ponowne zalogowanie zajmie miejsce, jeśli któreś będzie wolne.",
    "Release seats": "Zwolnij miejsca",
    "Make co-administrator": "Ustanów współadministratorem",
    "Transfer ownership to them": "Przenieś własność na tę osobę",
    "Export these {N} to Excel": "Eksportuj zaznaczone do Excela ({N})",
    "Copy name": "Kopiuj imię i nazwisko",
    "Copy email address": "Kopiuj adres e-mail",
    "also {TEAM}": "także {TEAM}",
    /* THE REPLIES LIST: Replies and Categories in one section. The copywriter's Polish; the Desk's own where the Desk says it. */
    "Search replies and categories": "Szukaj odpowiedzi i kategorii",
    "{N} reply in {M} category": "Odpowiedzi: {N}, kategorie: {M}",
    "{N} reply in {M} categories": "Odpowiedzi: {N}, kategorie: {M}",
    "{N} replies in {M} category": "Odpowiedzi: {N}, kategorie: {M}",
    "{N} replies in {M} categories": "Odpowiedzi: {N}, kategorie: {M}",
    "New, changed or retired since rev {R}": "Nowe, zmienione lub wycofane od wersji {R}",
    "New, changed or retired since the catalog was started": "Nowe, zmienione lub wycofane od założenia katalogu",
    "No {LANGUAGE} text {N}": "Brak tekstu: {LANGUAGE} {N}",
    "Texts missing {N}": "Brakujące teksty {N}",
    "{N} of {TOTAL}": "{N} z {TOTAL}",
    "Fold all": "Zwiń wszystko",
    "Unfold all": "Rozwiń wszystko",
    "Sort the replies inside each category": "Sortuj odpowiedzi w każdej kategorii",
    "Press again for the catalog's order": "Ponowne kliknięcie przywraca kolejność katalogu",
    "Catalog's order": "Kolejność katalogu",
    "Show the catalog's order, in which replies can be dragged": "Pokaż kolejność katalogu, w której odpowiedzi można przeciągać",
    ", {N} retired": ", wycofane: {N}",
    "{N} without a text": "bez tekstu: {N}",
    "No {LANGUAGE} name": "Brak nazwy: {LANGUAGE}",
    "No {LANGUAGE} or {OTHER} name": "Brak nazwy: {LANGUAGE} i {OTHER}",
    "No replies in this category yet.": "W tej kategorii nie ma jeszcze odpowiedzi.",
    "No active replies. {N} retired.": "Brak aktywnych odpowiedzi. Wycofane: {N}.",
    "Select these replies": "Zaznacz te odpowiedzi",
    "Select its reply": "Zaznacz jej odpowiedź",
    "No {LANGUAGE} {N}": "Bez {LANGUAGE_GEN} {N}",
    "Missing {N}": "Braki {N}",
    "Missing: {N}": "Braki: {N}",
    "Select its {N} replies": "Zaznacz jej odpowiedzi ({N})",
    "{N} alternative": "warianty: {N}",
    "{N} alternatives": "warianty: {N}",
    "{N} step": "kroki: {N}",
    "{N} steps": "kroki: {N}",
    "No {LANGUAGE} text": "Brak tekstu: {LANGUAGE}",
    "No {LANGUAGE} or {OTHER} text": "Brak tekstu: {LANGUAGE} i {OTHER}",
    "No text in any language": "Brak tekstu w żadnym języku",
    "New since rev {R}": "Nowa od wersji {R}",
    "Changed since rev {R}": "Zmieniona od wersji {R}",
    "Retired since rev {R}": "Wycofana od wersji {R}",
    /* SCENARIOS AND VARIABLES, in the form of the Replies list. */
    "No name ##scenario": "Brak nazwy",
    "No name in {N} languages": "Brak nazwy w {N} językach",
    "No replies": "Bez odpowiedzi",
    "No replies {N}": "Bez odpowiedzi {N}",
    "No name {N}": "Bez nazwy {N}",
    "No {LANGUAGE} name {N}": "Brak nazwy: {LANGUAGE} {N}",
    "Names missing {N}": "Brakujące nazwy {N}",
    "New reply for this scenario": "Nowa odpowiedź na tę sytuację",
    "Not deleted, because the rules of {NAMES} use it.": "Nie usunięto, bo używają jej reguły zmiennych: {NAMES}.",
    "“{TEXT}”": "„{TEXT}”",
    "Edit the variable": "Edytuj zmienną",
    "No scenarios yet": "Jeszcze nie ma sytuacji",
    "A scenario is what the customer writes about. Replies are offered for it.": "Sytuacja to temat, o którym pisze klient. Do niej podpowiadane są odpowiedzi.",
    "No scenario matches “{WORDS}”": "Żadna sytuacja nie pasuje do „{WORDS}”",
    "No scenario is shown": "Nie widać żadnej sytuacji",
    "Show every scenario": "Pokaż wszystkie sytuacje",
    "{SCENARIOS}, linked to {REPLIES}": "{SCENARIOS}, powiązane odpowiedzi: {N}",
    "Show the catalog's order, in which scenarios can be dragged": "Pokaż kolejność katalogu, w której sytuacje można przeciągać",
    "Deleted “{NAME}”. Replies no longer linked to it: {N}.": "Usunięto sytuację „{NAME}”. Odpowiedzi odłączone od niej: {N}.",
    "Deleted “{NAME}”. ##scenario": "Usunięto sytuację „{NAME}”.",
    "Deleted scenarios: {N}. Replies no longer linked to them: {M}.": "Usunięte sytuacje: {N}. Odpowiedzi odłączone od nich: {M}.",
    "The scenarios are sorted or narrowed; the catalog's order shows while they are not.": "Sytuacje są posortowane lub zawężone; kolejność katalogu widać, gdy nie są.",
    "Link replies": "Powiąż odpowiedzi",
    "The first scenario": "Pierwsza sytuacja",
    "The last scenario": "Ostatnia sytuacja",
    "Moved “{NAME}”. ##scenario": "Przesunięto „{NAME}”.",
    "Replies linked to “{NAME}”": "Odpowiedzi powiązane z sytuacją „{NAME}”",
    "No reply matches “{WORDS}”": "Żadna odpowiedź nie pasuje do „{WORDS}”",
    "Links to “{NAME}” changed. Replies: {N}.": "Zmieniono powiązania sytuacji „{NAME}”. Odpowiedzi: {N}.",

    "words written in each reply": "słowa zapisane w każdej odpowiedzi",
    "for example": "na przykład",
    "as set on each desk": "zgodnie z ustawieniem stanowiska",
    "from the scenario the agent chose": "z sytuacji wybranej przez konsultanta",
    "nothing ##words": "nic",
    "No words in {N} languages": "Brak tekstu w {N} językach",
    "No {LANGUAGE} words": "Brak tekstu: {LANGUAGE}",
    "No {LANGUAGE} or {OTHER} words": "Brak tekstu: {LANGUAGE} i {OTHER}",
    "No {LANGUAGE} words {N}": "Brak tekstu: {LANGUAGE} {N}",
    "Words missing {N}": "Brakujące teksty {N}",
    "Names nothing fills": "Nazwy bez zmiennej",
    "Nothing fills {N}": "Bez zmiennej {N}",
    "Nothing fills it": "Nic tego nie wypełnia",
    "Unfinished rule {N}": "Niedokończona reguła {N}",
    "Unfinished {N}": "Niedokończone {N}",
    "Unfinished rule": "Niedokończona reguła",
    "The customer sees it as typed": "Klient zobaczy to tak, jak zapisano",
    "Mend this name": "Napraw tę nazwę",
    "Edit variable": "Edytuj zmienną",
    "{N} variable": "{N} zmienna",
    "{N} variables": "{N} zmiennych",
    "{N} greeting": "{N} powitanie",
    "{N} greetings": "{N} powitań",
    "{N} word that search skips": "{N} słowo pomijane w wyszukiwaniu",
    "{N} words that search skips": "{N} słów pomijanych w wyszukiwaniu",
    "the revision note": "notatka do wersji",
    "To finish: {N}": "Do dokończenia: {N}",
    "None yet. A variable holds words a reply takes as it is copied.": "Jeszcze żadnej. Zmienna przechowuje słowa, które odpowiedź przyjmuje przy kopiowaniu.",
    "No variable matches “{WORDS}”": "Żadna zmienna nie pasuje do „{WORDS}”",
    "No variable is shown": "Nie widać żadnej zmiennej",
    "Show every variable": "Pokaż wszystkie zmienne",
    "{VARIABLES}, {TEAM} of them your team's": "{VARIABLES}, w tym własne zespołu: {TEAM}",
    "Usual order": "Zwykła kolejność",
    "Variable": "Zmienna",
    "In a reply ##code": "W odpowiedzi",
    "Not deleted, because these replies still use it.": "Nie usunięto, bo te odpowiedzi nadal jej używają.",
    "Not deleted, because another variable still uses it.": "Nie usunięto, bo inna zmienna nadal jej używa.",
    "Nothing fills {NAME}, so the customer sees it as typed in {N} reply.": "Nic nie wypełnia {NAME}, więc klient widzi to tak, jak zapisano. Odpowiedzi: {N}.",
    "Nothing fills {NAME}, so the customer sees it as typed in {N} replies.": "Nic nie wypełnia {NAME}, więc klient widzi to tak, jak zapisano. Odpowiedzi: {N}.",
    "Use “{NAME}” instead": "Wstaw „{NAME}”",
    "Renamed {WAS} to {NOW} in {N} reply.": "Zmieniono nazwę {WAS} na {NOW}, odpowiedzi: {N}.",
    "Renamed {WAS} to {NOW} in {N} replies.": "Zmieniono nazwę {WAS} na {NOW}, odpowiedzi: {N}.",
    "Deleted “{NAME}”. ##variable": "Usunięto zmienną „{NAME}”.",
    "“{NAME}” is Etiuda's own again.": "Przywrócono ustawienia domyślne: „{NAME}”.",
    "{WAS} replaced with “{NAME}”. Replies: {N}.": "Zastąpiono {WAS} zmienną „{NAME}”. Odpowiedzi: {N}.",
    /* The variable's editor: the designer's words. */
    "Previous variable": "Poprzednia zmienna",
    "Next variable": "Następna zmienna",
    "What it writes": "Co wpisuje",
    "Hours of the day": "Pory dnia",
    "Form of address": "Forma zwrotu",
    "Where it is used": "Gdzie jest używana",
    "A rule is unfinished": "Niedokończona reguła",
    "{N} rule": "{N} reguła",
    "{N} rules": "{N} reguł",
    "always the same": "zawsze to samo",
    "Etiuda fills it in": "wypełnia Etiuda",
    "Pani or Pan, first name": "Pani lub Pan, imię",
    "Pani or Pan, surname": "Pani lub Pan, nazwisko",
    "title and surname": "zwrot grzecznościowy i nazwisko",
    "no name": "bez imienia",
    "own rules": "własne reguły",
    "in no reply": "w żadnej odpowiedzi",
    "What it fills in": "Co wstawia",
    "The workshop's phone number": "Numer telefonu warsztatu",
    "Name in replies": "Nazwa w odpowiedziach",
    "Changes on Save in this many replies: {N}.": "Po zapisaniu zmieni się w odpowiedziach:\u00a0{N}.",
    "Create the variable here, or put another in its place.": "Można utworzyć tę zmienną albo wstawić w jej miejsce inną.",
    "Create the variable here.": "Można utworzyć tę zmienną.",
    "Etiuda fills this in by itself, so there is nothing to set.": "Etiuda wypełnia to sama, więc nie ma tu czego ustawiać.",
    "Always writes": "Zawsze wpisuje",
    "What it writes: the first rule that fits": "Co wpisuje: pierwsza pasująca reguła",
    "The rule's name": "Nazwa reguły",
    "Rule's name, if one is needed": "Nazwa reguły, jeśli potrzebna",
    "Remove this condition": "Usuń ten warunek",
    "and, or": "i, lub",
    "Comparison": "Porównanie",
    "Remove “{NAME}”": "Usuń „{NAME}”",
    "Writes ##rule": "Wpisuje",
    "Left empty, nothing is written": "Puste pole nic nie wpisuje",
    "Required here or in the next field": "Wymagane tu lub w\u00a0następnym polu",
    "Required in the primary language": "Wymagany w\u00a0języku głównym",
    "Not written yet. Customers get: {WORDS}": "Jeszcze bez tekstu. Klient dostaje: {WORDS}",
    "the first words written in the reply": "pierwsze słowa zapisane w odpowiedzi",
    "the second words written in the reply": "drugie słowa zapisane w odpowiedzi",
    "the third words written in the reply": "trzecie słowa zapisane w odpowiedzi",
    "In the reply “{TITLE}”": "W odpowiedzi „{TITLE}”",
    "Nothing for this customer.": "Nic dla tego klienta.",
    "The words show here as they are written.": "Tu widać tekst w trakcie pisania.",
    "When each part begins. “{NAME}” uses the same hours.": "Kiedy zaczyna się każda z nich. Zmienna „{NAME}” korzysta z tych samych godzin.",
    "Three times, each later than the one before.": "Trzy godziny, każda późniejsza od poprzedniej.",
    "A press opens the reply's editor.": "Naciśnięcie otwiera edytor odpowiedzi.",
    "In no reply yet. It is put into a reply from the reply's editor.": "Jeszcze w żadnej odpowiedzi. Wstawia się ją w edytorze odpowiedzi.",
    "With one reply's own words": "Z własnymi słowami jednej odpowiedzi",
    "Required": "Wymagane",
    "This variable changed elsewhere while it was open. Save keeps what is written here; Cancel leaves the change made there.": "Tę zmienną zmieniono gdzie indziej, gdy była otwarta. Zapisz zachowuje to, co wpisano tutaj; Anuluj pozostawia tamtą zmianę.",
    "This variable has been deleted. Create adds it as a new one.": "Ta zmienna została usunięta. Utwórz doda ją jako nową.",
    "“{TITLE}” was deleted elsewhere, so its editor was closed. ##variable": "Zmienną „{TITLE}” usunięto gdzie indziej, więc jej edytor został zamknięty.",
    /* A rule's conditions as a phrase, for its row in the variable's editor. */
    "Always ##rule": "Zawsze",
    "No condition yet, so it never applies": "Bez warunku, więc nigdy nie działa",
    "on Monday": "w poniedziałek",
    "on Tuesday": "we wtorek",
    "on Wednesday": "w środę",
    "on Thursday": "w czwartek",
    "on Friday": "w piątek",
    "on Saturday": "w sobotę",
    "on Sunday": "w niedzielę",
    "on any day but {DAY}": "każdego dnia oprócz: {DAY}",
    "in the morning": "rano",
    "in the afternoon": "po południu",
    "in the evening": "wieczorem",
    "not in the morning": "o każdej porze oprócz rana",
    "not in the afternoon": "o każdej porze oprócz popołudnia",
    "not in the evening": "o każdej porze oprócz wieczoru",
    "{PART}, from {TIME}": "{PART}, od {TIME}",
    "before {TIME}": "przed {TIME}",
    "from {TIME}": "od {TIME}",
    "before {DATE}": "przed: {DATE}",
    "after {DATE}": "po: {DATE}",
    "on {DATE}": "{DATE}",
    "in English replies": "w odpowiedziach po angielsku",
    "in Polish replies": "w odpowiedziach po polsku",
    "in {LANGUAGE} replies": "w odpowiedziach w języku: {LANGUAGE}",
    "in replies not in English": "w odpowiedziach w języku innym niż angielski",
    "in replies not in Polish": "w odpowiedziach w języku innym niż polski",
    "in replies not in {LANGUAGE}": "w odpowiedziach w języku innym niż {LANGUAGE}",
    "for a man": "dla mężczyzny",
    "for a woman": "dla kobiety",
    "for a nonbinary customer": "dla osoby niebinarnej",
    "for anyone but a man": "gdy klient nie jest mężczyzną",
    "for anyone but a woman": "gdy klient nie jest kobietą",
    "for anyone but a nonbinary customer": "gdy klient nie jest osobą niebinarną",
    "when a scenario is chosen": "gdy wybrano sytuację",
    "when no scenario is chosen": "gdy nie wybrano sytuacji",
    "when the scenario is {NAME}": "gdy wybrana sytuacja to {NAME}",
    "when the scenario is not {NAME}": "gdy sytuacja jest inna niż {NAME}",
    "when one scenario is chosen": "gdy wybrano jedną sytuację",
    "when several scenarios are chosen": "gdy wybrano kilka sytuacji",
    "when the full name is known": "gdy znane są imię i nazwisko",
    "when the full name is not known": "gdy imię i nazwisko nie są znane",
    "when the first name is known": "gdy znane jest imię",
    "when the first name is not known": "gdy imię nie jest znane",
    "when the surname is known": "gdy znane jest nazwisko",
    "when the surname is not known": "gdy nazwisko nie jest znane",

    "A greeting by the hour": "Powitanie zależne od godziny",
    "The customer's name, to address them": "Imię klienta, gdy się do niego zwracamy",
    "The customer's name in the genitive": "Imię klienta w dopełniaczu",
    "The customer's full name": "Imię i nazwisko klienta",
    "The chosen scenario, worded for a sentence": "Wybrana sytuacja, w formie do zdania",
    "The chosen scenario's name": "Nazwa wybranej sytuacji",
    "Who is on the chat, for a comment": "Kto jest na czacie, do komentarza",
    "What was done, for a comment": "Co zrobiono, do komentarza",
    "No date recorded": "Brak zapisanej daty",
    "No replies yet": "Nie ma jeszcze odpowiedzi",
    "No reply or category matches “{WORDS}”": "Żadna odpowiedź ani kategoria nie pasuje do „{WORDS}”",
    "The words are found in {N} reply that the filters leave out.": "Te słowa występują w odpowiedziach pominiętych przez filtry ({N}).",
    "The words are found in {N} replies that the filters leave out.": "Te słowa występują w odpowiedziach pominiętych przez filtry ({N}).",
    "Search every reply": "Szukaj we wszystkich odpowiedziach",
    "No reply is shown": "Nie widać żadnej odpowiedzi",
    "Show every reply": "Pokaż wszystkie odpowiedzi",
    "No catalog is shown": "Nie widać żadnego katalogu",
    "Show every catalog": "Pokaż wszystkie katalogi",
    "Saved {KEYS}. {COMMAND} has no shortcut now.": "Zapisano {KEYS}. Polecenie „{COMMAND}” nie ma teraz skrótu.",
    "Saved {KEYS}. {COMMAND} is back to {OLD}.": "Zapisano {KEYS}. Polecenie „{COMMAND}” ma znów skrót {OLD}.",
    "{COMMAND} has no shortcut now.": "Polecenie „{COMMAND}” nie ma teraz skrótu.",
    "The first reply of its category": "Pierwsza odpowiedź w kategorii",
    "The last reply of its category": "Ostatnia odpowiedź w kategorii",
    "The first category": "Pierwsza kategoria",
    "The last category": "Ostatnia kategoria",
    "The replies are sorted or narrowed; the catalog's order shows while they are not.": "Odpowiedzi są posortowane lub zawężone; kolejność katalogu widać, gdy nie są.",
    "Moved “{TITLE}” within “{CATEGORY}”.": "Przesunięto „{TITLE}” w kategorii „{CATEGORY}”.",
    "Moved within “{CATEGORY}”: {N} replies.": "Przesunięto w kategorii „{CATEGORY}”, odpowiedzi: {N}.",
    "Moved the category “{CATEGORY}”.": "Przesunięto kategorię „{CATEGORY}”.",
    "Deleted the category “{NAME}”.": "Usunięto kategorię „{NAME}”.",
    "Marked as a supporting category: “{CATEGORY}”.": "Oznaczono jako kategorię wspierającą: „{CATEGORY}”.",
    "No longer a supporting category: “{CATEGORY}”.": "Już nie jest kategorią wspierającą: „{CATEGORY}”.",
    "Collapse": "Zwiń",
    "Expand": "Rozwiń",
    "Supporting category, relevant regardless of the scenario": "Kategoria wspierająca, przydatna niezależnie od wybranej sytuacji",
    "Add a reply to {CATEGORY}": "Dodaj odpowiedź do kategorii {CATEGORY}",
    /* The Import page. */
    "{NAME} changes a reply": "{NAME} zmienia istniejącą odpowiedź",
    "{NAME} changes {C} replies": "{NAME} zmienia istniejące:\u00a0{C}",
    "{NAME} brings a new reply and changes {C}": "{NAME} wnosi nową odpowiedź i zmienia istniejące:\u00a0{C}",
    "{NAME} brings {N} new replies and changes {C}": "{NAME} wnosi nowe odpowiedzi:\u00a0{N}, zmienia istniejące:\u00a0{C}",
    "{SAID}, and adds a new category": "{SAID}; dodaje też nową kategorię",
    "{SAID}, and adds {N} new categories": "{SAID}; dodaje też nowe kategorie:\u00a0{N}",
    "{SAID}, and adds a new scenario": "{SAID}; dodaje też nową sytuację",
    "{SAID}, and adds {N} new scenarios": "{SAID}; dodaje też nowe sytuacje:\u00a0{N}",
    "{SAID}, and makes one other change": "{SAID}; wprowadza też jedną inną zmianę",
    "{SAID}, and makes {N} other changes": "{SAID}; wprowadza też inne zmiany:\u00a0{N}",
    "{LANG}, changed too": "{LANG}, też zmieniony",
    "Reading {FILE}…": "Trwa odczyt pliku {FILE}…",
    "Paste the replies, or choose their file. They are shown here before the catalog changes.": "Odpowiedzi można wkleić albo wskazać plik. Zanim katalog się zmieni, widać je tutaj.",
    "No column is chosen as the text of the replies.": "Nie wskazano kolumny z treścią odpowiedzi.",
    "from {FILE}": "z pliku {FILE}",
    "from the pasted text": "z wklejonego tekstu",
    "No replies were found in {FILE}.": "Nie znaleziono odpowiedzi w pliku {FILE}.",
    "No replies were found in the pasted text.": "Nie znaleziono odpowiedzi we wklejonym tekście.",
    "Nothing {FROM} is new: {N} reply is the same as in the catalog.": "Nic nowego {FROM}. Odpowiedzi takie same jak w katalogu:\u00a0{N}.",
    "Nothing {FROM} is new: {N} replies are the same as in the catalog.": "Nic nowego {FROM}. Odpowiedzi takie same jak w katalogu:\u00a0{N}.",
    "{N} reply {FROM}.": "Odpowiedzi {FROM}:\u00a0{N}.",
    "{N} replies {FROM}.": "Odpowiedzi {FROM}:\u00a0{N}.",
    "{N} replies {FROM}, in {C} categories.": "Odpowiedzi {FROM}:\u00a0{N}, kategorie:\u00a0{C}.",
    "{N} new reply {FROM}.": "Nowe odpowiedzi {FROM}:\u00a0{N}.",
    "{N} new replies {FROM}.": "Nowe odpowiedzi {FROM}:\u00a0{N}.",
    "{N} new replies {FROM}, in {C} categories.": "Nowe odpowiedzi {FROM}:\u00a0{N}, kategorie:\u00a0{C}.",
    "{N} new": "nowe:\u00a0{N}",
    "{N} that changes a reply in the catalog": "zmieniające odpowiedzi z katalogu:\u00a0{N}",
    "{N} that change replies in the catalog": "zmieniające odpowiedzi z katalogu:\u00a0{N}",
    "{NEW} and {CHANGE}.": "W tym {NEW} i\u00a0{CHANGE}.",
    "It changes one in the catalog": "Zmienia odpowiedź z katalogu",
    "They change those in the catalog": "Zmieniają odpowiedzi z katalogu",
    "The other {N} is the same as in the catalog.": "Takie same jak w katalogu:\u00a0{N}.",
    "The other {N} are the same as in the catalog.": "Takie same jak w katalogu:\u00a0{N}.",
    "New category: {NAMES}.": "Nowa kategoria: {NAMES}.",
    "New categories: {NAMES}.": "Nowe kategorie: {NAMES}.",
    "New categories: {N}.": "Nowe kategorie:\u00a0{N}.",
    "{N} has no text in {LANGUAGE}": "Bez tekstu w głównym języku ({LANGUAGE}):\u00a0{N}",
    "{N} have no text in {LANGUAGE}": "Bez tekstu w głównym języku ({LANGUAGE}):\u00a0{N}",
    "{N} to check first": "Najpierw do sprawdzenia:\u00a0{N}",
    "{N} row is left out": "Pominięte wiersze:\u00a0{N}",
    "{N} rows are left out": "Pominięte wiersze:\u00a0{N}",
    "{FILE} could not be read.": "Nie udało się odczytać pliku {FILE}.",
    "Studio reads Word, Excel, CSV, text and JSON files. The replies can be copied from it and pasted.": "Studio czyta pliki Word, Excel, CSV, tekstowe i JSON. Odpowiedzi można z niego skopiować i wkleić.",
    "{N} reply is left out": "Pominięte odpowiedzi:\u00a0{N}",
    "{N} replies are left out": "Pominięte odpowiedzi:\u00a0{N}",
    "The same as an earlier reply in the document": "Taka sama jak wcześniejsza odpowiedź w dokumencie",
    "Read as one column, because no row fills more than one of them: {COLUMNS}.":
      "Odczytane jako jedna kolumna, bo żaden wiersz nie wypełnia więcej niż jednej z\u00a0nich:\u00a0{COLUMNS}.",
    "Headings": "Nagłówki",
    "Text under headings": "Tekst pod nagłówkami",
    "Upper headings": "Nagłówki nadrzędne",
    "First lines": "Pierwsze wiersze",
    "Following lines": "Kolejne wiersze",
    "Document titles not read: {N}.": "Pominięte tytuły dokumentu:\u00a0{N}.",
    "Lines above a table not read: {N}.": "Nieodczytane wiersze nad tabelą:\u00a0{N}.",
    "Text boxes not read: {N}.": "Pominięte pola tekstowe:\u00a0{N}.",
    "Footnotes not read: {N}.": "Pominięte przypisy dolne:\u00a0{N}.",
    "Endnotes not read: {N}.": "Pominięte przypisy końcowe:\u00a0{N}.",
    "Headers not read: {N}.": "Pominięte nagłówki stron:\u00a0{N}.",
    "Footers not read: {N}.": "Pominięte stopki stron:\u00a0{N}.",
    "Pictures not read: {N}.": "Pominięte obrazy:\u00a0{N}.",
    "Embedded objects not read: {N}.": "Pominięte obiekty osadzone:\u00a0{N}.",
    "Equations not read: {N}.": "Pominięte równania:\u00a0{N}.",
    "Comments not read: {N}.": "Pominięte komentarze:\u00a0{N}.",
    "Hidden passages not read: {N}.": "Pominięte fragmenty ukryte:\u00a0{N}.",
    "Tables of contents not read: {N}.": "Pominięte spisy treści:\u00a0{N}.",
    "it is an old .doc document or is protected with a password. Open it in Word, save it as .docx without a password, and import that copy": "to stary dokument .doc albo dokument chroniony hasłem. Należy otworzyć go w programie Word, zapisać jako .docx bez hasła i zaimportować tę kopię",
    "it is not a Word document. Open it in Word, save it as .docx, and import that copy": "to nie jest dokument programu Word. Należy otworzyć ten plik w programie Word, zapisać jako .docx i zaimportować tę kopię",
    "the document is damaged. Word may be able to repair it: open it there, save it as .docx, and import that copy": "dokument jest uszkodzony. Word może zdołać go naprawić: należy go tam otworzyć, zapisać jako .docx i zaimportować tę kopię",
    "the document is saved in a form Studio does not read. Open it in Word, save it as .docx, and import that copy": "dokument jest zapisany w postaci, której Studio nie czyta. Należy otworzyć go w programie Word, zapisać jako .docx i zaimportować tę kopię",
    "the document is larger than {MB} MB once unpacked, which is the most Studio reads": "dokument po rozpakowaniu ma ponad {MB}\u00a0MB, a Studio czyta najwyżej tyle",
    "the file has too many parts to be read": "plik ma zbyt wiele części, by go odczytać",
    "the document is too large or too complex to read. Split it and import the parts": "dokument jest zbyt duży lub zbyt złożony. Należy go podzielić i zaimportować części",
    "there is no text in the document itself. Text boxes, headers, footers and footnotes are not read. Move their text into the document and import it again": "w samym dokumencie nie ma tekstu. Pola tekstowe, nagłówki i stopki stron oraz przypisy nie są czytane. Należy przenieść ich tekst do treści dokumentu i zaimportować go ponownie",
    "Create the catalog": "Utwórz katalog",
    "Add to the draft": "Dodaj do szkicu",
    "Send to Review": "Wyślij do przejrzenia",
    "To decide": "Do rozstrzygnięcia",
    "Which of these reads correctly?": "Który z tych zapisów jest czytelny?",
    "This was read as one reply. If there are several, a blank line between them separates them.": "Tekst odczytano jako jedną odpowiedź. Jeśli jest ich więcej, rozdzieli je pusty wiersz.",
    "Where does a new reply begin?": "Gdzie zaczyna się nowa odpowiedź?",
    "After every blank line": "Po każdym pustym wierszu",
    "At lines like “{LINE}”": "Od wierszy takich jak „{LINE}”",
    "Only at the marks": "Tylko przy znacznikach",
    "Similar lines: {N}.": "Podobne wiersze:\u00a0{N}.",
    "Mark them too": "Zaznacz je też",
    "Pressing beside a line begins a reply there, or joins it to the one above.": "Naciśnięcie obok wiersza zaczyna w\u00a0nim odpowiedź albo łączy ją z\u00a0poprzednią.",
    "Join to the one above": "Połącz z\u00a0poprzednią",
    "Much longer than the others. It may hold several replies.": "Znacznie dłuższa niż inne. Może zawierać kilka odpowiedzi.",
    "A reply begins on this line.": "W\u00a0tym wierszu zaczyna się odpowiedź.",
    "This line belongs to the reply above.": "Ten wiersz należy do odpowiedzi powyżej.",
    "The file has changed and was read again. Anything typed or marked here was removed.": "Plik się zmienił i został odczytany ponownie. Wpisany tu tekst i postawione znaczniki zostały usunięte.",
    "The same as an earlier reply in the text": "Taka sama jak wcześniejsza odpowiedź w\u00a0tekście",
    "{LIST} and {LAST}": "{LIST} i\u00a0{LAST}",
    "There is also text in {LANGUAGES}. The catalog does not have this language.": "Są też teksty w języku, którego katalog nie ma: {LANGUAGES}.",
    "There is also text in {LANGUAGES}. The catalog does not have these languages.": "Są też teksty w językach, których katalog nie ma: {LANGUAGES}.",
    "Add to the catalog": "Dodaj do katalogu",
    "Leave out": "Pomiń",
    "{N} has the title of a reply already in the catalog.": "Tytuł taki jak w katalogu:\u00a0{N}.",
    "{N} have the titles of replies already in the catalog.": "Tytuł taki jak w katalogu:\u00a0{N}.",
    "Change those": "Zmień istniejące",
    "Add as new": "Dodaj jako nowe",
    "{WHAT} is in more than one column. Which one should be used?": "{WHAT} w więcej niż jednej kolumnie. Z której skorzystać?",
    "{N} has no category in the file.": "Bez kategorii w pliku:\u00a0{N}.",
    "{N} have no category in the file.": "Bez kategorii w pliku:\u00a0{N}.",
    "No category": "Bez kategorii",
    "Etiuda does not fill in {TOKEN}, so the customer would see it as written.": "Etiuda nie wypełnia {TOKEN}, więc klient zobaczy ten zapis.",
    "A line standing alone was taken as the end of this reply.": "Wiersz stojący osobno uznano za koniec tej odpowiedzi.",
    "Some letters could not be read.": "Części liter nie udało się odczytać.",
    "The text is a spreadsheet error: {VALUE}.": "Zamiast treści jest błąd arkusza: {VALUE}.",
    "The catalog already has a reply with this title.": "W katalogu jest już odpowiedź o tym tytule.",
    "The column “{NAME}” was read as titles, judging by its contents.": "Kolumnę „{NAME}” odczytano jako tytuły na podstawie jej zawartości.",
    "This text is already in the catalog, under “{TITLE}”.": "Ten tekst jest już w\u00a0katalogu, pod tytułem „{TITLE}”.",
    "The same text as in row {ROW}.": "Ten sam tekst co w\u00a0wierszu {ROW}.",
    "This reply is retired in the catalog and stays retired.": "Ta odpowiedź jest wycofana w\u00a0katalogu i\u00a0taka pozostanie.",
    "Retired in the catalog: {N}.": "Wycofane w\u00a0katalogu: {N}.",
    "There is nothing to add {FROM}.": "Nie ma czego dodać {FROM}.",
    "Every reply {FROM} is already in the catalog.": "Wszystkie odpowiedzi {FROM} są już w\u00a0katalogu.",
    "It is not clear which language this reply is in.": "Nie wiadomo, w\u00a0jakim języku jest ta odpowiedź.",
    ", new ##category": ", nowa",
    ", unchanged": ", bez zmian",
    "No text": "Brak tekstu",
    "Row {ROW}": "Wiersz\u00a0{ROW}",
    "The title is its first words": "Tytułem są pierwsze słowa",
    "No text in this row": "Brak tekstu w tym wierszu",
    "The same as the reply in row {ROW}": "Taka sama jak odpowiedź w wierszu\u00a0{ROW}",
    "The text is only in a language left out.": "Tekst jest tylko w pominiętym języku.",
    "Left out": "Pominięte",
    "No reply matches this search.": "Żadna odpowiedź nie pasuje do wyszukiwania.",
    "Search these replies": "Szukaj w tych odpowiedziach",
    "Another file…": "Inny plik…",
    "Paste text instead": "Wklej tekst",
    "Sheets": "Arkusze",
    "{N} row ##sheet": "wiersze:\u00a0{N}",
    "{N} rows ##sheet": "wiersze:\u00a0{N}",
    "no replies in it": "bez odpowiedzi",
    "Columns": "Kolumny",
    "no heading": "bez nagłówka",
    "The headings are unfamiliar, so the columns were recognised by what they hold.": "Nagłówki są nietypowe, więc kolumny rozpoznano po zawartości.",
    "Replies cleaned of HTML tags: {N}.": "Odpowiedzi oczyszczone ze znaczników HTML:\u00a0{N}.",
    "A heading or a blank line starts a new reply. The first line of each is its title.": "Nagłówek lub pusty wiersz zaczyna nową odpowiedź. Pierwszy wiersz każdej jest jej tytułem.",
    "Choose a file instead…": "Wybierz plik…",
    "A file": "Plik",
    "Word, Excel, CSV, text or JSON. It can also be dropped anywhere on this window.": "Word, Excel, CSV, tekst lub JSON. Można go też upuścić w dowolnym miejscu okna.",
    "Choose a file…": "Wybierz plik…",
    "Paste replies here": "Tu można wkleić odpowiedzi",
    "Name of the new catalog": "Nazwa nowego katalogu",
    "Into {CATALOG}": "Do katalogu {CATALOG}",
    "Where the replies are added": "Dokąd trafią odpowiedzi",
    "Pasted replies": "Wklejone odpowiedzi",
    "Back to the import: {FILE}": "Wróć do importu: {FILE}",
    "pasted text": "wklejony tekst",
    "Catalog created: {NAME}": "Utworzono katalog: {NAME}",
    "Sent to Review: {N}": "Wysłano do przejrzenia:\u00a0{N}",
    ". To check first: {N}": ". Najpierw do sprawdzenia:\u00a0{N}",
    "Import closed: {FILE}": "Zamknięto import: {FILE}",
    "Undone: {SAID}": "Cofnięto: {SAID}",
    "The replies in it are shown before the catalog changes.": "Zanim katalog się zmieni, widać odpowiedzi z pliku.",
    "This import is no longer waiting in Review.": "Tego importu nie ma już w części Do przejrzenia.",
    "Part of this import has already been decided, so it stays in Review.": "Część tego importu jest już rozstrzygnięta, więc zostaje on w części Do przejrzenia.",
    /* THE FIRST HOUR: the question of a Studio with no catalog, and the pages it leads to. */
    "Where are your team's replies now?": "Gdzie są teraz odpowiedzi zespołu?",
    "In a document, a spreadsheet or another program": "W\u00a0dokumencie, arkuszu lub innym programie",
    "An import is open: {FILE}": "Otwarty import: {FILE}",
    "Choose the file, or copy the replies and paste them here.": "Można wskazać plik albo skopiować odpowiedzi i\u00a0wkleić je tutaj.",
    "In an Etiuda catalog file": "W\u00a0pliku katalogu Etiudy",
    "It opens as it is, ready to edit and publish.": "Otworzy się bez zmian, gotowy do pracy i\u00a0publikacji.",
    "Not written down yet": "Jeszcze ich nie spisano",
    "Start an empty catalog and write the first one.": "Można zacząć od pustego katalogu i\u00a0pierwszej odpowiedzi.",
    "Back to the practice catalog": "Powrót do przykładowego katalogu",
    "With the replies tried out there.": "Z\u00a0odpowiedziami, które tam wypróbowano.",
    "I want to look round first": "Najpierw chcę się rozejrzeć",
    "A practice catalog opens, with a tour.": "Otworzy się przykładowy katalog z\u00a0przewodnikiem.",
    "The catalogs folder is missing: {DIR}. The first catalog makes it.": "Brakuje folderu katalogów: {DIR}. Utworzy go pierwszy katalog.",
    "The trial runs until {DATE}.": "Okres próbny trwa do {DATE}.",
    "Team replies": "Odpowiedzi zespołu",
    "Paste the replies, or choose their file. They are shown here before anything is saved.": "Odpowiedzi można wkleić albo wskazać plik. Widać je tutaj, zanim cokolwiek zostanie zapisane.",
    "Bring in this file": "Import z\u00a0tego pliku",
    "Its replies are shown before anything is saved.": "Zanim cokolwiek zostanie zapisane, widać odpowiedzi z\u00a0pliku.",
    "The first is the primary one. They can be changed later.": "Pierwszy jest główny. Można je później zmienić.",
    "{FILE} could not be read as a catalog file. It may be damaged, or not a catalog file at all.":
      "Nie udało się odczytać pliku {FILE} jako katalogu. Plik może być uszkodzony albo nie być plikiem katalogu.",
    "Kept in {DIR}": "Folder: {DIR}",
    "This catalog is empty.": "Ten katalog jest pusty.",
    "Write the first reply, or bring in replies written elsewhere.": "Można napisać pierwszą odpowiedź albo zaimportować gotowe.",
    /* The publish window (ui/publish-window.js): the designer's words, a counted one with its few form below. */
    "Publish ##window": "Publikacja",
    "Changes": "Zmiany",
    "Checks": "Kontrola",
    "First revision": "Pierwsza wersja",
    "Nothing new": "Bez zmian",
    "New ##publish": "Nowe",
    "Retired ##publish": "Wycofane",
    "Other changes": "Inne zmiany",
    "rev {REV} ##publish": "wersja {REV}",
    "{N} computer ##publish": "{N} komputer",
    "{N} computers ##publish": "{N} komputerów",
    "{N} person": "{N} osoba",
    "{N} people": "{N} osób",
    "{N} team ##publish": "{N} zespół",
    "{N} teams ##publish": "{N} zespołów",
    "Since rev {REV}, published {DATE}.": "Od wersji {REV}, opublikowanej {DATE}.",
    "Nothing has changed since rev {REV}, published {DATE}.": "Od wersji {REV}, opublikowanej {DATE}, nic się nie zmieniło.",
    "The first revision holds the whole catalog.": "Pierwsza wersja zawiera cały katalog.",
    "One editor has unsaved changes. They are not published.": "W jednym edytorze są niezapisane zmiany. Nie zostaną opublikowane.",
    "{N} editors have unsaved changes. They are not published.": "W {N} edytorach są niezapisane zmiany. Nie zostaną opublikowane.",
    "Show the editor": "Pokaż edytor",
    "Each agent sees it when the revision loads. It is optional.": "Konsultanci zobaczą ją po wczytaniu wersji. Nie jest wymagana.",
    "What the agents should know": "Co konsultanci powinni wiedzieć",
    "Not written": "Bez notatki",
    "Written: {LANGS}": "Gotowa: {LANGS}",
    "Nothing to mend": "Bez uwag",
    "{N} stops publishing": "Blokuje publikację:\u00a0{N}",
    "{N} stop publishing": "Blokują publikację:\u00a0{N}",
    "{N} worth a look": "Do sprawdzenia: {N}",
    "Stops publishing": "Blokuje publikację",
    "Errors": "Błędy",
    "Worth a look": "Do sprawdzenia",
    "In this revision": "W tej wersji",
    "Of the draft as it is now.": "Dotyczy bieżącego szkicu.",
    "Reason for publishing with these errors": "Powód publikacji mimo tych błędów",
    "Kept in the Archive with the revision.": "Zapisywany w Archiwum razem z wersją.",
    "{LANG} is still missing in {N} reply": "Brakuje tekstu ({LANG}):\u00a0{N}",
    "{LANG} is still missing in {N} replies": "Brakuje tekstu ({LANG}):\u00a0{N}",
    "Not on a team yet": "Jeszcze bez zespołu",
    "Choose the team that gets this catalog.": "Należy wybrać zespół, który otrzyma ten katalog.",
    "A catalog is published to a team, and there is no team yet.": "Katalog publikuje się dla zespołu, a żadnego jeszcze nie ma.",
    "Choose": "Wybierz",
    "led by {PERSON} ##publish": "prowadzi {PERSON}",
    "Every computer loads the revision by itself, between conversations.": "Każdy komputer wczytuje wersję samodzielnie, między rozmowami.",
    "Each computer asks before it loads the revision.": "Każdy komputer pyta przed wczytaniem wersji.",
    "Sending rev {N}… ##publish": "Wysyłanie wersji {N}…",
    "{A} of {N} computer has rev {REV}": "Wersję {REV} ma {A} z {N} komputera",
    "{A} of {N} computers have rev {REV}": "Wersję {REV} ma {A} z {N} komputerów",
    "The team's computer has rev {REV}": "Komputer zespołu ma wersję {REV}",
    "All {N} computers have rev {REV}": "Wszystkie komputery ({N}) mają wersję {REV}",
    "Nobody has joined this team yet. Etiuda Desk offers the revision to each person who does.": "Nikt jeszcze nie dołączył do tego zespołu. Etiuda Desk zaproponuje wersję każdej osobie, która dołączy.",
    "Without this revision: {WHO}": "Bez tej wersji: {WHO}",
    "{A} of {B} loaded": "Wczytano: {A} z {B}",
    "Rev {N} is published": "Opublikowano wersję {N}",
    "Nothing was published": "Nic nie opublikowano",
    "The catalog changed just now, so nothing was published. This is how it stands.": "Katalog właśnie się zmienił, więc nic nie opublikowano. Tak wygląda teraz.",
    "Back to publishing": "Wróć do publikacji",
    "Back to publishing: {STATE}": "Wróć do publikacji: {STATE}",
    "Minimise": "Minimalizuj",
    "Not read": "Nie odczytano",
    "This computer cannot sign the revision": "Ten komputer nie może podpisać wersji",
    "Earlier revisions were signed, so an unsigned one is not published.": "Wcześniejsze wersje były podpisane, więc niepodpisana nie zostanie opublikowana.",
    "The revision goes out unsigned": "Wersja zostanie wysłana bez podpisu",
    "The team already has rev {REV} from another computer": "Zespół ma już wersję {REV} z innego komputera",
    "Publishing this draft removes what changed there.": "Publikacja tego szkicu usunie tamte zmiany.",
    "To keep it, restore it from the Archive first.": "Aby je zachować, należy najpierw przywrócić je z Archiwum.",
    "The catalog's file is damaged": "Plik katalogu jest uszkodzony",
    "Restore a revision from the Archive, or open the file again.": "Należy przywrócić wersję z Archiwum albo otworzyć plik ponownie.",
    "Open again": "Otwórz ponownie",
    "Studio made a mistake in this draft": "Studio popełniło błąd w tym szkicu",
    "Nothing was changed. Copy the details to report it, or restore a revision from the Archive.": "Niczego nie zmieniono. Można skopiować szczegóły i zgłosić błąd albo przywrócić wersję z Archiwum.",
    "The practice catalog has no team, so <b>Team</b> asks for one. With a team, <b>Publish</b> sends the revision to every team member. The first one asks before it loads; later ones load by themselves, between conversations. Click <b>Close</b>.": "Katalog do ćwiczeń nie ma zespołu, więc sekcja <b>Zespół</b> prosi o jego wybór. Gdy zespół jest, <b>Publikuj</b> wysyła wersję wszystkim jego członkom. Pierwsza wersja pyta przed wczytaniem; kolejne wczytują się same, między rozmowami. Proszę kliknąć <b>Zamknij</b>.",
  };

  /* THE FEW FORM, for 2 to 4 and not 12 to 14, keyed by the English plural it belongs to. A noun
     whose few and many forms are the same word still has a row here, so that every counted noun
     is read the same way. */
  const PL_FEW = {
    "{N} computers ##publish": "{N} komputery",
    "{N} people": "{N} osoby",
    "{N} teams ##publish": "{N} zespoły",
    "{N} editors have unsaved changes. They are not published.": "W {N} edytorach są niezapisane zmiany. Nie zostaną opublikowane.",
    "{N} stop publishing": "Blokują publikację:\u00a0{N}",
    "{LANG} is still missing in {N} replies": "Brakuje tekstu ({LANG}):\u00a0{N}",
    "{A} of {N} computers have rev {REV}": "Wersję {REV} ma {A} z {N} komputerów",
    "All {N} computers have rev {REV}": "Wszystkie komputery ({N}) mają wersję {REV}",
    "{N} revisions": "{N} wersje",
    "{N} wordings": "{N} treści",
    "{N} revisions selected": "Zaznaczone wersje: {N}",
    "{N} proposals from this team are still undecided and leave Review.": "{N} nierozpatrzone propozycje tego zespołu znikną z części Do przejrzenia.",
    "{N} alternatives": "warianty: {N}",
    "{N} steps": "kroki: {N}",
    "The words are found in {N} replies that the filters leave out.": "Te słowa występują w odpowiedziach pominiętych przez filtry ({N}).",
    "Select its {N} replies": "Zaznacz jej odpowiedzi ({N})",
    "{N} other changes": "inne zmiany:\u00a0{N}",
    "{N} revs": "{N} wersje",
    "{N} replies": "{N} odpowiedzi",
    "{N} parts": "{N} części",
    "{N} places": "{N} miejsca",
    "{N} replies selected": "{N} zaznaczone odpowiedzi",
    /* The designer's words for Scenarios and Categories: the same in every form, the count last. */
    "{N} scenarios selected": "Zaznaczone sytuacje:\u00a0{N}",
    /* The copywriter's pass. Kategorii and intencji are the same word in the genitive plural
       as in the singular genitive, which is correct and looks like a mistake; the few forms are
       kategorie and intencje, so both are written down and nothing is tidied away later. */
    "{N} rows": "{N} wiersze",
    "{N} uses": "{N} użycia",
    "{N} categories": "{N} kategorie",
    "{N} scenarios": "{N} sytuacje",
    "{N} variables": "{N} zmienne",
    "{N} greetings": "{N} powitania",
    "{N} words that search skips": "{N} słowa pomijane w wyszukiwaniu",
    "{N} rules": "{N} reguły",
    "{N} changes": "{N} zmiany",
    "{N} problems": "{N} problemy",
    "{N} unexpected differences": "{N} nieoczekiwane różnice",
    "{N} cells": "{N} komórki",
    "{N} times": "{N} razy",
    /* The text import's own two (602). */
    "{N} asks": "{N} zapytania",
    "{N} characters": "{N} znaki",
    /* The project's settings (579). Wersja is feminine, so the few form is zachowane wersje. */
    /* The review's four that had none (polish 03, item 7). */
    "{N} new replies": "{N} nowe odpowiedzi",
    "{N} labels": "{N} etykiety",
    "{N} removals": "{N} usunięcia",
    "{N} catalog fields": "{N} pola katalogu",
    /* The import notes' two that had none (boards 784 and 785). */
    "{N} fields": "{N} pola",
    "{N} names": "{N} nazwy",
    /* The month, in sentences (board 862), the copywriter's few form of M13; M5's is a frame of its own (" ##few"). */
    /* By kind (board 862). */
    "{N} findings": "{N} uwagi",
    /* Since the last edition (board 862). */
    "{N} words": "{N} słowa",
    "{N} more are named and not admitted yet.": "Oczekujące na przyjęcie: {N}.",
  };

  /* WHAT STILL HAS NO POLISH, AND WHICH SCREEN EACH ONE THEREFORE KEEPS IN ENGLISH.
   *
   * POLISH TURNS ON A SCREEN AT A TIME. It is the rule of board 468: the rule that
   * half a screen in each language is worse than either is a rule about A SCREEN, so a word the
   * wizard has no Polish for keeps the wizard English and says nothing about the lint list. It
   * was one list for the whole interface until that day, and the cost of that was the whole
   * interface waiting on the slowest screen.
   *
   * A STRING IS LISTED UNDER EVERY SCREEN THAT PAINTS IT, repeated rather than shared, because
   * what this table answers is one question per screen: is there anything on THIS screen with no
   * Polish. "What changes" is the archive's heading, the review queue's column and the upgrade
   * cover's, so it stands in the way of all three and is written three times.
   *
   * EVERY SCREEN HAS A KEY HERE EVEN WHERE ITS LIST IS EMPTY, and a name that is not a key is
   * treated as NOT ready: a screen that turned Polish because its name was misspelt is the one
   * failure this mechanism cannot see from the inside. `tests/polish.mjs` holds every name
   * ui/app.js declares against these keys.
   */
  const NO_TWIN = {
    /* The band, the tabs, the chrome row and the rail. THE RAIL NAMES EVERY
       SECTION, so a section whose own name has no twin would keep the chrome English and every
       screen's frame with it; Statistics was that name until 2026-09-18 and is a pair now, so
       the rule stands and nothing is standing on it. */
    chrome: [],

    /* The project list. */
    projects: [],
    teams: [],

    /* The Administration tab. */
    admin: [],

    /* The diagram of next replies. */
    paths: [],

    /* The cards table and the card's fields. */
    cards: [],

    /* The intents and the categories, and the reorder arrows' tooltips (board 479). The engine
       reorders by dragging and names no such act in its table - "Drag to reorder" is the
       nearest and it is a different instruction - so both tooltips are the copywriter's. */
    tags: [],

    /* The lint list, the quick facts, the import affordance and the sections that only say they
       are coming: every word on them is a pair. */
    lint: [],
    facts: [],
    import: [],

    /* The archive: the timeline is pairs, and the diff borrows the review queue's three columns
       (board 479), which are pairs since the copywriter's pass. */
    archive: [],

    /* The Statistics section. Its tables are the ones `node tools/stats-read.mjs` prints, the
       cells as printed and the heads said in Polish; its own words are its name in the rail, its
       views and the desks with nothing new. */
    stats: [],

    /* The review queue's screen, every word of it the copywriter's pass. */
    queue: [],


    /* The publish window. Its last words - the awaiting sentence in both shapes, and the span's
       two labels, which went to the Statistics section with the row that holds them (board 560)
       - were the copywriter's to write rather than the engine's to lend, since the engine names
       no period anywhere and prints what a draft awaits on the command line. They landed in her
       third pass (board 538) and this list is empty. */
    publish: [],

    /* The New project cover, the new intent and category cover, and the new card cover: pairs
       throughout. */
    new: [],
    tag: [],
    card: [],

    /* The upgrade cover, which borrows three of the wizard's and the queue's words. */
    upgrade: [],

    /* The Settings cover (board 465). The engine paints no AI anything, so there was nothing to
       borrow; the copywriter wrote the name of the slot in her third pass (board 538) and nothing
       about what it will hold, because nothing is known. This list is empty. */
    settings: [],
    maintenance: [],

    /* The About behind the Menu's third row, and the agreement it opens: the copywriter's
       pairs throughout, so this list is empty like the rest. The Menu's list and the status bar are
       the chrome's. */
    about: [],

    /* The audit pack's screen (board 606). Its own words are the lead engineer's draft and the two
       long statements on it are the ones src/review.mjs and src/audit.mjs already write;
       the table above holds every one of them, so this list is empty like the rest. */
    audit: [],

    /* The project's own settings and the languages it declares (board 579). Its words are the
       engineer seat's, written with the screen rather than after it, so this list is empty like
       the rest and the screen speaks Polish from its first day. */
    langs: [],

    /* THE TOUR (board 720) IS A SCREEN OF ITS OWN RATHER THAN A PART OF THE CHROME, so a step
       with no twin keeps the tour English and nothing else, where a word of the chrome would
       keep the band, the rail and every screen's frame English with it. Its Polish is the
       copywriter's (board 744) and this list is empty like the rest. */
    tour: [],

    /* The Desks screen and the switches' cover (board 834, the sealed team), and the signing key's two covers, its backup
       copy and its restore (K6, K7). */
    desks: [],
    team: [],
    key: [],

    /* The licence cover (board 936, S6): the engineer's draft in both languages, for the copywriter. */
    licence: [],

    /* Studio's sign-in door (board 980): the product designer's words, placeholders for the copywriter. */
    door: [],

    /* The Variables page (board 845): the copywriter's words throughout. */
    variables: [],

    /* Since the last edition (board 862): the copywriter's words, and four of this seat's named at their pairs. */
    changes: [],

    /* A company proxy's question (ui/proxy-ask.js): the desk's words, placeholders for the copywriter. */
    proxy: [],
  };

  const TWIN = (en) => Object.prototype.hasOwnProperty.call(PL, en);
  /* The word after " ##" tells two Polish sentences of one English one apart, and is never shown. */
  const CTX = / ##[a-z]+$/;

  /* ---- the door the screens use ------------------------------------------------------------ */

  /* A NUMBER NEVER STANDS APART FROM THE WORD BESIDE IT, in any language: a number, or a count
     C() made, takes a no-break space from the word or colon before it, and a number gives one to
     the word after it, so "3 cards", "Cards: 3" and "rev 3" never break; a number followed by a
     parenthesis (revSaid) binds to the word before it as a number does. A word or a date leaves
     the frame's spaces as written (tests/few-forms.mjs 2c, 2d). */
  function fill(s, vars) {
    const has = (k) => vars && Object.prototype.hasOwnProperty.call(vars, k);
    const num = (k, counted) => has(k) && (counted ? /^(\d+(\u00a0| ?\(|$)|\u0001$)/ : /^(\d+|\u0001)$/).test(String(vars[k]));
    return String(s)
      .replace(/([\p{L}:}]) (?=\{(\w+)\})/gu, (m, w, k) => num(k, true) ? w + NB : m)
      .replace(/\{(\w+)\} (?=[\p{L}{])/gu, (m, k) => num(k, false) ? "{" + k + "}" + NB : m)
      .replace(/\{(\w+)\}/g, (m, k) => has(k) ? String(vars[k]) : m);
  }

  const SCREENS = Object.keys(NO_TWIN);
  const readyOn = (name) => Object.prototype.hasOwnProperty.call(NO_TWIN, name)
    && NO_TWIN[name].length === 0;

  let lang = "en";
  let forced = false;
  /* The pinned engine's own words, an empty place in a preview among them, take their language from its stored key and else
     follow the system's. */
  const tellEngine = (l) => {
    /* the page says which language it is in, or a screen reader reads Polish out as English */
    if (typeof document !== "undefined" && document.documentElement) document.documentElement.lang = l;
    try { localStorage.setItem("eUiLang", l); } catch (e) { /* a page with no storage */ }
    return l;
  };
  /* how deep in STUDIO_T.bound() the painting is */
  let binding = 0;

  /* WHICH SCREEN IS BEING PAINTED, and it is a single value rather than a stack because every
     painter in ui/app.js declares its own before it writes anything. The default is the chrome:
     the band, the rail and the acts, which is what a T() call outside any painter belongs to.
     A NAME THIS FILE DOES NOT KNOW IS NOT READY, so a misspelt declaration leaves a screen in
     English rather than turning it Polish in ignorance. */
  let here = "chrome";

  /* Polish is spoken on a screen when the desk asked for it and THAT SCREEN can be spoken
     whole. `force` is the looking door and skips the second half on purpose. */
  const pl = () => lang === "pl" && (forced || readyOn(here));

  /** The engine's counted() rule. */
  /** Which of the three forms a count takes in Polish: one, few (2 to 4, never 12 to 14) or many. */
  function formOf(n) {
    if (n === 1) return "one";
    const ten = n % 10, hundred = n % 100;
    return ten >= 2 && ten <= 4 && !(hundred >= 12 && hundred <= 14) ? "few" : "many";
  }
  function countForm(n, one, many) {
    if (!pl()) return n === 1 ? one : many;
    if (n === 1) return TWIN(one) ? PL[one] : one;
    return formOf(n) === "few" && PL_FEW[many] ? PL_FEW[many] : (TWIN(many) ? PL[many] : many);
  }

  /* A TEAM STILL ON ITS DEFAULT NAME, IN POLISH: inside a sentence, which says "zespół" itself, it is its leader's full name alone in
     quotation marks; opening a label ("{TEAM}. Komputery: {N}") it stands whole. A name typed with Rename is never registered here, so
     it goes in as typed. */
  const TEAM_LEADS = new Map();
  const teamSlot = (name) => (TEAM_LEADS.has(name) ? PL["{PERSON}'s team ##slot"].replace("{PERSON}", () => TEAM_LEADS.get(name)) : name); /* plant:team-zesp */
  function teamSaid(s, vars) {
    if (!vars || !TEAM_LEADS.size) return vars;
    const out = Object.assign({}, vars);
    for (const k of ["TEAM", "TO", "FROM"]) if (typeof out[k] === "string" && !(k === "TEAM" && /^\{TEAM\}(\.| ·)/.test(s))) out[k] = teamSlot(out[k]);
    return out;
  }

  /* One number formatter per language, made once: a new one for every number cost the Administration page tens of milliseconds a paint. */
  const NUMBER_FORMAT = {};
  window.STUDIO_T = {
    /* T("English", {vars}) - the English string is the key, the engine's habit, so a reader of
       this file's callers sees the sentence rather than a code for it. */
    T(en, vars) {
      const polish = pl() && TWIN(en);
      const s = polish ? PL[en] : String(en).replace(CTX, "");
      if (false) return s; /* plant:frames-count */
      if (polish) {
        const frame = binding ? bindShort(s) : s; /* plant:pl-bind-frame */
        return fill(frame, teamSaid(s, vars)); /* plant:pl-bind-values */
      }
      return fill(s, vars);
    },

    /* teamDefault("Zespół: Anna Nowak", "Anna Nowak"): a team's drawn default and the leader a Polish sentence names it by (TEAM_LEADS);
       teamSlot gives a drawn name as such a sentence takes it, for a list of several. */
    teamDefault(full, person) { if (full && person) TEAM_LEADS.set(String(full), String(person)); },
    teamSlot(name) { return pl() ? teamSlot(String(name)) : String(name); },

    /* C(n, "{N} card", "{N} cards") - a counted noun, the engine's signature, its number bound
       to the noun by a no-break space in every language. */
    /* N(4000206): a number grouped in thousands as the language spoken on this screen groups it, "4,000,206" or "4 000 206". */
    N(n) { try { const k = pl() ? "pl-PL" : "en-GB"; return (NUMBER_FORMAT[k] || (NUMBER_FORMAT[k] = new Intl.NumberFormat(k))).format(n); } catch (_) { return String(n); } },

    /* D(v, opts): the one way a date is said wherever a person reads one: "21 Dec", "21 gru". The year follows where it is not this
       year ("21 Dec 2025"), and opts.time adds ", 14:32" to a moment. No relative word is said: today and yesterday are dates.
       v is a moment (ms, Date or ISO text), a day "2026-12-21" (that day, whatever the zone) or a month and day "12-21".
       opts.utc reads a moment's UTC day; opts.pl and opts.now stand in for the language and the clock; opts.month says the month alone.
       "" for anything that is no date. A file written for a program keeps its sortable date and does not come through here. */
    D(v, opts) {
      const o = opts || {};
      if (v == null || v === "" || typeof v === "boolean") return "";
      let y = null, mo, da, hh = null, mi = null, m;
      if (typeof v === "string" && (m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v.trim()))) { y = +m[1]; mo = +m[2]; da = +m[3]; }
      else if (typeof v === "string" && (m = /^(\d{2})-(\d{2})$/.exec(v.trim()))) { mo = +m[1]; da = +m[2]; }
      else {
        const t = v instanceof Date ? v : new Date(v);
        if (!Number.isFinite(t.getTime())) return "";
        if (o.utc) { y = t.getUTCFullYear(); mo = t.getUTCMonth() + 1; da = t.getUTCDate(); hh = t.getUTCHours(); mi = t.getUTCMinutes(); }
        else { y = t.getFullYear(); mo = t.getMonth() + 1; da = t.getDate(); hh = t.getHours(); mi = t.getMinutes(); }
      }
      if (!(mo >= 1 && mo <= 12 && da >= 1 && da <= 31)) return "";
      const word = (o.pl === undefined ? pl() : !!o.pl) ? MONTHS_PL[mo - 1] : MONTHS_EN[mo - 1];
      if (o.month) return word;
      const thisYear = new Date(o.now != null ? o.now : Date.now()).getFullYear();
      const two = (n) => (n < 10 ? "0" : "") + n;
      return da + NB + word + (y != null && y !== thisYear ? NB + y : "") + (o.time && hh != null ? ", " + two(hh) + ":" + two(mi) : "");
    },

    C(n, one, many) {
      return String(countForm(n, one, many)).replace(CTX, "").replace("{N} ", String(n) + NB)
        .replace("{N}", String(n));
    },

    /* screen("cards") before painting the cards, and the name of the screen that was being
       painted comes back, so a painter that nests inside another can put it back. */
    screen(name) { const was = here; here = String(name); return was; },
    at() { return here; },
    screens() { return SCREENS.slice(); },

    /* ready() with a name asks about that screen; without one, whether every screen can be
       spoken, which is what the whole interface used to hang on. */
    ready(name) {
      return name === undefined ? SCREENS.every(readyOn) : readyOn(name);
    },

    /* missing() with a name is that screen's list; without one, every string with no twin,
       each counted once however many screens it keeps English. */
    missing(name) {
      if (name !== undefined) return (NO_TWIN[name] || []).slice();
      const all = [];
      SCREENS.forEach(s => NO_TWIN[s].forEach(x => { if (all.indexOf(x) < 0) all.push(x); }));
      return all;
    },

    table() { return { plain: Object.keys(PL), few: Object.keys(PL_FEW) }; },

    /* form(n): the counted() rule's answer, one, few or many, for a SENTENCE whose verb and noun both turn on the count
       with the number inside it, which C()'s "{N} noun" phrase cannot carry (The month's M5, board 862): the page picks
       one of three frames by it, the few one keyed " ##few". */
    form(n) { return formOf(n); },

    /* The desk's own language. Taken whatever the table holds, because what it decides now is
       one screen at a time rather than all of them at once. */
    set(l) { lang = (l === "pl") ? "pl" : "en"; forced = false; return tellEngine(lang); },

    /* THE DOOR FOR LOOKING AT IT. STUDIO_LANG=pl on the command line opens every screen in
       Polish whether or not its words are all there, so that the words can be judged before the
       last pair has landed and so that a leg can measure them. Nothing in the app calls this,
       and tests/polish.mjs asserts as much over ui/app.js's source: a build that reached for it
       to ship a half-translated screen would be defeating the rule above rather than measuring
       it. An untranslated string falls back to English, visibly. */
    force(l) { lang = (l === "pl" ? "pl" : "en"); forced = true; return tellEngine(lang); },

    lang() { return lang; },

    /* bind(html, l): in Polish a one-letter word (a, i, o, u, w, z, either case) never ends a line, so the space after it becomes a
       no-break space. `l` is the text's language, else the one spoken on this screen; any other language, and text already bound,
       comes back unchanged. Tags are never touched. For a frame alone: a render point binds through bound(), never its finished html. */
    bind(html, l) {
      return (l === undefined ? pl() : l === "pl") ? bindShort(html) : html;
    },

    /* bound(draw): what draw() returns, every Polish frame T gives it meanwhile bound before its values go in, so a name, a code or
       a catalog's words copied from a bubble, a note or a field hint carry the spaces they were given. Never the table. */
    bound(draw) {
      binding++;
      try { return draw(); } finally { binding--; }
    },
  };

  /* The text between the tags read as one run, a tag that breaks a line read as a line break: a letter after a space, a bracket or
     an opening quote, followed by one space and a word, gives that space up, whichever piece of text it stands in. */
  /* What a field, a script or a style holds is never text to bind: a field's words are the person's own. */
  const SHORT = /^[aiouwzAIOUWZ]$/, SHORT_AFTER = /^[\s(„“"'«[]$/, LINE_TAG = /^<\/?(br|p|div|li|h[1-6])\b/i, RAW_TAG = /^<(\/?)(textarea|script|style)\b/i;
  function bindShort(html) {
    const parts = String(html == null ? "" : html).split(/(<[^>]*>)/), at = [];
    let raw = false;
    parts.forEach((p, i) => {
      if (i % 2) { const r = RAW_TAG.exec(p); if (r) raw = !r[1]; if (LINE_TAG.test(p) || r) at.push(null); return; }
      if (raw) { at.push(null); return; }
      for (let k = 0; k < p.length; k++) at.push([i, k]);
    });
    const ch = (n) => (n < 0 || n >= at.length ? "" : at[n] ? parts[at[n][0]].charAt(at[n][1]) : "\n");
    const swap = [];
    for (let n = 0; n < at.length; n++) {
      if (SHORT.test(ch(n)) && (n === 0 || SHORT_AFTER.test(ch(n - 1))) && ch(n + 1) === " " && /\S/.test(ch(n + 2))) swap.push(at[n + 1]); /* plant:pl-bind */
    }
    swap.forEach(([i, k]) => { parts[i] = parts[i].slice(0, k) + " " + parts[i].slice(k + 1); });
    return parts.join("");
  }
})();
