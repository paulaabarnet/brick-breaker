/*
* CLASSE PALA
*/

class Pala {
    constructor(puntPosicio, amplada, alcada, key, canvasWidth){      
        this.amplada = amplada;
        this.alcada = alcada;
        this.posicio = puntPosicio;
        this.vy = 2;     
        this.vx = 2;                                                     // velocitat = 10 píxels per fotograma
        this.color = "#D30";
        this.key = key;
        this.canvasWidth = canvasWidth;
    }

    update(){
        // Moviment de la pala
        if(this.key.LEFT.pressed) {
            this.mou(-2, 0); // 2 per controlar la velocitat de moviment de la pala
        }
        if(this.key.RIGHT.pressed) {
            this.mou(2, 0);
        }
        this.limita();
    }

    // Centra la pala en una posició horitzontal (control tàctil)
    centraA(x){
        this.posicio.x = x - this.amplada / 2;
        this.limita();
    }

    // Límits: la pala no pot sortir del canvas
    limita(){
        if(this.posicio.x < 0) {
            this.posicio.x = 0;
        }
        if(this.posicio.x + this.amplada > this.canvasWidth) {
            this.posicio.x = this.canvasWidth - this.amplada;
        }
    }
   
    draw(ctx) {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.fillRect(this.posicio.x, this.posicio.y, this.amplada, this.alcada);
        ctx.restore();

    }
    mou(x,y){
        this.posicio.x += x;
        this.posicio.y += y;
    }
}