/*
* APLICACIÓ
*/

//VARIABLES GLOBALS
let nivell = null;  //Per saber a quin nivell estem jugant (quin nivell tria lusuari).
let jugant = false;
let nom = null; 
let dis;
let joc = null;       //Partida actual (null si encara no se n'ha jugat cap)
let numPartida = 0;   //Identifica cada partida, per ignorar els temporitzadors de les anteriors
// Variables de SONS    
var so_inici = new Audio("sons/so_fons_inici.mp3");
var so_partida = new Audio("sons/so_fons_partida.mp3");
var so_xoc = new Audio("sons/so_xoc.mp3");
var so_xoc_totxo = new Audio("sons/so_xoc_totxo.mp3");
var so_3_2_1_go = new Audio("sons/so_3_2_1_go.mp3");
var so_perdVida = new Audio("sons/so_perdre_vida.mp3");
var so_gameover = new Audio("sons/so_gameover.mp3");
var so_click = new Audio("sons/so_click.mp3");
var so_victoria = new Audio("sons/so_victoria.mp3");

// Estat global per saber si el so està actiu o mut (true = actiu)
var soActiu = true;

so_inici.loop = true; // fer que el so de l'inici estigui en bucle
so_partida.loop = true;
so_inici.volume = 0.3 // baixar el so
so_partida.volume = 0.2; // baixar el so de fons de la partida
so_click.volume = 0.3; // volum per als clics dels botons del menú

//------------INICIALITZACIÓ DE LA PÀGINA i CONTROL DE BOTONS----------------
$(document).ready(function() {
    let myCanvas = document.getElementById("joc");
    let ctx = myCanvas.getContext("2d");
    dis = new Display();
    //Al inici del programa mostrem els records guardats al navegador, si n'hi ha
    document.getElementById("topList").innerHTML = dis.top5.length > 0 ? dis.escriuTop() : "Sense Registres";
    canviaMusicaDeFons("inici");

    //CONTROL DE BOTONS 
    //Botons de Nivell
    $(".btnNivell button").click(function () {
        if (soActiu) { so_click.currentTime = 0; so_click.play().catch(() => {}); }
        //Guardem el nivell seleccionat a la variable global
        nivell = $(this).data("nvll");
        nvllBtnColor();   
        //Si hi havia un avís, l'actualitzem
        $("label[for=btnNivell]").css("color","");
        if ($("#avisInici").text() !== "") { nom = $("#nomJugador").val(); mostraAvis(); }
    });

    //Botó Jugar
    $("#btnJugar").click(function () {
        if (soActiu) { so_click.currentTime = 0; so_click.play().catch(() => {}); }
        //Registrem el nom que ha inroduit l'usuari
        nom = document.getElementById("nomJugador").value;
        if(!nom=="" && nivell!=null){ nouJoc(myCanvas,ctx,nivell,dis,nom) }
        //Si l'usuari no ha introduit nom o seleccionat nivell, li indiquem el requeriment
        if(nom===""){$("label[for=nomJugador]").css("color","#ff2727");}
        else{$("label[for=nomJugador]").css("color","#c9d7e6;");}
        if(nivell==null){$("label[for=btnNivell]").css("color"," #ff2727");}
        else{$("label[for=btnNivell]").css("color","#c9d7e6;");}
        mostraAvis();
    });

    //Botó Enrere, per tornar al menú
    $(".btn-enrere").click(function () {
        if (soActiu) { so_click.currentTime = 0; so_click.play().catch(() => {}); }
        jugant=false;
        mostrarMenu();
        joc.clearCanvas();
    });

    //Botó Reiniciar, per reiniciar totes les dades
    $(".btn-eliminar").click(function () {
        if (soActiu) { so_click.currentTime = 0; so_click.play().catch(() => {}); }
        jugant = false;
        dis.borrarTop();
        mostrarMenu();
        if (joc) { joc.clearCanvas(); }
    });

    // Botó per activar/desactivar so (mutar / desmutar) — canvia icona SoOn/SoOff
    if (soActiu) { $(".btn-turnSo").css("background-image", "url(images/SoOn.jpg)"); } 
    else { $(".btn-turnSo").css("background-image", "url(images/SoOff.jpg)");}
    $(".btn-turnSo").click(function () {
        // Invertim l'estat i actualitzem la icona
        soActiu = !soActiu;
        if (!soActiu) {
            // Mut: aturem la música de fons immediatament
            stopBackgroundMusic();
            $(".btn-turnSo").css("background-image", "url(images/SoOff.jpg)");
        } else {
            // Desmut: canvia la icona i intenta reproduir la música corresponent
            $(".btn-turnSo").css("background-image", "url(images/SoOn.jpg)");
            canviaMusicaDeFons(jugant ? "partida" : "inici");
            // reproduir un so de confirmació si és permès
            if (soActiu) { so_click.currentTime = 0; so_click.play().catch(() => {}); }
        }
    });

    //Pantalles tàctils: la pala segueix el dit
    $("#joc").on("pointerdown pointermove", function (e) {
        if (!jugant || !joc || e.pointerType === "mouse") { return; }
        const marc = myCanvas.getBoundingClientRect();
        joc.pala.centraA((e.clientX - marc.left) * myCanvas.width / marc.width);
    });

    // Botó Següent Nivell (apareix quan guanyes una partida, per passar al següent nivell)
    $("#seguentNivell").click(function () {
    if (soActiu) { so_click.currentTime = 0; so_click.play().catch(() => {}); }
    if (nivell < 3) {
        nivell++;
        nvllBtnColor();
        nouJoc(myCanvas,ctx,nivell,dis,nom, dis.getPunts());   // per mantenir els punts acumulats
        $("#fiJoc").css("display", "none");
    }
    });

});

