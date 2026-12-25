# BrickBreaker

Joc de trencar totxos per al navegador, fet amb HTML, CSS i JavaScript.

> **Projecte universitari** de l'assignatura **Laboratori Multimèdia**, de **primer curs** de carrera.

**[Juga-hi en línia](https://paulaabarnet.github.io/brick-breaker/)**

![Captura d'una partida](docs/captura.png)

## Com s'hi juga

1. Escriu el teu nom, tria un nivell (fàcil, intermig o difícil) i prem **JUGAR**.
2. Mou la pala amb les fletxes esquerra i dreta del teclat.
3. Trenca tots els totxos abans de perdre les tres vides.

El joc està pensat per a ordinador, perquè es controla amb el teclat.

| Totxo | Efecte |
| --- | --- |
| Gris | 5 punts |
| Blau | 10 punts |
| Or | 20 punts |
| Vermell | 1 vida extra (màxim 3) |

En superar un nivell pots passar al següent i conservar els punts. El menú mostra les cinc millors puntuacions, que es guarden al navegador.

## Tecnologies

- **HTML i CSS** per a la interfície.
- **JavaScript** amb classes, i **Canvas** per dibuixar el joc.
- **jQuery** per als botons, el teclat i els canvis de pantalla.

## Estructura

```
index.html      Pàgina del joc
css/            Estils
js/app.js       Botons, pantalles, sons i bucle del joc
js/joc.js       Partida: pala, bola i mur
js/bola.js      Moviment de la bola i col·lisions
js/pala.js      Moviment de la pala
js/mur.js       Nivells i totxos
js/Display.js   Vides, punts i classificació
images/, sons/  Imatges i sons
```

## Executar-lo en local

Descarrega el repositori i obre `index.html` amb el navegador. No cal instal·lar res.

## Autoria

Projecte universitari fet per un equip de tres persones, amb la feina repartida a parts iguals.
