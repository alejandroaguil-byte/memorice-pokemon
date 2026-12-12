// Iconos del juego original y catálogos locales de TCGdex. Las ilustraciones se cargan al jugar.
const TYPES = {
  P: ['Planta', '#2e9e4f', 'M12 2C6 6 4 11 5 16c1 4 4 6 7 6s6-2 7-6c1-5-1-10-7-14zm0 4v14'],
  F: ['Fuego', '#ee5a24', 'M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 0-6 0-9z'],
  A: ['Agua', '#1e88e5', 'M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13z'],
  B: [
    'Bicho',
    '#7cb518',
    'M12 6a6 7 0 1 0 0.01 0zM8 3l2 3M16 3l-2 3M5 11H2M22 11h-3M5 16l-3 2M19 16l3 2',
  ],
  N: ['Normal', '#8d8a7c', 'M12 2l3 7h7l-5.5 4.5 2 7.5L12 17l-6.5 4 2-7.5L2 9h7z'],
  V: ['Veneno', '#9b4dca', 'M9 4a4 4 0 1 0 .01 0zM17 8a3 3 0 1 0 .01 0zM11 14a5 5 0 1 0 .01 0z'],
  E: ['Eléctrico', '#f2b705', 'M14 2L4 14h7l-2 8 11-13h-7z'],
  T: ['Tierra', '#b9822f', 'M2 20L9 8l4 6 3-4 6 10z'],
  H: [
    'Hada',
    '#ec6fb5',
    'M12 21C5 15 2 11 2 7.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 10 1.5C22 11 19 15 12 21z',
  ],
  L: [
    'Lucha',
    '#c0392b',
    'M12 2l2.5 6.5L21 6l-3 6 4 3-6.5 1L14 22l-2-5-2 5-1.5-6L2 15l4-3-3-6 6.5 2.5z',
  ],
  S: ['Psíquico', '#e84393', 'M12 6C6 6 2 12 2 12s4 6 10 6 10-6 10-6-4-6-10-6zm0 3a3 3 0 1 1-.01 0z'],
  R: ['Roca', '#7f6a4f', 'M6 4h9l6 6-3 10H6l-4-8z'],
  G: [
    'Fantasma',
    '#5b4b9e',
    'M12 2a8 8 0 0 0-8 8v12l3-2 2.5 2 2.5-2 2.5 2 2.5-2 3 2V10a8 8 0 0 0-8-8zM9 8a1.5 1.5 0 1 0 .01 0zM15 8a1.5 1.5 0 1 0 .01 0z',
  ],
  I: [
    'Hielo',
    '#2bb5c9',
    'M11 2h2v20h-2zM2 11h20v2H2zM4.2 5.6l1.4-1.4 14.2 14.2-1.4 1.4zM18.4 4.2l1.4 1.4L5.6 19.8l-1.4-1.4z',
  ],
  D: ['Dragón', '#4f5bd5', 'M12 2l4 6 6 2-4 4 1 8-7-4-7 4 1-8-4-4 6-2z'],
  X: ['Carta', '#2463eb', 'M12 2l3 7h7l-5.5 4.5 2 7.5L12 17l-6.5 4 2-7.5L2 9h7z'],
};

TYPES.M = ['Metal', '#5a7999', 'M7 2h10l6 10-6 10H7L1 12Zm2 5-3 5 3 5h6l3-5-3-5Z'];
TYPES.O = ['Oscuridad', '#43405e', 'M11 1a11 11 0 1 0 12 12 10 10 0 0 1-12-12Z'];

function catalog(id, title, path, groups) {
  const cards = [];
  for (const [type, list] of Object.entries(groups)) {
    for (const entry of list.split('|')) {
      const [number, name] = entry.split(':');
      const image = 'https://assets.tcgdex.net/' + path + '/' + number + '/low.webp';
      const special = /^(Articuno|Zapdos|Moltres|Mewtwo|Mew)$| (ex|V|VMAX|V-ASTRO|Radiante)$/.test(name);
      cards.push({ id: id + '-' + number, number, name, type, image, special });
    }
  }
  cards.sort((a, b) => Number(a.number) - Number(b.number));
  return { id, title, cards };
}