//-----------------------------------------RECURSIVITAT de JOC----------------------------------------
//El joc avança sempre 60 passos per segon, perquè la velocitat no depengui dels Hz de la pantalla
const DURADA_PAS = 1000 / 60;
let tempsAnterior = null;   //Moment de l'últim fotograma (null si el joc acaba de començar o de reprendre's)
let tempsPendent = 0;       //Temps que encara no s'ha convertit en passos

function animacio(ara = performance.now()) {
    let transcorregut = tempsAnterior === null ? DURADA_PAS : ara - tempsAnterior;
    //A 60 Hz fem exactament un pas per fotograma, encara que el temps variï una mica
    if (Math.abs(transcorregut - DURADA_PAS) < 2) { transcorregut = DURADA_PAS; }
    tempsAnterior = ara;
    tempsPendent += Math.min(transcorregut, 100);   //Si la pestanya ha estat amagada, no recuperem tot el temps
    while (tempsPendent >= DURADA_PAS - 0.001) {
        tempsPendent -= DURADA_PAS;
        if (!pasJoc()) {
            tempsAnterior = null;
            tempsPendent = 0;
            return;
        }
    }
    requestAnimationFrame(animacio);
}

//Fa un pas del joc. Retorna true si la partida continua
function pasJoc() {
    if(jugant!==true){ return false; }
    if (joc.update()) { //Si la bola toca el terra
        joc.PerdVida(); //La bola i la pala tornan al lloc inicial
        dis.perdVida(); //REstem la viad a la variable del display
        document.getElementById("vides").src = "images/Vida" + dis.getVides() + ".png"; //Es treu una vida a l'imatge
        if (dis.getVides() === 0) { acabarJoc(); }
        else {
            if (soActiu) { so_perdVida.play(); } // suena el so de perdre vida
            const partida = numPartida;
            setTimeout(() => { if (partida === numPartida) { requestAnimationFrame(animacio); } }, 2000);
            tempsEnrere(3);                
        }
        return false;
    }
    if (joc.guanya()) {
        acabarJoc();
        return false;
    }
    //Si la bola no ha tocat el terra
    // Comprovar si hi ha vides extra obtingudes
    let vidaExtra = joc.getVidaExtra();
    if (vidaExtra > 0 && dis.getVides() < 3) {
        dis.guanyarVida();
        document.getElementById("vides").src = "images/Vida" + dis.getVides() + ".png";
    }
    joc.updatePunts();
    $("#puntuacio").text("Punts: " + dis.getPunts());
    return true;
}


//-----------------------------------INICI i FINAL de PARTIDA (JOC)-------------------------------------
//Inicia la classe joc de nou,
function nouJoc(myCanvas,ctx,nivell,dis,name, puntsAcumulats = 0){
    jugant = true;
    numPartida++;
    tempsAnterior = null;
    tempsPendent = 0;
    const partida = numPartida;
    joc = new Joc(myCanvas,ctx,nivell,dis, puntsAcumulats);   // per mantenir els punts acumulats
    dis.iniciPartida(name, puntsAcumulats);
    mostrarJoc();
    joc.inicialitza();
    tempsEnrere(3);
    setTimeout(() => {
        if (partida === numPartida) { animacio(); }
    },1500);    
}

//Quan s'acaba el joc (guanyat o perdut)
function acabarJoc(){
    stopBackgroundMusic();
    if (soActiu) { 
        if (joc.guanya()) {
            so_victoria.play(); // inicia el so de Victoria
        } else {
            so_gameover.play(); // inicia el so de Game Over
        }
    }
    document.getElementById("textJoc").innerHTML = joc.guanya() ? "Has Guanyat!" : "Game Over";
    document.getElementById("seguentNivell").style.display = joc.guanya() && nivell < 3 ? "inline" : "none";
    document.getElementById("puntsFinal").innerHTML = ("Puntuació Total: " + dis.getPunts());
    $("#fiJoc").css("display", "block");
    joc.clearCanvas();
    document.getElementById("barraJoc").style.visibility = "hidden";
}

//-----------------------------------CANVIAR DIFERENTS 'PANTALLES'-------------------------------------
 //Cambiem la visualització de 'pantallaInici' a 'pantallaJoc'
