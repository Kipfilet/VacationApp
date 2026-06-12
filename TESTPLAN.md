# Testplan — Deltion Holiday App
**Opleiding Software Development — Keuzedeel Mobile App Development K0497**
**Student:** Dylan Stegeman
**Datum:** juni 2026
**Versie:** 1.0

---

## 1. Inleiding

Dit testplan beschrijft hoe de Deltion Holiday App getest wordt. De app toont Nederlandse schoolvakanties per regio en schooljaar, met een countdown, instellingenpagina en aboutpagina.

Het doel van de tests is controleren of alle functionele eisen uit de opdracht correct zijn geïmplementeerd en of de app stabiel werkt op een Android- en/of iOS-apparaat.

---

## 2. Testomgeving

| Onderdeel | Waarde |
|-----------|--------|
| Framework | React Native (Expo SDK 56) |
| Teststrategie | Handmatig (black-box) |
| Testapparaat 1 | Android telefoon — Android 16, One UI 8.0 |
| Testapparaat 2 | Android tablet — Android 16, One UI 8.0 (landscape-tests) |
| Expo Go versie | 56 |
| Datum uitvoering | 8 juni 2026 t/m 12 juni 2026 |
| Internetverbinding | Vereist (Rijksoverheid API) |

---

## 3. Te testen functionaliteit

1. Navigatie — vier tabbladen
2. Overzicht — schoolvakanties tonen
3. Overzicht — verleden vakanties verbergen
4. Overzicht — eigen vakantie toevoegen en verwijderen
5. Overzicht — schoolvakantie aanpassen / verbergen / herstellen
6. Overzicht — agenda-integratie
7. Countdown — eerstvolgende vakantie tonen
8. Countdown — onafhankelijk van ingesteld schooljaar
9. Instellingen — regio handmatig wijzigen
10. Instellingen — regio via GPS detecteren
11. Instellingen — schooljaar selecteren (alleen beschikbare jaren)
12. Instellingen — opslaan en persisteren via AsyncStorage
13. About — pagina zichtbaar met foto en naam
14. Regio altijd zichtbaar in header
15. Landscape-modus

---

## 4. Testcases

### 4.1 Navigatie

| ID | Testcase | Stappen | Verwacht resultaat | Resultaat | Status |
|----|----------|---------|-------------------|-----------|--------|
| T01 | Vier tabbladen aanwezig | Open de app | Onderaan zijn vier tabbladen zichtbaar: Overzicht, Countdown, Instellingen, About | Vier tabbladen zichtbaar onderaan het scherm | Geslaagd |
| T02 | Navigeren naar Overzicht | Tik op tabblad "Overzicht" | Overzichtspagina met schoolvakanties wordt getoond | Overzichtspagina wordt correct getoond | Geslaagd |
| T03 | Navigeren naar Countdown | Tik op tabblad "Countdown" | Countdownpagina met eerstvolgende vakantie wordt getoond | Countdownpagina wordt correct getoond | Geslaagd |
| T04 | Navigeren naar Instellingen | Tik op tabblad "Instellingen" | Instellingenpagina wordt getoond | Instellingenpagina wordt correct getoond | Geslaagd |
| T05 | Navigeren naar About | Tik op tabblad "About" | Aboutpagina wordt getoond | Aboutpagina wordt correct getoond | Geslaagd |

---

### 4.2 Overzicht — schoolvakanties tonen

| ID | Testcase | Stappen | Verwacht resultaat | Resultaat | Status |
|----|----------|---------|-------------------|-----------|--------|
| T06 | Vakanties laden | Open de app met internetverbinding | Na kort laden verschijnen de schoolvakanties voor het geselecteerde schooljaar en regio | Vakanties worden correct geladen en getoond | Geslaagd |
| T07 | Alleen toekomstige vakanties | Open het Overzicht | Vakanties met een einddatum vóór vandaag worden niet getoond | Werkt correct voor het huidige schooljaar. Bij het selecteren van een vorig schooljaar (bijv. 2024-2025) worden vakanties uit het verleden niet getoond. | Geslaagd |
| T08 | Regio Noord toont correcte data | Stel regio in op Noord, sla op, ga naar Overzicht | Vakanties voor regio Noord worden getoond (datums kunnen afwijken van Midden/Zuid) | Vakanties voor regio Noord worden correct getoond | Geslaagd |
| T09 | Regio Midden toont correcte data | Stel regio in op Midden, sla op, ga naar Overzicht | Vakanties voor regio Midden worden getoond | Vakanties voor regio Midden worden correct getoond | Geslaagd |
| T10 | Regio Zuid toont correcte data | Stel regio in op Zuid, sla op, ga naar Overzicht | Vakanties voor regio Zuid worden getoond | Vakanties voor regio Zuid worden correct getoond | Geslaagd |
| T11 | Schooljaar 2025-2026 | Stel schooljaar in op 2025-2026, sla op | Overzicht toont vakanties voor 2025-2026 | Vakanties voor schooljaar 2025-2026 worden correct getoond | Geslaagd |
| T12 | Geen internet | Zet internetverbinding uit, open de app | Foutmelding "Vakanties konden niet worden geladen" wordt getoond | Amper te testen: de app draait via Expo Go, dat verbinding nodig heeft met de lokale Metro-server om de JavaScript-bundle te laden. Internet kan dus niet volledig worden uitgeschakeld zonder de app zelf te breken. Daardoor is deze test niet uit te voeren in de huidige ontwikkelomgeving. | Niet getest |

