/*
* CLASSE TOTXO
*/

class Totxo{
    constructor(puntPosicio, amplada, alcada){
  
    this.amplada=amplada; 
    this.alcada=alcada;         // mides
    this.tocat=false;       // marquem els totxos tocats per la bola => no es pintaran
    this.posicio = puntPosicio;         // posició, en píxels respecte el canvas
    this.color;
    this.punts;
    this.vidaProcessada = false;  // Per marcar si la vida extra ja ha estat comptabilitzada

    }
    get area() {
        return this.amplada * this.alcada;
    }
    
    draw(ctx) {
        if (!this.tocat){
            ctx.save();
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 2;  // Línia gruixuda
            ctx.strokeRect(this.posicio.x + 1, this.posicio.y + 1, this.amplada - 2, this.alcada - 2);
            ctx.restore();
        }
        
    }
    puntInteriorRectangle(punt){
        return (punt.x >= this.posicio.x &&
            punt.x <= this.posicio.x + this.amplada) &&
            (punt.y >= this.posicio.y &&
                punt.y<=this.posicio.y+this.alcada);
    }
};