function mostrarJoc() {
    //Reset de variables i estats per a una nova partida
    $("#pantallaJoc").css("display", "flex");
    $("#joc").css("display", "block");
    $("#barraJoc").css("display", "flex");
    $("#contador").css("display", "inline");
    $(".btn-enrere").css("display", "inline");
    $("#lateral").css("display", "");
    $("#puntuacio").text("Punts: " + dis.getPunts());
    document.getElementById("vides").src = "images/Vida3.png";
    document.getElementById("barraJoc").style.visibility = "visible";
    document.body.style.backgroundImage = "url(images/fons_joc.jpg)";
    canviaMusicaDeFons("partida");
    // Amaguem elements d'Inici
    $("#pantallaInici").css("display", "none");
}

//Cambiem la visualització de 'pantallaJoc' a 'pantallaInici'
function mostrarMenu() {
    //Reset de variables i estats per a una nova partida
    nivell=null;
    document.querySelector("#nomJugador").value = "";
    $("#nomJugador").css("border","1px solid #d0d3d169");
    nvllBtnColor();
    // Amaguem elements de la partida
    $("#joc").css("display", "none");
    $("#fiJoc").css("display", "none");
    $("#contador").css("display", "none");
    $("#barraJoc").css("display", "none");
    $("#lateral").css("display", "none");
    $(".btn-enrere").css("display", "none");
    // Mostrem elements d'Inici
    $("#pantallaInici").css("display", "flex");
    document.body.style.backgroundImage = "url(images/fons_inici2.jpg)";
    document.getElementById("topList").innerHTML = dis.actualitzaTop();
    canviaMusicaDeFons("inici");
}

//Mostra TEMPS ENRERE (quan perds una vida i al iniciar el joc)
function tempsEnrere(segons){
    if(segons>=0){
        // Reproduir el so al principi del compte enrere
        if(segons===3 && soActiu){
            so_3_2_1_go.currentTime = 0;
            so_3_2_1_go.play().catch(() => {});
        }
        // Compte enrere visual: 3, 2, 1, GO!
        $("#contador").css("display", "block");
        if(segons===0){document.getElementById("contador").innerHTML = "GO!";}
        else{document.getElementById("contador").innerHTML = segons;}
        const partida = numPartida;
        setTimeout(() => { if (partida === numPartida) { tempsEnrere(segons-1); } },500);
    }
    else{
        $("#contador").css("display", "none");
    }
}

//Avisa l'usuari del que li falta per poder jugar (nom, nivell o tots dos)
function mostraAvis(){
    let avis = "";
    if (nom === "" && nivell == null) { avis = "Escriu el teu nom i tria un nivell."; }
    else if (nom === "") { avis = "Escriu el teu nom."; }
    else if (nivell == null) { avis = "Tria un nivell per començar."; }
    $("#avisInici").text(avis);
}

//Funció Ajuda per regular el format dels botons Nivell en Selecció 
function nvllBtnColor(){
    $("#nvll1").css("background-color","#ade0b3;");
    $("#nvll2").css("background-color","#e0ddad;");
    $("#nvll3").css("background-color","#e0b0ad;");
    $(".btnNivell button").css("border","none");    
    $("#nvll"+nivell).css("border","3px solid #ffffffed");    
    switch(nivell){
        case 1: $("#nvll1").css("background-color","#09981a"); break;
        case 2: $("#nvll2").css("background-color","#d1c51d"); break;
        case 3: $("#nvll3").css("background-color","#d43429"); break;
    } 
}

//------------------------------FUNCIONAMENT SONS--------------------------------------------------------
// Atura qualsevol música de fons activa (menú o partida).
function stopBackgroundMusic() {
    so_inici.pause();
    so_partida.pause();
}
// Canvia la música de fons segons la pantalla actual.
// - "inici" o "menu" reprodueix el so d'inici.
// - "partida" reprodueix el so de la partida.
function canviaMusicaDeFons(mode) {
    // Parem la música de fons actual abans de canviar
    so_inici.pause();
    so_partida.pause();
    // Si l'usuari ha desactivat el so, no iniciem cap reproducció
    if (!soActiu) { return; }
    if (mode === "inici" || mode === "menu") {
        // Reiniciem el track d'inici i el reproduïm.
        so_inici.currentTime = 0;
        let playPromise = so_inici.play();
        if (playPromise !== undefined) {
            // Anul·lem la reproduccio autimatica si el navegador ho bloqueja, i esperem a que l'usuari interactui per iniciar el so.
            playPromise.catch(() => {
                $(document).one("click touchstart keydown", function () {
                    so_inici.play().catch(() => {});
                });
            });
        }
    } else if (mode === "partida") {
        // Reiniciem el track de la partida i el reproduïm.
        so_partida.currentTime = 0;
        let playPromise = so_partida.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                $(document).one("click touchstart keydown", function () {
                    so_partida.play().catch(() => {});
                });
            });
        }
    }
}