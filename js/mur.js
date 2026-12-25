/*
* CLASSE MUR
*/

class Mur {
   
    static TOTXO_AMPLADA = 22; // Amplada de cada totxo en píxels
    static TOTXO_ALCADA = 10; // Altura de cada totxo en píxels
    
    constructor(nivell, ampladaCanvas) {
        this.nivell = nivell || 1; // Nivell del joc (1, 2 o 3)
        this.ampladaCanvas = ampladaCanvas; // Amplada del canvas per centrar el mur 
        this.espaiHoritzontal = 2;  // Espai entre totxos horitzontals
        this.espaiVertical = 4;     // Espai entre totxos verticals
        this.margeSuperior = 10;    // Marge superior del mur respecte el canvas
        this.defineixNivells();
        this.generaMur();
    }

    // Mapa de colors i punts segons el tipus de totxo
    getColorIPunts(tipus) {
        const config = {
            'B': { color: '#82C8E5', punts: 10 },      // Blau: 10 punts
            'G': { color: '#808080', punts: 5 },       // Gris: 5 punts
            'O': { color: '#FDBE02', punts: 20 },      // Or: 20 punts
            'V': { color: '#ED2100', punts: 0 }        // Vermell: 0 punts (vida extra)
        };
        return config[tipus] || { color: '#cccccc', punts: 0 }; // si no detecta cap dels quatre totxos configurats, retorna un totxo blanc per defecte que no dóna punts
    }

    // Generar el mur amb els totxos segons la plantilla del nivell seleccionat
    generaMur(){
        // Obtenir l'índex del nivell (0-based)
        const index = Math.max(0, Math.min((this.nivell || 1) - 1, this.nivells.length - 1));
        const configuracio = this.nivells[index];
        this.nivell = index + 1;
        this.totxos = [];
        // Plantilla de totxos
        const files = configuracio.totxos;
        let columnes = 0;
        for (let i = 0; i < files.length; i++) {
            if (files[i].length > columnes) {
                columnes = files[i].length;
            }
        }
        const ampladaMur = columnes * Mur.TOTXO_AMPLADA + (columnes - 1) * this.espaiHoritzontal;
        const offsetX = Math.max(0, (this.ampladaCanvas - ampladaMur) / 2);
        // Crea els totxos segons la plantilla
        for (let fila = 0; fila < files.length; fila++) {
            const linia = files[fila];
            for (let columna = 0; columna < linia.length; columna++) {
                const char = linia[columna];
                // Crea totxo si el caràcter és un tipus vàlid (B, G, O, V)
                if (char === 'B' || char === 'G' || char === 'O' || char === 'V') {
                    const x = offsetX + columna * (Mur.TOTXO_AMPLADA + this.espaiHoritzontal);
                    const y = this.margeSuperior + fila * (Mur.TOTXO_ALCADA + this.espaiVertical);
                    const totxo = new Totxo(new Punt(x, y), Mur.TOTXO_AMPLADA, Mur.TOTXO_ALCADA);
                    const config = this.getColorIPunts(char);
                    totxo.color = config.color;
                    totxo.punts = config.punts;
                    totxo.tipus = char; // Guardem el tipus per saber si és vida extra
                    this.totxos.push(totxo);
                }
            }
        }
    }
    
    draw(ctx){
        if (!this.totxos) return;
        for (const totxo of this.totxos) {
            totxo.draw(ctx);
        }
    }

    // Comprova si hi ha totxos vermells (vida extra) tocats i els retorna
    comprovaVidaExtra() {
        let vidaExtra = 0;
        for (let i = 0; i < this.totxos.length; i++) {
            // Comprova si és vermell, ha estat tocat i NO ha estat ja processat
            if (this.totxos[i].tipus === 'V' && this.totxos[i].tocat && !this.totxos[i].vidaProcessada) {
                vidaExtra++;
                // Marca com a processat per no comptar-lo novament
                this.totxos[i].vidaProcessada = true;
            }
        }
        return vidaExtra;
    }

    // Definir els tres nivelles del joc (plantilles i colors)
    defineixNivells() {
        this.nivells = [
            {
                // NIVELL FÀCIL: totxos grisos i blaus (fila superior)
                totxos: [
                    "BBBBBBBBBBBB",
                    "GGGGGGGGGGGG",
                    "GGGGGGGGGGGG",
                    "GGGGGGGGGGGG"
                ]
            },
            {
                // NIVELL INTERMEDI: Combinació de blaus, gris i or
                totxos: [
                    "BBBOOOOOOBBB",
                    "     VV     ",
                    "   BBBBBB   ",
                    "   GGGGGG   ",
                    "     GG     ",
                ]
            },
            {
                // NIVELL DIFÍCIL: tTotxos d'or a tota la fila superior, dos vermells i la resta blaus (sense grisos)
                totxos: [
                    "OOOVOOOOVOOO",
                    "B          B",
                    " B        B ",
                    "BB        BB",
                    "  BBBBBBBB  ",

                ]
            }
        ];
    }
   
}