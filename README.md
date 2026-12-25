# Emergenza CPA

Mappa dei punti di raccolta, delle aree di protezione civile e di tutto ciò che serve in emergenza, con i dati di OpenStreetMap.

**[Apri la mappa](https://andreadp271.github.io/civil_protection_areas_osm/)** · [English](#english)

<img src="docs/screenshot-desktop.jpg" alt="Aree di attesa e di ricovero a Castelfranco Veneto" width="74%"> <img src="docs/screenshot-mobile.jpg" alt="La mappa sul telefono" width="22%">

I Comuni pubblicano le aree di emergenza nei piani di protezione civile, spesso in PDF difficili da trovare. Molte sono già su OpenStreetMap: qui si vedono sulla mappa, insieme a ospedali, defibrillatori, idranti e soccorsi.

> [!NOTE]
> I dati li inseriscono dei volontari e possono mancare. In emergenza segui le autorità e il piano di protezione civile del tuo Comune.

## Punti di raccolta e aree

| Cartello | Cosa indica | Tag |
|---|---|---|
| Verde, persona con orologio | Area di attesa del quartiere | `emergency:waiting_area=yes` |
| Verde, frecce verso un gruppo | Punto di raccolta di un edificio | `emergency=assembly_point` |
| Verde acqua, fumetto con la "i" | Punto di aiuto, se attivato | `emergency=disaster_help_point` |
| Viola, tenda | Area di ricovero all'aperto | `emergency:camp_area=yes` |
| Viola, casa con letto | Edificio di accoglienza | `emergency:social_facility=shelter` |
| Giallo, camion e soccorritori | Area di ammassamento dei soccorsi | `emergency:staging_area=rescue` |
| Giallo, camion con freccia | Accesso logistico per i soccorsi | `emergency:logistic_entry=rescue` |

Da zoom 14 compaiono anche soccorso sanitario (blu), antincendio (rosso), sicurezza in acqua (azzurro), squadre di soccorso (arancione), forze dell'ordine (blu scuro) e altro (grigio). I tag sono quelli della pagina wiki [Emergency facilities and amenities](https://wiki.openstreetmap.org/wiki/Emergency_facilities_and_amenities), più `amenity=police`.

I cartelli sono disegnati apposta per questa mappa: non sono quelli ufficiali.

## Trovare il più vicino e capire i simboli

- **Più vicino a me**: scegli che cosa cerchi, per esempio un defibrillatore, e la mappa apre il più vicino ed elenca fino a cinque risultati entro 50 km. Le distanze sono in linea d'aria. Il cartello di un'area compare solo se lì vicino l'area non è mappata. Senza la tua posizione parte dal centro della mappa.
- **Guida ai simboli**: ogni tipo ha una scheda con a cosa serve, cosa sapere, una foto dalla wiki OSM e i tag per mapparlo. Si apre dalla legenda o da "Scopri di più" sulla mappa.

## Aggiungere le aree del tuo Comune

1. Cerca il piano di protezione civile sul sito del Comune e controlla che la licenza permetta di usarne i dati in OpenStreetMap. In alternativa mappa i cartelli che vedi sul posto.
2. Su [openstreetmap.org](https://www.openstreetmap.org) aggiungi il tag al parco, parcheggio o campo che esiste già, senza disegnare un'area nuova. La stessa area può avere più funzioni.
3. Mappa il cartello a parte, come punto: `man_made=sign` più lo stesso tag, con `ref` e `operator` se ci sono.

I tag delle aree vengono dalla proposta [Civil Protection Areas](https://wiki.openstreetmap.org/wiki/Proposal:Civil_Protection_Areas), approvata a marzo 2026.

## Per chi sviluppa

È un solo file HTML con Leaflet, senza build. I dati arrivano da Overpass, la ricerca da Nominatim, le foto della guida dalla wiki OSM tramite taginfo. Le zone già viste restano salvate nel browser per quando i server non rispondono.

```bash
python -m http.server 8000   # poi apri http://localhost:8000
node test.mjs                # controlla tag, cartelli e traduzioni
```

## English

Map of assembly points, civil protection areas and other emergency features from OpenStreetMap, in Italian and English. Search any place or postcode, turn each type on or off, and click a sign to see what it means and its tags. "Nearest to me" finds the closest feature of the type you choose, and the guide explains every symbol, with a photo and how to map it. Zoom in to 14 or more to see hospitals, defibrillators, hydrants and the rest.

To add missing areas, put the tag from the table above on the park, car park or pitch that is already mapped. The data may be incomplete: in an emergency, follow the authorities and your local emergency plan.

---

Dati © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL
