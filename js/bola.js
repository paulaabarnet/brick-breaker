class Bola {
    constructor(puntPosicio, radi) {
        this.radi = radi;
        this.posicio = puntPosicio;
        this.vx = 1;
        this.vy = -1;
        this.color = "#fff";
      
    };

    draw(ctx) {
        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.arc(this.posicio.x, this.posicio.y, this.radi, 0, 2 * Math.PI);
        ctx.fill();
        ctx.closePath();
    }
    mou(x,y){
        this.posicio.x += x;
        this.posicio.y += y;
    }
    update(canvas, pala, mur){

        let puntActual = this.posicio;
        let puntSeguent= new Punt(this.posicio.x + this.vx,
                            this.posicio.y + this.vy);
        let trajectoria= new Segment(puntActual, puntSeguent);
        let exces;
        let xoc = false;
        

        //Xoc amb els laterals del canvas
        //Xoc lateral superior
        if(trajectoria.puntB.y - this.radi < 0){
            exces= (trajectoria.puntB.y - this.radi)/this.vy;
            this.posicio.x = trajectoria.puntB.x - exces*this.vx;
            this.posicio.y = this.radi;
            xoc = true;
            this.vy = -this.vy;
            if (typeof soActiu === 'undefined' || soActiu) { so_xoc.play(); } // inicia el so de xoc amb el lateral superior
        }
        //Xoc lateral dret
        if(trajectoria.puntB.x + this.radi > canvas.width){
            exces= (trajectoria.puntB.x + this.radi - canvas.width)/this.vx;
            this.posicio.y = trajectoria.puntB.y - exces*this.vy;
            this.posicio.x = canvas.width - this.radi;
            xoc = true;
            this.vx = -this.vx;
            if (typeof soActiu === 'undefined' || soActiu) { so_xoc.play(); } // inicia el so de xoc amb el lateral
        }
        //Xoc lateral esquerra
        if(trajectoria.puntB.x - this.radi < 0){
            exces= (trajectoria.puntB.x - this.radi)/this.vx;
            this.posicio.y = trajectoria.puntB.y - exces*this.vy;
            this.posicio.x = this.radi;
            xoc = true;
            this.vx = -this.vx;
            if (typeof soActiu === 'undefined' || soActiu) { so_xoc.play(); } // inicia el so de xoc amb el lateral
        }
        //Xoc lateral inferior
        if(trajectoria.puntB.y + this.radi > canvas.height){
            exces= (trajectoria.puntB.y + this.radi - canvas.height)/this.vy;
            this.posicio.x = trajectoria.puntB.x - exces*this.vx;
            this.posicio.y = canvas.height - this.radi;
            xoc = true;
            this.vy = -this.vy;
            return true;
        }
        //Xoc amb la pala
        if(this.interseccioSegmentRectangle(trajectoria, pala)){
            if (typeof soActiu === 'undefined' || soActiu) { so_xoc.play(); } // inicia el so de xoc amb la pala
            let interseccio = this.interseccioSegmentRectangle(trajectoria, pala);
            xoc = true;
            if (interseccio.vora === "superior"){
                this.posicio.x = interseccio.pI.x;
                this.posicio.y = pala.posicio.y - this.radi;
                this.vy = -this.vy;
            } else if (interseccio.vora === "inferior"){
                this.posicio.x = interseccio.pI.x;
                this.posicio.y = pala.posicio.y + pala.alcada + this.radi;
                this.vy = -this.vy;
            } else if (interseccio.vora === "esquerra"){
                this.posicio.x = pala.posicio.x - this.radi;
                this.posicio.y = interseccio.pI.y;
                this.vx = -this.vx;
            } else {
                this.posicio.x = pala.posicio.x + pala.amplada + this.radi;
                this.posicio.y = interseccio.pI.y;
                this.vx = -this.vx;
            }
        }

        //Xoc amb els totxos del mur
        for (let i = 0; i < mur.totxos.length; i++){
            let totxo = mur.totxos[i];
            if (this.interseccioSegmentRectangle(trajectoria, totxo)){
                if(this.interseccioSegmentRectangle(trajectoria, totxo) && !totxo.tocat){
                    if (typeof soActiu === 'undefined' || soActiu) {
                        so_xoc_totxo.pause(); // atura el so actual, si encara està sonant
                        so_xoc_totxo.currentTime = 0; // torna el so a l'inici
                        so_xoc_totxo.play(); // inicia el so de xoc amb el totxo
                    }
                    let interseccio = this.interseccioSegmentRectangle(trajectoria, totxo);
                    xoc = true;
                    if (interseccio.vora === "superior"){
                        this.posicio.x = interseccio.pI.x;
                        this.posicio.y = totxo.posicio.y - this.radi;
                        this.vy = -this.vy;
                        totxo.tocat = true;
                    } else if (interseccio.vora === "inferior"){
                        this.posicio.x = interseccio.pI.x;
                        this.posicio.y = totxo.posicio.y + totxo.alcada + this.radi;
                        this.vy = -this.vy;
                        totxo.tocat = true;
                    } else if (interseccio.vora === "esquerra"){
                        this.posicio.x = totxo.posicio.x - this.radi;
                        this.posicio.y = interseccio.pI.y;
                        this.vx = -this.vx;
                        totxo.tocat = true;
                    } else {
                        this.posicio.x = totxo.posicio.x + totxo.amplada + this.radi;
                        this.posicio.y = interseccio.pI.y;
                        this.vx = -this.vx;
                        totxo.tocat = true;
                    }
                    totxo.visible = false;
                }
            }
        }
        //Utilitzem el mètode INTERSECCIOSEGMENTRECTANGLE
        

        if (!xoc){
            this.posicio.x = trajectoria.puntB.x;
            this.posicio.y = trajectoria.puntB.y;
        }     
        
    }

    interseccioSegmentRectangle(segment, rectangle){

       //1r REVISAR SI EXISTEIX UN PUNT D'INTERSECCIÓ EN UN DELS 4 SEGMENTS
       //SI EXISTEIX, QUIN ÉS AQUEST PUNT
       //si hi ha més d'un, el més ajustat
       let puntI;
       let distanciaI;
       let puntIMin;
       let distanciaIMin = Infinity;
       let voraI;

       //calcular punt d'intersecció amb les 4 vores del rectangle
       //necessitem coneixer els 4 segments del rectangle
       //vora superior
       let segmentVoraSuperior = new  Segment(rectangle.posicio,
           new Punt(rectangle.posicio.x + rectangle.amplada, rectangle.posicio.y));
       //vora inferior
        let segmentVoraInferior = new Segment(new Punt(rectangle.posicio.x, rectangle.posicio.y + rectangle.alcada),
            new Punt(rectangle.posicio.x + rectangle.amplada, rectangle.posicio.y + rectangle.alcada));
       //vora esquerra
       let segmentVoraEsquerra = new Segment(new Punt(rectangle.posicio.x, rectangle.posicio.y),
           new Punt(rectangle.posicio.x, rectangle.posicio.y + rectangle.alcada));
       //vora dreta
       let segmentVoraDreta = new Segment(new Punt(rectangle.posicio.x + rectangle.amplada, rectangle.posicio.y),
           new Punt(rectangle.posicio.x + rectangle.amplada, rectangle.posicio.y + rectangle.alcada));

       //2n REVISAR SI EXISTEIX UN PUNT D'INTERSECCIÓ EN UN DELS 4 SEGMENTS
       //SI EXISTEIX, QUIN ÉS AQUEST PUNT
       //si hi ha més d'n, el més ajustat
    
       //vora superior
       puntI = segment.puntInterseccio(segmentVoraSuperior);
       if (puntI){
           //distancia entre dos punts, el punt inicial del segment i el punt d'intersecció
           distanciaI = Punt.distanciaDosPunts(segment.puntA,puntI);
           if (distanciaI < distanciaIMin){
               distanciaIMin = distanciaI;
               puntIMin = puntI;
               voraI = "superior";
           }
       }
       //vora inferior
       puntI = segment.puntInterseccio(segmentVoraInferior);
       if (puntI){
           //distancia entre dos punts, el punt inicial del segment i el punt d'intersecció
           distanciaI = Punt.distanciaDosPunts(segment.puntA,puntI);
           if (distanciaI < distanciaIMin){
               distanciaIMin = distanciaI;
               puntIMin = puntI;
               voraI = "inferior";
           }
       }
       //vora esquerra
         puntI = segment.puntInterseccio(segmentVoraEsquerra);
        if (puntI){
                //distancia entre dos punts, el punt inicial del segment i el punt d'intersecció
            distanciaI = Punt.distanciaDosPunts(segment.puntA,puntI);
            if (distanciaI < distanciaIMin){
                distanciaIMin = distanciaI;
                puntIMin = puntI;
                voraI = "esquerra";
            }
        }
      
       //vora dreta
        puntI = segment.puntInterseccio(segmentVoraDreta);
        if (puntI){
            distanciaI = Punt.distanciaDosPunts(segment.puntA,puntI);
            if (distanciaI < distanciaIMin){
                distanciaIMin = distanciaI;
                puntIMin = puntI;
                voraI = "dreta";
            }
        }

       //Retorna la vora on s'ha produït la col·lisió, i el punt (x,y)
       if(voraI){
           return {pI: puntIMin, vora: voraI};
       }
    }

    distancia = function(p1,p2){
        return Math.sqrt((p2.x-p1.x)*(p2.x-p1.x)+(p2.y-p1.y)*(p2.y-p1.y));
    }
}

