import { getLocalCloudConfig } from "../shared/local-cloud";
import { createImpostorController, renderImpostorSettings } from "../features/impostor/controller";
import { maxImpostors } from "../features/impostor/domain/ballot";
import { unmountGameScreen } from "../shared/mount-game-screen";
import { renderWhoSetup } from "../features/who-am-i/mount-who-screen";
import { createWhoController } from "../features/who-am-i/controller";
import { createTimedGameController, renderTimedSetup } from "../features/timed-turns/controller";
import { cleanWord, normalizeWord, validCategoryName } from "../shared/words/normalization";

"use strict";
const bank={
"Personajes":{icon:"🎭",easy:["Batman","Spider-Man","Shrek","Bob Esponja","Mario","Pikachu","Darth Vader","Harry Potter","Elsa","Superman","Hulk","Homero Simpson"],hard:["Gandalf","Severus Snape","Wanda Maximoff","Saitama","Merlina Addams","Indiana Jones","Loki","Jack Sparrow","Optimus Prime","Dobby","Gollum","Mulan"]},
"Fútbol":{icon:"⚽",easy:["Lionel Messi","Cristiano Ronaldo","Neymar","Kylian Mbappé","Keylor Navas","Real Madrid","Saprissa","Barcelona","Balón de fútbol","Portero","Árbitro","Penal"],hard:["Luka Modrić","Jude Bellingham","Ronaldinho","Zinedine Zidane","Hugo Sánchez","Andrés Iniesta","Iker Casillas","Xavi Hernández","Diego Maradona","Paulo Wanchope","Claudio Ranieri","Carlo Ancelotti"]},
"Videojuegos":{icon:"🎮",easy:["Minecraft","Fortnite","Sonic","Mario Kart","Pac-Man","PlayStation","Tetris","Roblox","FIFA","Zelda","God of War","GTA"],hard:["Arthur Morgan","Kratos","Aloy","Ellie","Joel Miller","Solid Snake","Cloud Strife","Geralt de Rivia","Crash Bandicoot","Lara Croft","Nathan Drake","Master Chief"]},
"Películas y series":{icon:"🎬",easy:["Titanic","Jurassic Park","Los Simpson","Toy Story","Frozen","Avengers","El Rey León","Star Wars","Shrek","Coco","Mi pobre angelito","Cars"],hard:["The Office","Breaking Bad","Interstellar","The Last of Us","Volver al futuro","El Señor de los Anillos","Gladiador","El origen","WALL-E","Monsters Inc.","Better Call Saul","Dark"]},
"Animales":{icon:"🐾",easy:["Perro","Gato","León","Elefante","Jirafa","Mono","Tortuga","Delfín","Tiburón","Pingüino","Caballo","Cocodrilo"],hard:["Ocelote","Axolote","Tapir","Ornitorrinco","Capibara","Suricata","Narval","Pangolín","Quetzal","Perezoso","Tucán","Mantis religiosa"]},
"Famosos":{icon:"⭐",easy:["Taylor Swift","Shakira","Bad Bunny","Michael Jackson","Dwayne Johnson","Ariana Grande","Bruno Mars","Elon Musk","Albert Einstein","Billie Eilish","Beyoncé","Karol G"],hard:["Pedro Pascal","Cillian Murphy","Emma Stone","Zendaya","Morgan Freeman","Juan Luis Guerra","Ed Sheeran","Freddie Mercury","Leonardo DiCaprio","Keanu Reeves","Gordon Ramsay","Guillermo del Toro"]},
"Objetos":{icon:"💡",easy:["Teléfono","Paraguas","Cepillo de dientes","Cuchara","Mochila","Reloj","Gafas","Silla","Guitarra","Pelota","Cámara","Linterna"],hard:["Brújula","Telescopio","Destornillador","Sacacorchos","Tocadiscos","Microscopio","Proyector","Balanza","Catalejo","Grúa","Termómetro","Caleidoscopio"]},
"Costa Rica":{icon:"🇨🇷",easy:["Gallo pinto","Guaria morada","Volcán Poás","Carreta típica","Casado","Pura vida","Tamal","Café","Marimba","Playa","Saprissa","La Sele"],hard:["Cerro Chirripó","Isla del Coco","Braulio Carrillo","Juan Santamaría","Teatro Nacional","Chifrijo","Olla de carne","Volcán Irazú","Río Celeste","Parque Manuel Antonio","Puntarenas","Esferas de piedra"]}
};
const extraCategories={"Comidas":{"icon":"🍕","easy":["Pizza","Hamburguesa","Tacos","Sushi","Espaguetis","Papas fritas","Helado","Pollo frito","Hot dog","Ensalada","Arroz con pollo","Chocolate"],"hard":["Lasaña","Ramen","Falafel","Ceviche","Paella","Croissant","Gnocchi","Hummus","Empanada argentina","Tiramisú","Risotto","Fondue"]},"Bebidas":{"icon":"🥤","easy":["Agua","Café","Té","Jugo de naranja","Leche","Limonada","Batido de fresa","Chocolate caliente","Agua de coco","Horchata","Refresco de cola","Té frío"],"hard":["Matcha","Kéfir","Capuchino","Espresso","Agua de tamarindo","Chicha morada","Frappé","Chai latte","Kombucha","Té negro","Granizado","Malteada"]},"Países y ciudades":{"icon":"🌎","easy":["Costa Rica","México","España","Brasil","Francia","Estados Unidos","Japón","Italia","Argentina","París","Nueva York","Madrid"],"hard":["Oslo","Berna","Marruecos","Estambul","Praga","Islandia","Nueva Zelanda","Montevideo","Singapur","Helsinki","Budapest","Múnich"]},"Profesiones":{"icon":"👨‍🚒","easy":["Médico","Bombero","Profesor","Policía","Cocinero","Piloto","Dentista","Fotógrafo","Mecánico","Pintor","Veterinario","Ingeniero"],"hard":["Arqueólogo","Meteorólogo","Arquitecto","Astrónomo","Geólogo","Podólogo","Traductor","Guionista","Sommelier","Notario","Cirujano","Electricista"]},"Deportes":{"icon":"🏀","easy":["Baloncesto","Tenis","Natación","Ciclismo","Boxeo","Béisbol","Voleibol","Golf","Surf","Patinaje","Karate","Atletismo"],"hard":["Esgrima","Pádel","Rugby","Bádminton","Waterpolo","Hockey sobre hielo","Triatlón","Tiro con arco","Halterofilia","Curling","Escalada deportiva","Gimnasia rítmica"]},"Anime y manga":{"icon":"🍥","easy":["Naruto","Goku","Luffy","Pikachu","Sailor Moon","Vegeta","Doraemon","Tanjiro","Ash Ketchum","Sasuke","Sakura","Chihiro"],"hard":["Light Yagami","L Lawliet","Shinji Ikari","Rei Ayanami","Asuka Langley","Johan Liebert","Shinichi Izumi","Levi Ackerman","Satoru Gojo","Killua Zoldyck","Violet Evergarden","Spike Spiegel"]},"Música":{"icon":"🎵","easy":["Guitarra","Piano","Batería","Violín","Micrófono","Trompeta","Rap","Rock","Reguetón","Salsa","Cantante","Acordeón"],"hard":["Bajo eléctrico","Ukelele","Saxofón","Clarinete","Oboe","Metrónomo","Flauta traversa","Jazz","Flamenco","Cumbia","Director de orquesta","Armónica"]},"Acciones":{"icon":"🎯","easy":["Bailar","Correr","Saltar","Dormir","Cantar","Nadar","Llorar","Reír","Cocinar","Leer","Bostezar","Estornudar"],"hard":["Hacer malabares","Patinar","Escalar una montaña","Armar un rompecabezas","Sacar a pasear al perro","Hacer yoga","Coser un botón","Envolver un regalo","Remar","Pescar","Hacer equilibrio","Conducir bajo la lluvia"]},"Tecnología":{"icon":"💻","easy":["Computadora","Celular","Internet","Wi-Fi","Robot","Teclado","Mouse","Audífonos","Impresora","Cargador","Videojuego","Smartwatch"],"hard":["Inteligencia artificial","Código QR","Servidor","Base de datos","Bluetooth","Realidad virtual","Dron","Procesador","Fibra óptica","Impresora 3D","Huella digital","Satélite"]},"Marcas":{"icon":"🏷️","easy":["Nike","Adidas","Apple","Samsung","YouTube","Netflix","Spotify","Google","Nintendo","Coca-Cola","McDonald's","Lego"],"hard":["Xiaomi","Sony","Puma","New Balance","Microsoft","Garmin","GoPro","Duolingo","IKEA","Canon","Dyson","Patagonia"]},"Naturaleza":{"icon":"🌿","easy":["Árbol","Flor","Montaña","Río","Océano","Desierto","Volcán","Arcoíris","Nieve","Lluvia","Bosque","Cascada"],"hard":["Glaciar","Géiser","Arrecife de coral","Aurora boreal","Tundra","Manglar","Estalactita","Cañón","Duna","Eclipse solar","Fósil","Sequoia"]},"Transporte":{"icon":"🚗","easy":["Carro","Bus","Avión","Tren","Bicicleta","Motocicleta","Barco","Helicóptero","Taxi","Ambulancia","Camión","Patineta"],"hard":["Teleférico","Submarino","Tranvía","Monorriel","Transbordador","Globo aerostático","Catamarán","Tractor","Moto acuática","Funicular","Remolque","Caravana"]},"Historia y ciencia":{"icon":"🔬","easy":["Dinosaurio","La Luna","El Sol","Pirámides","Cristóbal Colón","Albert Einstein","Gravedad","Esqueleto","Tierra","Fuego","Electricidad","ADN"],"hard":["Marie Curie","Isaac Newton","Galileo Galilei","Leonardo da Vinci","Cleopatra","Nikola Tesla","Fórmula química","Revolución Industrial","Antiguo Egipto","Telescopio espacial","Átomo","Placas tectónicas"]},"Disney y animación":{"icon":"🏰","easy":["Mickey Mouse","Minnie Mouse","Goofy","Pato Donald","Simba","Ariel","Aladdín","Olaf","Woody","Buzz Lightyear","Nemo","Stitch"],"hard":["Mushu","Ratatouille","Edna Moda","Moana","Baymax","Miguel Rivera","Sully","Mike Wazowski","Rapunzel","Hércules","Pocahontas","Yzma"]},"Ropa y accesorios":{"icon":"👕","easy":["Camiseta","Pantalón","Sombrero","Medias","Zapatos","Chaqueta","Vestido","Cinturón","Gorra","Guantes","Pijama","Sandalias"],"hard":["Boina","Gabardina","Corbatín","Overol","Poncho","Impermeable","Tirantes","Mocasines","Kimono","Pasamontañas","Diadema","Broche"]},"Fiestas y celebraciones":{"icon":"🎉","easy":["Cumpleaños","Navidad","Año Nuevo","Halloween","Boda","Regalo","Pastel","Globo","Piñata","Disfraz","Confeti","Fuegos artificiales"],"hard":["Carnaval","Graduación","Despedida de soltero","Día de Muertos","Semana Santa","Festival de luces","Quinceaños","Nochebuena","Intercambio de regalos","Brindis","Posada","Fiesta de disfraces"]}};
const extraWords={"Personajes":{"easy":["Scooby-Doo","Snoopy","Peppa Pig","El Grinch","Hello Kitty","Garfield","Capitán América","Iron Man","Minions","Chucky","Winnie the Pooh","Gru"],"hard":["Sherlock Holmes","Katniss Everdeen","Hermione Granger","Tony Stark","Doctor Strange","Deadpool","Neo","Thanos","Harley Quinn","Peter Pan","Coraline","Wednesday Addams"]},"Fútbol":{"easy":["Sergio Ramos","Vinícius Júnior","Erling Haaland","Mohamed Salah","Luis Suárez","Marcelo","PSG","Manchester United","Arsenal","Alajuelense","Herediano","Champions League"],"hard":["Toni Kroos","Federico Valverde","Rodrygo","Thibaut Courtois","Andrea Pirlo","Javier Zanetti","Didier Drogba","Andriy Shevchenko","Bryan Ruiz","Celso Borges","Christian Bolaños","Walter Centeno"]},"Videojuegos":{"easy":["Super Smash Bros.","Among Us","Rocket League","Animal Crossing","Pokémon","Call of Duty","Red Dead Redemption 2","Gran Turismo","Street Fighter","Mortal Kombat","Donkey Kong","Luigi"],"hard":["Tony Hawk's Underground","Need for Speed Underground 2","Cyberpunk 2077","Horizon Zero Dawn","Shadow of the Colossus","Uncharted","Ghost of Tsushima","Cuphead","Hollow Knight","Celeste","Elden Ring","Portal"]},"Películas y series":{"easy":["Jurassic World","Spider-Man: No Way Home","El Grinch","Kung Fu Panda","Harry Potter y la piedra filosofal","Friends","Stranger Things","Mi villano favorito","Los Increíbles","Encanto","Jumanji","Matilda"],"hard":["The Truman Show","El curioso caso de Benjamin Button","Interestelar","Forrest Gump","Pulp Fiction","Parasite","Whiplash","El caballero oscuro","La La Land","El viaje de Chihiro","The Boys","Lost"]},"Animales":{"easy":["Oso","Lobo","Zorro","Mapache","Rinoceronte","Hipopótamo","Ballena","Pulpo","Medusa","Águila","Loro","Mariposa"],"hard":["Okapi","Armadillo","Caracal","Equidna","Pez payaso","Pez globo","Iguana verde","Saiga","Dugongo","Cangrejo ermitaño","Gavial","Escarabajo rinoceronte"]},"Famosos":{"easy":["Tom Cruise","Will Smith","Rihanna","Justin Bieber","Jennifer Lopez","Adele","Messi","Selena Gomez","Dua Lipa","Eminem","Enrique Iglesias","Ricky Martin"],"hard":["Hans Zimmer","Christopher Nolan","Salma Hayek","Sofia Vergara","Anthony Hopkins","Benedict Cumberbatch","Natalie Portman","Rosalía","Residente","Rubén Blades","Wos","Beret"]},"Objetos":{"easy":["Mesa","Cama","Almohada","Taza","Mochila","Bicicleta","Escoba","Espejo","Ventilador","Candado","Tijeras","Lápiz"],"hard":["Grapadora","Abrelatas","Carretilla","Nivel de burbuja","Engrapadora","Pinza de ropa","Máquina de coser","Rallador","Colador","Sacapuntas","Cinta métrica","Extintor"]},"Costa Rica":{"easy":["Volcán Arenal","Tortuguero","La Fortuna","Monteverde","Manuel Antonio","Puerto Viejo","San José","Cartago","Limón","Guanacaste","Casita típica","Pinto con huevo"],"hard":["Parque Nacional Corcovado","Isla Tortuga","Cerro de la Muerte","Reserva Monteverde","Volcán Turrialba","San Vito","Basílica de los Ángeles","Cimarrona","Boyero","Mascarada","Cajeta","Torrejas"]}};
Object.assign(bank,extraCategories);
for(const [category,extra] of Object.entries(extraWords)){
  for(const level of ["easy","hard"])bank[category][level].push(...extra[level]);
}
for(const category of Object.values(bank)){
  const seen=new Set();
  for(const level of ["easy","hard"])category[level]=category[level].filter(word=>{
    const normalized=word.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    if(seen.has(normalized))return false;
    seen.add(normalized);return true;
  });
}
const baseBank=JSON.parse(JSON.stringify(bank));
const CUSTOM_WORDS_KEY="quien-soy-custom-words-v1";
function existingWordCategories(value){
  const key=normalizeWord(value);if(!key)return [];
  return Object.entries(bank).filter(([,group])=>[...group.easy,...group.hard].some(word=>normalizeWord(word)===key)).map(([category])=>category);
}
const CUSTOM_CATEGORIES_KEY="quien-soy-custom-categories-v1";
const customCategoryIcons=["🧩","🎭","🎮","⚽","🎬","🎵","🌎","⭐","🍕","🐾","💡","📚"];
function findCategory(value){
  const key=normalizeWord(value);
  return Object.keys(bank).find(category=>normalizeWord(category)===key)||null;
}
function registerCategory(name,icon){
  Object.defineProperty(bank,name,{value:{icon,easy:[],hard:[]},enumerable:true,configurable:true,writable:true});
}
function readCustomCategories(){
  try{
    const saved=JSON.parse(localStorage.getItem(CUSTOM_CATEGORIES_KEY)||"[]");
    if(!Array.isArray(saved))return [];
    const accepted=[];
    for(const item of saved.slice(0,100)){
      if(!item||typeof item.name!=="string")continue;
      const name=cleanWord(item.name);
      if(!validCategoryName(name)||findCategory(name))continue;
      const icon=customCategoryIcons.includes(item.icon)?item.icon:"🧩";
      registerCategory(name,icon);accepted.push({name,icon});
    }
    return accepted;
  }catch(error){return []}
}
let customCategories=readCustomCategories();
function createCustomCategory(value,icon="🧩"){
  const name=cleanWord(value);
  if(!validCategoryName(name))return {ok:false,message:"Escribe un nombre válido de 2 a 36 caracteres."};
  const existing=findCategory(name);
  if(existing)return {ok:false,existing,message:"Esta categoría ya existe: "+existing+"."};
  if(customCategories.length>=100)return {ok:false,message:"Alcanzaste el límite de 100 categorías personalizadas."};
  if(!customCategoryIcons.includes(icon))icon="🧩";
  const next=[...customCategories,{name,icon}];
  try{persistGameData("categories",CUSTOM_CATEGORIES_KEY,next,customCategories)}
  catch(error){return {ok:false,message:"No se pudo guardar la categoría en este navegador."}}
  registerCategory(name,icon);customCategories=next;
  return {ok:true,name,message:"Categoría creada: "+name+"."};
}
function categoryHasWords(category){const group=bank[category];return Boolean(group&&(group.easy.length+group.hard.length)>0)}
function hasPlayableWords(){
  return [...categories].some(category=>{
    const group=bank[category];return group&&(difficulty==="mixed"?group.easy.length+group.hard.length:group[difficulty].length)>0;
  });
}
function readCustomWords(){
  try{
    const saved=JSON.parse(localStorage.getItem(CUSTOM_WORDS_KEY)||"[]");
    if(!Array.isArray(saved))return [];
    const accepted=[];
    for(const item of saved.slice(0,2000)){
      if(!item||typeof item.word!=="string"||!Object.hasOwn(bank,item.category)||!["easy","hard"].includes(item.level))continue;
      const word=cleanWord(item.word);
      if(!word||word.length>80||existingWordCategories(word).length)continue;
      bank[item.category][item.level].push(word);
      accepted.push({word,category:item.category,level:item.level});
    }
    return accepted;
  }catch(error){return []}
}
let customWords=readCustomWords();
function addWordToCategory(value,category,level="easy"){
  const word=cleanWord(value);
  if(!word||word.length>80)return {ok:false,message:"Escribe una palabra o frase válida."};
  if(!Object.hasOwn(bank,category))return {ok:false,message:"Selecciona una categoría para guardar la palabra."};
  if(!["easy","hard"].includes(level))return {ok:false,message:"Selecciona una dificultad válida."};
  const duplicates=existingWordCategories(word);
  if(duplicates.length)return {ok:false,duplicate:true,message:"Esta palabra ya existe en: "+duplicates.join(", ")+"."};
  if(customWords.length>=2000)return {ok:false,message:"Alcanzaste el límite de 2.000 palabras personalizadas."};
  const item={word,category,level};
  const next=[...customWords,item];
  try{persistGameData("words",CUSTOM_WORDS_KEY,next,customWords)}
  catch(error){return {ok:false,message:"No se pudo guardar la palabra en este navegador. Puedes jugarla sin guardarla."}}
  customWords=next;bank[category][level].push(word);
  return {ok:true,message:"Palabra guardada en "+category+" ("+(level==="easy"?"fácil":"difícil")+")."};
}
const app=document.getElementById("app");
let timeLimited=true,attemptLimit=0,bonusSeconds=0,passPenalty=0,recoverEnabled=false,tieEnabled=false,winTarget=0;
let mode="classic", wordSource="random", competition="individual", teamNames=["Equipo 1","Equipo 2"], teamAssignments=[0,1], categories=new Set(["Personajes","Videojuegos","Fútbol","Películas y series"]), names=["Jugador 1","Jugador 2"], duration=60, rounds=3, difficulty="mixed";
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const shuffle=array=>{for(let i=array.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[array[i],array[j]]=[array[j],array[i]];}return array};
const PROFILE_STORAGE_KEY="quien-soy-player-profiles-v1";
const normalizeProfileName=name=>String(name).trim().toLocaleLowerCase("es");
let profileMessage="",editingProfileId=null;
function readProfiles(){
  try{
    const saved=JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY)||"[]");
    if(!Array.isArray(saved))return [];
    const seen=new Set();
    return saved.filter(profile=>{
      if(!profile||typeof profile.id!=="string"||typeof profile.name!=="string"||!profile.name.trim()||profile.name.length>24)return false;
      const key=normalizeProfileName(profile.name);
      if(seen.has(key))return false;
      seen.add(key);return true;
    }).slice(0,100);
  }catch(error){return []}
}
let profiles=readProfiles();
function writeProfiles(next){
  try{
    persistGameData("profiles",PROFILE_STORAGE_KEY,next,profiles);
    profiles=next;return true;
  }catch(error){profileMessage="No se pudieron guardar los perfiles en este navegador.";return false}
}
function initials(name){return name.trim().split(/\s+/).slice(0,2).map(part=>part[0].toUpperCase()).join("")}
function isPlaceholder(name){return !name.trim()||/^Jugador \d+$/i.test(name.trim())}
function savePlayerProfile(index){
  const name=(names[index]||"").trim();
  if(isPlaceholder(name)){profileMessage="Escribe el nombre del jugador antes de guardarlo.";renderSetup();return}
  if(profiles.some(profile=>normalizeProfileName(profile.name)===normalizeProfileName(name))){profileMessage="Ese perfil ya está guardado.";renderSetup();return}
  if(profiles.length>=100){profileMessage="Alcanzaste el límite de 100 perfiles.";renderSetup();return}
  const id=typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random().toString(36).slice(2);
  if(writeProfiles([...profiles,{id,name}]))profileMessage="Perfil guardado: "+name;
  renderSetup();
}
function useProfile(id){
  const profile=profiles.find(item=>item.id===id);if(!profile)return;
  if(names.some(name=>normalizeProfileName(name)===normalizeProfileName(profile.name))){profileMessage=profile.name+" ya está en la partida.";renderSetup();return}
  const index=names.findIndex(isPlaceholder);
  if(index>=0)names[index]=profile.name;
  else if(names.length<12)names.push(profile.name);
  else{profileMessage="La partida admite un máximo de 12 jugadores.";renderSetup();return}
  profileMessage=profile.name+" se agregó a la partida.";renderSetup();
}
function renameProfile(id,name){
  const profile=profiles.find(item=>item.id===id);if(!profile)return;
  name=String(name).trim().slice(0,24);
  if(!name||isPlaceholder(name)){profileMessage="Escribe un nombre válido.";renderSetup();return}
  if(profiles.some(item=>item.id!==id&&normalizeProfileName(item.name)===normalizeProfileName(name))){profileMessage="Ya existe un perfil con ese nombre.";renderSetup();return}
  if(writeProfiles(profiles.map(item=>item.id===id?{...item,name}:item))){
    names=names.map(current=>normalizeProfileName(current)===normalizeProfileName(profile.name)?name:current);
    editingProfileId=null;profileMessage="Perfil actualizado.";
  }
  renderSetup();
}
function removeProfile(id){
  const profile=profiles.find(item=>item.id===id);if(!profile)return;
  if(!confirm("¿Eliminar el perfil de "+profile.name+"?"))return;
  if(writeProfiles(profiles.filter(item=>item.id!==id))){editingProfileId=null;profileMessage="Perfil eliminado. Los jugadores de esta partida no cambian."}
  renderSetup();
}
const teamColors=["#dfff80","#a994ff","#fc8db5","#87d9ff"];
function syncTeamAssignments(){
  teamAssignments.length=names.length;
  const counts=teamNames.map(()=>0);
  for(let i=0;i<names.length;i++){
    const team=teamAssignments[i];
    if(Number.isInteger(team)&&team>=0&&team<teamNames.length)counts[team]++;
    else teamAssignments[i]=null;
  }
  for(let i=0;i<names.length;i++)if(teamAssignments[i]===null){
    const team=counts.indexOf(Math.min(...counts));teamAssignments[i]=team;counts[team]++;
  }
}
function balanceTeams(){
  teamAssignments=names.map((_,index)=>index%teamNames.length);
}
function displayTeamName(index){return teamNames[index]?.trim()||"Equipo "+(index+1)}
function removePlayer(index){
  if(!Number.isInteger(index)||index<0||index>=names.length)return;
  names.splice(index,1);
  teamAssignments.splice(index,1);
  renderSetup();
}
function customWordMode(){return mode==="classic"&&wordSource==="custom"}
const gameGuides={
  who:{
    title:"Cómo jugar ¿Quién soy?",
    intro:"El objetivo es adivinar una palabra, personaje o frase sin ver la respuesta. Cada acierto vale un punto.",
    sections:[
      {title:"1. Configura la partida",steps:[
        ["Elige una modalidad","Clásico para preguntas de sí o no, o En la frente para adivinar varias palabras contrarreloj."],
        ["Selecciona las palabras","Elige categorías y dificultad, o usa palabras personalizadas en Clásico. Puedes escribir una palabra secreta, asignarle categoría y guardarla para futuras partidas."],
        ["Elige participantes y forma de jugar","Agrega de 2 a 12 jugadores. Puedes competir individualmente o crear de 2 a 4 equipos. Los perfiles guardados se pueden reutilizar."],
        ["Define las reglas","Configura la duración, rondas o meta de puntos. Las reglas adicionales son opcionales."]
      ]},
      {title:"2. Modalidad Clásico",steps:[
        ["Prepara la palabra secreta","En cada turno, alguien distinto a quien adivina mira la palabra aleatoria o escribe una personalizada. Pulsa «Ocultar e iniciar turno»."],
        ["Haz preguntas de sí o no","Por ejemplo: ¿Soy una persona? ¿Soy deportista? ¿Soy ficticio? Los demás responden sin decir la palabra."],
        ["Intenta adivinar","Si aciertas, pulsen «¡Adivinó!» y sumas un punto. Si no sabes la respuesta, pueden marcar «Pasar». Si activaste intentos limitados, cada respuesta incorrecta reduce los intentos."],
        ["Revisa el resultado","Al finalizar, se revela la palabra y aparece el marcador. Continúa con el siguiente turno."]
      ]},
      {title:"3. Modalidad En la frente",steps:[
        ["Coloca el teléfono","Gira el celular a horizontal y sosténlo en la frente, con la pantalla hacia los demás, sin mirar. Si la pantalla no gira, activa la rotación automática del celular. En una laptop, mira hacia otro lado."],
        ["Escucha las pistas","Los demás describen la palabra sin decirla directamente. Adivina tantas palabras como puedas."],
        ["Registra los resultados","Inclina la pantalla hacia el techo para acertar y hacia el suelo para pasar. Entre gestos, vuelve a mantener la pantalla perpendicular al suelo. También sirven los botones, deslizar arriba o abajo y las teclas ↑/↓ en computadora."],
        ["Termina el turno","Cuando termine el tiempo o pulses «Finalizar turno», revisa las palabras y pasa al siguiente jugador."]
      ]},
      {title:"4. Juego por equipos",text:"Crea equipos y asigna sus integrantes. Cada equipo tiene un turno por ronda; la persona que adivina va rotando. Los puntos de sus integrantes se acumulan en el marcador del equipo. Los compañeros ayudan con pistas o respuestas de sí/no."},
      {title:"5. Reglas adicionales",items:[
        ["Tiempo limitado","Puedes jugar con temporizador o sin límite. Pausar oculta la palabra y conserva el tiempo."],
        ["Intentos limitados","Define cuántas respuestas incorrectas se permiten por cada palabra."],
        ["Tiempo adicional","Cada acierto puede sumar segundos. En Clásico se guardan para el siguiente turno del jugador o equipo."],
        ["Penalización","Cuando pasas una palabra, se descuentan los puntos configurados. El marcador puede ser negativo."],
        ["Recuperar palabra","Permite volver a intentar una palabra pasada una vez. En Clásico se utiliza el tiempo restante y la penalización no se devuelve."],
        ["Desempate automático","Si hay empate en primer lugar al acabar las rondas, los participantes empatados juegan rondas adicionales."],
        ["Victoria por puntos","En lugar de un número fijo de rondas, gana el primero que alcance la meta configurada."]
      ]},
      {title:"Controles",items:[
        ["Celular","Botones, deslizamiento o inclinación (si el dispositivo permite sensores)."],
        ["Laptop","↑ acierto, ↓ pasar, P pausa o reanudación. También puedes usar el mouse."]
      ]}
    ]
  },
  impostor:{
    title:"Cómo jugar Impostor",
    intro:"Todos los jugadores conocen la misma palabra secreta, excepto uno o varios impostores. El grupo debe descubrirlos; los impostores intentan mezclarse sin ser identificados.",
    sections:[
      {title:"1. Configura la partida",steps:[
        ["Reúne a los jugadores","Se necesitan entre 3 y 12 personas. Usa nombres distintos para identificarlas en las votaciones."],
        ["Elige los impostores","Puedes elegir hasta 3, según la cantidad de jugadores. Los impostores siempre empiezan siendo menos que el grupo."],
        ["Elige la categoría y el tiempo","Selecciona una categoría o usa todas. Configura un tiempo de discusión o juega sin límite. Si activas la pista, el impostor verá la categoría, pero nunca la palabra."]
      ]},
      {title:"2. Reparto secreto de roles",steps:[
        ["Entrega el dispositivo","Cada jugador recibe el celular o se acerca a la laptop mientras los demás miran hacia otro lado."],
        ["Revela tu rol","Pulsa «Ver mi rol». Si eres del grupo, verás la palabra. Si eres impostor, solo verás tu rol y, si está activada, la categoría."],
        ["Oculta el rol","Pulsa «Ocultar y pasar celular» y entrega el dispositivo a la siguiente persona. No reveles lo que viste."]
      ]},
      {title:"3. Pistas y discusión",steps:[
        ["Empieza la persona indicada","Cada jugador dice una pista relacionada con la palabra sin nombrarla. Si eres impostor, escucha e intenta improvisar una pista creíble."],
        ["Escucha y compara","Fíjate en pistas demasiado vagas, repetidas o fuera de contexto. Discute tus sospechas sin revelar directamente la palabra."],
        ["Inicia la votación","Cuando termine el tiempo o el grupo esté listo, pulsa «Comenzar votación». Puedes pausar el temporizador de discusión."]
      ]},
      {title:"4. Votación secreta y expulsión",steps:[
        ["Vota en privado","Cada jugador activo elige a otra persona sospechosa y confirma su voto. No puedes votarte a ti mismo."],
        ["Revisa los resultados","La persona con más votos queda expulsada y se revela si era impostor. Si hay empate, nadie sale y puedes repetir la votación entre los empatados o volver a discutir."],
        ["Continúa si es necesario","Si todavía nadie ha ganado, comienza una nueva ronda de pistas y votaciones. Quienes fueron expulsados ya no votan."]
      ]},
      {title:"5. ¿Cómo se gana?",items:[
        ["Gana el grupo","Cuando expulsa a todos los impostores."],
        ["Ganan los impostores","Cuando quedan tantos impostores como jugadores del grupo, o más."],
        ["Resultado final","La app muestra la palabra secreta y el rol de cada participante. Puedes jugar otra vez con otra palabra y nuevos roles."]
      ]},
      {title:"Ejemplo de una ronda",text:"La palabra es «Pizza». Una persona dice «queso», otra «horno». El impostor, que no conoce la palabra, podría decir «comida». El grupo compara las pistas y vota por quien considera más sospechoso. Eviten pistas demasiado evidentes para no regalarle la palabra al impostor."}
    ]
  }
};
function startConfiguredWhoGame() {
  if (names.length < 2) return { section: "players", message: "Necesitas al menos 2 jugadores para empezar." };
  if (competition === "teams") {
    syncTeamAssignments();
    if (teamNames.some((_, index) => !teamAssignments.includes(index))) {
      return { section: "players", message: "Cada equipo necesita al menos un jugador." };
    }
    const normalized = teamNames.map((_, index) => normalizeProfileName(displayTeamName(index)));
    if (new Set(normalized).size !== normalized.length) {
      return { section: "players", message: "Los equipos deben tener nombres diferentes." };
    }
  }
  if (!customWordMode() && (!categories.size || !hasPlayableWords())) {
    return {
      section: "categories",
      message: categories.size
        ? "Las categorías elegidas no tienen palabras de esta dificultad. Selecciona otra dificultad o categoría."
        : "Elige al menos una categoría con palabras.",
    };
  }
  names = names.map((name, index) => name.trim() || "Jugador " + (index + 1));
  whoController.start();
  return null;
}

function updateWhoSettings(patch) {
  ({ mode, wordSource, competition, duration, rounds, difficulty, timeLimited, attemptLimit,
    bonusSeconds, passPenalty, recoverEnabled, tieEnabled, winTarget } = {
    mode, wordSource, competition, duration, rounds, difficulty, timeLimited, attemptLimit,
    bonusSeconds, passPenalty, recoverEnabled, tieEnabled, winTarget, ...patch,
  });
  renderSetup();
}

function renderSetup() {
  if (activeGame === "taboo") { renderTabooSetup(); return; }
  if (activeGame === "mime") { renderMimeSetup(); return; }
  if (activeGame === "impostor") { renderImpostorSetup(); return; }
  activeGame = "who";
  whoController.reset();
  syncTeamAssignments();

  renderWhoSetup(app, {
    settings: { mode, wordSource, competition, difficulty, duration, rounds, timeLimited,
      attemptLimit, bonusSeconds, passPenalty, recoverEnabled, tieEnabled, winTarget },
    guide: gameGuides.who,
    categories: Object.entries(bank).map(([name, group]) => ({
      name, icon: group.icon, count: group.easy.length + group.hard.length, selected: categories.has(name),
    })),
    names: [...names],
    teams: teamNames.map((name, index) => ({ name, displayName: displayTeamName(index), color: teamColors[index] })),
    assignments: [...teamAssignments],
    profiles: profiles.map(profile => ({ ...profile, initials: initials(profile.name) })),
    profileNotice: profileMessage,
    editingProfileId,
    sharedProfiles: Boolean(cloud.group),
    onSettings: updateWhoSettings,
    onCategory: name => { if (!categories.delete(name)) categories.add(name); renderSetup(); },
    onCategories: selected => {
      categories = new Set(selected ? Object.keys(bank).filter(categoryHasWords) : []);
      renderSetup();
    },
    onAdd: addRosterPlayer,
    onRemove: removePlayer,
    onName: (index, name) => { names[index] = name; renderSetup(); },
    onTeamCount: count => {
      teamNames = teamNames.slice(0, count);
      while (teamNames.length < count) teamNames.push("Equipo " + (teamNames.length + 1));
      balanceTeams();
      renderSetup();
    },
    onTeamName: (index, name) => { teamNames[index] = name; renderSetup(); },
    onAssign: (index, team) => { teamAssignments[index] = team; renderSetup(); },
    onBalance: () => { balanceTeams(); renderSetup(); },
    onSaveProfile: savePlayerProfile,
    onUseProfile: useProfile,
    onEditProfile: id => { editingProfileId = id; if (id) profileMessage = ""; renderSetup(); },
    onRenameProfile: renameProfile,
    onRemoveProfile: removeProfile,
    onStart: startConfiguredWhoGame,
    onHome: renderHome,
  });
}
function makeDeck(){const cards=[],seen=new Set();for(const category of categories){const group=bank[category];const words=difficulty==="mixed"?[...group.easy,...group.hard]:group[difficulty];for(const word of words){const key=normalizeWord(word);if(seen.has(key))continue;seen.add(key);cards.push({word,category,icon:group.icon})}}return shuffle(cards)}
const whoController = createWhoController({
  container: app,
  prepare: () => {
    syncTeamAssignments();
    return {
      settings: { mode, wordSource, competition, difficulty, duration, rounds, timeLimited,
        attemptLimit, bonusSeconds, passPenalty, recoverEnabled, tieEnabled, winTarget },
      names: [...names],
      teams: competition === "teams" ? teamNames.map((_, index) => ({
        name: displayTeamName(index), color: teamColors[index],
        members: teamAssignments.flatMap((team, playerIndex) => team === index ? [playerIndex] : []),
      })) : null,
    };
  },
  makeDeck,
  getCategories: () => Object.entries(bank).map(([name, category]) => ({ name, icon: category.icon })),
  icons: customCategoryIcons,
  findDuplicates: existingWordCategories,
  createCategory: createCustomCategory,
  saveWord: addWordToCategory,
  saveSettings: () => cloudSaveSettings("who"),
  saveResult: (winners, players, gameMode) => cloudRecordHistory("who", winners, players, { mode: gameMode }),
  setup: renderSetup,
  home: renderHome,
});