const SETS = [
  catalog('sv03.5', 'Pokémon 151', 'es/sv/sv03.5', {
    P: '001:Bulbasaur|002:Ivysaur|003:Venusaur ex|043:Oddish|044:Gloom|045:Vileplume|069:Bellsprout|070:Weepinbell|071:Victreebel|102:Exeggcute|103:Exeggutor|114:Tangela',
    F: '004:Charmander|005:Charmeleon|006:Charizard ex|037:Vulpix|038:Ninetales ex|058:Growlithe|059:Arcanine|077:Ponyta|078:Rapidash|126:Magmar|136:Flareon|146:Moltres',
    A: '007:Squirtle|008:Wartortle|009:Blastoise ex|054:Psyduck|055:Golduck|060:Poliwag|061:Poliwhirl|062:Poliwrath|072:Tentacool|073:Tentacruel|079:Slowpoke|080:Slowbro|086:Seel|087:Dewgong|090:Shellder|091:Cloyster|098:Krabby|099:Kingler|116:Horsea|117:Seadra|118:Goldeen|119:Seaking|120:Staryu|121:Starmie|129:Magikarp|130:Gyarados|131:Lapras|134:Vaporeon',
    B: '010:Caterpie|011:Metapod|012:Butterfree|013:Weedle|014:Kakuna|015:Beedrill|046:Paras|047:Parasect|048:Venonat|049:Venomoth|123:Scyther|127:Pinsir',
    N: "016:Pidgey|017:Pidgeotto|018:Pidgeot|019:Rattata|020:Raticate|021:Spearow|022:Fearow|039:Jigglypuff|040:Wigglytuff ex|052:Meowth|053:Persian|083:Farfetch'd|084:Doduo|085:Dodrio|108:Lickitung|113:Chansey|115:Kangaskhan ex|128:Tauros|132:Ditto|133:Eevee|137:Porygon|143:Snorlax",
    V: '023:Ekans|024:Arbok ex|029:Nidoran♀|030:Nidorina|031:Nidoqueen|032:Nidoran♂|033:Nidorino|034:Nidoking|041:Zubat|042:Golbat|088:Grimer|089:Muk|109:Koffing|110:Weezing',
    E: '025:Pikachu|026:Raichu|081:Magnemite|082:Magneton|100:Voltorb|101:Electrode|125:Electabuzz|135:Jolteon|145:Zapdos ex',
    T: '027:Sandshrew|028:Sandslash|050:Diglett|051:Dugtrio|104:Cubone|105:Marowak|111:Rhyhorn|112:Rhydon',
    H: '035:Clefairy|036:Clefable',
    L: '056:Mankey|057:Primeape|066:Machop|067:Machoke|068:Machamp|106:Hitmonlee|107:Hitmonchan',
    S: '063:Abra|064:Kadabra|065:Alakazam ex|096:Drowzee|097:Hypno|122:Mr. Mime|150:Mewtwo|151:Mew ex',
    R: '074:Geodude|075:Graveler|076:Golem ex|095:Onix|138:Omanyte|139:Omastar|140:Kabuto|141:Kabutops|142:Aerodactyl',
    G: '092:Gastly|093:Haunter|094:Gengar',
    I: '124:Jynx ex|144:Articuno',
    D: '147:Dratini|148:Dragonair|149:Dragonite',
  }),
  catalog('sv01', 'Escarlata y Púrpura', 'es/sv/sv01', {
    P: '001:Pineco|002:Heracross|003:Shroomish|004:Breloom|005:Cacnea|006:Cacturne|007:Tropius|008:Scatterbug|009:Spewpa|010:Vivillon|011:Skiddo|012:Gogoat|013:Sprigatito|014:Floragato|015:Meowscarada|016:Tarountula|019:Spidops ex|020:Smoliv|022:Dolliv|023:Arboliva|024:Toedscool|026:Toedscruel|027:Capsakid|029:Scovillain',
    F: '030:Growlithe|032:Arcanine ex|033:Houndour|034:Houndoom|035:Torkoal|036:Fuecoco|037:Crocalor|038:Skeledirge|039:Charcadet|041:Armarouge',
    A: '042:Slowpoke|043:Slowbro|044:Magikarp|045:Gyarados ex|046:Buizel|047:Floatzel|048:Alomomola|049:Clauncher|050:Clawitzer|051:Bruxish|052:Quaxly|053:Quaxwell|054:Quaquaval|055:Wiglett|057:Wugtrio|058:Cetoddle|060:Cetitan|061:Dondozo|062:Tatsugiri',
    E: '063:Magnemite|064:Magneton|065:Magnezone ex|066:Mareep|067:Flaaffy|068:Pachirisu|069:Rotom|071:Toxel|072:Toxtricity|073:Pawmi|075:Pawmo|076:Pawmot|077:Wattrel|079:Kilowattrel|080:Miraidon|081:Miraidon ex',
    S: '082:Drowzee|083:Hypno|084:Ralts|085:Kirlia|086:Gardevoir ex|087:Shuppet|088:Banette ex|089:Drifloon|090:Drifblim|091:Flabébé|092:Floette|093:Florges|094:Dedenne|096:Klefki|097:Fidough|099:Dachsbun|100:Flittle|103:Espathra|104:Greavard|106:Houndstone',
    L: '107:Mankey|108:Primeape|109:Annihilape|110:Meditite|111:Medicham|112:Riolu|114:Lucario|115:Sandile|116:Krokorok|117:Krookodile|118:Hawlucha|119:Silicobra|120:Sandaconda|121:Stonjourner|122:Klawf|123:Colmilargo ex|124:Koraidon|125:Koraidon ex',
    O: '126:Grimer|127:Muk|128:Seviper|129:Spiritomb|130:Croagunk|131:Toxicroak ex|132:Pawniard|133:Bisharp|134:Kingambit|135:Maschiff|137:Mabosstiff|138:Bombirdier',
    M: '139:Forretress|140:Varoom|142:Revavroom|143:Ferrodada ex',
    N: '144:Chansey|145:Blissey|146:Zangoose|148:Starly|149:Staravia|150:Staraptor|151:Skwovet|152:Greedent|153:Indeedee|154:Lechonk|157:Oinkologne|158:Oinkologne ex|159:Tandemaus|161:Maushold|162:Squawkabilly|163:Cyclizar|165:Flamigo',
  }),
  catalog('swsh12.5', 'Cenit Supremo', 'es/swsh/swsh12.5', {
    P: '001:Oddish|002:Gloom|003:Bellossom|004:Tangela|005:Tangrowth|006:Scyther|007:Sunkern|008:Yanma|009:Yanmega|010:Kricketot|011:Cherubi|012:Carnivine|013:Leafeon V|014:Leafeon V-ASTRO|015:Grubbin|016:Zarude|017:Calyrex',
    F: '018:Charizard V|019:Charizard V-ASTRO|020:Charizard Radiante|021:Entei|022:Simisear V|023:Simisear V-ASTRO|024:Larvesta|025:Volcarona|026:Volcanion|027:Salandit|028:Salazzle',
    A: '029:Seel|030:Mr. Mime de Galar|031:Wailmer|032:Wailord|033:Corphish|034:Snorunt|035:Luvdisc|036:Kyogre|037:Kyogre V|038:Glaceon V',
    E: '039:Shinx|041:Luxio|043:Luxray|045:Rotom V|046:Rotom V-ASTRO|047:Emolga|048:Eelektrik|049:Helioptile|050:Heliolisk|051:Charjabug Radiante|052:Zeraora|053:Zeraora V|054:Zeraora VMAX|055:Zeraora V-ASTRO|056:Pincurchin|160:Pikachu',
    S: '057:Exeggcute|058:Exeggutor|059:Mewtwo|060:Mew V|061:Girafarig|062:Lunatone|063:Dusclops|064:Tapu Lele|065:Hatterene V|066:Hatterene VMAX|067:Enamorus',
    L: '068:Graveler|069:Solrock|070:Baltoy|071:Riolu|072:Pancham|073:Rockruff|074:Lycanroc',
    O: '075:Koffing|076:Absol|077:Purrloin|078:Liepard|079:Krokorok|080:Pangoro|081:Skrelp|082:Dragalge|083:Hoopa',
    M: '084:Meowth de Galar|085:Perrserker de Galar|086:Scizor|087:Aron|088:Lairon|089:Aggron|090:Metang|091:Pawniard|093:Bisharp|094:Zacian|095:Zacian V|096:Zacian V-ASTRO|097:Zamazenta|098:Zamazenta V|099:Zamazenta V-ASTRO',
    D: '100:Rayquaza V|101:Rayquaza VMAX|103:Duraludon V|104:Duraludon VMAX|105:Eternatus Radiante',
    N: '106:Tauros|107:Ditto|108:Eevee V|109:Snorlax|110:Starly|111:Bidoof|112:Chatot|113:Regigigas V|114:Regigigas V-ASTRO|115:Shaymin|116:Stoutland V|117:Yungoos|118:Gumshoos|119:Oranguru|120:Greedent V|121:Wooloo|122:Dubwool',
  }),
  catalog('base1', 'Set Base (1999)', 'en/base/base1', {
    S: '1:Alakazam|10:Mewtwo|32:Kadabra|43:Abra|49:Drowzee',
    A: '2:Blastoise|6:Gyarados|13:Poliwrath|25:Dewgong|35:Magikarp|38:Poliwhirl|41:Seel|42:Wartortle|59:Poliwag|63:Squirtle|64:Starmie|65:Staryu',
    N: "3:Chansey|22:Pidgeotto|27:Farfetch'd|39:Porygon|40:Raticate|48:Doduo|57:Pidgey|61:Rattata",
    F: '4:Charizard|12:Ninetales|23:Arcanine|24:Charmeleon|28:Growlithe|36:Magmar|46:Charmander|60:Ponyta|68:Vulpix',
    H: '5:Clefairy',
    L: '7:Hitmonchan|8:Machamp|34:Machoke|52:Machop',
    E: '9:Magneton|14:Raichu|16:Zapdos|20:Electabuzz|21:Electrode|53:Magnemite|58:Pikachu|67:Voltorb',
    V: '11:Nidoking|37:Nidorino|51:Koffing|55:Nidoran♂',
    P: '15:Venusaur|30:Ivysaur|44:Bulbasaur|66:Tangela',
    B: '17:Beedrill|33:Kakuna|45:Caterpie|54:Metapod|69:Weedle',
    D: '18:Dragonair|26:Dratini',
    T: '19:Dugtrio|47:Diglett|62:Sandshrew',
    G: '29:Haunter|50:Gastly',
    I: '31:Jynx',
    R: '56:Onix',
  }),
];