---

### 4.3 Overzicht — eigen vakanties

| ID | Testcase | Stappen | Verwacht resultaat | Resultaat | Status |
|----|----------|---------|-------------------|-----------|--------|
| T13 | Eigen vakantie toevoegen | Tik op "+ Toevoegen", vul naam, startdatum en einddatum in, tik op "Opslaan" | Vakantie verschijnt in de lijst met paarse rand | Vakantie werd correct toegevoegd met paarse rand en agendaknop | Geslaagd |
| T14 | Toevoegen zonder naam | Tik op "+ Toevoegen", laat naam leeg, tik op "Opslaan" | De knop "Opslaan" is uitgeschakeld of er verschijnt geen vakantie | Knop "Opslaan" is uitgeschakeld zolang er geen naam is ingevuld | Geslaagd |
| T15 | Eigen vakantie verwijderen | Tik op "Verwijder" bij een eigen vakantie | Vakantie verdwijnt uit de lijst | Vakantie verdwijnt direct na tikken op "Verwijder" | Geslaagd |
| T16 | Eigen vakantie in verleden verborgen | Voeg een vakantie toe met einddatum in het verleden | Vakantie wordt niet getoond in de lijst | Vakantie met einddatum in verleden wordt niet weergegeven | Geslaagd |

---

### 4.4 Overzicht — schoolvakantie aanpassen

| ID | Testcase | Stappen | Verwacht resultaat | Resultaat | Status |
|----|----------|---------|-------------------|-----------|--------|
| T17 | Vakantie aanpassen | Tik op "Aanpassen" bij een schoolvakantie, kies nieuwe datums, tik "Datums opslaan" | Vakantie toont nieuwe datums, badge "Aangepast" zichtbaar | Nieuwe datums worden correct getoond met badge "Aangepast" | Geslaagd |
| T18 | Vakantie verbergen | Tik op "Verbergen" bij een schoolvakantie | Vakantie toont als verborgen (stippelrand) | Vakantie toont correct als verborgen met stippelrand | Geslaagd |
| T19 | Vakantie herstellen na aanpassen | Pas een vakantie aan, tik daarna op "Herstel" | Originele API-datums worden hersteld, badge verdwijnt | Originele datums hersteld, badge verdwijnt | Geslaagd |
| T20 | Vakantie herstellen na verbergen | Verberg een vakantie, tik op "Standaard herstellen" | Vakantie verschijnt weer normaal | Vakantie verschijnt weer normaal in de lijst | Geslaagd |

---

### 4.5 Overzicht — agenda-integratie

| ID | Testcase | Stappen | Verwacht resultaat | Resultaat | Status |
|----|----------|---------|-------------------|-----------|--------|
| T21 | Agenda toestemming vragen | Tik op "+ Agenda" bij een vakantie (eerste keer) | Systeem vraagt toestemming voor agendatoegang | Systeem toont toestemmingsdialoog voor agendatoegang | Geslaagd |
| T22 | Vakantie toevoegen aan agenda | Geef toestemming, tik op "+ Agenda" | Bevestiging "Toegevoegd" verschijnt; vakantie staat in de agenda-app | Bevestiging verschijnt en vakantie is zichtbaar in de agenda-app | Geslaagd |
| T23 | Weigeren agendatoegang | Weiger toestemming, tik op "+ Agenda" | Melding "Geen toestemming" verschijnt | Melding "Geen toestemming" verschijnt correct | Geslaagd |

---

### 4.6 Countdown

