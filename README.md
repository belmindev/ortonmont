# Orton Mont

Zvanična web stranica kompanije Orton Mont.

**Web:** [orton.ba](https://orton.ba)

## O kompaniji

Orton Mont se bavi montažom čeličnih konstrukcija, sendvič panela,
krovopokrivačkim radovima i građevinskom limarijom u Bosni i Hercegovini.

## Usluge

- Metalne i čelične konstrukcije
- Montaža sendvič panela
- Krovopokrivački radovi
- Građevinska limarija

## Statička izgradnja

Za generisanje stranica lokacija, kartica gradova na početnoj stranici i `sitemap.xml`
potreban je Node.js. Pokrenite iz korijena projekta:

```sh
node build.js
```

Lokacije i njihovi SEO opisi nalaze se u `data/gradovi.json`, a šablon stranica u
`templates/lokacija.template.html`. Skripta generiše po jednu stranicu za svaki zapis
u `lokacije/<slug>/index.html`. `.htaccess` pravila zahtijevaju Apache hosting s
uključenim `mod_rewrite`.

## Kontakt

- **Adresa:** Bočinja bb, Maglaj
- **Telefon:** [+387 64 409 1533](tel:+387644091533)
- **Email:** [info@orton.ba](mailto:info@orton.ba)
