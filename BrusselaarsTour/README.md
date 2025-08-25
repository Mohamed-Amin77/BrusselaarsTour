# BrusselaarsTour– 
BRUSSELS TOURS FOR TOURISTS MADE BY BRUSSELAARS

## Projectbeschrijving
BrusselaarsTour is een interactieve webapplicatie waarmee gebruikers zelf een ontdekkingstocht in Brussel kunnen samenstellen.  
De app gebruikt opendata API van de Stad Brussel en de Google Maps JavaScript API.

### Stappen voor de gebruiker:
1. **Categorieën kiezen** (museums, culturele plaatsen, parken).
2. **Plaatsen selecteren** binnen die categorieën (zoeken, sorteren, filteren).
3. **Tourpagina**: alle geselecteerde plaatsen verschijnen als pins op **Google Maps** met een automatisch berekende route (waypoints).

De selectie wordt tijdelijk bewaard in **sessionStorage** (browser), zodat je vlot tussen schermen kunt navigeren.

---
## Functionele eigenschappen
- Ophalen en combineren van meerdere datasets.
- Zoeken, sorteren op alfabetisch orde en filteren op gemeente.
- My List: plaatsen toevoegen/verwijderen.
- Opslag via **sessionStorage**
- **Google Maps integratie**: markers + automatisch itinerarium.
- **Kopieerbare route-link** (opent dezelfde stops in Google Maps).
- **Print/Save-PDF** van de tour.
- Responsief en toegankelijk waar mogelijk (labels, aria-attributen).
---
### Projectstructuur

```plaintext
BrusselaarsTour/
├── assets.img/                 
├── css/
│   └── style.css              
├── html/
│   ├── home.html               
│   ├── choose-categories.html   
│   ├── select-places.html      
│   └── tour.html               
├── js/
│   ├── main.js                 
│   ├── select-places.js       
│   ├── tour.js                 
│   └── barba.js                
└── README.md                  
 ```

## Technische vereisten & implementatie

### DOM & Events
- Dynamisch renderen met `document.createElement`, `appendChild`, enz.
- Event listeners op knoppen, inputs, selects.
- arrow functions, template literals.
- Array-methoden 
- Fetch-calls.

### Data & normalisatie
- JSON data wordt gefetched vanuit de API calls worden omgezet naar uniforme data voor betere werking.

---
## Technische keuzes
- **Barba.js + GSAP** voor soepele pagina-overgangen.  
- **SessionStorage** voor state management (gekozen categorieën & plaatsen).  
- **Fetch API** voor het ophalen van open data.  
- **Google Maps DirectionsService** voor de route tussen geselecteerde plaatsen.  
---
## Gebruikte API’s
- **Opendata Brussels**
  - Museums: `bruxelles_musees`
  - Culturele plaatsen: `bruxelles_lieux_culturels`
  - Parken en tuinen: `parcs_et_jardins_publics`
- **Google Maps JavaScript API**
  - Kaartweergave, markers, Directions (route met waypoints).

---
## Auteur
Project ingediend door Mohamed-Amin Khaouch, student Programmeren (EhB).