let activeGame=null;
const mimeDefaults={style:"individual",seconds:60,rounds:3,category:"Acciones",difficulty:"mixed",penalty:0,bonus:0};
let mimeSettings={...mimeDefaults};
gameGuides.mime={
  title:"Cómo jugar Mímica",intro:"Representa palabras sin hablar, escribir ni hacer sonidos. Los demás intentan adivinar lo que estás actuando.",
  sections:[
    {title:"1. Prepara la partida",steps:[["Elige jugadores","Agrega entre 2 y 12 personas o usa sus perfiles guardados."],["Selecciona la modalidad","En individual cada actor acumula sus puntos. En equipos se forman dos grupos alternando la lista de jugadores; coloca los nombres en el orden deseado."],["Personaliza las reglas","Elige categoría, dificultad, duración, rondas y, si quieres, penalización por pasar o segundos extra por acierto."]]},
    {title:"2. Actúa y adivina",steps:[["Entrega el dispositivo al actor","Solo el actor debe mirar la pantalla. Pulsa Iniciar turno para revelar la palabra y arrancar el reloj."],["Haz mímica","Usa únicamente gestos y movimientos. En equipos solo adivinan tus compañeros; en individual los demás pueden adivinar."],["Marca el resultado","Pulsa Acierto cuando alguien adivine o Pasar si quieres saltar una palabra. Puedes pausar y reanudar."]]},
    {title:"3. Gana la partida",text:"Cada acierto vale un punto. Al acabar el turno se muestran los resultados y pasa el siguiente actor. En equipos el actor rota entre sus integrantes. Al completar las rondas, gana quien tenga más puntos; si hay empate, se declaran ganadores compartidos."},
    {title:"Controles",items:[["Celular","Usa los botones de la pantalla."],["Laptop","Flecha arriba: acierto. Flecha abajo: pasar. P: pausa o reanudación."]]}
  ]
};
function makeMimeDeck(){
  const keys=mimeSettings.category?[mimeSettings.category]:Object.keys(bank).filter(categoryHasWords);
  const cards=[],seen=new Set();
  for(const key of keys){const group=bank[key];if(!group)continue;
    const words=mimeSettings.difficulty==="mixed"?[...group.easy,...group.hard]:group[mimeSettings.difficulty];
    for(const word of words){const normalized=normalizeWord(word);if(seen.has(normalized))continue;seen.add(normalized);cards.push({word,category:key,icon:group.icon})}
  }return shuffle(cards);
}
const tabooDefaults={style:"individual",seconds:60,rounds:3,category:"",difficulty:"mixed",penalty:0,bonus:0,violationPenalty:1};
let tabooSettings={...tabooDefaults};
const tabooCards={"Animales":[["Perro","ladrido","mascota","hueso","gato","cola"],["Elefante","trompa","grande","colmillos","gris","África"],["Jirafa","cuello","alta","manchas","sabana","árbol"],["Pingüino","hielo","ave","Antártida","negro","nadar"],["Tortuga","caparazón","lenta","reptil","mar","concha"],["Mono","plátano","árbol","selva","primate","trepar"],["Delfín","mar","inteligente","mamífero","salto","aleta"],["Abeja","miel","flor","picadura","colmena","amarillo"],["Pulpo","tentáculos","ocho","mar","tinta","ventosas"],["Camaleón","color","reptil","camuflaje","lengua","ojos"],["Murciélago","noche","alas","cueva","vampiro","volar"],["Perezoso","lento","árbol","dormir","Costa Rica","garras"]],"Comidas":[["Pizza","queso","masa","horno","tomate","Italia"],["Hamburguesa","carne","pan","papas","rápida","lechuga"],["Helado","frío","postre","cono","sabores","derretir"],["Gallo pinto","arroz","frijoles","desayuno","Costa Rica","salsa"],["Tamal","hoja","masa","Navidad","maíz","vapor"],["Sushi","arroz","pescado","Japón","alga","rollo"],["Espagueti","pasta","fideos","Italia","salsa","tenedor"],["Ensalada","verduras","lechuga","tomate","saludable","aderezo"],["Palomitas","maíz","cine","mantequilla","explotar","sal"],["Ceviche","pescado","limón","cebolla","mariscos","crudo"],["Panqueque","desayuno","masa","miel","sartén","redondo"],["Croqueta","frito","empanizado","relleno","bolita","crujiente"]],"Objetos":[["Paraguas","lluvia","agua","mojar","abrir","techo"],["Cepillo de dientes","boca","pasta","limpiar","dental","baño"],["Reloj","hora","tiempo","muñeca","minuto","segundo"],["Tijeras","cortar","papel","dos","filo","manualidades"],["Espejo","reflejo","cara","vidrio","mirar","baño"],["Maleta","viaje","ropa","ruedas","equipaje","avión"],["Linterna","luz","oscuridad","pilas","encender","mano"],["Almohada","cama","cabeza","dormir","suave","funda"],["Brújula","norte","dirección","aguja","mapa","orientar"],["Cerradura","llave","puerta","seguridad","abrir","metal"],["Termómetro","temperatura","fiebre","grados","calor","medir"],["Colador","agujeros","cocina","escurrir","pasta","agua"]],"Profesiones":[["Bombero","fuego","manguera","incendio","camión","rescate"],["Veterinario","animal","mascota","perro","médico","clínica"],["Cocinero","comida","cocina","receta","restaurante","chef"],["Piloto","avión","volar","cabina","aeropuerto","viajar"],["Docente","escuela","alumno","clase","enseñar","pizarra"],["Dentista","dientes","boca","caries","consulta","cepillo"],["Carpintero","madera","muebles","martillo","serrucho","taller"],["Fotógrafo","cámara","foto","imagen","lente","flash"],["Jardinero","plantas","flores","césped","riego","podar"],["Arquitecto","edificio","planos","diseño","construcción","casa"],["Astronauta","espacio","cohete","Luna","traje","planeta"],["Traductor","idioma","palabras","texto","inglés","lenguaje"]],"Acciones":[["Bostezar","sueño","boca","cansancio","dormir","abrir"],["Nadar","agua","piscina","brazos","mar","flotar"],["Estornudar","nariz","salud","polvo","pañuelo","gripe"],["Bailar","música","ritmo","mover","fiesta","pasos"],["Barrer","escoba","suelo","polvo","limpiar","basura"],["Silbar","boca","sonido","labios","aire","melodía"],["Aplaudir","manos","palmas","público","celebrar","sonido"],["Regatear","precio","dinero","negociar","comprar","descuento"],["Hornear","horno","calor","cocinar","pan","pastel"],["Remar","bote","remo","agua","brazo","lago"],["Malabarear","pelotas","circo","lanzar","manos","atrapar"],["Meditar","respirar","calma","mente","silencio","relajar"]],"Deportes":[["Fútbol","balón","gol","cancha","portero","equipo"],["Baloncesto","canasta","pelota","aro","bote","NBA"],["Tenis","raqueta","pelota","red","saque","cancha"],["Natación","piscina","agua","estilo","nadar","carril"],["Ciclismo","bicicleta","pedal","ruedas","casco","carretera"],["Voleibol","red","pelota","manos","saque","arena"],["Boxeo","guantes","golpe","ring","round","puño"],["Béisbol","bate","pelota","base","guante","carrera"],["Gimnasia","equilibrio","salto","flexibilidad","acrobacia","colchoneta"],["Esgrima","espada","máscara","duelo","toque","arma"],["Surf","tabla","olas","mar","equilibrio","playa"],["Boliche","bola","pinos","pista","derribar","zapatos"]],"Naturaleza":[["Volcán","lava","erupción","montaña","cráter","ceniza"],["Arcoíris","colores","lluvia","sol","cielo","siete"],["Cascada","agua","caída","río","altura","roca"],["Desierto","arena","calor","cactus","seco","dunas"],["Huracán","viento","tormenta","lluvia","ciclón","ojo"],["Bosque","árboles","naturaleza","verde","madera","sendero"],["Isla","agua","mar","tierra","rodeada","playa"],["Glaciar","hielo","frío","montaña","derretir","nieve"],["Geiser","agua","caliente","vapor","erupción","tierra"],["Constelación","estrellas","cielo","noche","figura","astronomía"],["Eclipse","Sol","Luna","sombra","ocultar","cielo"],["Coral","arrecife","mar","colores","océano","organismo"]],"Costa Rica":[["Guaria morada","flor","nacional","orquídea","morado","símbolo"],["Saprissa","morado","fútbol","estadio","equipo","monstruo"],["Pura vida","saludo","frase","tico","bien","Costa Rica"],["Volcán Poás","cráter","Alajuela","laguna","parque","volcán"],["Carreta típica","bueyes","ruedas","pintura","tradición","madera"],["Marimba","música","madera","instrumento","baquetas","teclas"],["Guanacaste","provincia","playa","calor","sabana","Liberia"],["Montezuma","playa","Puntarenas","cascada","pueblo","península"],["Romería","Cartago","peregrinación","Virgen","caminar","agosto"],["Teatro Nacional","San José","escenario","edificio","arte","espectáculo"],["Cimarrona","música","comparsa","fiesta","instrumentos","desfile"],["Puntarenas","provincia","puerto","mar","ferry","Churchill"]],"Tecnología":[["Teléfono","llamar","pantalla","mensaje","celular","móvil"],["Computadora","teclado","pantalla","mouse","programa","internet"],["Contraseña","clave","seguridad","cuenta","secreta","acceso"],["Robot","máquina","automático","metal","inteligencia","programar"],["Dron","volar","hélice","cámara","control","aire"],["Wi-Fi","internet","red","conexión","inalámbrico","router"],["Código QR","cuadrado","escanear","cámara","enlace","barras"],["Impresora","papel","tinta","documento","hoja","imprimir"],["Batería","energía","carga","electricidad","porcentaje","pila"],["Videollamada","cámara","pantalla","llamada","internet","video"],["GPS","mapa","ubicación","satélite","ruta","navegación"],["Proyector","imagen","pantalla","luz","presentación","pared"]],"Fiestas y celebraciones":[["Cumpleaños","pastel","velas","regalos","edad","fiesta"],["Navidad","árbol","regalos","diciembre","Santa","luces"],["Boda","novios","anillo","vestido","matrimonio","ceremonia"],["Graduación","diploma","birrete","estudios","título","universidad"],["Karaoke","cantar","micrófono","canción","letra","música"],["Piñata","dulces","golpear","papel","fiesta","venda"],["Carnaval","disfraz","desfile","música","comparsa","fiesta"],["Brindis","vaso","celebrar","salud","bebida","copas"],["Fotocabina","foto","cámara","accesorios","fiesta","retrato"],["Confeti","papel","colores","lanzar","fiesta","pedacitos"],["Disfraz","ropa","personaje","máscara","Halloween","vestir"],["Sorpresa","secreto","inesperado","regalo","emoción","ocultar"]]};
gameGuides.taboo={
  title:"Cómo jugar Tabú · Palabras prohibidas",
  intro:"Describe una palabra para que los demás la adivinen, sin decir la palabra objetivo ni los términos prohibidos en la tarjeta. Las tarjetas de Sánchez son originales.",
  sections:[
    {title:"1. Configura la partida",steps:[["Elige jugadores","Agrega entre 2 y 12 personas o usa tus perfiles guardados. En modo de equipos necesitas al menos 4."],["Selecciona la modalidad","En individual cada persona que da pistas acumula los puntos de su turno. En equipos, solo sus compañeros adivinan; el otro equipo vigila las infracciones."],["Elige tarjetas y reglas","Selecciona una categoría o todas. Fácil muestra 3 términos prohibidos; difícil muestra 5; mixta alterna ambos. Configura tiempo, rondas y penalizaciones."]]},
    {title:"2. Da pistas",steps:[["Entrega la pantalla","Solo quien da pistas y quien supervisa pueden ver la tarjeta. Pulsa Iniciar turno para ver la palabra objetivo y los términos prohibidos."],["Describe con tus propias palabras","No digas la palabra objetivo, términos prohibidos, partes de esas palabras, traducciones directas ni sus derivados. No uses gestos, iniciales ni rimas para revelar la respuesta."],["Marca cada resultado","Acierto suma un punto. Pasar cambia de tarjeta con la penalización elegida. Infracción cambia de tarjeta y aplica la penalización específica si alguien escucha una palabra prohibida. El control se realiza manualmente."]]},
    {title:"3. Gana por puntos",text:"Al acabar el tiempo, revisa aciertos, pasadas e infracciones, y pasa el turno. Puedes pausar y reanudar sin mostrar la tarjeta. Después de todas las rondas, gana quien tenga más puntos. Se permiten empates."},
    {title:"Controles",items:[["Celular","Acierto, Pasar, Infracción y Pausa desde los botones."],["Laptop","↑ acierto, ↓ pasar, X infracción y P pausa o reanudación."]]}
  ]
};
function makeTabooDeck(){
  const keys=tabooSettings.category?[tabooSettings.category]:Object.keys(tabooCards);
  const cards=[],seen=new Set();
  for(const key of keys){const rows=tabooCards[key];if(!Array.isArray(rows))continue;
    for(const [word,...terms] of rows){
      const normalized=normalizeWord(word);if(seen.has(normalized))continue;seen.add(normalized);
      const count=tabooSettings.difficulty==="easy"?3:tabooSettings.difficulty==="hard"?5:Math.random()<.5?3:5;
      cards.push({word,category:key,icon:bank[key]?.icon||"🗣️",forbidden:shuffle([...terms]).slice(0,count)});
    }
  }return shuffle(cards);
}
const mimeController = makeTimedController("mime", () => mimeSettings, makeMimeDeck);
const tabooController = makeTimedController("taboo", () => tabooSettings, makeTabooDeck);

