class Display{
    constructor(){
        this.nom = null;
        this.punts = null;
        this.vida= null;
        this.top5 = this.carregaTop();
    }

    iniciPartida(nom, punts){
        this.nom = nom;
        this.vida = 3;
        this.punts = punts;
    }  

    getVides(){ return this.vida; }
    getPunts(){ return this.punts; }
    setPunts(points){ this.punts = points; }
    perdVida(){ this.vida--; }
    guanyarVida(){ 
        if(this.vida < 3) { 
            this.vida++; 
        } 
    }
    
    //----------Gestió TOP 5----------
    borrarTop(){ 
        this.top5 = []; 
        this.guardaTop();
    }

    //Llegeix el top 5 guardat al navegador (localStorage)
    carregaTop(){
        try {
            let guardat = JSON.parse(localStorage.getItem("top5"));
            return Array.isArray(guardat) ? guardat : [];
        } catch (e) {
            return [];
        }
    }

    //Guarda el top 5 al navegador perquè no es perdi en recarregar la pàgina
    guardaTop(){
        try {
            localStorage.setItem("top5", JSON.stringify(this.top5));
        } catch (e) {
            // Si el navegador no permet guardar dades, el top 5 només dura mentre la pàgina és oberta
        }
    }
    
    //Actualitza el top 5 de records de partides i mostre la llista al menú
    actualitzaTop(){
        if(this.top5.length === 0 && this.nom == null){
            return "Sense Registres";
        }
        else{
            let nouRec ={name:this.nom, points:this.punts};
            this.top5.push(nouRec);
            this.sortByPoints(this.top5);
            this.top5 = this.top5.slice(0, 5);
            this.guardaTop();
            this.nom = null;
            this.punts = null;
            nouRec = null;
            return (this.escriuTop());   
        }
    }
    //Ordena un array (llista de top 5) segons els punts de cada partida feta, de més a menys.
    sortByPoints(arr){
        arr.sort((a, b) => b.points - a.points);
    }

    escriuTop(){
        let ol = "<ol>";
        for (let i = 0; i < this.top5.length && i < 5; i++) {
            ol += "<li>" + this.top5[i].name + " - " + this.top5[i].points + "</li>";
        }
        ol += "</ol>";
        return ol;
    }
}