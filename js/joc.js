/*
* CLASSE JOC
*/
class Joc{
    constructor(canvas,ctx,nivell,display, punts) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.amplada = canvas.width;
        this.alcada = canvas.height;
        this.totxocolor = 20;
        this.key = {
            LEFT:{code:37, pressed:false},
            RIGHT:{code:39, pressed:false}
        };  
        this.pala = new Pala(new Punt((this.canvas.width-60)/2,this.canvas.height-15),60,4, this.key, this.canvas.width);
        this.bola = new Bola(new Punt(this.canvas.width/2,this.pala.posicio.y - this.pala.alcada),3);
        this.mur = new Mur(nivell, this.canvas.width); // Crea el mur amb els totxos segons el nivell 1
        this.dis = display;
        this.puntsBase = punts; // Punts acumulats de nivells anteriors
    }

    draw(){
        this.clearCanvas();
        this.pala.draw(this.ctx);
        this.bola.draw(this.ctx);
        this.mur.draw(this.ctx);
    }
    clearCanvas(){
        this.ctx.clearRect(0,0,this.canvas.width, this.canvas.height);
    }

    inicialitza(){
        this.pala.draw(this.ctx);
        this.bola.draw(this.ctx);
        this.mur.draw(this.ctx);
        $(document).on("keydown",{joc:this}, function(e){
            const joc = e.data.joc;
            if(e.keyCode === 37) { // LEFT
                joc.key.LEFT.pressed = true;
            }
            if(e.keyCode === 39) { // RIGHT
                joc.key.RIGHT.pressed = true;
            }
        });   
        $(document).on("keyup", {joc:this}, function(e){
            const joc = e.data.joc;
            if(e.keyCode === 37) { // LEFT
                joc.key.LEFT.pressed = false;
            }
            if(e.keyCode === 39) { // RIGHT
                joc.key.RIGHT.pressed = false;
            }
        });
    }
    PerdVida(){
        //Es torna la pala i la bola a la posició inicial        
        this.pala = new Pala(new Punt((this.canvas.width-60)/2,this.canvas.height-15),60,4, this.key, this.canvas.width);
        this.bola = new Bola(new Punt(this.canvas.width/2,this.pala.posicio.y - this.pala.alcada),3);
    }

    updatePunts(){
        let punts = this.puntsBase; 
        for(const totxo of this.mur.totxos){
            if(totxo.tocat){
                punts += totxo.punts;
            }
        }
        this.dis.setPunts(punts);
        
    }   
    // Un adicional per fer guanyar al jugador una vida extra quan destrueix un totxo vermell
    getVidaExtra(){
        return this.mur.comprovaVidaExtra();
    }  
    
    guanya(){
        return this.mur.totxos.every(totxo => totxo.tocat);
    }
    update(){
        this.pala.update();
        this.draw();
        return this.bola.update(this.canvas, this.pala, this.mur);
    }
}