function makeTimedController(id, getSettings, makeDeck) {
  return createTimedGameController({
    id, container: app, getSettings, makeDeck,
    saveSettings: () => cloudSaveSettings(id),
    saveResult: (winners, scores, style) => cloudRecordHistory(id, winners, scores, { style }),
    setup: () => renderTimedGameSetup(id), home: renderHome,
  });
}

function renderMimeSetup() { renderTimedGameSetup("mime"); }
function renderTabooSetup() { renderTimedGameSetup("taboo"); }

function renderTimedGameSetup(id) {
  const mime = id === "mime";
  const settings = mime ? mimeSettings : tabooSettings;
  const controller = mime ? mimeController : tabooController;
  activeGame = id;
  controller.reset();
  if (settings.category && (mime ? !categoryHasWords(settings.category) : !Object.hasOwn(tabooCards, settings.category))) {
    settings.category = "";
  }
  const categoryOptions = mime
    ? Object.entries(bank).filter(([name]) => categoryHasWords(name)).map(([name, group]) => ({ name, label: group.icon + " " + name }))
    : Object.entries(tabooCards).map(([name, rows]) => ({ name, label: (bank[name]?.icon || "🗣️") + " " + name + " (" + rows.length + " tarjetas)" }));
  renderTimedSetup(app, id, {
    settings: { ...settings }, categories: categoryOptions, guide: gameGuides[id], roster: rosterView(),
    onSettings: patch => { Object.assign(settings, patch); renderTimedGameSetup(id); },
    onStart: () => {
      const cleaned = names.map((name, index) => name.trim() || "Jugador " + (index + 1));
      const minimum = settings.style === "teams" ? 4 : 2;
      if (cleaned.length < minimum) return { field: "players", message: "Se necesitan al menos " + minimum + " jugadores." };
      if (new Set(cleaned.map(normalizeProfileName)).size !== cleaned.length) return { field: "players", message: "Usa nombres diferentes para cada jugador." };
      if (!controller.start(cleaned)) return { field: "deck", message: "No hay palabras en esa categoría y dificultad." };
      names = cleaned;
      return null;
    },
    onHome: renderHome,
  });
}