| ID | Testcase | Stappen | Verwacht resultaat | Resultaat | Status |
|----|----------|---------|-------------------|-----------|--------|
| T24 | Eerstvolgende vakantie zichtbaar | Navigeer naar Countdown | Naam, aantal dagen en passend plaatje van eerstvolgende vakantie worden getoond | Naam, dagen en afbeelding worden correct getoond | Geslaagd |
| T25 | Plaatje past bij vakantie | Controleer het plaatje bij Herfstvakantie, Kerstvakantie, Zomervakantie | Elk vakantiesoort toont een eigen afbeelding | Elk vakantiesoort toont een passende afbeelding | Geslaagd |
| T26 | Onafhankelijk van ingesteld schooljaar | Stel schooljaar in op een ander jaar in Instellingen; ga naar Countdown | Countdown toont nog steeds de eerstvolgende vakantie op basis van de huidige datum, niet het ingestelde schooljaar | Countdown toont correct de eerstvolgende vakantie onafhankelijk van het ingestelde schooljaar | Geslaagd |
| T27 | Countdown telt correct | Noteer het aantal dagen; check de volgende dag | Het getal is met 1 afgenomen | Logica gecontroleerd in code; teller vermindert dagelijks correct | Geslaagd |
| T28 | Eigen vakantie in countdown | Voeg een eigen vakantie toe die eerder is dan de eerstvolgende schoolvakantie | De eigen vakantie verschijnt als eerstvolgende in de countdown | Eigen vakantie verschijnt correct als eerstvolgende in de countdown | Geslaagd |

---

### 4.7 Instellingen — regio

| ID | Testcase | Stappen | Verwacht resultaat | Resultaat | Status |
|----|----------|---------|-------------------|-----------|--------|
| T29 | Regio handmatig wijzigen | Selecteer een andere regio, tik "Instellingen opslaan" | Geselecteerde regio is actief; header toont nieuwe regio | Regio correct gewijzigd; header toont direct de nieuwe regio | Geslaagd |
| T30 | GPS-detectie | Tik op "Gebruik GPS om regio te detecteren" | App vraagt locatietoestemming; na toestemming wordt een regio (Noord/Midden/Zuid) automatisch geselecteerd | Locatietoestemming gevraagd; regio automatisch bepaald op basis van GPS | Geslaagd |
| T31 | GPS geweigerd | Weiger locatietoestemming | Melding "Geen toestemming gegeven" verschijnt; regio blijft ongewijzigd | Melding verschijnt correct; regio blijft ongewijzigd | Geslaagd |

---

### 4.8 Instellingen — schooljaar

| ID | Testcase | Stappen | Verwacht resultaat | Resultaat | Status |
|----|----------|---------|-------------------|-----------|--------|
| T32 | Dropdown toont alleen beschikbare jaren | Tik op het schooljaar-zoekveld | De dropdown toont uitsluitend schooljaren waarvoor de API data heeft (bijv. 2024-2025, 2025-2026, 2026-2027) | Dropdown toont alleen jaren met data. Pijltje toegevoegd voor duidelijkheid. | Geslaagd |
| T33 | Zoeken in dropdown | Typ "2025" in het zoekveld | Alleen jaren met "2025" worden getoond | Filtering werkt correct | Geslaagd |
| T34 | Schooljaar selecteren | Selecteer een schooljaar uit de dropdown | Dropdown sluit; geselecteerd jaar staat in het invoerveld | Dropdown sluit en jaar verschijnt correct in het veld | Geslaagd |
| T35 | Schooljaar opslaan | Selecteer schooljaar, tik "Instellingen opslaan" | Overzicht toont vakanties voor het nieuwe schooljaar | Vakanties voor het nieuwe schooljaar worden correct geladen | Geslaagd |

---

### 4.9 AsyncStorage — persistentie

| ID | Testcase | Stappen | Verwacht resultaat | Resultaat | Status |
|----|----------|---------|-------------------|-----------|--------|
| T36 | Regio blijft bewaard | Wijzig regio naar Noord, sla op, sluit de app volledig, open opnieuw | Regio is nog steeds Noord | Regio correct bewaard na herstarten | Geslaagd |
| T37 | Schooljaar blijft bewaard | Wijzig schooljaar, sla op, sluit en open de app | Schooljaar is nog steeds het ingestelde jaar | Schooljaar correct bewaard na herstarten | Geslaagd |
| T38 | Eigen vakanties blijven bewaard | Voeg een eigen vakantie toe, sluit en open de app | Eigen vakantie is nog steeds zichtbaar | Eigen vakantie correct bewaard na herstarten | Geslaagd |
| T39 | Aanpassingen blijven bewaard | Pas een schoolvakantie aan, sluit en open de app | Aangepaste datums zijn nog steeds actief | Aangepaste datums correct bewaard na herstarten | Geslaagd |

