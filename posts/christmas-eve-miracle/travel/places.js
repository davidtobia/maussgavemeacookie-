// Every place the agency can send her, one per line: name | scenery | cities.
// The game sorts everything A to Z, so order here doesn't matter.
// Scenery: town, city, beach, alps, desert, jungle, safari, ice, iceland, japan
// A mark after a city gives it its own scenery: * beach  ^ mountains  # big city  ~ desert  % jungle  & safari  + town  ! ice
window.TRAVEL_PLACES = `
Afghanistan|alps|Bamyan;Band-e Amir;Herat~;Kabul;Mazar-i-Sharif~
Albania|town|Berat;Gjirokaster;Himara*;Ksamil*;Sarande*;Shkoder;Theth^;Tirana;Valbona^
Algeria|desert|Algiers+;Constantine+;Djanet;Ghardaia;Oran*;Tamanrasset;Timgad;Tipaza*
American Samoa|beach|Ofu;Pago Pago;Tau
Andorra|alps|Andorra la Vella;Canillo;Encamp;Ordino;Soldeu
Angola|safari|Benguela*;Kalandula%;Lobito*;Luanda#;Lubango;Namibe~
Anguilla|beach|Meads Bay;Sandy Ground;Shoal Bay;The Valley
Antarctica|ice|Cuverville Island;Deception Island;Drake Passage;Half Moon Island;Lemaire Channel;Neko Harbour;Paradise Bay;Petermann Island;Port Lockroy;Ross Island;Snow Hill Island;South Pole;Union Glacier;Weddell Sea
Antigua and Barbuda|beach|Codrington;Dickenson Bay;English Harbour;Half Moon Bay;Jolly Harbour;St. John's
Argentina|town|Bariloche^;Buenos Aires#;Cordoba;El Calafate^;El Chalten^;Iguazu Falls%;Mendoza^;Peninsula Valdes*;Salta^;Ushuaia^
Armenia|alps|Dilijan;Garni;Goris;Gyumri+;Lake Sevan;Tatev;Yerevan+
Aruba|beach|Eagle Beach;Noord;Oranjestad;Palm Beach;San Nicolas
Australia|city|Adelaide;Blue Mountains^;Brisbane;Broome*;Byron Bay*;Cairns*;Darwin%;Great Ocean Road*;Hobart+;Kangaroo Island*;Margaret River*;Melbourne;Perth;Port Douglas*;Sydney;Uluru~;Whitsundays*
Austria|alps|Bad Gastein;Graz+;Hallstatt;Innsbruck;Kitzbuhel;Linz+;Salzburg;St. Anton;Vienna+;Zell am See
Azerbaijan|town|Baku#;Gabala^;Ganja;Gobustan~;Lahij^;Sheki^
Bahamas|beach|Andros;Bimini;Eleuthera;Exuma;Harbour Island;Long Island;Nassau;Paradise Island
Bahrain|desert|Hamad Town;Manama#;Muharraq+;Sakhir
Bangladesh|jungle|Bandarban^;Chittagong#;Cox's Bazar*;Dhaka#;Saint Martin's Island*;Srimangal;Sundarbans;Sylhet
Barbados|beach|Bathsheba;Bridgetown;Crane Beach;Holetown;Oistins;Speightstown
Belarus|town|Brest;Grodno;Minsk#;Mir;Nesvizh;Vitebsk
Belgium|town|Antwerp;Bruges;Brussels;Dinant;Durbuy;Ghent;Leuven;Ostend*
Belize|beach|Ambergris Caye;Belize City;Caye Caulker;Hopkins;Placencia;San Ignacio%
Benin|safari|Abomey+;Cotonou#;Ganvie+;Grand-Popo*;Ouidah*;Pendjari;Porto-Novo+
Bermuda|beach|Hamilton;Horseshoe Bay;St. George's;Tobacco Bay;Warwick
Bhutan|alps|Bumthang;Gangtey;Haa;Paro;Punakha;Thimphu
Bolivia|alps|Copacabana;La Paz;Potosi;Rurrenabaque%;Santa Cruz#;Sucre+;Uyuni~
Bonaire|beach|Klein Bonaire;Kralendijk;Lac Bay;Rincon
Bosnia and Herzegovina|town|Banja Luka;Blagaj;Jajce;Konjic^;Mostar;Pocitelj;Sarajevo;Trebinje
Botswana|safari|Chobe;Gaborone#;Kasane;Makgadikgadi~;Maun;Moremi;Okavango Delta
Brazil|beach|Brasilia#;Fernando de Noronha;Florianopolis;Foz do Iguacu%;Jericoacoara;Lencois Maranhenses~;Manaus%;Ouro Preto+;Paraty;Rio de Janeiro;Salvador;São Paulo#;Trancoso
British Virgin Islands|beach|Anegada;Cooper Island;Jost Van Dyke;Tortola;Virgin Gorda
Brunei|jungle|Bandar Seri Begawan#;Kampong Ayer+;Muara*;Temburong
Bulgaria|town|Bansko^;Borovets^;Koprivshtitsa;Nessebar*;Plovdiv;Rila^;Sofia;Sozopol*;Varna*;Veliko Tarnovo
Burkina Faso|safari|Banfora;Bobo-Dioulasso+;Ouagadougou#;Tiebele+
Burundi|jungle|Bujumbura;Gitega;Kibira;Rusizi&
Cambodia|jungle|Angkor;Battambang;Kampot;Kep*;Koh Rong*;Mondulkiri;Phnom Penh#;Siem Reap
Cameroon|jungle|Bamenda;Buea^;Douala#;Kribi*;Limbe*;Waza&;Yaounde#
Canada|alps|Banff;Charlottetown+;Churchill!;Halifax+;Jasper;Lake Louise;Montreal#;Niagara Falls;Ottawa+;Quebec City+;St. John's+;Tofino*;Toronto#;Vancouver#;Victoria+;Whistler;Whitehorse;Yellowknife!
Cape Verde|beach|Boa Vista;Mindelo;Praia;Sal;Santo Antao^
Cayman Islands|beach|Cayman Brac;George Town;Little Cayman;Rum Point;Seven Mile Beach
Central African Republic|jungle|Bangui;Bayanga;Boali;Dzanga-Sangha
Chad|desert|Abeche;Ennedi;Faya;N'Djamena#;Ounianga;Zakouma&
Chile|alps|Atacama Desert~;Chiloe+;Easter Island*;Pucon;Puerto Natales;Puerto Varas;Punta Arenas;Santiago#;Torres del Paine;Valparaiso+;Vina del Mar*
China|city|Beijing;Chengdu;Dali^;Dunhuang~;Guilin%;Hangzhou;Harbin!;Huangshan^;Lhasa^;Lijiang^;Sanya*;Shanghai;Shenzhen;Suzhou+;Xi'an;Yangshuo%;Zhangjiajie^
Colombia|jungle|Bogotá#;Cali#;Cartagena*;Guatape;Leticia;Medellín#;Minca;Providencia*;Salento;San Andres*;Santa Marta*;Villa de Leyva+
Comoros|beach|Anjouan;Itsandra;Mitsamiouli;Moheli;Moroni
Cook Islands|beach|Aitutaki;Atiu;Avarua;Muri;Rarotonga
Costa Rica|jungle|Corcovado;La Fortuna;Manuel Antonio*;Monteverde;Nosara*;Puerto Viejo*;San Jose#;Santa Teresa*;Tamarindo*;Tortuguero;Uvita*
Croatia|town|Brac*;Dubrovnik;Hvar*;Korcula*;Makarska*;Plitvice Lakes^;Pula;Rovinj;Split;Zadar;Zagreb
Cuba|beach|Baracoa;Cayo Coco;Cienfuegos+;Havana+;Santiago de Cuba+;Trinidad+;Varadero;Vinales%
Curacao|beach|Grote Knip;Jan Thiel;Klein Curacao;Westpunt;Willemstad
Cyprus|beach|Akamas;Ayia Napa;Kyrenia;Larnaca;Limassol;Nicosia+;Paphos;Troodos^
Czech Republic|town|Brno;Cesky Krumlov;Karlovy Vary;Kutna Hora;Marianske Lazne;Olomouc;Prague;Spindleruv Mlyn^
Democratic Republic of the Congo|jungle|Goma;Kinshasa#;Kisangani;Lubumbashi#;Salonga;Virunga
Denmark|town|Aarhus;Aalborg;Bornholm*;Copenhagen;Helsingor;Odense;Ribe;Skagen*
Djibouti|desert|Djibouti City;Goubet;Lake Abbe;Lake Assal;Tadjoura*
Dominica|jungle|Boiling Lake;Calibishie*;Portsmouth*;Roseau;Trafalgar Falls
Dominican Republic|beach|Bayahibe;Cabarete;Jarabacoa^;La Romana;Las Terrenas;Puerto Plata;Punta Cana;Samana;Santo Domingo+
Ecuador|alps|Banos;Cotopaxi;Cuenca+;Galapagos Islands*;Guayaquil#;Mindo%;Montanita*;Otavalo;Quito;Tena%
Egypt|desert|Abu Simbel;Alexandria*;Aswan;Cairo;Dahab*;Giza;Hurghada*;Luxor;Marsa Alam*;Sharm El Sheikh*;Siwa
El Salvador|beach|El Tunco;La Libertad;Playa El Cuco;Ruta de las Flores%;San Salvador#;Santa Ana^;Suchitoto+
Equatorial Guinea|jungle|Bata*;Ciudad de la Paz;Malabo;Ureca*
Eritrea|desert|Asmara+;Dahlak Islands*;Keren;Massawa*
Estonia|town|Haapsalu;Kuressaare;Lahemaa;Narva;Parnu*;Tallinn;Tartu
Eswatini|safari|Ezulwini;Hlane;Malkerns;Mbabane;Mlilwane
Ethiopia|safari|Addis Ababa#;Aksum;Bahir Dar;Danakil Depression~;Gondar;Harar+;Lalibela;Simien Mountains^
Falkland Islands|ice|Bleaker Island;Carcass Island;Sea Lion Island;Stanley+;Volunteer Point
Faroe Islands|iceland|Gasadalur;Gjogv;Kalsoy;Klaksvik;Mykines;Saksun;Torshavn
Fiji|beach|Beqa;Coral Coast;Denarau;Mamanuca Islands;Nadi;Pacific Harbour;Savusavu;Suva;Taveuni;Yasawa Islands
Finland|ice|Helsinki+;Inari;Kemi;Levi;Porvoo+;Rovaniemi;Saariselka;Savonlinna+;Tampere+;Turku+
France|town|Annecy^;Avignon;Biarritz*;Bordeaux;Carcassonne;Chamonix^;Colmar;Corsica*;Lyon;Marseille*;Mont Saint-Michel;Nice*;Paris;Saint-Tropez*;Strasbourg
French Guiana|jungle|Cacao;Cayenne;Kourou;Saint-Laurent-du-Maroni
French Polynesia|beach|Bora Bora;Fakarava;Huahine;Moorea;Nuku Hiva;Papeete;Raiatea;Rangiroa;Taha'a;Tahiti
Gabon|jungle|Ivindo;Libreville#;Loango;Lope;Port-Gentil*
Gambia|safari|Bakau*;Banjul;Janjanbureh;Kololi*;Kotu*
Georgia|alps|Batumi*;Borjomi;Gudauri;Kazbegi;Kutaisi+;Mestia;Mtskheta+;Sighnaghi+;Tbilisi+;Ushguli
Germany|town|Baden-Baden;Bamberg;Berlin#;Cologne;Dresden;Frankfurt#;Freiburg;Fussen^;Garmisch-Partenkirchen^;Hamburg;Heidelberg;Munich;Rothenburg ob der Tauber
Ghana|safari|Accra#;Busua*;Cape Coast*;Elmina*;Kumasi#;Mole;Volta%
Gibraltar|town|Catalan Bay*;Europa Point;Gibraltar;Rock of Gibraltar^
Greece|beach|Athens+;Corfu;Crete;Delphi^;Hydra;Meteora^;Milos;Mykonos;Naxos;Paros;Rhodes;Santorini;Thessaloniki+;Zakynthos
Greenland|ice|Disko Island;Ilulissat;Kangerlussuaq;Kulusuk;Nuuk;Qaqortoq;Sisimiut;Tasiilaq
Grenada|beach|Carriacou;Grand Anse;Grand Etang%;Gouyave;St. George's
Guadeloupe|beach|Basse-Terre%;Deshaies;Les Saintes;Marie-Galante;Pointe-a-Pitre;Sainte-Anne
Guam|beach|Hagatna;Inarajan;Tamuning;Tumon
Guatemala|jungle|Antigua+;Chichicastenango+;Flores;Guatemala City#;Lake Atitlan^;Monterrico*;Quetzaltenango^;Semuc Champey;Tikal
Guernsey|beach|Alderney;Herm;Sark;St. Peter Port+
Guinea|jungle|Conakry#;Dalaba;Iles de Los*;Kindia;Labe
Guinea-Bissau|beach|Bissau;Bolama;Bubaque;Orango;Varela
Guyana|jungle|Georgetown+;Iwokrama;Kaieteur Falls;Lethem;Rupununi
Haiti|beach|Cap-Haitien;Ile-a-Vache;Jacmel;Labadee;Port-au-Prince#
Honduras|beach|Copan Ruinas%;La Ceiba;Roatan;Tegucigalpa#;Tela;Utila
Hong Kong|city|Central;Cheung Chau*;Kowloon;Lantau Island^;Sai Kung*;Stanley*;Tsim Sha Tsui
Hungary|town|Budapest;Debrecen;Eger;Gyor;Heviz;Lake Balaton*;Pecs;Szentendre;Tokaj
Iceland|iceland|Akureyri;Blue Lagoon;Diamond Beach;Geysir;Gullfoss;Höfn;Húsavík;Ísafjörður;Jökulsárlón;Kirkjufell;Landmannalaugar;Mývatn;Reykjavik;Selfoss;Seyðisfjörður;Skaftafell;Skógafoss;Snæfellsnes;Thingvellir;Thórsmörk;Vestmannaeyjar;Vík
India|city|Agra;Darjeeling^;Delhi;Goa*;Hampi;Jaipur~;Jaisalmer~;Kerala*;Kolkata;Leh^;Mumbai;Rishikesh^;Udaipur;Varanasi
Indonesia|beach|Bali;Borobudur%;Gili Islands;Jakarta#;Komodo;Labuan Bajo;Lombok;Mount Bromo^;Raja Ampat;Sumba;Ubud%;Yogyakarta%
Iran|desert|Isfahan;Kashan;Kish Island*;Persepolis;Shiraz;Tabriz+;Tehran#;Yazd
Iraq|desert|Babylon;Baghdad#;Basra;Erbil;Najaf;Sulaymaniyah^
Ireland|town|Aran Islands;Cliffs of Moher;Cobh;Connemara^;Cork;Dingle;Dublin;Galway;Kilkenny;Killarney;Westport
Isle of Man|town|Castletown;Douglas;Peel;Port Erin*;Ramsey
Israel|desert|Akko+;Eilat*;Ein Gedi;Haifa*;Jerusalem;Masada;Mitzpe Ramon;Nazareth;Tel Aviv*
Italy|town|Amalfi Coast*;Bologna;Cinque Terre*;Cortina d'Ampezzo^;Florence;Lake Como^;Matera;Milan;Naples;Puglia*;Rome;Sardinia*;Sicily*;Siena;Turin;Venice;Verona
Ivory Coast|jungle|Abidjan#;Assinie*;Grand-Bassam*;Man;San-Pedro*;Tai;Yamoussoukro
Jamaica|beach|Blue Mountains%;Kingston;Montego Bay;Negril;Ocho Rios;Port Antonio;Treasure Beach
Japan|japan|Beppu;Fukuoka;Hakone;Hakuba;Himeji;Hiroshima;Ishigaki*;Kamakura;Kanazawa;Kobe;Kyoto;Lake Kawaguchi;Miyajima;Nagano;Nagasaki;Nagoya;Nara;Naoshima;Nikko;Niseko;Okinawa*;Osaka;Sapporo;Sendai;Takayama;Tokyo;Yakushima;Yokohama
Jersey|beach|Gorey;St. Aubin;St. Brelade;St. Helier+
Jordan|desert|Ajloun;Amman;Aqaba*;Dead Sea;Jerash;Madaba;Petra;Wadi Rum
Kazakhstan|alps|Aktau~;Almaty;Astana#;Charyn Canyon~;Shymkent;Turkistan~
Kenya|safari|Amboseli;Diani Beach*;Lake Nakuru;Lamu*;Maasai Mara;Malindi*;Mombasa*;Mount Kenya^;Nairobi;Samburu;Tsavo;Watamu*
Kiribati|beach|Abaiang;Kiritimati;Tabuaeran;Tarawa
Kosovo|town|Gjakova;Peja^;Pristina;Prizren;Rugova Canyon^
Kuwait|desert|Al Jahra;Failaka Island*;Kuwait City#;Salmiya*
Kyrgyzstan|alps|Ala Archa;Arslanbob;Bishkek;Cholpon-Ata;Karakol;Osh;Song-Kol
Laos|jungle|4000 Islands;Luang Prabang;Nong Khiaw;Pakse;Phonsavan;Vang Vieng;Vientiane
Latvia|town|Cesis;Jurmala*;Kuldiga;Liepaja*;Riga;Sigulda
Lebanon|town|Baalbek;Batroun*;Beirut#;Byblos*;Cedars of God^;Sidon;Tripoli;Tyre*
Lesotho|alps|Katse;Malealea;Maseru;Sani Pass;Semonkong
Liberia|jungle|Buchanan*;Monrovia;Robertsport*;Sapo
Libya|desert|Benghazi*;Ghadames;Leptis Magna;Sabratha*;Tripoli#
Liechtenstein|alps|Balzers;Malbun;Schaan;Triesenberg;Vaduz
Lithuania|town|Druskininkai;Kaunas;Klaipeda;Nida*;Palanga*;Trakai;Vilnius
Luxembourg|town|Clervaux;Echternach;Luxembourg City;Mullerthal;Vianden
Macau|city|Coloane*;Cotai;Macau Peninsula;Taipa
Madagascar|jungle|Andasibe;Antananarivo;Ifaty*;Isalo~;Morondava&;Nosy Be*;Sainte-Marie*;Tsingy de Bemaraha
Malawi|safari|Blantyre;Cape Maclear*;Likoma Island*;Lilongwe;Liwonde;Mount Mulanje^;Nkhata Bay*
Malaysia|jungle|Cameron Highlands;George Town+;Ipoh+;Kota Kinabalu;Kuala Lumpur#;Kuching;Langkawi*;Malacca+;Perhentian Islands*;Sepilok;Sipadan*;Tioman*
Maldives|beach|Addu Atoll;Ari Atoll;Baa Atoll;Dhigurah;Fulidhoo;Maafushi;Male;North Male Atoll;Thoddoo
Mali|desert|Bamako#;Djenne;Dogon Country;Mopti;Segou;Timbuktu
Malta|beach|Comino;Gozo;Marsaxlokk;Mdina+;Mellieha;Sliema;St. Julian's;Valletta+
Marshall Islands|beach|Arno;Bikini Atoll;Ebeye;Majuro
Martinique|beach|Fort-de-France;Grande Anse;Les Trois-Ilets;Saint-Pierre;Sainte-Anne
Mauritania|desert|Atar;Banc d'Arguin*;Chinguetti;Nouadhibou*;Nouakchott;Ouadane
Mauritius|beach|Belle Mare;Black River Gorges%;Chamarel;Flic en Flac;Grand Baie;Le Morne;Port Louis;Rodrigues;Trou aux Biches
Mayotte|beach|Dzaoudzi;Mamoudzou;N'Gouja;Sada
Mexico|beach|Bacalar;Cabo San Lucas;Cancún;Cozumel;Guadalajara#;Guanajuato+;Isla Holbox;Isla Mujeres;Mérida+;Mexico City#;Oaxaca+;Palenque%;Playa del Carmen;Puerto Escondido;Puerto Vallarta;San Cristobal de las Casas+;San Miguel de Allende+;Sayulita;Tulum
Micronesia|beach|Chuuk;Kosrae;Pohnpei;Yap
Moldova|town|Chisinau;Cricova;Orheiul Vechi;Soroca;Tiraspol
Monaco|city|Fontvieille;La Condamine;Larvotto*;Monaco-Ville+;Monte Carlo
Mongolia|desert|Gobi Desert;Karakorum;Khovsgol^;Olgii^;Terelj^;Ulaanbaatar#
Montenegro|town|Budva*;Durmitor^;Herceg Novi*;Kotor;Perast;Podgorica;Sveti Stefan*;Ulcinj*
Montserrat|jungle|Brades;Little Bay*;Rendezvous Bay*;Salem
Morocco|desert|Agadir*;Ait Benhaddou;Casablanca#;Chefchaouen+;Essaouira*;Fes;Marrakesh;Merzouga;Ouarzazate;Rabat;Tangier*;Taghazout*
Mozambique|beach|Bazaruto;Gorongosa&;Inhambane;Maputo#;Pemba;Ponta do Ouro;Tofo;Vilankulo
Myanmar|jungle|Bagan;Hpa-An;Inle Lake;Kalaw;Mandalay;Ngapali*;Yangon#
Namibia|desert|Damaraland;Etosha&;Fish River Canyon;Kolmanskop;Luderitz*;Skeleton Coast;Sossusvlei;Swakopmund*;Windhoek#
Nauru|beach|Anibare Bay;Buada;Yaren
Nepal|alps|Annapurna;Bhaktapur+;Chitwan&;Everest Base Camp;Kathmandu+;Lukla;Lumbini;Mustang;Nagarkot;Patan+;Pokhara
Netherlands|town|Amsterdam;Delft;Giethoorn;Haarlem;Leiden;Maastricht;Rotterdam#;Texel*;The Hague;Utrecht
New Caledonia|beach|Bourail;Hienghene;Isle of Pines;Lifou;Noumea;Ouvea
New Zealand|alps|Abel Tasman*;Aoraki / Mount Cook;Auckland#;Bay of Islands*;Christchurch+;Coromandel*;Dunedin+;Fiordland;Franz Josef;Kaikoura*;Milford Sound;Napier+;Queenstown;Rotorua;Taupo;Waiheke Island*;Wanaka;Wellington#
Nicaragua|beach|Corn Islands;Esteli^;Granada+;Leon+;Managua#;Ometepe%;San Juan del Sur
Niger|desert|Agadez;Air Mountains;Niamey#;W National Park&;Zinder
Nigeria|city|Abuja;Badagry*;Calabar%;Kano~;Lagos;Obudu^;Yankari&
Niue|beach|Alofi;Avaiki;Matapa Chasm;Talava Arches
North Korea|alps|Kaesong+;Mount Kumgang;Mount Paektu;Pyongyang#;Wonsan*
North Macedonia|town|Bitola;Mavrovo^;Ohrid;Skopje;Tetovo^
Northern Mariana Islands|beach|Managaha;Rota;Saipan;Tinian
Norway|alps|Ålesund;Alta;Bergen;Flam;Geiranger;Lofoten Islands;Oslo+;Senja;Stavanger;Svalbard!;Tromsø!;Trondheim+
Oman|desert|Jebel Akhdar^;Masirah*;Muscat;Musandam*;Nizwa;Salalah*;Sur*;Wahiba Sands
Pakistan|alps|Fairy Meadows;Gilgit;Hunza;Islamabad#;Karachi#;Lahore#;Mohenjo-daro~;Skardu;Swat
Palau|beach|Babeldaob;Koror;Peleliu;Rock Islands
Palestine|town|Bethlehem;Gaza*;Hebron;Jericho~;Nablus;Ramallah
Panama|jungle|Bocas del Toro*;Boquete;Gamboa;Panama City#;Pedasi*;San Blas Islands*;Santa Catalina*
Papua New Guinea|jungle|Alotau*;Goroka;Kavieng*;Kokoda;Madang*;Mount Hagen;Port Moresby;Rabaul;Sepik River
Paraguay|town|Asuncion#;Ciudad del Este%;Encarnacion;Filadelfia~;San Bernardino
Peru|alps|Aguas Calientes;Arequipa+;Cusco;Huacachina~;Huaraz;Iquitos%;Lima#;Machu Picchu;Mancora*;Nazca~;Puerto Maldonado%;Puno;Sacred Valley
Philippines|beach|Banaue^;Bohol;Boracay;Cebu;Coron;El Nido;Manila#;Palawan;Siargao;Siquijor;Vigan+
Poland|town|Bialowieza;Gdansk;Krakow;Lodz;Poznan;Torun;Warsaw;Wroclaw;Zakopane^
Portugal|town|Algarve*;Azores;Cascais*;Coimbra;Douro Valley;Evora;Lagos*;Lisbon;Madeira;Nazare*;Porto;Sintra
Puerto Rico|beach|Culebra;El Yunque%;Fajardo;Isabela;Ponce+;Rincon;San Juan;Vieques
Qatar|desert|Al Khor*;Al Wakrah*;Doha#;Khor Al Adaid;Lusail#;Zubarah
Republic of the Congo|jungle|Brazzaville#;Odzala;Nouabale-Ndoki;Pointe-Noire*
Reunion|beach|Cilaos^;Mafate^;Piton de la Fournaise^;Saint-Denis;Saint-Gilles;Saint-Pierre
Romania|town|Bran;Brasov;Bucharest#;Cluj-Napoca;Constanta*;Danube Delta;Maramures;Sibiu;Sighisoara;Sinaia^;Timisoara
Russia|town|Irkutsk;Kamchatka^;Kazan;Lake Baikal^;Moscow;Murmansk!;Saint Petersburg;Sochi*;Suzdal;Vladivostok
Rwanda|jungle|Akagera&;Gisenyi;Kigali;Lake Kivu;Nyungwe;Volcanoes National Park
Saba|jungle|Mount Scenery;The Bottom;Windwardside
Saint Barthelemy|beach|Colombier;Gustavia;Lorient;Saline;St. Jean
Saint Helena|town|Half Tree Hollow;Jamestown;Longwood;Sandy Bay
Saint Kitts and Nevis|beach|Basseterre;Charlestown;Frigate Bay;Pinney's Beach
Saint Lucia|beach|Anse Chastanet;Castries;Gros Islet;Marigot Bay;Rodney Bay;Soufriere;The Pitons%
Saint Martin|beach|Grand Case;Marigot;Orient Bay;Pinel Island
Saint Pierre and Miquelon|town|Ile aux Marins;Langlade;Miquelon;Saint-Pierre
Saint Vincent and the Grenadines|beach|Bequia;Canouan;Kingstown;Mayreau;Mustique;Tobago Cays;Union Island
Samoa|beach|Apia;Lalomanu;Manono;Savai'i;To Sua
San Marino|town|Borgo Maggiore;City of San Marino;Serravalle
Sao Tome and Principe|jungle|Praia Jale*;Principe*;Santo Antonio;Sao Tome
Saudi Arabia|desert|Abha^;AlUla;Diriyah;Jeddah*;Red Sea Islands*;Riyadh#;Taif^;Tabuk
Senegal|safari|Dakar#;Goree Island*;Lompoul~;Niokolo-Koba;Saint-Louis;Saly*;Sine-Saloum
Serbia|town|Belgrade;Kopaonik^;Nis;Novi Sad;Subotica;Tara^;Zlatibor^
Seychelles|beach|Anse Lazio;Beau Vallon;Desroches;La Digue;Mahe;Praslin;Silhouette Island;Victoria
Sierra Leone|jungle|Banana Islands*;Bunce Island;Freetown;Tacugama;Tiwai Island;Tokeh*
Singapore|city|Chinatown;Gardens by the Bay;Kampong Glam;Little India;Marina Bay;Orchard Road;Pulau Ubin%;Sentosa*
Sint Maarten|beach|Little Bay;Maho Beach;Philipsburg;Simpson Bay
Slovakia|alps|Banska Stiavnica+;Bardejov+;Bratislava+;High Tatras;Kosice+;Spis Castle;Zdiar
Slovenia|alps|Bled;Bohinj;Bovec;Kranjska Gora;Ljubljana+;Maribor+;Piran*;Postojna;Ptuj+
Solomon Islands|beach|Gizo;Honiara;Marovo Lagoon;Munda;Rennell
Somalia|desert|Berbera*;Hargeisa;Kismayo*;Laas Geel;Mogadishu*
South Africa|safari|Cape Town*;Cederberg^;Drakensberg^;Durban*;Garden Route*;Hermanus*;Johannesburg#;Knysna*;Kruger;Plettenberg Bay*;Sabi Sands;Stellenbosch+
South Georgia|ice|Fortuna Bay;Gold Harbour;Grytviken;Salisbury Plain;St. Andrews Bay
South Korea|city|Andong+;Boseong;Busan*;Gangneung*;Gyeongju+;Incheon;Jeju Island*;Jeonju+;Pyeongchang^;Seoraksan^;Seoul;Sokcho*
South Sudan|safari|Boma;Juba;Nimule;Sudd
Spain|town|Barcelona#;Bilbao;Cadiz*;Cordoba;Granada;Ibiza*;Lanzarote*;Madrid#;Mallorca*;Menorca*;Ronda;San Sebastian*;Santiago de Compostela;Seville;Tenerife*;Toledo;Valencia
Sri Lanka|jungle|Colombo#;Ella;Galle*;Kandy;Mirissa*;Nuwara Eliya;Sigiriya;Tangalle*;Trincomalee*;Unawatuna*;Yala&
Sudan|desert|Khartoum#;Karima;Meroe;Naqa;Port Sudan*
Suriname|jungle|Brokopondo;Brownsberg;Galibi*;Nieuw Nickerie;Paramaribo+
Sweden|town|Abisko!;Are^;Gothenburg;Gotland;Jukkasjarvi!;Kiruna!;Lund;Malmö;Marstrand;Stockholm;Uppsala;Ystad
Switzerland|alps|Basel+;Bern+;Geneva+;Grindelwald;Gstaad;Interlaken;Lausanne+;Lauterbrunnen;Lucerne;Lugano;Montreux;St. Moritz;Verbier;Zermatt;Zürich+
Syria|desert|Aleppo;Bosra;Damascus;Latakia*;Palmyra
Taiwan|city|Alishan^;Hualien*;Jiufen+;Kaohsiung;Kenting*;Penghu*;Sun Moon Lake^;Taichung;Tainan;Taipei;Taroko Gorge^
Tajikistan|alps|Dushanbe;Fann Mountains;Iskanderkul;Khorog;Khujand;Murghab
Tanzania|safari|Arusha;Dar es Salaam#;Kilimanjaro^;Lake Manyara;Mafia Island*;Ngorongoro;Pemba*;Ruaha;Serengeti;Stone Town+;Tarangire;Zanzibar*
Thailand|beach|Ayutthaya+;Bangkok#;Chiang Mai%;Chiang Rai%;Hua Hin;Khao Lak;Khao Sok%;Koh Lanta;Koh Lipe;Koh Phangan;Koh Samui;Koh Tao;Krabi;Pai%;Phi Phi Islands;Phuket
Timor-Leste|beach|Atauro Island;Baucau;Dili;Jaco Island;Maubisse^
Togo|safari|Aneho*;Kpalime%;Koutammakou;Lome*;Togoville
Tonga|beach|Eua%;Ha'apai;Nuku'alofa;Vava'u
Trinidad and Tobago|beach|Castara;Crown Point;Englishman's Bay;Maracas Bay;Port of Spain#;Scarborough
Tunisia|desert|Carthage*;Djerba*;Douz;El Jem;Hammamet*;Kairouan;Matmata;Sidi Bou Said*;Tozeur;Tunis
Turkey|town|Antalya*;Bodrum*;Bursa;Cappadocia~;Ephesus;Fethiye*;Gobekli Tepe~;Istanbul;Izmir;Kas*;Pamukkale;Trabzon^
Turkmenistan|desert|Ashgabat#;Darvaza;Konye-Urgench;Mary;Merv
Turks and Caicos Islands|beach|Grace Bay;Grand Turk;Middle Caicos;North Caicos;Parrot Cay;Providenciales;Salt Cay;South Caicos
Tuvalu|beach|Funafuti;Nanumea;Nui
Uganda|jungle|Bwindi;Entebbe;Jinja;Kampala#;Kibale;Murchison Falls&;Queen Elizabeth National Park&;Rwenzori Mountains^
Ukraine|town|Bukovel^;Chernivtsi;Kamianets-Podilskyi;Kharkiv;Kyiv;Lviv;Odesa*;Uzhhorod
United Arab Emirates|desert|Abu Dhabi#;Al Ain;Dubai#;Fujairah*;Hatta;Liwa;Ras Al Khaimah*;Sharjah
United Kingdom|town|Bath;Belfast;Brighton*;Cambridge;Cardiff;Cornwall*;Cotswolds;Edinburgh;Giant's Causeway;Glasgow;Isle of Skye^;Lake District^;Liverpool;London#;Oxford;Snowdonia^;York
United States|city|Anchorage!;Asheville^;Aspen^;Austin;Big Sur*;Boston;Charleston+;Chicago;Glacier National Park^;Grand Canyon~;Honolulu*;Jackson Hole^;Kauai*;Key West*;Las Vegas;Los Angeles;Maui*;Miami*;Moab~;Nashville;New Orleans+;New York;Palm Springs~;Portland;San Diego*;San Francisco;Santa Fe~;Savannah+;Seattle;Sedona~;Washington, D.C.;Yellowstone^;Yosemite^;Zion~
United States Virgin Islands|beach|Charlotte Amalie;Christiansted;Cruz Bay;St. Croix;St. John;St. Thomas;Trunk Bay
Uruguay|beach|Cabo Polonio;Colonia del Sacramento+;Jose Ignacio;La Paloma;Montevideo#;Punta del Este
Uzbekistan|desert|Bukhara;Fergana;Khiva;Nukus;Samarkand;Tashkent#
Vanuatu|beach|Ambrym^;Efate;Espiritu Santo;Pentecost;Port Vila;Tanna
Vatican City|town|Sistine Chapel;St. Peter's Square;Vatican Gardens;Vatican Museums
Venezuela|jungle|Angel Falls;Canaima;Caracas#;Los Roques*;Margarita Island*;Mérida^;Morrocoy*
Vietnam|jungle|Can Tho;Con Dao*;Da Lat^;Da Nang*;Ha Giang;Ha Long Bay;Hanoi#;Ho Chi Minh City#;Hoi An+;Hue+;Mui Ne*;Nha Trang*;Ninh Binh;Phong Nha;Phu Quoc*;Sapa^
Wallis and Futuna|beach|Leava;Mata-Utu;Poi
Western Sahara|desert|Dakhla*;Laayoune;Smara
Yemen|desert|Aden*;Sana'a;Shibam;Socotra*
Zambia|safari|Kafue;Livingstone;Lower Zambezi;Lusaka#;Siavonga;South Luangwa;Victoria Falls
Zimbabwe|safari|Bulawayo;Great Zimbabwe;Harare#;Hwange;Kariba;Mana Pools;Matobo;Victoria Falls
`;