document.addEventListener("keydown", event => {
  if (activeGame === "who") whoController.keydown(event);
  if (activeGame === "mime") mimeController.keydown(event);
  if (activeGame === "taboo") tabooController.keydown(event);
});

let impostorSettings={count:1,category:"",seconds:90,hint:false};
let onHomeRequested = () => {};

function renderHome() {
  onHomeRequested();
}

export function setHomeNavigation(handler) {
  onHomeRequested = handler;
  return () => { onHomeRequested = () => {}; };
}

export function resetLegacyScreen() {
  unmountGameScreen();
  impostorController.reset();
  whoController.reset();
  activeGame = null;
  cloud.panel = false;
  tabooController.reset();
  mimeController.reset();
  app.hidden = true;
  app.replaceChildren();
  window.scrollTo(0, 0);
}

function addRosterPlayer(){
  if(names.length>=12)return;
  let number=1;while(names.some(name=>normalizeProfileName(name)===normalizeProfileName("Jugador "+number)))number++;
  names.push("Jugador "+number);renderSetup();
}
function rosterView() {
  return {
    names: [...names],
    profiles: profiles.map(profile => ({ ...profile, initials: initials(profile.name) })),
    profileNotice: profileMessage,
    editingProfileId,
    sharedProfiles: Boolean(cloud.group),
    onAdd: addRosterPlayer,
    onRemove: removePlayer,
    onName: (index, name) => { names[index] = name; renderSetup(); },
    onSaveProfile: savePlayerProfile,
    onUseProfile: useProfile,
    onEditProfile: id => { editingProfileId = id; if (id) profileMessage = ""; renderSetup(); },
    onRenameProfile: renameProfile,
    onRemoveProfile: removeProfile,
  };
}