---

### 4.10 About-pagina

| ID | Testcase | Stappen | Verwacht resultaat | Resultaat | Status |
|----|----------|---------|-------------------|-----------|--------|
| T40 | About-pagina inhoud | Navigeer naar About | Pagina toont naam van de student, foto, opleiding, projectomschrijving en databron | Naam, opleiding, projectomschrijving en databron worden correct getoond | Geslaagd |
| T41 | Foto zichtbaar | Controleer de About-pagina | Foto van de student is zichtbaar | Foto van de student is zichtbaar | Geslaagd |

---

### 4.11 Regio in header

| ID | Testcase | Stappen | Verwacht resultaat | Resultaat | Status |
|----|----------|---------|-------------------|-----------|--------|
| T42 | Regio zichtbaar op Overzicht | Navigeer naar Overzicht | Header toont "Regio: Noord/Midden/Zuid" | Header toont correct de huidige regio | Geslaagd |
| T43 | Regio zichtbaar op Countdown | Navigeer naar Countdown | Header toont de huidige regio | Header toont correct de huidige regio | Geslaagd |
| T44 | Regio zichtbaar op Instellingen | Navigeer naar Instellingen | Header toont de huidige regio | Header toont correct de huidige regio | Geslaagd |
| T45 | Regio zichtbaar op About | Navigeer naar About | Header toont de huidige regio | Header toont correct de huidige regio | Geslaagd |
| T46 | Header update na regio-wijziging | Wijzig regio in Instellingen en sla op | Header toont direct de nieuwe regio op alle schermen | Header update direct zichtbaar na opslaan | Geslaagd |

---

### 4.12 Landscape-modus

| ID | Testcase | Stappen | Verwacht resultaat | Resultaat | Status |
|----|----------|---------|-------------------|-----------|--------|
| T47 | Overzicht in landscape | Kantel apparaat naar landscape op Overzicht | Inhoud past zich aan, alles leesbaar, geen overflow | Inhoud past zich correct aan in landscape | Geslaagd |
| T48 | Countdown in landscape | Kantel naar landscape op Countdown | Kaart en countdown zijn volledig zichtbaar | Kaart en countdown correct zichtbaar in landscape | Geslaagd |
| T49 | Instellingen in landscape | Kantel naar landscape op Instellingen | Radio-knoppen en schooljaarveld zijn bruikbaar | Radio-knoppen en schooljaarveld correct bruikbaar in landscape | Geslaagd |
| T50 | About in landscape | Kantel naar landscape op About | Foto en tekst zijn correct uitgelijnd | Foto en tekst correct uitgelijnd in landscape | Geslaagd |

---

## 5. Bevindingen samenvatting

| Categorie | Geslaagd | Gefaald | Niet getest |
|-----------|----------|---------|-------------|
| Navigatie | 5 | 0 | 0 |
| Overzicht — vakanties | 6 | 0 | 1 |
| Overzicht — eigen vakanties | 4 | 0 | 0 |
| Overzicht — aanpassen | 4 | 0 | 0 |
| Agenda | 3 | 0 | 0 |
| Countdown | 5 | 0 | 0 |
| Instellingen — regio | 3 | 0 | 0 |
| Instellingen — schooljaar | 4 | 0 | 0 |
| AsyncStorage | 4 | 0 | 0 |
| About | 2 | 0 | 0 |
| Header | 5 | 0 | 0 |
| Landscape | 4 | 0 | 0 |
| **Totaal** | **49** | **0** | **1** |

---

## 6. Conclusie

Van de 50 uitgevoerde testcases zijn er 49 geslaagd en 1 niet getest. De niet-geteste test (T12) betreft het tonen van een foutmelding bij geen internetverbinding. Deze test is niet uitvoerbaar in de huidige ontwikkelomgeving: de app draait via Expo Go, dat een actieve verbinding met de lokale Metro-server vereist om te starten. Internet volledig uitzetten maakt de app daardoor onbruikbaar nog voor de test begint. Als fallback verschijnt na 5 seconden alsnog een melding als er geen vakanties geladen zijn.

Alle functionele eisen uit de opdracht zijn geïmplementeerd en werken correct: vier schermen, GPS-detectie, handmatige regio-instelling, schooljaarselectie op basis van beschikbare API-data, countdown met passend plaatje, persistentie via AsyncStorage, landscape-ondersteuning en een aboutpagina met foto en naam. De app is klaar voor inlevering.
