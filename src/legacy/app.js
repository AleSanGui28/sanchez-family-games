import { gameLogos } from "../shared/game-logos";
import { cleanWord, normalizeWord, validCategoryName } from "../shared/words/normalization";
import { createTiltDetector } from "../features/who-am-i/domain/tilt-detector";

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
let motionAvailable=false,motionRequested=false,motionSampled=false,motionTimeout=null,feedbackTimeout=null,tiltStatus="";
const tiltDetector=createTiltDetector(direction=>gestureAnswer(direction==="up"));
function setTiltStatus(message){tiltStatus=message;const e=document.getElementById("motion-status");if(e)e.textContent=message}
function gestureAnswer(correct){
  if(!state||state.phase!=="playing"||mode!=="forehead")return;
  tiltDetector.reset();
  answer(correct);
  if(navigator.vibrate)navigator.vibrate(correct?70:[40,30,40]);
  const card=app.querySelector(".game-card");
  if(card&&state.phase==="playing"){card.classList.add(correct?"flash-correct":"flash-pass");clearTimeout(feedbackTimeout);feedbackTimeout=setTimeout(()=>card.classList.remove("flash-correct","flash-pass"),350)}
}
function handleOrientation(event){
  if(!state||state.phase!=="playing"||mode!=="forehead"||!Number.isFinite(event.beta)||!Number.isFinite(event.gamma))return;
  motionSampled=true;motionAvailable=true;clearTimeout(motionTimeout);
  const armed=tiltDetector.sample(event.beta,event.gamma,performance.now());
  setTiltStatus(armed?"Listo · ↑ acierto / ↓ pasar":"Vuelve a la pantalla perpendicular al suelo");
}
function resetOnScreenRotation(){
  if(!state||state.phase!=="playing"||mode!=="forehead")return;
  tiltDetector.reset();setTiltStatus("Vuelve a la pantalla perpendicular al suelo");
}
async function enableMotion(){
  if(motionRequested)return;
  motionRequested=true;
  try {
    if(typeof DeviceOrientationEvent==="undefined")throw new Error("Unsupported");
    if(typeof DeviceOrientationEvent.requestPermission==="function"){
      const permission=await DeviceOrientationEvent.requestPermission();
      if(permission!=="granted")throw new Error("Denied");
    }
    window.addEventListener("deviceorientation",handleOrientation,true);
    motionAvailable=true;
  }catch(error){motionAvailable=false}
}
function bindSwipe(){
  const card=app.querySelector(".gesture-card");if(!card)return;
  let start=null;
  card.addEventListener("pointerdown",event=>{start={x:event.clientX,y:event.clientY};card.setPointerCapture(event.pointerId)});
  card.addEventListener("pointercancel",()=>{start=null});
  card.addEventListener("pointerup",event=>{
    if(!start)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;start=null;
    if(Math.abs(dy)>55&&Math.abs(dy)>Math.abs(dx)*1.2)gestureAnswer(dy<0);
  });
}
let timeLimited=true,attemptLimit=0,bonusSeconds=0,passPenalty=0,recoverEnabled=false,tieEnabled=false,winTarget=0;
let mode="classic", wordSource="random", competition="individual", teamNames=["Equipo 1","Equipo 2"], teamAssignments=[0,1], categories=new Set(["Personajes","Videojuegos","Fútbol","Películas y series"]), names=["Jugador 1","Jugador 2"], duration=60, rounds=3, difficulty="mixed", state=null, clock=null;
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
function profilePanel(){
  return `<section class="profile-panel"><div class="profile-heading"><h3>Perfiles guardados</h3><span class="small">${profiles.length}</span></div><p class="small profile-description">Guarda un jugador con su botón «Guardar», y úsalo en tus próximas partidas.</p><div class="profile-list">${profiles.length?profiles.map(profile=>`<div class="profile-item"><span class="profile-avatar" aria-hidden="true">${escapeHtml(initials(profile.name))}</span>${editingProfileId===profile.id?`<form class="profile-edit" data-edit-form="${escapeHtml(profile.id)}"><input aria-label="Editar nombre del perfil" maxlength="24" value="${escapeHtml(profile.name)}" required><div class="profile-edit-actions"><button type="submit" class="profile-use">Guardar</button><button type="button" class="profile-link" data-cancel-edit>Cancelar</button></div></form>`:`<div class="profile-name"><strong>${escapeHtml(profile.name)}</strong><div class="profile-edit-actions"><button type="button" class="profile-link" data-edit-profile="${escapeHtml(profile.id)}">Editar</button><button type="button" class="profile-link" data-delete-profile="${escapeHtml(profile.id)}">Eliminar</button></div></div><button type="button" class="profile-use" data-use-profile="${escapeHtml(profile.id)}">Usar</button>`}</div>`).join(""):`<div class="profile-empty">Todavía no tienes perfiles guardados.</div>`}</div><p class="small profile-description">${cloud.group?"Se sincronizan con tu familia.":"Se guardan únicamente en este navegador."}</p><div class="profile-notice" role="status">${escapeHtml(profileMessage)}</div></section>`;
}
function bindProfiles(){
  app.querySelectorAll("[data-save-player]").forEach(button=>button.onclick=()=>savePlayerProfile(Number(button.dataset.savePlayer)));
  app.querySelectorAll("[data-use-profile]").forEach(button=>button.onclick=()=>useProfile(button.dataset.useProfile));
  app.querySelectorAll("[data-edit-profile]").forEach(button=>button.onclick=()=>{editingProfileId=button.dataset.editProfile;profileMessage="";renderSetup();app.querySelector("[data-edit-form] input")?.focus()});
  app.querySelectorAll("[data-delete-profile]").forEach(button=>button.onclick=()=>removeProfile(button.dataset.deleteProfile));
  app.querySelectorAll("[data-cancel-edit]").forEach(button=>button.onclick=()=>{editingProfileId=null;renderSetup()});
  app.querySelectorAll("[data-edit-form]").forEach(form=>form.onsubmit=event=>{event.preventDefault();renameProfile(form.dataset.editForm,form.querySelector("input").value)});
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
function groupOptions(){
  return `<h2>Forma de jugar</h2><div class="mode-grid"><button type="button" class="choice" data-competition="individual" aria-pressed="${competition==="individual"}"><span class="emoji">👤</span><strong>Individual</strong><span class="small">Cada persona suma sus puntos.</span></button><button type="button" class="choice" data-competition="teams" aria-pressed="${competition==="teams"}"><span class="emoji">👥</span><strong>Por equipos</strong><span class="small">Los puntos se comparten con el equipo.</span></button></div>`;
}
function teamSetup(){
  if(competition!=="teams")return "";
  return `<section class="team-config"><div class="team-config-header"><h3>Equipos</h3><button class="profile-link" type="button" id="balance-teams">Repartir automáticamente</button></div><label class="team-count-label">Cantidad de equipos<select id="team-count">${[2,3,4].map(count=>`<option value="${count}" ${count===teamNames.length?"selected":""}>${count} equipos</option>`).join("")}</select></label><div class="team-name-grid">${teamNames.map((name,index)=>`<label class="team-name-field"><span class="team-dot" style="background:${teamColors[index]}"></span><input type="text" aria-label="Nombre del equipo ${index+1}" maxlength="24" value="${escapeHtml(name)}" data-team-name="${index}"></label>`).join("")}</div><p class="small">Cada equipo tiene un turno por ronda. La persona que adivina va rotando entre sus integrantes.</p></section>`;
}
function playerTeamSelect(index){
  if(competition!=="teams")return "";
  return `<label class="player-team-label">Equipo<select data-team-assignment="${index}" aria-label="Equipo del jugador ${index+1}">${teamNames.map((_,team)=>`<option value="${team}" ${teamAssignments[index]===team?"selected":""}>${escapeHtml(displayTeamName(team))}</option>`).join("")}</select></label>`;
}
function bindTeamControls(){
  app.querySelectorAll("[data-competition]").forEach(button=>button.onclick=()=>{competition=button.dataset.competition;syncTeamAssignments();renderSetup()});
  if(competition!=="teams")return;
  document.getElementById("team-count").onchange=event=>{
    const count=Number(event.target.value);
    if(count<teamNames.length)teamNames=teamNames.slice(0,count);
    while(teamNames.length<count)teamNames.push("Equipo "+(teamNames.length+1));
    balanceTeams();renderSetup();
  };
  document.getElementById("balance-teams").onclick=()=>{balanceTeams();renderSetup()};
  app.querySelectorAll("[data-team-name]").forEach(input=>input.oninput=()=>{
    const index=Number(input.dataset.teamName);teamNames[index]=input.value;
    app.querySelectorAll("[data-team-assignment]").forEach(select=>{
      const option=select.options[index];if(option)option.textContent=displayTeamName(index);
    });
  });
  app.querySelectorAll("[data-team-assignment]").forEach(select=>select.onchange=()=>{teamAssignments[Number(select.dataset.teamAssignment)]=Number(select.value)});
}
function removePlayer(index){
  if(!Number.isInteger(index)||index<0||index>=names.length)return;
  names.splice(index,1);
  teamAssignments.splice(index,1);
  renderSetup();
}
function canStartGame(){
  if(names.length<2){
    document.getElementById("player-error").textContent="Necesitas al menos 2 jugadores para empezar.";
    document.getElementById("players-heading").scrollIntoView({behavior:"smooth",block:"start"});
    return false;
  }
  if(competition==="teams"){
    syncTeamAssignments();
    if(teamNames.some((_,index)=>!teamAssignments.includes(index))){
      document.getElementById("player-error").textContent="Cada equipo necesita al menos un jugador.";
      document.getElementById("players-heading").scrollIntoView({behavior:"smooth",block:"start"});
      return false;
    }
    const normalized=teamNames.map((_,index)=>normalizeProfileName(displayTeamName(index)));
    if(new Set(normalized).size!==normalized.length){
      document.getElementById("player-error").textContent="Los equipos deben tener nombres diferentes.";
      document.getElementById("players-heading").scrollIntoView({behavior:"smooth",block:"start"});
      return false;
    }
  }
  return true;
}
function customWordMode(){return mode==="classic"&&wordSource==="custom"}
function updateWordSourceUI(){
  document.getElementById("word-source-section").hidden=mode!=="classic";
  document.getElementById("category-section").hidden=customWordMode();
  document.getElementById("difficulty-label").hidden=customWordMode();
  app.querySelectorAll("[data-word-source]").forEach(button=>button.setAttribute("aria-pressed",button.dataset.wordSource===wordSource));
}
function advancedRules(){
  return `<div class="rule-card"><label class="rule-switch"><span>Tiempo limitado <small>Desactívalo para jugar sin reloj.</small></span><input id="time-limited" type="checkbox" ${timeLimited?"checked":""}></label></div>
  <div class="rule-card"><label>Intentos por palabra<select id="attempt-limit">${[0,1,2,3,5].map(n=>`<option value="${n}" ${attemptLimit===n?"selected":""}>${n===0?"Sin límite":n+" intento(s)"}</option>`).join("")}</select></label><span class="small">Marca las respuestas incorrectas durante el turno.</span></div>
  <div class="rule-card" id="bonus-rule" ${!timeLimited?"hidden":""}><label>Tiempo adicional por acierto<select id="time-bonus">${[0,5,10,15,20].map(n=>`<option value="${n}" ${bonusSeconds===n?"selected":""}>${n===0?"Desactivado":"+"+n+" segundos"}</option>`).join("")}</select></label><span class="small">En clásico se guarda para el siguiente turno del jugador o equipo.</span></div>
  <div class="rule-card"><label>Penalización al pasar<select id="pass-penalty">${[0,1,2,3].map(n=>`<option value="${n}" ${passPenalty===n?"selected":""}>${n===0?"Sin penalización":"−"+n+" punto(s)"}</option>`).join("")}</select></label><span class="small">El marcador puede quedar negativo.</span></div>
  <div class="rule-card"><label class="rule-switch"><span>Recuperar palabra <small>Una segunda oportunidad por palabra pasada.</small></span><input id="recover-words" type="checkbox" ${recoverEnabled?"checked":""}></label></div>
  <div class="rule-card"><label class="rule-switch"><span>Desempate automático <small>Rondas extra solo para quienes empaten en primer lugar.</small></span><input id="auto-tie" type="checkbox" ${tieEnabled?"checked":""}></label></div>
  <div class="rule-card"><label>Victoria por puntos<select id="win-target">${[0,3,5,10,15,20,30,50].map(n=>`<option value="${n}" ${winTarget===n?"selected":""}>${n===0?"Por rondas":"Primero en llegar a "+n}</option>`).join("")}</select></label><span class="small">Con una meta de puntos, las rondas continúan hasta alcanzar la meta.</span></div>`;
}
function updateRulesUI(){
  document.getElementById("duration-label").hidden=!timeLimited;
  document.getElementById("bonus-rule").hidden=!timeLimited;
  document.getElementById("rounds-label").hidden=winTarget>0;
}
function bindAdvancedRules(){
  document.getElementById("time-limited").onchange=event=>{timeLimited=event.target.checked;updateRulesUI()};
  document.getElementById("attempt-limit").onchange=event=>attemptLimit=Number(event.target.value);
  document.getElementById("time-bonus").onchange=event=>bonusSeconds=Number(event.target.value);
  document.getElementById("pass-penalty").onchange=event=>passPenalty=Number(event.target.value);
  document.getElementById("recover-words").onchange=event=>recoverEnabled=event.target.checked;
  document.getElementById("auto-tie").onchange=event=>tieEnabled=event.target.checked;
  document.getElementById("win-target").onchange=event=>{winTarget=Number(event.target.value);updateRulesUI()};
}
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
function gameHelpMarkup(game){
  const guide=gameGuides[game];
  return `<button type="button" class="help-button ${game==="impostor"?"help-red":""}" id="open-game-help"><span class="help-icon" aria-hidden="true">?</span><span><strong>Cómo jugar</strong><small>Reglas y guía paso a paso</small></span><span class="help-chevron" aria-hidden="true">›</span></button><dialog class="game-help-dialog ${game==="impostor"?"help-red":""}" id="game-help-dialog" aria-labelledby="game-help-title"><div class="help-dialog-shell"><header class="help-header"><div><div class="small">Sánchez Family Games</div><h2 id="game-help-title">${guide.title}</h2></div><button type="button" class="help-close" id="close-game-help" aria-label="Cerrar instrucciones">✕</button></header><div class="help-content"><p class="help-intro">${guide.intro}</p>${guide.sections.map(section=>`<section class="help-section"><h3>${section.title}</h3>${section.text?`<p>${section.text}</p>`:""}${section.steps?`<ol class="help-steps">${section.steps.map(([heading,description])=>`<li><strong>${heading}</strong><p>${description}</p></li>`).join("")}</ol>`:""}${section.items?`<dl class="help-definitions">${section.items.map(([heading,description])=>`<div><dt>${heading}</dt><dd>${description}</dd></div>`).join("")}</dl>`:""}</section>`).join("")}</div><footer class="help-footer"><button type="button" class="primary" id="help-done">¡Entendido!</button></footer></div></dialog>`;
}
function bindGameHelp(){
  const trigger=document.getElementById("open-game-help"),dialog=document.getElementById("game-help-dialog");
  if(!trigger||!dialog)return;
  const close=()=>dialog.close();
  trigger.onclick=()=>{
    if(!dialog.open){dialog.showModal();dialog.querySelector(".help-content").scrollTop=0;document.getElementById("close-game-help").focus()}
  };
  document.getElementById("close-game-help").onclick=close;
  document.getElementById("help-done").onclick=close;
  dialog.addEventListener("click",event=>{if(event.target===dialog)close()});
  dialog.addEventListener("close",()=>trigger.focus());
}
function renderSetup(){if(activeGame==="taboo"){renderTabooSetup();return}if(activeGame==="mime"){renderMimeSetup();return}if(activeGame==="impostor"){renderImpostorSetup();return}activeGame="who";clearInterval(clock);state=null;syncTeamAssignments();app.innerHTML=`<div class="top"><div class="brand app-brand">Sánchez <span>Family Games</span></div><button id="home-menu" class="home-link">Menú de juegos</button></div><section class="hero who-hero"><h1 class="visually-hidden">¿Quién soy?</h1><img class="who-hero-logo" src="${gameLogos.who}" alt="" width="1254" height="1254"><p>Adivina, da pistas y reta a tus amigos.</p></section>${gameHelpMarkup("who")}<h2>Modalidad</h2><div class="mode-grid"><button class="choice" data-mode="classic" aria-pressed="${mode==="classic"}"><span class="emoji">🤔</span><strong>Clásico</strong><span class="small">Preguntas de sí o no.</span></button><button class="choice" data-mode="forehead" aria-pressed="${mode==="forehead"}"><span class="emoji">📱</span><strong>En la frente</strong><span class="small">Pistas contrarreloj.</span></button></div><section id="word-source-section" ${mode!=="classic"?"hidden":""}><h2>Palabras del clásico</h2><div class="mode-grid"><button type="button" class="choice" data-word-source="random" aria-pressed="${wordSource==="random"}"><span class="emoji">🎲</span><strong>Aleatorias</strong><span class="small">El juego elige la palabra.</span></button><button type="button" class="choice" data-word-source="custom" aria-pressed="${wordSource==="custom"}"><span class="emoji">✍️</span><strong>Personalizadas</strong><span class="small">Los demás escriben la palabra secreta.</span></button></div></section><section id="category-section" ${customWordMode()?"hidden":""}><h2>Categorías <span class="small" id="category-count">· ${categories.size} de ${Object.keys(bank).length}</span></h2><div class="category-tools"><button id="select-all" type="button">Seleccionar todas</button><button id="clear-all" type="button">Limpiar</button></div><div class="notice" id="category-error" role="alert"></div><div class="category-grid">${Object.entries(bank).map(([key,value])=>`<button class="choice" data-category="${escapeHtml(key)}" aria-pressed="${categories.has(key)}" ${categoryHasWords(key)?"":"disabled"}><span class="emoji">${value.icon}</span><span class="category-name"><strong>${escapeHtml(key)}</strong><span class="small">${value.easy.length+value.hard.length} palabras</span></span></button>`).join("")}</div></section>${groupOptions()}<h2 id="players-heading">Jugadores <span class="small">· ${names.length} de 12</span></h2><div class="panel">${teamSetup()}${names.map((name,i)=>`<div class="player-block"><div class="player-row"><input maxlength="24" aria-label="Nombre del jugador ${i+1}" value="${escapeHtml(name)}" data-name="${i}"><button class="profile-save" data-save-player="${i}" aria-label="Guardar perfil del jugador ${i+1}">Guardar</button><button class="remove" data-remove="${i}" aria-label="Quitar de la partida: ${escapeHtml(name||"Jugador "+(i+1))}" title="Quitar jugador de la partida">✕</button></div>${playerTeamSelect(i)}</div>`).join("")}<button class="add" id="add" ${names.length>=12?"disabled":""}>+ Añadir jugador</button><div class="notice" id="player-error" role="alert">${names.length<2?"Necesitas al menos 2 jugadores para empezar.":""}</div>${profilePanel()}</div><h2>Reglas</h2><div class="panel settings"><label id="duration-label" ${!timeLimited?"hidden":""}>Tiempo por turno<select id="duration">${[30,45,60,90,120].map(n=>`<option value="${n}" ${duration===n?"selected":""}>${n} segundos</option>`).join("")}</select></label><label id="rounds-label" ${winTarget>0?"hidden":""}>Rondas por ${competition==="teams"?"equipo":"jugador"}<select id="rounds">${[1,2,3,5,10].map(n=>`<option value="${n}" ${rounds===n?"selected":""}>${n}</option>`).join("")}</select></label><label id="difficulty-label" ${customWordMode()?"hidden":""}>Dificultad<select id="difficulty"><option value="mixed" ${difficulty==="mixed"?"selected":""}>Mixta</option><option value="easy" ${difficulty==="easy"?"selected":""}>Fácil</option><option value="hard" ${difficulty==="hard"?"selected":""}>Difícil</option></select></label></div><h2>Reglas adicionales</h2><div class="advanced-rules">${advancedRules()}</div><div class="sticky"><button class="primary" id="start">Empezar partida</button></div><div class="notice" id="error" role="alert"></div>`;
app.querySelectorAll("[data-mode]").forEach(button=>button.onclick=()=>{mode=button.dataset.mode;app.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",b===button));updateWordSourceUI()});
app.querySelectorAll("[data-word-source]").forEach(button=>button.onclick=()=>{wordSource=button.dataset.wordSource;updateWordSourceUI()});
function updateCategories(){app.querySelectorAll("[data-category]").forEach(button=>button.setAttribute("aria-pressed",categories.has(button.dataset.category)));document.getElementById("category-count").textContent="· "+categories.size+" de "+Object.keys(bank).length;}
app.querySelectorAll("[data-category]").forEach(button=>button.onclick=()=>{const key=button.dataset.category;if(categories.has(key))categories.delete(key);else categories.add(key);updateCategories()});
document.getElementById("select-all").onclick=()=>{categories=new Set(Object.keys(bank).filter(categoryHasWords));updateCategories()};
document.getElementById("clear-all").onclick=()=>{categories.clear();updateCategories()};
app.querySelectorAll("[data-name]").forEach(input=>input.oninput=()=>names[Number(input.dataset.name)]=input.value);bindProfiles();bindTeamControls();bindAdvancedRules();bindHome();bindGameHelp();
app.querySelectorAll("[data-remove]").forEach(button=>button.onclick=()=>removePlayer(Number(button.dataset.remove)));
document.getElementById("add").onclick=()=>{if(names.length<12){let number=1;while(names.some(name=>normalizeProfileName(name)===normalizeProfileName("Jugador "+number)))number++;names.push("Jugador "+number);renderSetup()}};
document.getElementById("duration").onchange=e=>duration=Number(e.target.value);document.getElementById("rounds").onchange=e=>rounds=Number(e.target.value);document.getElementById("difficulty").onchange=e=>difficulty=e.target.value;
document.getElementById("start").onclick=()=>{if(!canStartGame())return;if(!customWordMode()&&(!categories.size||!hasPlayableWords())){const message=categories.size?"Las categorías elegidas no tienen palabras de esta dificultad. Selecciona otra dificultad o categoría.":"Elige al menos una categoría con palabras.";document.getElementById("category-error").textContent=message;app.querySelector(".category-grid").scrollIntoView({behavior:"smooth",block:"start"});return}names=names.map((n,i)=>n.trim()||"Jugador "+(i+1));startGame()};}
function makeDeck(){const cards=[],seen=new Set();for(const category of categories){const group=bank[category];const words=difficulty==="mixed"?[...group.easy,...group.hard]:group[difficulty];for(const word of words){const key=normalizeWord(word);if(seen.has(key))continue;seen.add(key);cards.push({word,category,icon:group.icon})}}return shuffle(cards)}
function startGame(){
  cloudSaveSettings("who");
  syncTeamAssignments();
  const players=names.map(name=>({name,score:0}));
  const teams=competition==="teams"?teamNames.map((_,index)=>({name:displayTeamName(index),color:teamColors[index],members:teamAssignments.flatMap((team,playerIndex)=>team===index?[playerIndex]:[])})):null;
  state={deck:makeDeck(),players,teams,turn:0,results:[],card:null,phase:"ready",deadline:0,bonusByEntry:{},tie:null,targetReached:false};
  ready();
}
function turnsPerRound(){return state.teams?state.teams.length:state.players.length}
function totalTurns(){return winTarget>0?Infinity:turnsPerRound()*rounds}
function activeIndex(){return state.tie?state.tie.indices[state.tie.position]:state.turn%turnsPerRound()}
function activeTeam(){return state.teams?state.teams[activeIndex()]:null}
function round(){return state.tie?state.tie.round:Math.floor(state.turn/turnsPerRound())+1}
function roundLabel(){return state.tie?"Desempate · ronda "+state.tie.round:winTarget>0?"Ronda "+round()+" · Meta "+winTarget+" pts":"Ronda "+round()+"/"+rounds}
function player(){
  const team=activeTeam();
  const rotation=state.tie?Math.floor(state.turn/turnsPerRound())+state.tie.round-1:round()-1;
  return team?state.players[team.members[rotation%team.members.length]]:state.players[activeIndex()];
}
function teamScore(team){return team.members.reduce((total,index)=>total+state.players[index].score,0)}
function activeScore(){if(state.tie)return state.tie.scores[activeIndex()]||0;const team=activeTeam();return team?teamScore(team):player().score}
function changeScore(delta){
  if(state.tie)state.tie.scores[activeIndex()]=(state.tie.scores[activeIndex()]||0)+delta;
  else player().score+=delta;
}
function timed(){return timeLimited}
function remainingTime(){return timed()?Math.max(0,state.deadline-Date.now()):Infinity}
function timeText(remaining){return timed()?Math.ceil(remaining/1000):"∞"}
function turnSeconds(){return duration+(timed()?(state.bonusByEntry[activeIndex()]||0):0)}
function progressPercent(remaining){return timed()?Math.min(100,remaining/Math.max(1,state.turnBudget)*100):100}
function stopTurnClock(){
  clearInterval(clock);clearTimeout(motionTimeout);clearTimeout(feedbackTimeout);tiltDetector.reset();
}
function setupMotionForTurn(){
  if(mode!=="forehead")return;
  tiltDetector.reset();motionSampled=false;clearTimeout(motionTimeout);
  tiltStatus=motionAvailable?"Mantén la pantalla perpendicular al suelo":"Sensor no disponible · usa botones o desliza";
  motionTimeout=setTimeout(()=>{if(!motionSampled)setTiltStatus("Sensor no disponible · usa botones o desliza")},1800);
}
function startTurnClock(){
  state.phase="playing";setupMotionForTurn();renderPlay();
  if(state.phase==="playing"&&timed())clock=setInterval(updateTimer,100);
}
function activeTeamLabel(){const team=activeTeam();return team?`<div class="active-team" style="--team-color:${team.color}"><span class="team-dot"></span>${escapeHtml(team.name)}</div>`:""}
function competitionEntries(){
  const entries=state.teams?state.teams.map(team=>({name:team.name,color:team.color,score:teamScore(team),members:team.members.map(index=>state.players[index].name)})):state.players;
  return entries.map((entry,index)=>({...entry,index,tieScore:state.tie?.scores[index]||0}));
}
function nextCard(){
  if(state.deferred?.length){const next=state.deferred.shift();state.card=next.card;state.attemptsLeft=next.attemptsLeft;return}
  if(!state.deck.length){state.deck=makeDeck();if(state.deck.length>1&&state.deck.at(-1).word===state.card?.word)state.deck.unshift(state.deck.pop())}
  state.card={...state.deck.pop(),recovered:false};state.attemptsLeft=attemptLimit;
}
function ready(){clearInterval(clock);state.phase="ready";state.results=[];state.recoverQueue=[];state.deferred=[];state.attemptsLeft=attemptLimit;state.targetReached=false;if(customWordMode())state.card=null;else nextCard();app.innerHTML=`<section class="stage ${mode==="forehead"?"forehead-ready":""}"><div class="tag">${roundLabel()}</div>${activeTeamLabel()}<div class="bigemoji">${mode==="classic"?"🤔":"📱"}</div><h1>¡Tu turno, <br>${escapeHtml(player().name)}!</h1><p>${mode==="classic"?(customWordMode()?"Entrega el celular a otra persona para que escriba la palabra que debes adivinar. No mires la pantalla.":"Entrega el celular a alguien para que vea la palabra en secreto. Luego haz preguntas que se respondan con sí o no."):`<span class="phone-instruction">Gira el celular a horizontal y colócalo en tu frente, con la pantalla mirando a los demás. Inclina la pantalla hacia el techo para acertar o hacia el suelo para pasar. Entre movimientos, vuelve a mantener la pantalla perpendicular al suelo.</span><span class="desktop-instruction">La persona que adivina debe mirar hacia otro lado. Los demás ven la palabra en la pantalla y dan pistas. Marquen aciertos con ↑ o pases con ↓.</span>`}</p><p>${timed()?"Tiempo: "+turnSeconds()+" segundos":"Sin límite de tiempo"}</p>${mode==="forehead"?'<div class="rotate-hint">📱 ↻ Gira el celular a horizontal. Activa la rotación automática si hace falta.</div>':""}<button class="primary" id="ready">${mode==="classic"?(customWordMode()?"Escribir palabra secreta":"Mostrar palabra a los demás"):"Estoy listo"}</button><button class="exit" id="quit">Salir de la partida</button></section>`;document.getElementById("ready").onclick=async()=>{if(mode==="classic"){if(customWordMode())enterCustomWord();else reveal();return}document.getElementById("ready").disabled=true;await enableMotion();begin()};bindQuit();window.scrollTo(0,0)}
function saveCustomWord(value,category=""){
  if(!state||state.phase!=="custom-entry")return false;
  const word=cleanWord(value);
  if(!word||word.length>80)return false;
  const chosen=Object.hasOwn(bank,category)?bank[category]:null;
  state.card={word,category:chosen?category:"Palabra personalizada",icon:chosen?chosen.icon:"✍️"};
  return true;
}
function enterCustomWord(){
  state.phase="custom-entry";
  app.innerHTML=`<section class="stage"><div class="tag">Solo para los demás jugadores</div><div class="bigemoji">✍️</div><h1>Palabra secreta</h1><p>Escribe lo que debe adivinar ${escapeHtml(player().name)} sin que vea la pantalla.</p><form id="custom-word-form" class="custom-word-form"><label for="custom-word">Palabra o frase</label><input id="custom-word" maxlength="80" placeholder="Escribe aquí…" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" required><label for="custom-category">Categoría</label><select id="custom-category"><option value="">Sin categoría</option>${Object.entries(bank).map(([key,value])=>`<option value="${escapeHtml(key)}">${value.icon} ${escapeHtml(key)}</option>`).join("")}</select><button type="button" id="show-create-category" class="create-category-toggle" aria-expanded="false">+ Crear categoría</button><div class="create-category-panel" id="create-category-panel" hidden><label for="new-category-name">Nombre de la categoría</label><input type="text" id="new-category-name" maxlength="36" placeholder="Ej. Superhéroes" autocomplete="off"><label for="new-category-icon">Icono</label><select id="new-category-icon">${customCategoryIcons.map(icon=>`<option value="${icon}">${icon}</option>`).join("")}</select><button type="button" class="secondary" id="create-category">Crear y seleccionar</button><div id="create-category-status" role="status" class="custom-save-status"></div></div><div class="custom-save-panel"><label for="custom-level">Dificultad al guardar</label><select id="custom-level"><option value="easy">Fácil</option><option value="hard">Difícil</option></select><button type="button" class="secondary" id="save-custom-word" disabled>Guardar en la categoría</button><div id="custom-save-status" class="custom-save-status" role="status">Escribe una palabra y selecciona una categoría para guardarla.</div><p class="small">Las palabras guardadas aparecerán en futuras partidas aleatorias de este navegador.</p></div><div class="notice" id="custom-word-error" role="alert"></div><button class="primary" type="submit">Ocultar e iniciar turno</button></form><button class="exit" id="quit">Salir de la partida</button></section>`;
  const input=document.getElementById("custom-word"),category=document.getElementById("custom-category"),level=document.getElementById("custom-level"),saveButton=document.getElementById("save-custom-word"),status=document.getElementById("custom-save-status");
  function refreshValidation(){
    const word=cleanWord(input.value);
    const duplicates=existingWordCategories(word);
    if(!word){status.textContent="Escribe una palabra para comprobar si ya existe.";status.dataset.kind="neutral"}
    else if(duplicates.length){status.textContent="Ya existe en: "+duplicates.join(", ")+". Puedes jugarla sin volver a guardarla.";status.dataset.kind="warning"}
    else if(!category.value){status.textContent="Selecciona una categoría para guardarla.";status.dataset.kind="neutral"}
    else{status.textContent="Palabra nueva. Puedes guardarla en "+category.value+".";status.dataset.kind="success"}
    saveButton.disabled=!word||word.length>80||!category.value||duplicates.length>0;
  }
  input.oninput=refreshValidation;category.onchange=refreshValidation;
  const createPanel=document.getElementById("create-category-panel"),showCreate=document.getElementById("show-create-category"),newName=document.getElementById("new-category-name"),newIcon=document.getElementById("new-category-icon"),createStatus=document.getElementById("create-category-status");
  showCreate.onclick=()=>{
    createPanel.hidden=!createPanel.hidden;showCreate.setAttribute("aria-expanded",String(!createPanel.hidden));
    if(!createPanel.hidden)newName.focus();
  };
  function handleCreateCategory(){
    const result=createCustomCategory(newName.value,newIcon.value);
    createStatus.textContent=result.message;
    createStatus.dataset.kind=result.ok?"success":"warning";
    if(result.ok){
      const option=document.createElement("option");option.value=result.name;option.textContent=newIcon.value+" "+result.name;category.appendChild(option);category.value=result.name;
      newName.value="";createPanel.hidden=true;showCreate.setAttribute("aria-expanded","false");
      refreshValidation();status.textContent=result.message+" Ya puedes guardar la palabra.";status.dataset.kind="success";
    }else if(result.existing){
      category.value=result.existing;refreshValidation();
    }
  }
  document.getElementById("create-category").onclick=handleCreateCategory;
  newName.onkeydown=event=>{if(event.key==="Enter"){event.preventDefault();handleCreateCategory()}};
  saveButton.onclick=()=>{
    const result=addWordToCategory(input.value,category.value,level.value);
    refreshValidation();
    status.textContent=result.message;
    status.dataset.kind=result.ok?"success":"warning";
    if(result.ok)saveButton.disabled=true;
  };
  document.getElementById("custom-word-form").onsubmit=event=>{
    event.preventDefault();
    if(!saveCustomWord(input.value,category.value)){document.getElementById("custom-word-error").textContent="Escribe una palabra o frase válida.";return}
    input.value="";begin();
  };
  bindQuit();
}
function reveal(){state.phase="reveal";app.innerHTML=`<section class="stage"><div class="tag">Solo para los demás jugadores</div><p>No le enseñen la pantalla a ${escapeHtml(player().name)}.</p><div class="game-card reveal-card"><div class="category">${state.card.icon} ${escapeHtml(state.card.category)}</div><div class="word">${escapeHtml(state.card.word)}</div></div><button class="primary" id="hide">Ocultar e iniciar turno</button><button class="exit" id="quit">Salir de la partida</button></section>`;document.getElementById("hide").onclick=begin;bindQuit()}
function begin(){
  state.turnBudget=timed()?turnSeconds()*1000:Infinity;
  state.bonusByEntry[activeIndex()]=0;
  state.deadline=timed()?Date.now()+state.turnBudget:Infinity;
  state.attemptsLeft=attemptLimit;startTurnClock();
}
function pauseTurn(){
  if(!state||state.phase!=="playing")return;
  const remaining=remainingTime();
  if(remaining===0){updateTimer();return}
  state.remaining=remaining;state.phase="paused";stopTurnClock();renderPause();
}
function renderPause(){
  app.innerHTML=`<section class="game-area ${mode==="forehead"?"forehead-pause":""}"><div class="game-head"><div><div class="small">${roundLabel()}</div><h3>${escapeHtml(player().name)}</h3>${activeTeamLabel()}</div><div class="timer">${timeText(state.remaining)}</div><div class="tag">★ ${activeScore()} pts</div></div>${timed()?`<div class="progress"><div style="width:${progressPercent(state.remaining)}%"></div></div>`:""}<div class="game-card paused-card"><div class="pause-symbol" aria-hidden="true">Ⅱ</div><div class="word">En pausa</div><div class="category">${timed()?"El tiempo está detenido":"Turno detenido"}</div></div><button class="primary" id="resume">▶ Reanudar turno</button><div class="keyboard-guide"><kbd>P</kbd> Reanudar</div><button class="exit" id="quit">Terminar partida</button></section>`;
  document.getElementById("resume").onclick=resumeTurn;bindQuit();
}
function resumeTurn(){
  if(!state||state.phase!=="paused")return;
  state.deadline=timed()?Date.now()+state.remaining:Infinity;
  startTurnClock();
}
function renderPlay(){
  const remaining=remainingTime();
  app.innerHTML=`<section class="game-area ${mode==="forehead"?"forehead-play":""}"><div class="game-head"><div><div class="small">${roundLabel()}</div><h3>${escapeHtml(player().name)}</h3>${activeTeamLabel()}</div><div class="timer" id="timer">${timeText(remaining)}</div><div class="tag">★ ${activeScore()} pts</div></div>${timed()?`<div class="progress"><div id="bar" style="width:${progressPercent(remaining)}%"></div></div>`:""}<div class="turn-controls"><button class="pause-button" id="pause" aria-label="Pausar turno"><span aria-hidden="true">Ⅱ</span> Pausar</button>${mode==="forehead"?'<button class="pause-button" id="end-turn">Finalizar turno</button>':""}</div><div class="game-card ${mode==="forehead"?"gesture-card":""}"><div class="category">${state.card.icon} ${escapeHtml(state.card.category)}</div>${mode==="classic"?'<div class="hidden-word">?</div><div class="category">Haz preguntas de sí o no</div>':`<div class="word ${state.card.word.length>40?"very-long-word":state.card.word.length>22?"long-word":""}">${escapeHtml(state.card.word)}</div>`}${attemptLimit>0?`<div class="attempt-tag">Intentos restantes: ${state.attemptsLeft}</div>`:""}</div>${mode==="forehead"?'<div class="forehead-controls">':""}<div class="actions"><button class="danger" id="pass">Pasar${passPenalty?" (−"+passPenalty+")":""}</button><button class="primary" id="correct">¡Adivinó!</button></div>${attemptLimit>0?`<button class="secondary compact" id="wrong">Respuesta incorrecta · ${state.attemptsLeft} intento(s)</button>`:""}${mode==="forehead"&&recoverEnabled&&state.recoverQueue.length?`<button class="secondary compact" id="recover">Recuperar palabra (${state.recoverQueue.length})</button>`:""}${mode==="classic"?'<div class="small" style="text-align:center">Quien conozca la respuesta debe marcar el resultado.</div>':`<div class="tilt-guide"><span><b>↑ Acierto</b></span><span><b class="skip">↓ Pasar</b></span></div><div class="motion-status" id="motion-status" role="status">${tiltStatus}</div>`}<div class="keyboard-guide"><kbd>↑</kbd> Acierto <kbd>↓</kbd> Pasar <kbd>P</kbd> Pausar</div><button class="exit" id="quit">Terminar partida</button>${mode==="forehead"?"</div>":""}</section>`;
  document.getElementById("pause").onclick=pauseTurn;
  document.getElementById("pass").onclick=()=>answer(false);
  document.getElementById("correct").onclick=()=>answer(true);
  if(attemptLimit>0)document.getElementById("wrong").onclick=wrongGuess;
  if(mode==="forehead"){
    document.getElementById("end-turn").onclick=()=>finishTurn();
    if(recoverEnabled&&state.recoverQueue.length)document.getElementById("recover").onclick=recoverWord;
  }
  bindQuit();bindSwipe();updateTimer();
}
function updateTimer(){
  if(!state||state.phase!=="playing"||!timed())return;
  const remaining=remainingTime(),seconds=Math.ceil(remaining/1000);
  document.getElementById("timer").textContent=seconds;
  document.getElementById("timer").style.color=seconds<=10?"#fc8db5":"";
  document.getElementById("bar").style.width=progressPercent(remaining)+"%";
  if(remaining===0){state.results.push({word:state.card.word,correct:false,timeout:true,delta:0});finishTurn()}
}
function checkActiveTurn(){
  if(!state||state.phase!=="playing")return false;
  if(remainingTime()===0){updateTimer();return false}return true;
}
function wrongGuess(){
  if(!checkActiveTurn()||!attemptLimit)return;
  state.attemptsLeft--;
  if(state.attemptsLeft<=0)resolveWord("attempts");
  else renderPlay();
}
function answer(correct){if(checkActiveTurn())resolveWord(correct?"correct":"pass")}
function resolveWord(result){
  const correct=result==="correct",passed=result==="pass",delta=correct?1:passed?-passPenalty:0;
  changeScore(delta);
  state.results.push({word:state.card.word,correct,reason:result,delta});
  if(correct&&timed()&&bonusSeconds>0){
    if(mode==="forehead"){state.deadline+=bonusSeconds*1000;state.turnBudget+=bonusSeconds*1000}
    else state.bonusByEntry[activeIndex()]=(state.bonusByEntry[activeIndex()]||0)+bonusSeconds;
  }
  if(!state.tie&&winTarget>0&&activeScore()>=winTarget){state.targetReached=true;finishTurn();return}
  if(passed&&recoverEnabled&&!state.card.recovered&&remainingTime()>0){
    const recoverable={card:{...state.card,recovered:true},attemptsLeft:state.attemptsLeft};
    if(mode==="classic"){
      state.classicRecovery=recoverable;state.remaining=remainingTime();state.phase="recovery-choice";stopTurnClock();renderRecoveryChoice();return;
    }
    state.recoverQueue.push(recoverable);
  }
  if(mode==="classic"){finishTurn();return}
  nextCard();renderPlay();
}
function renderRecoveryChoice(){
  app.innerHTML=`<section class="stage"><div class="bigemoji">🔄</div><h1>¿Otra oportunidad?</h1><p>La palabra sigue oculta. Puedes recuperarla una vez y usar el tiempo restante${passPenalty?". La penalización se mantiene.":"."}</p><div class="tag">${timed()?timeText(state.remaining)+" segundos restantes":"Sin límite de tiempo"}</div><button class="primary" id="recover">Recuperar palabra</button><button class="secondary" id="skip-recovery">No, terminar turno</button><button class="exit" id="quit">Terminar partida</button></section>`;
  document.getElementById("recover").onclick=recoverWord;
  document.getElementById("skip-recovery").onclick=()=>finishTurn();bindQuit();
}
function recoverWord(){
  if(state.phase==="recovery-choice"){
    const saved=state.classicRecovery;state.classicRecovery=null;
    state.card=saved.card;state.attemptsLeft=saved.attemptsLeft;
    state.deadline=timed()?Date.now()+state.remaining:Infinity;startTurnClock();return;
  }
  if(!checkActiveTurn()||!state.recoverQueue.length)return;
  state.deferred.unshift({card:state.card,attemptsLeft:state.attemptsLeft});
  const saved=state.recoverQueue.shift();state.card=saved.card;state.attemptsLeft=saved.attemptsLeft;
  tiltDetector.reset();renderPlay();
}
function tieRank(entry){
  if(!state.tie)return 0;
  return state.tie.indices.includes(entry.index)?Number.MAX_SAFE_INTEGER:(state.tie.eliminated?.[entry.index]||0);
}
function sortedEntries(){return [...competitionEntries()].sort((a,b)=>b.score-a.score||tieRank(b)-tieRank(a)||b.tieScore-a.tieScore)}
function leadingEntries(){const entries=sortedEntries();return entries.filter(entry=>entry.score===entries[0].score&&tieRank(entry)===tieRank(entries[0])&&entry.tieScore===entries[0].tieScore)}
function scores(){
  const entries=sortedEntries(),leaders=leadingEntries().map(entry=>entry.index);
  return entries.map(entry=>`<div class="score-row ${leaders.includes(entry.index)?"winner":""}"><div class="score-name"><span>${entry.color?`<i class="team-dot" style="background:${entry.color}"></i>`:""}${escapeHtml(entry.name)}</span>${entry.members?`<div class="small">${entry.members.map(escapeHtml).join(" · ")}</div>`:""}${state.tie&&Object.hasOwn(state.tie.scores,entry.index)?`<div class="small">Desempate: ${entry.tieScore} pts</div>`:""}</div><strong>${entry.score}</strong></div>`).join("");
}
function finishTurn(){
  stopTurnClock();state.phase="summary";
  const delta=state.results.reduce((sum,result)=>sum+result.delta,0);
  const isFinal=state.targetReached||(!state.tie&&state.turn+1>=totalTurns());
  app.innerHTML=`<section class="stage"><div class="bigemoji">🎉</div><h1>¡Turno terminado!</h1><p>${escapeHtml(player().name)}: ${delta>=0?"+":""}${delta} punto(s)${activeTeam()?" para "+escapeHtml(activeTeam().name):""}.</p>${state.targetReached?`<div class="tag">¡Meta de ${winTarget} puntos alcanzada!</div>`:""}${state.results.length?`<div class="panel results">${state.results.map(r=>`<div class="result"><span>${escapeHtml(r.word)}</span><span>${r.correct?"✅ +1":r.timeout?"⌛":r.reason==="attempts"?"❌":passPenalty?"⏭️ −"+passPenalty:"⏭️"}</span></div>`).join("")}</div>`:""}<h2>Marcador</h2><div class="score-list">${scores()}</div><button class="primary" id="next">${isFinal?"Ver resultados":"Siguiente turno"}</button><button class="exit" id="quit">Terminar partida</button></section>`;
  document.getElementById("next").onclick=advanceTurn;
  bindQuit();window.scrollTo(0,0);
}
function advanceTurn(){
  if(state.targetReached){endGame();return}
  if(state.tie){
    state.tie.position++;
    if(state.tie.position<state.tie.indices.length){ready();return}
    const max=Math.max(...state.tie.indices.map(index=>state.tie.scores[index]||0));
    const leaders=state.tie.indices.filter(index=>(state.tie.scores[index]||0)===max);
    for(const index of state.tie.indices)if(!leaders.includes(index))state.tie.eliminated[index]=state.tie.round;
    state.tie.indices=leaders;
    if(leaders.length===1){endGame(leaders);return}
    state.tie.position=0;state.tie.round++;ready();return;
  }
  state.turn++;
  if(state.turn<totalTurns()){ready();return}
  const leaders=leadingEntries();
  if(tieEnabled&&leaders.length>1){
    const indices=leaders.map(entry=>entry.index);
    state.tie={indices,position:0,round:1,scores:Object.fromEntries(indices.map(index=>[index,0])),eliminated:{}};
    ready();return;
  }
  endGame();
}
function endGame(winnerIndices=null){
  stopTurnClock();state.phase="finished";
  const entries=sortedEntries(),winners=winnerIndices?entries.filter(entry=>winnerIndices.includes(entry.index)):leadingEntries();
  if(!state.historySaved){state.historySaved=true;cloudRecordHistory("who",winners.map(e=>e.name),entries.map(e=>({name:e.name,score:e.score})),{mode});}
  app.innerHTML=`<section class="stage"><div class="bigemoji">🏆</div><h1>${winners.length>1?"¡Empate!":state.teams?"¡Equipo ganador!":"¡Tenemos ganador!"}</h1><p>${winners.map(p=>escapeHtml(p.name)).join(" y ")} · ${winners[0].score} punto(s)${state.tie?" · desempate: "+winners[0].tieScore+" pts":""}</p><div class="score-list">${scores()}</div><div class="button-stack"><button class="primary" id="again">Jugar otra vez</button><button class="secondary" id="menu">Cambiar configuración</button><button class="exit" id="home-menu">Menú de juegos</button></div></section>`;
  document.getElementById("again").onclick=startGame;document.getElementById("menu").onclick=()=>{renderSetup();window.scrollTo(0,0)};bindHome();
}
function bindQuit(){document.getElementById("quit").onclick=()=>{if(confirm("¿Quieres terminar la partida y ver el marcador?"))endGame()}}
let activeGame=null;
const mimeDefaults={style:"individual",seconds:60,rounds:3,category:"Acciones",difficulty:"mixed",penalty:0,bonus:0};
let mimeSettings={...mimeDefaults},mimeGame=null,mimeClock=null;
gameGuides.mime={
  title:"Cómo jugar Mímica",intro:"Representa palabras sin hablar, escribir ni hacer sonidos. Los demás intentan adivinar lo que estás actuando.",
  sections:[
    {title:"1. Prepara la partida",steps:[["Elige jugadores","Agrega entre 2 y 12 personas o usa sus perfiles guardados."],["Selecciona la modalidad","En individual cada actor acumula sus puntos. En equipos se forman dos grupos alternando la lista de jugadores; coloca los nombres en el orden deseado."],["Personaliza las reglas","Elige categoría, dificultad, duración, rondas y, si quieres, penalización por pasar o segundos extra por acierto."]]},
    {title:"2. Actúa y adivina",steps:[["Entrega el dispositivo al actor","Solo el actor debe mirar la pantalla. Pulsa Iniciar turno para revelar la palabra y arrancar el reloj."],["Haz mímica","Usa únicamente gestos y movimientos. En equipos solo adivinan tus compañeros; en individual los demás pueden adivinar."],["Marca el resultado","Pulsa Acierto cuando alguien adivine o Pasar si quieres saltar una palabra. Puedes pausar y reanudar."]]},
    {title:"3. Gana la partida",text:"Cada acierto vale un punto. Al acabar el turno se muestran los resultados y pasa el siguiente actor. En equipos el actor rota entre sus integrantes. Al completar las rondas, gana quien tenga más puntos; si hay empate, se declaran ganadores compartidos."},
    {title:"Controles",items:[["Celular","Usa los botones de la pantalla."],["Laptop","Flecha arriba: acierto. Flecha abajo: pasar. P: pausa o reanudación."]]}
  ]
};
function mimeCategoryOptions(){
  return Object.entries(bank).filter(([key])=>categoryHasWords(key)).map(([key,value])=>'<option value="'+escapeHtml(key)+'" '+(mimeSettings.category===key?'selected':'')+'>'+value.icon+' '+escapeHtml(key)+'</option>').join("");
}
function mimeOptions(values,current,format){return values.map(v=>'<option value="'+v+'" '+(v===current?'selected':'')+'>'+format(v)+'</option>').join("")}
function renderMimeSetup(){
  activeGame="mime";clearInterval(mimeClock);mimeGame=null;state=null;impostorGame=null;
  if(mimeSettings.category&&!categoryHasWords(mimeSettings.category))mimeSettings.category="";
  const teams=mimeSettings.style==="teams";
  app.innerHTML=`<div class="top"><div class="brand app-brand">Sánchez <span>Family Games</span></div><button class="home-link" id="home-menu">Menú de juegos</button></div>
  <section class="hero mime-hero who-hero"><h1 class="visually-hidden">Mímica</h1><img class="who-hero-logo" src="${gameLogos.mime}" alt="" width="1254" height="1254"><p>¡Sin palabras! Actúa, adivina y gana puntos.</p></section>${gameHelpMarkup("mime")}
  <h2>Forma de jugar</h2><div class="mode-grid"><button class="choice" data-mime-style="individual" aria-pressed="${!teams}"><span class="emoji">👤</span><strong>Individual</strong><span class="small">Cada actor suma sus puntos.</span></button><button class="choice" data-mime-style="teams" aria-pressed="${teams}"><span class="emoji">👥</span><strong>Dos equipos</strong><span class="small">Los compañeros adivinan.</span></button></div>
  <h2 id="players-heading">Jugadores <span class="small">· ${names.length} de 12</span></h2><div class="panel">${teams?'<p class="small">Se reparten alternadamente entre Equipo 1 y Equipo 2. Agrega al menos 4 jugadores, dos por equipo.</p>':""}
  ${names.map((name,i)=>`<div class="player-block"><div class="player-row"><input maxlength="24" aria-label="Nombre del jugador ${i+1}" value="${escapeHtml(name)}" data-name="${i}"><button class="profile-save" data-save-player="${i}" aria-label="Guardar perfil del jugador ${i+1}">Guardar</button><button class="remove" data-remove="${i}" aria-label="Quitar de la partida">✕</button></div>${teams?'<span class="mime-team-tag">Equipo '+(i%2+1)+'</span>':""}</div>`).join("")}
  <button class="add" id="add" ${names.length>=12?"disabled":""}>+ Añadir jugador</button><div class="notice" id="player-error" role="alert"></div>${profilePanel()}</div>
  <h2>Configuración</h2><div class="panel imp-settings">
  <label>Categoría<select id="mime-category"><option value="" ${!mimeSettings.category?"selected":""}>Todas las categorías</option>${mimeCategoryOptions()}</select></label>
  <label>Dificultad<select id="mime-difficulty">${mimeOptions(["mixed","easy","hard"],mimeSettings.difficulty,v=>({mixed:"Mixta",easy:"Fácil",hard:"Difícil"})[v])}</select></label>
  <label>Tiempo por turno<select id="mime-seconds">${mimeOptions([0,30,45,60,90,120],mimeSettings.seconds,v=>v?v+" segundos":"Sin límite")}</select></label>
  <label>Rondas por ${teams?"equipo":"jugador"}<select id="mime-rounds">${mimeOptions([1,2,3,5,10],mimeSettings.rounds,v=>v)}</select></label>
  <label>Penalización al pasar<select id="mime-penalty">${mimeOptions([0,1,2,3],mimeSettings.penalty,v=>v?"−"+v+" puntos":"Sin penalización")}</select></label>
  <label>Tiempo extra por acierto<select id="mime-bonus" ${mimeSettings.seconds===0?"disabled":""}>${mimeOptions([0,5,10,15],mimeSettings.bonus,v=>v?"+"+v+" segundos":"Sin tiempo extra")}</select></label>
  </div><div class="notice" id="mime-error" role="alert"></div><div class="sticky"><button class="primary mime-primary" id="mime-start">Empezar Mímica</button></div>`;
  bindHome();bindProfiles();bindGameHelp();
  app.querySelectorAll("[data-mime-style]").forEach(b=>b.onclick=()=>{mimeSettings.style=b.dataset.mimeStyle;renderMimeSetup()});
  app.querySelectorAll("[data-name]").forEach(x=>x.oninput=()=>names[Number(x.dataset.name)]=x.value);
  app.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>removePlayer(Number(b.dataset.remove)));
  document.getElementById("add").onclick=addRosterPlayer;
  for(const field of ["category","difficulty","seconds","rounds","penalty","bonus"]){
    document.getElementById("mime-"+field).onchange=e=>{mimeSettings[field]=["category","difficulty"].includes(field)?e.target.value:Number(e.target.value);if(field==="seconds")document.getElementById("mime-bonus").disabled=mimeSettings.seconds===0};
  }
  document.getElementById("mime-start").onclick=startMime;
}
function makeMimeDeck(){
  const keys=mimeSettings.category?[mimeSettings.category]:Object.keys(bank).filter(categoryHasWords);
  const cards=[],seen=new Set();
  for(const key of keys){const group=bank[key];if(!group)continue;
    const words=mimeSettings.difficulty==="mixed"?[...group.easy,...group.hard]:group[mimeSettings.difficulty];
    for(const word of words){const normalized=normalizeWord(word);if(seen.has(normalized))continue;seen.add(normalized);cards.push({word,category:key,icon:group.icon})}
  }return shuffle(cards);
}
function startMime(){
  const cleaned=names.map((n,i)=>n.trim()||"Jugador "+(i+1));
  const teams=mimeSettings.style==="teams",minimum=teams?4:2;
  const problem=cleaned.length<minimum?"Se necesitan al menos "+minimum+" jugadores.":new Set(cleaned.map(normalizeProfileName)).size!==cleaned.length?"Usa nombres diferentes para cada jugador.":"";
  if(problem){const e=document.getElementById("player-error");if(e)e.textContent=problem;return}
  const deck=makeMimeDeck();if(!deck.length){const e=document.getElementById("mime-error");if(e)e.textContent="No hay palabras en esa categoría y dificultad.";return}
  names=cleaned;cloudSaveSettings("mime");clearInterval(mimeClock);
  const entries=teams?[{name:"Equipo 1",members:cleaned.filter((_,i)=>i%2===0),score:0},{name:"Equipo 2",members:cleaned.filter((_,i)=>i%2===1),score:0}]:cleaned.map(name=>({name,members:[name],score:0}));
  mimeGame={entries,settings:{...mimeSettings},deck,round:0,index:0,phase:"ready",historySaved:false,card:null,turn:[],lastWord:null};
  renderMimeReady();
}
function mimeEntry(){return mimeGame.entries[mimeGame.index]}
function mimeActor(){const members=mimeEntry().members;return members[mimeGame.round%members.length]}
function mimeScores(){return mimeGame.entries.map(e=>'<div class="alive-row"><span>'+escapeHtml(e.name)+'</span><strong>'+e.score+' pts</strong></div>').join("")}
function renderMimeReady(){
  const g=mimeGame;g.phase="ready";clearInterval(mimeClock);g.turn=[];g.card=null;
  app.innerHTML=`<section class="stage mime-stage"><div class="tag">Ronda ${g.round+1} de ${g.settings.rounds}</div><div class="bigemoji">🎭</div><h1>Turno de ${escapeHtml(mimeActor())}</h1><p>${g.settings.style==="teams"?escapeHtml(mimeEntry().name)+" · ":""}Solo el actor puede mirar la pantalla. ¡Los demás, prepárense para adivinar!</p><div class="panel alive-list">${mimeScores()}</div><button class="primary mime-primary" id="mime-go">Iniciar turno</button><button class="exit" id="mime-quit">Terminar partida</button></section>`;
  document.getElementById("mime-go").onclick=beginMimeTurn;bindMimeQuit();window.scrollTo(0,0);
}
function nextMimeCard(){
  const g=mimeGame;
  if(!g.deck.length){g.deck=makeMimeDeck();if(g.deck.length>1&&g.deck[0].word===g.lastWord)g.deck.push(g.deck.shift())}
  g.card=g.deck.shift()||null;if(g.card)g.lastWord=g.card.word;
}
function beginMimeTurn(){
  const g=mimeGame;if(!g||g.phase!=="ready")return;
  nextMimeCard();g.remaining=g.settings.seconds*1000;g.deadline=Date.now()+g.remaining;g.phase="playing";renderMimePlay();startMimeClock();
}
function mimeTime(){const g=mimeGame;return g.settings.seconds?Math.max(0,Math.ceil((g.phase==="playing"?g.deadline-Date.now():g.remaining)/1000)):"∞"}
function startMimeClock(){
  clearInterval(mimeClock);if(!mimeGame.settings.seconds)return;
  mimeClock=setInterval(()=>{
    if(!mimeGame||mimeGame.phase!=="playing")return;
    const left=mimeTime(),el=document.getElementById("mime-timer");if(el)el.textContent=left+" s";
    if(left<=0)finishMimeTurn();
  },150);
}
function renderMimePlay(){
  const g=mimeGame,paused=g.phase==="paused",card=g.card;
  app.innerHTML=`<section class="game-area mime-play"><div class="game-head"><div><div class="small">Ronda ${g.round+1} de ${g.settings.rounds}</div><h3>${escapeHtml(mimeActor())}</h3><div class="small">${g.settings.style==="teams"?escapeHtml(mimeEntry().name):"Actor"}</div></div><div class="timer" id="mime-timer">${mimeTime()}${g.settings.seconds?" s":""}</div><div class="tag">★ ${mimeEntry().score} pts</div></div>
  <div class="game-card mime-word-card"><div class="category">${paused?"Temporizador detenido":card.icon+" "+escapeHtml(card.category)}</div><div class="word">${paused?"En pausa":escapeHtml(card.word)}</div><div class="small">${paused?"La palabra está oculta.":"Solo para el actor · ¡sin hablar!"}</div></div>
  ${paused?'<button class="primary mime-primary" id="mime-pause">Reanudar</button>':'<div class="actions"><button class="secondary" id="mime-pass">Pasar ↓</button><button class="primary mime-primary" id="mime-correct">¡Acierto! ↑</button></div><button class="secondary" id="mime-pause">Pausar</button>'}
  <button class="secondary" id="mime-end-turn">Finalizar turno</button><button class="exit" id="mime-quit">Terminar partida</button></section>`;
  document.getElementById("mime-pause").onclick=toggleMimePause;
  if(!paused){document.getElementById("mime-correct").onclick=()=>mimeAnswer(true);document.getElementById("mime-pass").onclick=()=>mimeAnswer(false)}
  document.getElementById("mime-end-turn").onclick=finishMimeTurn;bindMimeQuit();
}
function mimeAnswer(correct){
  const g=mimeGame;if(!g||g.phase!=="playing")return;
  if(g.settings.seconds&&Date.now()>=g.deadline){finishMimeTurn();return}
  const points=correct?1:-g.settings.penalty;mimeEntry().score+=points;
  g.turn.push({word:g.card.word,correct,points});
  if(correct&&g.settings.seconds)g.deadline+=g.settings.bonus*1000;
  nextMimeCard();renderMimePlay();
}
function toggleMimePause(){
  const g=mimeGame;if(!g)return;
  if(g.phase==="playing"){
    if(g.settings.seconds&&Date.now()>=g.deadline){finishMimeTurn();return}
    g.remaining=Math.max(0,g.deadline-Date.now());g.phase="paused";clearInterval(mimeClock);renderMimePlay();
  }else if(g.phase==="paused"){g.deadline=Date.now()+g.remaining;g.phase="playing";renderMimePlay();startMimeClock()}
}
function finishMimeTurn(){
  const g=mimeGame;if(!g||!["playing","paused"].includes(g.phase))return;
  clearInterval(mimeClock);g.phase="summary";
  const correct=g.turn.filter(x=>x.correct).length,passed=g.turn.length-correct;
  app.innerHTML=`<section class="stage mime-stage"><div class="bigemoji">🎉</div><h1>¡Turno terminado!</h1><p>${escapeHtml(mimeActor())} · ${correct} aciertos · ${passed} pasadas</p><div class="panel alive-list">${g.turn.length?g.turn.map(x=>'<div class="alive-row"><span>'+escapeHtml(x.word)+'</span><strong>'+(x.correct?"+1":x.points)+" pts</strong></div>").join(""):"<p>No se marcaron palabras en este turno.</p>"}</div><div class="panel alive-list">${mimeScores()}</div><button class="primary mime-primary" id="mime-next">${g.round+1===g.settings.rounds&&g.index===g.entries.length-1?"Ver resultado final":"Siguiente turno"}</button><button class="exit" id="mime-quit">Terminar partida</button></section>`;
  document.getElementById("mime-next").onclick=()=>{if(g.phase!=="summary")return;g.index++;if(g.index>=g.entries.length){g.index=0;g.round++}if(g.round>=g.settings.rounds)endMime();else renderMimeReady()};bindMimeQuit();
}
function bindMimeQuit(){document.getElementById("mime-quit").onclick=()=>{if(confirm("¿Terminar la partida y ver el marcador?"))endMime()}}
function endMime(){
  const g=mimeGame;if(!g||g.phase==="finished")return;clearInterval(mimeClock);g.phase="finished";
  const ranked=[...g.entries].sort((a,b)=>b.score-a.score),winners=ranked.filter(e=>e.score===ranked[0].score);
  if(!g.historySaved){g.historySaved=true;cloudRecordHistory("mime",winners.map(e=>e.name),ranked.map(e=>({name:e.name,score:e.score})),{style:g.settings.style})}
  app.innerHTML=`<section class="stage mime-stage"><div class="bigemoji">🏆</div><h1>${winners.length>1?"¡Empate!":"¡Tenemos ganador!"}</h1><p>${winners.map(e=>escapeHtml(e.name)).join(" y ")} · ${ranked[0].score} pts</p><div class="panel alive-list">${ranked.map(e=>'<div class="alive-row"><span>'+escapeHtml(e.name)+'</span><strong>'+e.score+" pts</strong></div>").join("")}</div><button class="primary mime-primary" id="mime-again">Jugar otra vez</button><button class="secondary" id="mime-setup">Cambiar configuración</button><button class="exit" id="home-menu">Menú de juegos</button></section>`;
  document.getElementById("mime-again").onclick=startMime;document.getElementById("mime-setup").onclick=renderMimeSetup;bindHome();
}
function handleMimeKey(event){
  if(activeGame!=="mime"||!mimeGame||event.repeat||event.ctrlKey||event.metaKey||event.altKey||event.target?.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(event.target?.tagName))return;
  if(!["playing","paused"].includes(mimeGame.phase))return;
  if(event.key.toLowerCase()==="p"){event.preventDefault();toggleMimePause()}
  else if(mimeGame.phase==="playing"&&["ArrowUp","ArrowDown"].includes(event.key)){event.preventDefault();mimeAnswer(event.key==="ArrowUp")}
}
document.addEventListener("keydown",handleMimeKey);

const tabooDefaults={style:"individual",seconds:60,rounds:3,category:"",difficulty:"mixed",penalty:0,bonus:0,violationPenalty:1};
let tabooSettings={...tabooDefaults},tabooGame=null,tabooClock=null;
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
function tabooCategoryOptions(){
  return Object.entries(tabooCards).map(([key,rows])=>'<option value="'+escapeHtml(key)+'" '+(tabooSettings.category===key?'selected':'')+'>'+ (bank[key]?.icon||"🗣️")+' '+escapeHtml(key)+' ('+rows.length+' tarjetas)</option>').join("");
}
function tabooOptions(values,current,format){return values.map(v=>'<option value="'+v+'" '+(v===current?'selected':'')+'>'+format(v)+'</option>').join("")}
function renderTabooSetup(){
  activeGame="taboo";clearInterval(tabooClock);tabooGame=null;state=null;impostorGame=null;
  if(tabooSettings.category&&!Object.hasOwn(tabooCards,tabooSettings.category))tabooSettings.category="";
  const teams=tabooSettings.style==="teams";
  app.innerHTML=`<div class="top"><div class="brand app-brand">Sánchez <span>Family Games</span></div><button class="home-link" id="home-menu">Menú de juegos</button></div>
  <section class="hero taboo-hero who-hero"><h1 class="visually-hidden">Tabú</h1><img class="who-hero-logo" src="${gameLogos.taboo}" alt="" width="1254" height="1254"><p>Describe la palabra sin mencionar los términos prohibidos.</p></section>${gameHelpMarkup("taboo")}
  <h2>Forma de jugar</h2><div class="mode-grid"><button class="choice" data-taboo-style="individual" aria-pressed="${!teams}"><span class="emoji">👤</span><strong>Individual</strong><span class="small">Cada persona suma sus puntos.</span></button><button class="choice" data-taboo-style="teams" aria-pressed="${teams}"><span class="emoji">👥</span><strong>Dos equipos</strong><span class="small">Los compañeros adivinan.</span></button></div>
  <h2 id="players-heading">Jugadores <span class="small">· ${names.length} de 12</span></h2><div class="panel">${teams?'<p class="small">Se reparten alternadamente entre Equipo 1 y Equipo 2. Agrega al menos 4 jugadores, dos por equipo.</p>':""}
  ${names.map((name,i)=>`<div class="player-block"><div class="player-row"><input maxlength="24" aria-label="Nombre del jugador ${i+1}" value="${escapeHtml(name)}" data-name="${i}"><button class="profile-save" data-save-player="${i}" aria-label="Guardar perfil del jugador ${i+1}">Guardar</button><button class="remove" data-remove="${i}" aria-label="Quitar de la partida">✕</button></div>${teams?'<span class="taboo-team-tag">Equipo '+(i%2+1)+'</span>':""}</div>`).join("")}
  <button class="add" id="add" ${names.length>=12?"disabled":""}>+ Añadir jugador</button><div class="notice" id="player-error" role="alert"></div>${profilePanel()}</div>
  <h2>Configuración</h2><div class="panel imp-settings">
  <label>Categoría<select id="taboo-category"><option value="" ${!tabooSettings.category?"selected":""}>Todas las categorías</option>${tabooCategoryOptions()}</select></label>
  <p class="small">120 tarjetas originales · 10 categorías. Las palabras personalizadas de otros juegos no tienen términos prohibidos asignados.</p><label>Dificultad<select id="taboo-difficulty">${tabooOptions(["mixed","easy","hard"],tabooSettings.difficulty,v=>({mixed:"Mixta (3 o 5 prohibidas)",easy:"Fácil (3 prohibidas)",hard:"Difícil (5 prohibidas)"})[v])}</select></label>
  <label>Tiempo por turno<select id="taboo-seconds">${tabooOptions([0,30,45,60,90,120],tabooSettings.seconds,v=>v?v+" segundos":"Sin límite")}</select></label>
  <label>Rondas por ${teams?"equipo":"jugador"}<select id="taboo-rounds">${tabooOptions([1,2,3,5,10],tabooSettings.rounds,v=>v)}</select></label>
  <label>Penalización al pasar<select id="taboo-penalty">${tabooOptions([0,1,2,3],tabooSettings.penalty,v=>v?"−"+v+" puntos":"Sin penalización")}</select></label>
  <label>Penalización por infracción<select id="taboo-violationPenalty">${tabooOptions([0,1,2,3],tabooSettings.violationPenalty,v=>v?"−"+v+" puntos":"Sin penalización")}</select></label>
  <label>Tiempo extra por acierto<select id="taboo-bonus" ${tabooSettings.seconds===0?"disabled":""}>${tabooOptions([0,5,10,15],tabooSettings.bonus,v=>v?"+"+v+" segundos":"Sin tiempo extra")}</select></label>
  </div><div class="notice" id="taboo-error" role="alert"></div><div class="sticky"><button class="primary taboo-primary" id="taboo-start">Empezar Tabú</button></div>`;
  bindHome();bindProfiles();bindGameHelp();
  app.querySelectorAll("[data-taboo-style]").forEach(b=>b.onclick=()=>{tabooSettings.style=b.dataset.tabooStyle;renderTabooSetup()});
  app.querySelectorAll("[data-name]").forEach(x=>x.oninput=()=>names[Number(x.dataset.name)]=x.value);
  app.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>removePlayer(Number(b.dataset.remove)));
  document.getElementById("add").onclick=addRosterPlayer;
  for(const field of ["category","difficulty","seconds","rounds","penalty","bonus","violationPenalty"]){
    document.getElementById("taboo-"+field).onchange=e=>{tabooSettings[field]=["category","difficulty"].includes(field)?e.target.value:Number(e.target.value);if(field==="seconds")document.getElementById("taboo-bonus").disabled=tabooSettings.seconds===0};
  }
  document.getElementById("taboo-start").onclick=startTaboo;
}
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
function startTaboo(){
  const cleaned=names.map((n,i)=>n.trim()||"Jugador "+(i+1));
  const teams=tabooSettings.style==="teams",minimum=teams?4:2;
  const problem=cleaned.length<minimum?"Se necesitan al menos "+minimum+" jugadores.":new Set(cleaned.map(normalizeProfileName)).size!==cleaned.length?"Usa nombres diferentes para cada jugador.":"";
  if(problem){const e=document.getElementById("player-error");if(e)e.textContent=problem;return}
  const deck=makeTabooDeck();if(!deck.length){const e=document.getElementById("taboo-error");if(e)e.textContent="No hay palabras en esa categoría y dificultad.";return}
  names=cleaned;cloudSaveSettings("taboo");clearInterval(tabooClock);
  const entries=teams?[{name:"Equipo 1",members:cleaned.filter((_,i)=>i%2===0),score:0},{name:"Equipo 2",members:cleaned.filter((_,i)=>i%2===1),score:0}]:cleaned.map(name=>({name,members:[name],score:0}));
  tabooGame={entries,settings:{...tabooSettings},deck,round:0,index:0,phase:"ready",historySaved:false,card:null,turn:[],lastWord:null};
  renderTabooReady();
}
function tabooEntry(){return tabooGame.entries[tabooGame.index]}
function tabooActor(){const members=tabooEntry().members;return members[tabooGame.round%members.length]}
function tabooScores(){return tabooGame.entries.map(e=>'<div class="alive-row"><span>'+escapeHtml(e.name)+'</span><strong>'+e.score+' pts</strong></div>').join("")}
function renderTabooReady(){
  const g=tabooGame;g.phase="ready";clearInterval(tabooClock);g.turn=[];g.card=null;
  app.innerHTML=`<section class="stage taboo-stage"><div class="tag">Ronda ${g.round+1} de ${g.settings.rounds}</div><div class="bigemoji">🤫</div><h1>Turno de ${escapeHtml(tabooActor())}</h1><p>${g.settings.style==="teams"?escapeHtml(tabooEntry().name)+" · ":""}Solo quien da pistas y quien supervisa pueden mirar la pantalla. ¡Los demás, prepárense para adivinar!</p><div class="panel alive-list">${tabooScores()}</div><button class="primary taboo-primary" id="taboo-go">Iniciar turno</button><button class="exit" id="taboo-quit">Terminar partida</button></section>`;
  document.getElementById("taboo-go").onclick=beginTabooTurn;bindTabooQuit();window.scrollTo(0,0);
}
function nextTabooCard(){
  const g=tabooGame;
  if(!g.deck.length){g.deck=makeTabooDeck();if(g.deck.length>1&&g.deck[0].word===g.lastWord)g.deck.push(g.deck.shift())}
  g.card=g.deck.shift()||null;if(g.card)g.lastWord=g.card.word;
}
function beginTabooTurn(){
  const g=tabooGame;if(!g||g.phase!=="ready")return;
  nextTabooCard();g.remaining=g.settings.seconds*1000;g.deadline=Date.now()+g.remaining;g.phase="playing";renderTabooPlay();startTabooClock();
}
function tabooTime(){const g=tabooGame;return g.settings.seconds?Math.max(0,Math.ceil((g.phase==="playing"?g.deadline-Date.now():g.remaining)/1000)):"∞"}
function startTabooClock(){
  clearInterval(tabooClock);if(!tabooGame.settings.seconds)return;
  tabooClock=setInterval(()=>{
    if(!tabooGame||tabooGame.phase!=="playing")return;
    const left=tabooTime(),el=document.getElementById("taboo-timer");if(el)el.textContent=left+" s";
    if(left<=0)finishTabooTurn();
  },150);
}
function renderTabooPlay(){
  const g=tabooGame,paused=g.phase==="paused",card=g.card;
  app.innerHTML=`<section class="game-area taboo-play"><div class="game-head"><div><div class="small">Ronda ${g.round+1} de ${g.settings.rounds}</div><h3>${escapeHtml(tabooActor())}</h3><div class="small">${g.settings.style==="teams"?escapeHtml(tabooEntry().name):"Da pistas"}</div></div><div class="timer" id="taboo-timer">${tabooTime()}${g.settings.seconds?" s":""}</div><div class="tag">★ ${tabooEntry().score} pts</div></div>
  <div class="game-card taboo-word-card"><div class="category">${paused?"Temporizador detenido":card.icon+" "+escapeHtml(card.category)}</div><div class="word">${paused?"En pausa":escapeHtml(card.word)}</div>${paused?'<div class="small">La tarjeta está oculta.</div>':'<div class="taboo-forbidden"><strong>NO PUEDES DECIR</strong><div class="taboo-terms">'+card.forbidden.map(term=>'<span>'+escapeHtml(term)+'</span>').join("")+'</div></div>'}</div>
  ${paused?'<button class="primary taboo-primary" id="taboo-pause">Reanudar</button>':'<div class="actions"><button class="secondary" id="taboo-pass">Pasar ↓</button><button class="primary taboo-primary" id="taboo-correct">¡Acierto! ↑</button></div><button class="taboo-violation" id="taboo-violation">Infracción · palabra prohibida (X)</button><button class="secondary" id="taboo-pause">Pausar</button>'}
  <button class="secondary" id="taboo-end-turn">Finalizar turno</button><button class="exit" id="taboo-quit">Terminar partida</button></section>`;
  document.getElementById("taboo-pause").onclick=toggleTabooPause;
  if(!paused){document.getElementById("taboo-correct").onclick=()=>tabooAnswer("correct");document.getElementById("taboo-pass").onclick=()=>tabooAnswer("pass");document.getElementById("taboo-violation").onclick=()=>tabooAnswer("violation")}
  document.getElementById("taboo-end-turn").onclick=finishTabooTurn;bindTabooQuit();
}
function tabooAnswer(result){
  if(!["correct","pass","violation"].includes(result))return;const correct=result==="correct";
  const g=tabooGame;if(!g||g.phase!=="playing")return;
  if(g.settings.seconds&&Date.now()>=g.deadline){finishTabooTurn();return}
  const points=correct?1:result==="violation"?-g.settings.violationPenalty:-g.settings.penalty;tabooEntry().score+=points;
  g.turn.push({word:g.card.word,correct,result,points});
  if(correct&&g.settings.seconds)g.deadline+=g.settings.bonus*1000;
  nextTabooCard();renderTabooPlay();
}
function toggleTabooPause(){
  const g=tabooGame;if(!g)return;
  if(g.phase==="playing"){
    if(g.settings.seconds&&Date.now()>=g.deadline){finishTabooTurn();return}
    g.remaining=Math.max(0,g.deadline-Date.now());g.phase="paused";clearInterval(tabooClock);renderTabooPlay();
  }else if(g.phase==="paused"){g.deadline=Date.now()+g.remaining;g.phase="playing";renderTabooPlay();startTabooClock()}
}
function finishTabooTurn(){
  const g=tabooGame;if(!g||!["playing","paused"].includes(g.phase))return;
  clearInterval(tabooClock);g.phase="summary";
  const correct=g.turn.filter(x=>x.correct).length,passed=g.turn.filter(x=>x.result==="pass").length,violations=g.turn.filter(x=>x.result==="violation").length;
  app.innerHTML=`<section class="stage taboo-stage"><div class="bigemoji">🎉</div><h1>¡Turno terminado!</h1><p>${escapeHtml(tabooActor())} · ${correct} aciertos · ${passed} pasadas · ${violations} infracciones</p><div class="panel alive-list">${g.turn.length?g.turn.map(x=>'<div class="alive-row"><span>'+escapeHtml(x.word)+' <small>· '+({correct:'Acierto',pass:'Pasada',violation:'Infracción'})[x.result]+'</small></span><strong>'+(x.correct?"+1":x.points)+" pts</strong></div>").join(""):"<p>No se marcaron palabras en este turno.</p>"}</div><div class="panel alive-list">${tabooScores()}</div><button class="primary taboo-primary" id="taboo-next">${g.round+1===g.settings.rounds&&g.index===g.entries.length-1?"Ver resultado final":"Siguiente turno"}</button><button class="exit" id="taboo-quit">Terminar partida</button></section>`;
  document.getElementById("taboo-next").onclick=()=>{if(g.phase!=="summary")return;g.index++;if(g.index>=g.entries.length){g.index=0;g.round++}if(g.round>=g.settings.rounds)endTaboo();else renderTabooReady()};bindTabooQuit();
}
function bindTabooQuit(){document.getElementById("taboo-quit").onclick=()=>{if(confirm("¿Terminar la partida y ver el marcador?"))endTaboo()}}
function endTaboo(){
  const g=tabooGame;if(!g||g.phase==="finished")return;clearInterval(tabooClock);g.phase="finished";
  const ranked=[...g.entries].sort((a,b)=>b.score-a.score),winners=ranked.filter(e=>e.score===ranked[0].score);
  if(!g.historySaved){g.historySaved=true;cloudRecordHistory("taboo",winners.map(e=>e.name),ranked.map(e=>({name:e.name,score:e.score})),{style:g.settings.style})}
  app.innerHTML=`<section class="stage taboo-stage"><div class="bigemoji">🏆</div><h1>${winners.length>1?"¡Empate!":"¡Tenemos ganador!"}</h1><p>${winners.map(e=>escapeHtml(e.name)).join(" y ")} · ${ranked[0].score} pts</p><div class="panel alive-list">${ranked.map(e=>'<div class="alive-row"><span>'+escapeHtml(e.name)+'</span><strong>'+e.score+" pts</strong></div>").join("")}</div><button class="primary taboo-primary" id="taboo-again">Jugar otra vez</button><button class="secondary" id="taboo-setup">Cambiar configuración</button><button class="exit" id="home-menu">Menú de juegos</button></section>`;
  document.getElementById("taboo-again").onclick=startTaboo;document.getElementById("taboo-setup").onclick=renderTabooSetup;bindHome();
}
function handleTabooKey(event){
  if(activeGame!=="taboo"||!tabooGame||event.repeat||event.ctrlKey||event.metaKey||event.altKey||event.target?.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(event.target?.tagName))return;
  if(!["playing","paused"].includes(tabooGame.phase))return;
  if(event.key.toLowerCase()==="p"){event.preventDefault();toggleTabooPause()}
  else if(tabooGame.phase==="playing"&&["ArrowUp","ArrowDown","x","X"].includes(event.key)){event.preventDefault();tabooAnswer(event.key==="ArrowUp"?"correct":event.key==="ArrowDown"?"pass":"violation")}
}
document.addEventListener("keydown",handleTabooKey);

let impostorSettings={count:1,category:"",seconds:90,hint:false};
let impostorGame=null,impostorClock=null;
let onHomeRequested = () => {};

function renderHome() {
  onHomeRequested();
}

export function setHomeNavigation(handler) {
  onHomeRequested = handler;
  return () => { onHomeRequested = () => {}; };
}

export function resetLegacyScreen() {
  activeGame = null;
  cloud.panel = false;
  clearInterval(tabooClock);
  clearInterval(mimeClock);
  clearInterval(clock);
  clearInterval(impostorClock);
  clearTimeout(motionTimeout);
  clearTimeout(feedbackTimeout);
  tiltDetector.reset();
  tabooGame = null;
  mimeGame = null;
  state = null;
  impostorGame = null;
  app.hidden = true;
  app.replaceChildren();
  window.scrollTo(0, 0);
}

function bindHome(){const button=document.getElementById("home-menu");if(button)button.onclick=renderHome}
function addRosterPlayer(){
  if(names.length>=12)return;
  let number=1;while(names.some(name=>normalizeProfileName(name)===normalizeProfileName("Jugador "+number)))number++;
  names.push("Jugador "+number);renderSetup();
}
function maxImpostors(){return Math.max(1,Math.min(3,Math.floor((names.length-1)/2)))}
function impCategoryOptions(){return Object.entries(bank).filter(([key])=>categoryHasWords(key)).map(([key,group])=>`<option value="${escapeHtml(key)}" ${impostorSettings.category===key?"selected":""}>${group.icon} ${escapeHtml(key)}</option>`).join("")}
function renderImpostorSetup(){
  activeGame="impostor";clearInterval(impostorClock);impostorGame=null;state=null;syncTeamAssignments();impostorSettings.count=Math.min(impostorSettings.count,maxImpostors());
  app.innerHTML=`<div class="top"><div class="brand app-brand">Sánchez <span>Family Games</span></div><button class="home-link" id="home-menu">Menú de juegos</button></div>
  <section class="hero imp-hero who-hero"><h1 class="visually-hidden">Impostor</h1><img class="who-hero-logo" src="${gameLogos.impostor}" alt="" width="1254" height="1254"><p>Da pistas sin revelar la palabra. Descubre quién finge conocerla.</p></section>${gameHelpMarkup("impostor")}
  <h2 id="players-heading">Jugadores <span class="small">· ${names.length} de 12</span></h2>
  <div class="panel">${names.map((name,i)=>`<div class="player-row"><input maxlength="24" aria-label="Nombre del jugador ${i+1}" value="${escapeHtml(name)}" data-name="${i}"><button class="profile-save" data-save-player="${i}" aria-label="Guardar perfil del jugador ${i+1}">Guardar</button><button class="remove" data-remove="${i}" aria-label="Quitar de la partida">✕</button></div>`).join("")}
  <button class="add" id="add" ${names.length>=12?"disabled":""}>+ Añadir jugador</button><div class="notice" id="player-error" role="alert">${names.length<3?"Se necesitan al menos 3 jugadores.":""}</div>${profilePanel()}</div>
  <h2>Configuración</h2><div class="imp-settings panel"><label>Número de impostores<select id="imp-count">${Array.from({length:maxImpostors()},(_,i)=>i+1).map(n=>`<option value="${n}" ${impostorSettings.count===n?"selected":""}>${n} impostor${n>1?"es":""}</option>`).join("")}</select></label>
  <label>Categoría de la palabra<select id="imp-category"><option value="">Todas las categorías</option>${impCategoryOptions()}</select></label>
  <label>Tiempo de discusión<select id="imp-seconds">${[0,30,60,90,120,180].map(n=>`<option value="${n}" ${impostorSettings.seconds===n?"selected":""}>${n===0?"Sin límite":n+" segundos"}</option>`).join("")}</select></label>
  <label class="rule-switch imp-hint"><span>Mostrar categoría al impostor<small>Sirve como pista, pero no revela la palabra.</small></span><input id="imp-hint" type="checkbox" ${impostorSettings.hint?"checked":""}></label></div>
  <div class="sticky"><button class="primary imp-primary" id="start-imp">Empezar Impostor</button></div>`;
  bindHome();bindProfiles();bindGameHelp();
  app.querySelectorAll("[data-name]").forEach(input=>input.oninput=()=>names[Number(input.dataset.name)]=input.value);
  app.querySelectorAll("[data-remove]").forEach(button=>button.onclick=()=>removePlayer(Number(button.dataset.remove)));
  document.getElementById("add").onclick=addRosterPlayer;
  document.getElementById("imp-count").onchange=e=>impostorSettings.count=Number(e.target.value);
  document.getElementById("imp-category").onchange=e=>impostorSettings.category=e.target.value;
  document.getElementById("imp-seconds").onchange=e=>impostorSettings.seconds=Number(e.target.value);
  document.getElementById("imp-hint").onchange=e=>impostorSettings.hint=e.target.checked;
  document.getElementById("start-imp").onclick=()=>{
    const cleaned=names.map((name,index)=>name.trim()||"Jugador "+(index+1));
    if(cleaned.length<3||new Set(cleaned.map(normalizeProfileName)).size!==cleaned.length){
      document.getElementById("player-error").textContent=cleaned.length<3?"Se necesitan al menos 3 jugadores.":"Usen nombres diferentes para identificar cada voto.";
      document.getElementById("players-heading").scrollIntoView({behavior:"smooth",block:"start"});return;
    }
    names=cleaned;startImpostor();
  };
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
function startImpostor(){
  clearInterval(impostorClock);
  const count=Math.min(impostorSettings.count,maxImpostors()),card=pickImpostorWord();
  if(names.length<3||!card){renderImpostorSetup();return}
  cloudSaveSettings("impostor");
  const impostors=new Set(shuffle(names.map((_,index)=>index)).slice(0,count));
  impostorGame={players:names.map((name,index)=>({name,impostor:impostors.has(index),alive:true})),card,roleIndex:0,round:1,phase:"role-pass",votes:[],voters:[],voteIndex:0,candidates:[],selected:null,discussionDeadline:0,discussionRemaining:0,discussionPaused:false,history:[],speaker:null};
  renderRolePass();
}
function impHeader(title){return `<div class="imp-stage-header"><span class="tag imp-tag">Impostor · ${escapeHtml(title)}</span><button class="exit" id="imp-quit">Salir</button></div>`}
function bindImpQuit(){document.getElementById("imp-quit").onclick=()=>{if(confirm("¿Salir de esta partida de Impostor?")){clearInterval(impostorClock);renderImpostorSetup();window.scrollTo(0,0)}}}
function renderRolePass(){
  const game=impostorGame,player=game.players[game.roleIndex];game.phase="role-pass";
  app.innerHTML=`<section class="stage imp-stage">${impHeader("Reparto de roles")}<div class="role-progress">${game.roleIndex+1} de ${game.players.length}</div><div class="bigemoji">🔒</div><h1>${escapeHtml(player.name)}</h1><p>Entrega el celular a esta persona. Los demás deben mirar hacia otro lado.</p><button class="primary imp-primary" id="reveal-role">Ver mi rol</button></section>`;
  document.getElementById("reveal-role").onclick=renderRole;bindImpQuit();
}
function renderRole(){
  const game=impostorGame,player=game.players[game.roleIndex];game.phase="role-reveal";
  app.innerHTML=`<section class="stage imp-stage">${impHeader("Solo tú puedes mirar")}<div class="role-card ${player.impostor?"role-impostor":"role-civil"}"><div class="bigemoji">${player.impostor?"🕵️":"🤫"}</div><h1>${player.impostor?"¡Eres impostor!":"Tu palabra es…"}</h1>${player.impostor?`<p>Finge conocer la palabra. Escucha las pistas y evita que te descubran.</p>${impostorSettings.hint?`<div class="role-clue">Categoría: ${escapeHtml(game.card.category)}</div>`:""}`:`<div class="secret-word">${escapeHtml(game.card.word)}</div><div class="role-clue">${game.card.icon} ${escapeHtml(game.card.category)}</div><p>Da una pista sin decir la palabra ni revelar tu rol.</p>`}</div><button class="primary imp-primary" id="hide-role">Ocultar y pasar celular</button></section>`;
  document.getElementById("hide-role").onclick=()=>{
    game.roleIndex++;
    if(game.roleIndex===game.players.length)startDiscussion();else renderRolePass();
  };
  bindImpQuit();
}
function aliveIndices(){return impostorGame.players.flatMap((player,index)=>player.alive?[index]:[])}
function startDiscussion(){
  clearInterval(impostorClock);const game=impostorGame;game.phase="discussion";game.discussionPaused=false;game.discussionRemaining=impostorSettings.seconds*1000;game.discussionDeadline=Date.now()+game.discussionRemaining;
  const active=aliveIndices();game.speaker=active[Math.floor(Math.random()*active.length)];
  renderDiscussion();if(impostorSettings.seconds>0)impostorClock=setInterval(updateDiscussionTimer,200);
}
function discussionRemaining(){const game=impostorGame;return game.discussionPaused?game.discussionRemaining:Math.max(0,game.discussionDeadline-Date.now())}
function renderDiscussion(){
  const game=impostorGame,remaining=discussionRemaining();
  app.innerHTML=`<section class="stage imp-stage">${impHeader("Discusión · ronda "+game.round)}<div class="bigemoji">💬</div><h1>¡Den sus pistas!</h1><p>Empieza ${escapeHtml(game.players[game.speaker].name)}. Cada persona da una pista. No digan la palabra secreta.</p><div class="discussion-clock" id="discussion-clock">${impostorSettings.seconds?Math.ceil(remaining/1000):"∞"}</div><div class="small" id="discussion-status">${game.discussionPaused?"En pausa":impostorSettings.seconds?"Segundos de discusión":"Sin límite de tiempo"}</div><div class="panel alive-list">${game.players.map((player,index)=>`<div class="alive-row ${player.alive?"":"eliminated"}"><span>${escapeHtml(player.name)}</span><span class="small">${player.alive?(index===game.speaker?"Empieza":"En juego"):"Expulsado"}</span></div>`).join("")}</div><button class="primary imp-primary" id="start-vote">Comenzar votación</button>${impostorSettings.seconds>0?`<button class="secondary" id="pause-discussion">${game.discussionPaused?"Reanudar":"Pausar tiempo"}</button>`:""}</section>`;
  document.getElementById("start-vote").onclick=()=>startVoting();
  if(impostorSettings.seconds>0)document.getElementById("pause-discussion").onclick=()=>{
    if(game.discussionPaused){game.discussionDeadline=Date.now()+game.discussionRemaining;game.discussionPaused=false;clearInterval(impostorClock);impostorClock=setInterval(updateDiscussionTimer,200)}
    else{game.discussionRemaining=discussionRemaining();game.discussionPaused=true;clearInterval(impostorClock)}
    renderDiscussion();
  };
  bindImpQuit();
}
function updateDiscussionTimer(){
  const game=impostorGame;if(!game||game.phase!=="discussion"||game.discussionPaused)return;
  const remaining=discussionRemaining();document.getElementById("discussion-clock").textContent=Math.ceil(remaining/1000);
  if(remaining===0){clearInterval(impostorClock);document.getElementById("discussion-status").textContent="¡Tiempo! Es momento de votar.";document.getElementById("pause-discussion").hidden=true}
}
function startVoting(candidates=null){
  clearInterval(impostorClock);const game=impostorGame;const alive=aliveIndices();
  game.candidates=candidates?candidates.filter(index=>alive.includes(index)):alive;
  if(game.candidates.length<2)game.candidates=alive;
  game.voters=shuffle([...alive]);game.voteIndex=0;game.votes=[];game.selected=null;renderVotePass();
}
function renderVotePass(){
  const game=impostorGame,index=game.voters[game.voteIndex];game.phase="vote-pass";game.selected=null;
  app.innerHTML=`<section class="stage imp-stage">${impHeader("Voto secreto")}<div class="role-progress">Voto ${game.voteIndex+1} de ${game.voters.length}</div><div class="bigemoji">🗳️</div><h1>${escapeHtml(game.players[index].name)}</h1><p>Solo tú puedes mirar la pantalla. Elige a quien creas que es impostor.</p><button class="primary imp-primary" id="open-ballot">Votar</button></section>`;
  document.getElementById("open-ballot").onclick=renderBallot;bindImpQuit();
}
function renderBallot(){
  const game=impostorGame,index=game.voters[game.voteIndex];game.phase="ballot";
  const options=game.candidates.filter(candidate=>candidate!==index&&game.players[candidate].alive);
  app.innerHTML=`<section class="stage imp-stage">${impHeader("Voto de "+game.players[index].name)}<h1>¿Quién es<br>el impostor?</h1><p>Tu voto es privado.</p><div class="ballot-list">${options.map(candidate=>`<button type="button" class="choice ballot-choice" data-vote="${candidate}" aria-pressed="${game.selected===candidate}"><span class="profile-avatar">${escapeHtml(initials(game.players[candidate].name))}</span><strong>${escapeHtml(game.players[candidate].name)}</strong></button>`).join("")}</div><button class="primary imp-primary" id="confirm-vote" ${game.selected===null?"disabled":""}>Confirmar voto</button></section>`;
  app.querySelectorAll("[data-vote]").forEach(button=>button.onclick=()=>{
    game.selected=Number(button.dataset.vote);
    app.querySelectorAll("[data-vote]").forEach(other=>other.setAttribute("aria-pressed",String(other===button)));
    document.getElementById("confirm-vote").disabled=false;
  });
  document.getElementById("confirm-vote").onclick=()=>castVote(game.selected);
  bindImpQuit();
}
function castVote(candidate){
  const game=impostorGame,voter=game.voters[game.voteIndex];
  if(game.phase!=="ballot"||!game.candidates.includes(candidate)||candidate===voter||!game.players[candidate]?.alive)return false;
  game.votes.push({voter,candidate});game.voteIndex++;
  if(game.voteIndex>=game.voters.length)finishVote();else renderVotePass();
  return true;
}
function voteTally(){
  const game=impostorGame;const tally=game.candidates.map(index=>({index,count:game.votes.filter(vote=>vote.candidate===index).length}));
  return tally.sort((a,b)=>b.count-a.count);
}
function finishVote(){
  const game=impostorGame,tally=voteTally(),top=tally.filter(item=>item.count===tally[0].count);
  game.phase="vote-result";game.lastTally=tally;
  if(top.length>1){
    app.innerHTML=`<section class="stage imp-stage">${impHeader("Resultado de la votación")}<div class="bigemoji">⚖️</div><h1>¡Empate!</h1><p>No se expulsa a nadie. Vuelvan a votar entre las personas empatadas.</p>${renderTally(tally)}<button class="primary imp-primary" id="vote-again">Desempatar votación</button><button class="secondary" id="discuss-again">Volver a discutir</button></section>`;
    document.getElementById("vote-again").onclick=()=>startVoting(top.map(item=>item.index));
    document.getElementById("discuss-again").onclick=startDiscussion;bindImpQuit();return;
  }
  const eliminated=top[0].index,player=game.players[eliminated];player.alive=false;game.history.push({round:game.round,index:eliminated,impostor:player.impostor});
  const remainingImpostors=game.players.filter(item=>item.alive&&item.impostor).length,remainingCivilians=game.players.filter(item=>item.alive&&!item.impostor).length;
  const winner=remainingImpostors===0?"civil":remainingImpostors>=remainingCivilians?"impostor":null;
  app.innerHTML=`<section class="stage imp-stage">${impHeader("Resultado de la votación")}<div class="bigemoji">${player.impostor?"🕵️":"😬"}</div><h1>${escapeHtml(player.name)}</h1><div class="verdict ${player.impostor?"correct-verdict":"wrong-verdict"}">${player.impostor?"¡Era impostor!":"No era el impostor."}</div>${renderTally(tally)}<p>Quedan ${remainingImpostors} impostor${remainingImpostors===1?"":"es"} y ${remainingCivilians} jugadores.</p><button class="primary imp-primary" id="continue-imp">${winner?"Ver resultado final":"Siguiente ronda"}</button></section>`;
  document.getElementById("continue-imp").onclick=()=>{if(winner)endImpostor(winner);else{game.round++;startDiscussion()}};
  bindImpQuit();
}
function renderTally(tally){
  return `<div class="panel alive-list">${tally.map(item=>`<div class="alive-row"><span>${escapeHtml(impostorGame.players[item.index].name)}</span><strong>${item.count} voto${item.count===1?"":"s"}</strong></div>`).join("")}</div>`;
}
function endImpostor(winner){
  clearInterval(impostorClock);const game=impostorGame;game.phase="finished";
  if(!game.historySaved){game.historySaved=true;cloudRecordHistory("impostor",game.players.filter(p=>winner==="impostor"?p.impostor:!p.impostor).map(p=>p.name),game.players.map(p=>({name:p.name})),{winner});}
  app.innerHTML=`<section class="stage imp-stage"><div class="bigemoji">🏆</div><h1>${winner==="civil"?"¡Gana el grupo!":"¡Ganan los impostores!"}</h1><p>La palabra secreta era</p><div class="final-word">${escapeHtml(game.card.word)}</div><div class="small">${game.card.icon} ${escapeHtml(game.card.category)}</div><div class="panel alive-list">${game.players.map(player=>`<div class="alive-row"><span>${escapeHtml(player.name)}</span><strong class="${player.impostor?"impostor-label":"civil-label"}">${player.impostor?"Impostor":"Grupo"}</strong></div>`).join("")}</div><button class="primary imp-primary" id="again-imp">Jugar otra vez</button><button class="secondary" id="setup-imp">Cambiar configuración</button><button class="exit" id="home-menu">Menú de juegos</button></section>`;
  document.getElementById("again-imp").onclick=startImpostor;document.getElementById("setup-imp").onclick=renderImpostorSetup;bindHome();
}

function handleGameKey(event){
  if(activeGame!=="who"||!state||event.repeat||event.ctrlKey||event.metaKey||event.altKey)return;
  const target=event.target;
  if(target?.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(target?.tagName))return;
  if(!["playing","paused"].includes(state.phase))return;
  if(event.key.toLowerCase()==="p"){
    event.preventDefault();if(state.phase==="playing")pauseTurn();else resumeTurn();return;
  }
  if(state.phase!=="playing")return;
  if(event.key==="ArrowUp"||event.key==="ArrowDown"){
    event.preventDefault();answer(event.key==="ArrowUp");
  }
}
document.addEventListener("keydown",handleGameKey);
window.addEventListener("orientationchange",resetOnScreenRotation);
if(typeof screen!=="undefined"&&screen.orientation?.addEventListener)screen.orientation.addEventListener("change",resetOnScreenRotation);
// Family cloud sync. The project URL and publishable key are safe to expose; authorization is enforced by RLS.
const CLOUD_CONFIG={"url": "https://rezpoztdijcwzhdzywkw.supabase.co", "key": "sb_publishable_v1Aevh4G7d8CChUv2TGdMg_yGpU-1Rc"};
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
  cloud.panel=true;activeGame=null;state=null;impostorGame=null;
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
      const data=await cloudRequest(signup?"/auth/v1/signup?redirect_to="+encodeURIComponent("https://alesangui28.github.io/sanchez-family-games/"):"/auth/v1/token?grant_type=password",{method:"POST",body:{email,password},auth:false});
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