function renderImpostorSetup() {
  activeGame = "impostor";
  impostorController.reset();
  syncTeamAssignments();
  impostorSettings.count = Math.min(impostorSettings.count, maxImpostors(names.length));
  renderImpostorSettings(app, {
    roster: rosterView(), guide: gameGuides.impostor, settings: { ...impostorSettings },
    categories: Object.entries(bank).filter(([key]) => categoryHasWords(key)).map(([name, group]) => ({ name, icon: group.icon })),
    onSettings: patch => { Object.assign(impostorSettings, patch); renderImpostorSetup(); },
    onStart: () => {
      const cleaned = names.map((name, index) => name.trim() || "Jugador " + (index + 1));
      if (cleaned.length < 3) return "Se necesitan al menos 3 jugadores.";
      if (new Set(cleaned.map(normalizeProfileName)).size !== cleaned.length) return "Usen nombres diferentes para identificar cada voto.";
      names = cleaned;
      impostorController.start();
      return "";
    },
    onHome: renderHome,
  });
}

let previousImpostorWord=null;
function pickImpostorWord(){
  const keys=impostorSettings.category&&categoryHasWords(impostorSettings.category)?[impostorSettings.category]:Object.keys(bank).filter(categoryHasWords);
  const cards=[],seen=new Set();
  for(const category of keys)for(const word of [...bank[category].easy,...bank[category].hard]){
    const key=normalizeWord(word);if(seen.has(key))continue;seen.add(key);cards.push({word,category,icon:bank[category].icon});
  }
  const preferred=cards.filter(card=>normalizeWord(card.word)!==previousImpostorWord);
  const pool=preferred.length?preferred:cards;
  const card=pool[Math.floor(Math.random()*pool.length)];if(card)previousImpostorWord=normalizeWord(card.word);return card;
}
const impostorController = createImpostorController({
  container: app,
  getSettings: () => impostorSettings,
  getNames: () => names,
  pickWord: pickImpostorWord,
  shuffle,
  initials,
  saveSettings: () => cloudSaveSettings("impostor"),
  saveResult: (winner, winners, players) => cloudRecordHistory("impostor", winners, players, { winner }),
  setup: renderImpostorSetup,
  home: renderHome,
});

// Family cloud sync. The project URL and publishable key are safe to expose; authorization is enforced by RLS.
const CLOUD_CONFIG = getLocalCloudConfig(import.meta.env.MODE, import.meta.env.VITE_SUPABASE_LOCAL_PUBLISHABLE_KEY) ?? { ...{"url": "https://rezpoztdijcwzhdzywkw.supabase.co", "key": "sb_publishable_v1Aevh4G7d8CChUv2TGdMg_yGpU-1Rc"}, redirectUrl: "https://alesangui28.github.io/sanchez-family-games/" };
const CLOUD_SESSION_KEY="sangui-cloud-session-v1";
const CLOUD_GROUP_KEY="sangui-cloud-family-v1";
const cloud={session:null,user:null,group:null,families:[],history:[],busy:false,error:"",queue:[],flushPromise:null,panel:false};
const cloudRead=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||"null")??fallback}catch{return fallback}};
function cloudSaveSession(data){
  cloud.session=data?{access_token:data.access_token,refresh_token:data.refresh_token,expires_at:data.expires_at||Math.floor(Date.now()/1000)+(data.expires_in||3600)}:null;
  if(cloud.session)localStorage.setItem(CLOUD_SESSION_KEY,JSON.stringify(cloud.session));else localStorage.removeItem(CLOUD_SESSION_KEY);
}
async function cloudRequest(path,{method="GET",body,headers={},auth=true,retry=true}={}){
  if(auth&&cloud.session&&cloud.session.expires_at<Math.floor(Date.now()/1000)+45)await cloudRefreshToken();
  const response=await fetch(CLOUD_CONFIG.url+path,{method,headers:{apikey:CLOUD_CONFIG.key,"Content-Type":"application/json",...(auth&&cloud.session?{Authorization:"Bearer "+cloud.session.access_token}:{}),...headers},...(body!==undefined?{body:JSON.stringify(body)}:{})});
  const raw=await response.text();let data=null;try{data=raw?JSON.parse(raw):null}catch{data=raw}
  if(response.status===401&&auth&&retry&&cloud.session?.refresh_token){await cloudRefreshToken();return cloudRequest(path,{method,body,headers,auth,retry:false})}
  if(!response.ok)throw new Error(data?.msg||data?.message||data?.error_description||data?.error||"Error de conexión ("+response.status+")");
  return data;
}
const localDefaultSettings=JSON.parse(JSON.stringify([cloudGetSettings("who"),cloudGetSettings("impostor"),cloudGetSettings("mime"),cloudGetSettings("taboo")]));
let cloudRefreshPromise=null;
async function cloudRefreshToken(){
  if(cloudRefreshPromise)return cloudRefreshPromise;
  if(!cloud.session?.refresh_token)throw new Error("Inicia sesión de nuevo.");
  const refresh_token=cloud.session.refresh_token;
  cloudRefreshPromise=cloudRequest("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:{refresh_token},auth:false}).then(data=>cloudSaveSession(data)).finally(()=>cloudRefreshPromise=null);
  return cloudRefreshPromise;
}
async function cloudGetUser(){cloud.user=await cloudRequest("/auth/v1/user");return cloud.user}
const cloudRpc=(name,body)=>cloudRequest("/rest/v1/rpc/"+name,{method:"POST",body});
const cloudFamilyFilter=id=>"family_id=eq."+encodeURIComponent(id);
function cloudItemKey(kind,item){
  if(kind==="profiles")return normalizeProfileName(item.name);
  if(kind==="categories")return normalizeWord(item.name);
  if(kind==="words")return normalizeWord(item.word);
  return String(item.id);
}
const cloudQueueKey=()=> "sangui-cloud-outbox-v1:"+cloud.user?.id+":"+cloud.group?.id;
function cloudPersistQueue(){localStorage.setItem(cloudQueueKey(),JSON.stringify(cloud.queue))}
function cloudEnqueue(ops){
  if(!cloud.group||!cloud.user)return;
  const previous=cloud.queue;
  cloud.queue=[...previous,...ops].reduce((list,op)=>[...list.filter(x=>x.kind!==op.kind||x.item_key!==op.item_key),op],[]);
  try{cloudPersistQueue()}catch(error){cloud.queue=previous;throw error}
  cloudFlush().catch(()=>{});
}
async function cloudFlush(){
  if(cloud.flushPromise)return cloud.flushPromise;
  if(!cloud.group||!cloud.user||!cloud.queue.length)return;
  const groupId=cloud.group.id;
  cloud.flushPromise=(async()=>{
    try{
      while(cloud.group?.id===groupId&&cloud.queue.length){
        const op=cloud.queue[0];
        if(op.deleted){
          await cloudRequest("/rest/v1/family_items?"+cloudFamilyFilter(groupId)+"&kind=eq."+encodeURIComponent(op.kind)+"&item_key=eq."+encodeURIComponent(op.item_key),{method:"DELETE"});
        }else{
          await cloudRequest("/rest/v1/family_items?on_conflict=family_id,kind,item_key",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:{family_id:groupId,kind:op.kind,item_key:op.item_key,payload:op.payload,updated_at:new Date().toISOString()}});
        }
        if(cloud.group?.id!==groupId)break;
        cloud.queue=cloud.queue.filter(x=>x!==op);cloudPersistQueue();
      }
      cloud.error="";
    }catch(error){cloud.error="Datos pendientes de sincronizar. "+error.message;throw error}
    finally{cloud.flushPromise=null;cloudUpdateStatus()}
  })();
  return cloud.flushPromise;
}
function persistGameData(kind,key,next,previous){
  if(!cloud.group){localStorage.setItem(key,JSON.stringify(next));return}
  const before=new Map(previous.map(item=>[cloudItemKey(kind,item),item]));
  const after=new Map(next.map(item=>[cloudItemKey(kind,item),item]));
  const ops=[];
  for(const [item_key,payload] of after)if(JSON.stringify(before.get(item_key))!==JSON.stringify(payload))ops.push({kind,item_key,payload});
  for(const item_key of before.keys())if(!after.has(item_key))ops.push({kind,item_key,deleted:true});
  if(ops.length)cloudEnqueue(ops);
}
function cloudSnapshotLocal(){
  return {profiles:cloudRead(PROFILE_STORAGE_KEY,[]),categories:cloudRead(CUSTOM_CATEGORIES_KEY,[]),words:cloudRead(CUSTOM_WORDS_KEY,[]),settings:[],history:[]};
}
function applyLibraryData(data){
  for(const key of Object.keys(bank))delete bank[key];
  for(const [key,value] of Object.entries(baseBank))Object.defineProperty(bank,key,{value:JSON.parse(JSON.stringify(value)),enumerable:true,writable:true,configurable:true});
  customCategories=[];customWords=[];profiles=[];
  for(const item of (Array.isArray(data.categories)?data.categories:[]).slice(0,100)){
    if(!item||typeof item.name!=="string")continue;
    const name=cleanWord(item.name),icon=customCategoryIcons.includes(item.icon)?item.icon:"🧩";
    if(!validCategoryName(name)||findCategory(name))continue;
    registerCategory(name,icon);customCategories.push({name,icon});
  }
  for(const item of (Array.isArray(data.words)?data.words:[]).slice(0,2000)){
    if(!item||typeof item.word!=="string"||typeof item.category!=="string"||!["easy","hard"].includes(item.level))continue;
    const category=findCategory(item.category),word=cleanWord(item.word);
    if(!category||!word||word.length>80||existingWordCategories(word).length)continue;
    bank[category][item.level].push(word);customWords.push({word,category,level:item.level});
  }
  for(const item of (Array.isArray(data.profiles)?data.profiles:[]).slice(0,100)){
    if(!item||typeof item.id!=="string"||typeof item.name!=="string"||!item.name.trim()||item.name.length>24||profiles.some(p=>normalizeProfileName(p.name)===normalizeProfileName(item.name)))continue;
    profiles.push({id:item.id.slice(0,100),name:item.name.trim()});
  }
  categories=new Set([...categories].filter(c=>categoryHasWords(c)));
  if(!categories.size)categories=new Set(Object.keys(bank).filter(categoryHasWords).slice(0,4));
  if(impostorSettings.category&&!categoryHasWords(impostorSettings.category))impostorSettings.category="";
  cloud.history=Array.isArray(data.history)?data.history:[];
}
function cloudGetSettings(game){
  if(game==="taboo")return {id:"taboo",...tabooSettings};
  if(game==="mime")return {id:"mime",...mimeSettings};
  if(game==="impostor")return {id:"impostor",...impostorSettings};
  return {id:"who",mode,wordSource,competition,teamNames,teamAssignments,categories:[...categories],duration,rounds,difficulty,timeLimited,attemptLimit,bonusSeconds,passPenalty,recoverEnabled,tieEnabled,winTarget};
}
function cloudApplySettings(settings){
  const taboo=settings.find(x=>x?.id==="taboo");
  if(taboo){
    for(const [key,allowed] of Object.entries({style:["individual","teams"],seconds:[0,30,45,60,90,120],rounds:[1,2,3,5,10],difficulty:["mixed","easy","hard"],penalty:[0,1,2,3],bonus:[0,5,10,15],violationPenalty:[0,1,2,3]}))if(allowed.includes(taboo[key]))tabooSettings[key]=taboo[key];
    if(typeof taboo.category==="string"&&(!taboo.category||Object.hasOwn(tabooCards,taboo.category)))tabooSettings.category=taboo.category;
  }
  const mime=settings.find(x=>x?.id==="mime");
  if(mime){
    for(const [key,allowed] of Object.entries({style:["individual","teams"],seconds:[0,30,45,60,90,120],rounds:[1,2,3,5,10],difficulty:["mixed","easy","hard"],penalty:[0,1,2,3],bonus:[0,5,10,15]}))if(allowed.includes(mime[key]))mimeSettings[key]=mime[key];
    if(typeof mime.category==="string"&&(!mime.category||categoryHasWords(mime.category)))mimeSettings.category=mime.category;
  }
  const who=settings.find(x=>x?.id==="who"),imp=settings.find(x=>x?.id==="impostor");
  if(who){
    if(["classic","forehead"].includes(who.mode))mode=who.mode;
    if(["random","custom"].includes(who.wordSource))wordSource=who.wordSource;
    if(["individual","teams"].includes(who.competition))competition=who.competition;
    if(Array.isArray(who.teamNames)&&who.teamNames.length>=2&&who.teamNames.length<=6&&who.teamNames.every(n=>typeof n==="string"))teamNames=who.teamNames.map(n=>n.slice(0,30));
    if(Array.isArray(who.teamAssignments))teamAssignments=who.teamAssignments.filter(Number.isInteger).slice(0,12);
    if(Array.isArray(who.categories)){const valid=who.categories.filter(c=>typeof c==="string"&&categoryHasWords(c));if(valid.length)categories=new Set(valid)}
    if([30,45,60,90,120].includes(who.duration))duration=who.duration;
    if([1,2,3,5,10].includes(who.rounds))rounds=who.rounds;
    if(["mixed","easy","hard"].includes(who.difficulty))difficulty=who.difficulty;
    for(const [key,options,setter] of [["attemptLimit",[0,1,2,3,5],v=>attemptLimit=v],["bonusSeconds",[0,5,10,15,20],v=>bonusSeconds=v],["passPenalty",[0,1,2,3],v=>passPenalty=v],["winTarget",[0,3,5,10,15,20,30,50],v=>winTarget=v]])if(options.includes(who[key]))setter(who[key]);
    if(typeof who.timeLimited==="boolean")timeLimited=who.timeLimited;
    if(typeof who.recoverEnabled==="boolean")recoverEnabled=who.recoverEnabled;
    if(typeof who.tieEnabled==="boolean")tieEnabled=who.tieEnabled;
  }
  if(imp){
    if([1,2,3].includes(imp.count))impostorSettings.count=imp.count;
    if(typeof imp.category==="string"&&categoryHasWords(imp.category))impostorSettings.category=imp.category;
    if(Number.isInteger(imp.seconds)&&imp.seconds>=30&&imp.seconds<=600)impostorSettings.seconds=imp.seconds;
    if(typeof imp.hint==="boolean")impostorSettings.hint=imp.hint;
  }
}
function cloudSaveSettings(game){if(cloud.group)try{cloudEnqueue([{kind:"settings",item_key:game,payload:cloudGetSettings(game)}])}catch(error){cloud.error=error.message}}
function cloudRecordHistory(game,winners,players,extra={}){
  if(!cloud.group)return;
  const item={id:crypto.randomUUID(),game,date:new Date().toISOString(),winners,players,...extra};
  try{cloudEnqueue([{kind:"history",item_key:item.id,payload:item}]);cloud.history.push(item)}catch(error){cloud.error=error.message}
}
async function cloudLoadFamilies(){
  cloud.families=await cloudRequest("/rest/v1/families?select=id,name,owner_id&order=created_at.asc")||[];
}
async function cloudLoadGroup(group,refresh=false){
  if(cloud.group&&cloud.queue.length)await cloudFlush();
  const rows=[];
  for(let offset=0;offset<10000;offset+=500){
    const batch=await cloudRequest("/rest/v1/family_items?"+cloudFamilyFilter(group.id)+"&select=kind,item_key,payload&order=kind.asc,item_key.asc&limit=500&offset="+offset)||[];
    rows.push(...batch);if(batch.length<500)break;
  }
  // Do not switch the active group until its data has loaded successfully.
  const groupChanged=cloud.group?.id!==group.id;
  const nextQueue=groupChanged?cloudRead("sangui-cloud-outbox-v1:"+cloud.user.id+":"+group.id,[]):cloud.queue;
  const byKey=new Map(rows.map(row=>[row.kind+":"+row.item_key,row]));
  for(const op of nextQueue){
    const key=op.kind+":"+op.item_key;
    if(op.deleted)byKey.delete(key);else byKey.set(key,op);
  }
  const data={profiles:[],categories:[],words:[],settings:[],history:[]};
  for(const row of byKey.values())if(Object.hasOwn(data,row.kind))data[row.kind].push(row.payload);
  applyLibraryData(data);if(groupChanged){names=["Jugador 1","Jugador 2"];impostorSettings.category="";cloudApplySettings(localDefaultSettings)}cloudApplySettings(data.settings);
  cloud.group=group;cloud.queue=nextQueue;localStorage.setItem(CLOUD_GROUP_KEY,group.id);
  cloud.error="";if(cloud.queue.length)cloudFlush().catch(()=>{});
}
async function cloudSelectGroup(id){const group=cloud.families.find(f=>f.id===id);if(!group)throw new Error("No tienes acceso a esa familia.");await cloudLoadGroup(group)}
async function cloudImportLocal(){
  if(!cloud.group)throw new Error("Selecciona una familia.");
  const local=cloudSnapshotLocal();
  if(!confirm("¿Añadir a esta familia los perfiles, categorías y palabras guardados en ESTE navegador? No se eliminarán los datos locales ni se sobrescribirán duplicados."))return;
  const prior={profiles:[...profiles],categories:[...customCategories],words:[...customWords]};
  const merged={profiles:[...prior.profiles,...local.profiles],categories:[...prior.categories,...local.categories],words:[...prior.words,...local.words],history:cloud.history};
  applyLibraryData(merged);
  try{
    for(const [kind,key,next] of [["profiles",PROFILE_STORAGE_KEY,profiles],["categories",CUSTOM_CATEGORIES_KEY,customCategories],["words",CUSTOM_WORDS_KEY,customWords]])persistGameData(kind,key,next,prior[kind]);
    await cloudFlush();
  }catch(error){throw new Error("Importación pendiente: "+error.message)}
}
function cloudStatus(){if(cloud.error)return cloud.error;if(cloud.queue.length)return "Sincronizando "+cloud.queue.length+" cambio(s)…";return cloud.group?"Familia: "+cloud.group.name+" · Datos compartidos":cloud.user?"Cuenta conectada · selecciona una familia":"Datos locales · conecta una familia para compartirlos"}
const statusListeners = new Set();

export function subscribeToFamilyStatus(listener) {
  statusListeners.add(listener);
  return () => statusListeners.delete(listener);
}

function cloudUpdateStatus() {
  const status = app.querySelector("#cloud-status");
  if (status) status.textContent = cloudStatus();
  for (const listener of statusListeners) listener();
}

function cloudFormButton(label){return '<button class="primary" type="submit">'+label+'</button>'}
function renderCloudPanel(){
  if(cloud.busy){return;}
  cloud.panel=true;activeGame=null;
  const group=cloud.group;
  app.innerHTML='<div class="top"><div class="brand app-brand">Sánchez <span>Family Games</span></div><button class="home-link" id="cloud-back">Menú de juegos</button></div><h1>Familia y datos</h1><p class="cloud-info">Comparte perfiles, palabras, reglas e historial desde cualquier dispositivo. También puedes jugar sin cuenta.</p><div class="cloud-status-panel" id="cloud-status" role="status">'+escapeHtml(cloudStatus())+'</div>'+
  (!cloud.user?'<section class="panel cloud-section"><h2>Iniciar sesión</h2><form id="cloud-login"><label>Correo electrónico<input id="cloud-email" type="email" required autocomplete="email"></label><label>Contraseña<input id="cloud-password" type="password" required minlength="8" autocomplete="current-password"></label>'+cloudFormButton("Iniciar sesión")+'<button id="cloud-signup" type="button" class="secondary">Crear cuenta</button></form><p class="small">Si creas una cuenta, confirma el correo antes de iniciar sesión. Utiliza una contraseña de al menos 8 caracteres.</p></section>':
  '<section class="panel cloud-section"><h2>Mis familias</h2><p class="small">'+escapeHtml(cloud.user.email||"Cuenta conectada")+'</p>'+cloud.families.map(f=>'<button class="secondary cloud-family" data-id="'+escapeHtml(f.id)+'">'+escapeHtml(f.name)+(group?.id===f.id?' · Activa':'')+'</button>').join("")+'<form id="cloud-create"><label>Nombre de la nueva familia<input id="cloud-name" required minlength="2" maxlength="60" placeholder="Mi familia"></label>'+cloudFormButton("Crear familia")+'</form><form id="cloud-join"><label>Código de invitación<input id="cloud-code" required placeholder="Pega el código de la familia"></label>'+cloudFormButton("Unirme a una familia")+'</form><button class="secondary" id="cloud-logout">Cerrar sesión</button></section>'+
  (group?'<section class="panel cloud-section"><h2>'+escapeHtml(group.name)+'</h2><button class="secondary" id="cloud-reload">Actualizar datos</button><button class="secondary" id="cloud-import">Importar datos de este dispositivo</button>'+(group.owner_id===cloud.user.id?'<button class="secondary" id="cloud-invite">Mostrar código de invitación</button><button class="secondary" id="cloud-rotate">Generar nuevo código</button><p id="cloud-invite-result" class="cloud-code" aria-live="polite"></p>':'')+'<button class="secondary" id="cloud-history">Historial y estadísticas</button></section>':''));
  document.getElementById("cloud-back").onclick=()=>{cloud.panel=false;renderHome()};
  if(!cloud.user){
    const submit=async(signup)=>cloudAction(async()=>{
      const email=document.getElementById("cloud-email").value.trim(),password=document.getElementById("cloud-password").value;
      if(!email||password.length<8)throw new Error("Escribe un correo y una contraseña de al menos 8 caracteres.");
      const data=await cloudRequest(signup?"/auth/v1/signup?redirect_to="+encodeURIComponent(CLOUD_CONFIG.redirectUrl):"/auth/v1/token?grant_type=password",{method:"POST",body:{email,password},auth:false});
      if(!data.access_token){cloud.error="Revisa tu correo para confirmar la cuenta. Después inicia sesión aquí.";return}
      cloudSaveSession(data);await cloudGetUser();await cloudLoadFamilies();
      const id=localStorage.getItem(CLOUD_GROUP_KEY);if(cloud.families.some(f=>f.id===id))await cloudSelectGroup(id);cloud.error="";
    });
    document.getElementById("cloud-login").onsubmit=e=>{e.preventDefault();submit(false)};
    document.getElementById("cloud-signup").onclick=()=>submit(true);
  }else{
    document.querySelectorAll(".cloud-family").forEach(button=>button.onclick=()=>cloudAction(()=>cloudSelectGroup(button.dataset.id)));
    document.getElementById("cloud-create").onsubmit=e=>{e.preventDefault();const family_name=document.getElementById("cloud-name").value.trim();cloudAction(async()=>{if(cloud.queue.length)await cloudFlush();const id=await cloudRpc("create_family",{family_name});await cloudLoadFamilies();await cloudSelectGroup(id)})};
    document.getElementById("cloud-join").onsubmit=e=>{e.preventDefault();const invite_code=document.getElementById("cloud-code").value.trim();cloudAction(async()=>{if(cloud.queue.length)await cloudFlush();const id=await cloudRpc("join_family",{invite_code});await cloudLoadFamilies();await cloudSelectGroup(id)})};
    document.getElementById("cloud-logout").onclick=()=>cloudAction(async()=>{
      if(cloud.queue.length)await cloudFlush();
      try{await cloudRequest("/auth/v1/logout",{method:"POST"})}catch{}
      cloudSaveSession(null);cloud.user=null;cloud.group=null;cloud.queue=[];cloud.families=[];cloud.error="";applyLibraryData(cloudSnapshotLocal());cloudApplySettings(localDefaultSettings);names=["Jugador 1","Jugador 2"];
    });
    if(group){
      document.getElementById("cloud-reload").onclick=()=>cloudAction(()=>cloudLoadGroup(group,true));
      document.getElementById("cloud-import").onclick=()=>cloudAction(cloudImportLocal);
      const showInvite=async(rotate_code)=>{
        try{if(rotate_code&&!confirm("¿Invalidar el código anterior? Los miembros actuales conservarán el acceso."))return;const code=await cloudRpc("get_family_invite",{target_family:group.id,rotate_code});document.getElementById("cloud-invite-result").textContent=code}catch(error){cloud.error=error.message;cloudUpdateStatus()}
      };
      if(group.owner_id===cloud.user.id){document.getElementById("cloud-invite").onclick=()=>showInvite(false);document.getElementById("cloud-rotate").onclick=()=>showInvite(true)}
      document.getElementById("cloud-history").onclick=renderCloudHistory;
    }
  }
  window.scrollTo(0,0);
}
async function cloudAction(action){
  if(cloud.busy)return;cloud.busy=true;cloud.error="";
  const buttons=app.querySelectorAll("button");buttons.forEach(b=>b.disabled=true);cloudUpdateStatus();
  try{await action()}catch(error){cloud.error=error.message||"No se pudo conectar a la familia."}
  finally{cloud.busy=false;if(cloud.panel)renderCloudPanel();else cloudUpdateStatus()}
}
function renderCloudHistory(){
  const history=cloud.history.filter(x=>x&&typeof x.date==="string"&&Array.isArray(x.players)&&Array.isArray(x.winners)).sort((a,b)=>b.date.localeCompare(a.date));
  const who=history.filter(x=>x.game==="who");const imp=history.filter(x=>x.game==="impostor");const mime=history.filter(x=>x.game==="mime");const taboo=history.filter(x=>x.game==="taboo");
  const counts=new Map();for(const match of history)for(const name of match.winners)if(typeof name==="string")counts.set(name,(counts.get(name)||0)+1);
  app.innerHTML='<div class="top"><div class="brand">Historial</div><button class="home-link" id="history-back">Volver</button></div><section class="panel cloud-section"><h2>Estadísticas</h2><p>¿Quién soy?: '+who.length+' partidas · Impostor: '+imp.length+' partidas · Mímica: '+mime.length+' partidas · Tabú: '+taboo.length+' partidas</p><h3>Victorias</h3>'+([...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,20).map(([name,count])=>'<div class="alive-row"><span>'+escapeHtml(name)+'</span><strong>'+count+'</strong></div>').join("")||'<p class="small">Todavía no hay partidas.</p>')+'</section><section class="panel cloud-section"><h2>Partidas recientes</h2>'+history.slice(0,100).map(x=>'<div class="cloud-match"><strong>'+(x.game==="who"?"¿Quién soy?":x.game==="mime"?"Mímica":x.game==="taboo"?"Tabú":"Impostor")+'</strong><span class="small">'+escapeHtml(new Date(x.date).toLocaleString("es-CR"))+'</span><p>Ganadores: '+x.winners.map(escapeHtml).join(", ")+'</p><p class="small">'+x.players.map(p=>escapeHtml(p?.name||"")+(Number.isFinite(p?.score)?" · "+p.score+" pts":"")).join(", ")+'</p></div>').join("")+'</section>';
  document.getElementById("history-back").onclick=renderCloudPanel;
}
export async function initializeLegacyAuth(){
  cloud.session=cloudRead(CLOUD_SESSION_KEY,null);
  const hash=new URLSearchParams(location.hash.slice(1));
  if(hash.get("access_token")&&hash.get("refresh_token")){
    cloudSaveSession({access_token:hash.get("access_token"),refresh_token:hash.get("refresh_token"),expires_in:Number(hash.get("expires_in"))||3600});
    history.replaceState(null,"",location.pathname+location.search);
  }
  if(!cloud.session)return;
  cloud.busy=true;
  try{await cloudGetUser();await cloudLoadFamilies();const id=localStorage.getItem(CLOUD_GROUP_KEY);if(cloud.families.some(f=>f.id===id))await cloudSelectGroup(id)}
  catch(error){cloud.error="No se pudo conectar. "+error.message}
  finally{cloud.busy=false}
  cloudUpdateStatus();
}
export function openLegacyFamily() {
  if (cloud.busy) return false;
  renderCloudPanel();
  app.hidden = false;
  return true;
}

export async function openLegacyGame(game, isCurrent) {
  if (cloud.busy) return false;
  if (cloud.group) {
    cloud.busy = true;
    try {
      await cloudLoadGroup(cloud.group, true);
    } catch (error) {
      cloud.error = error.message;
      cloudUpdateStatus();
      if (isCurrent()) {
        alert("No se pudieron actualizar los datos compartidos. Revisa tu conexión e intenta de nuevo.");
      }
      return false;
    } finally {
      cloud.busy = false;
    }
  }
  if (!isCurrent()) return false;
  activeGame = game;
  cloud.panel = false;
  if (game === "who") renderSetup();
  else if (game === "mime") renderMimeSetup();
  else if (game === "taboo") renderTabooSetup();
  else {
    if (names.length === 2 && names.every(isPlaceholder)) names.push("Jugador 3");
    renderImpostorSetup();
  }
  app.hidden = false;
  window.scrollTo(0, 0);
  return true;
}

export { cloudStatus as getFamilyStatus };
