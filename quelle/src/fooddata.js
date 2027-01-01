// Richtwerte. Spalten: id | Name | kcal | Eiweiss | Kohlenhydrate | Fett | uebliche Portion | Einheit | weitere Masse in g | andere Namen
// Einheit g oder ml: Werte pro 100. Sonst (z. B. Stueck:58): Werte pro Einheit, Zahl = Gewicht einer Einheit in g
// Zusatz ~ am Ende: kcal,E,K,F,Portion fuer "roh gewogen"
const FOODTXT = `
hafer|Haferflocken|370|13.5|59|7|80|g|el:10 handvoll:30 tasse:80|hafer, oats
muesli|Müsli|365|10|62|8|80|g|el:12 handvoll:35|früchtemüsli
knusper|Knuspermüsli|450|9|62|17|60|g|el:12 handvoll:35|crunchy müsli, granola
cornflakes|Cornflakes|375|7|84|1|40|g|handvoll:15|cerealien
reis|Reis, gekocht|130|2.7|28|0.3|200|g|el:20 tasse:160|basmatireis, basmati, jasminreis, reis~350,7,78,0.6,80
nudeln|Nudeln, gekocht|150|5.5|30|0.9|250|g||nudeln, pasta, spaghetti, penne, makkaroni, fusilli, tagliatelle, spirelli~355,12.5,71,1.5,125
kart|Kartoffeln|75|2|16|0.1|300|g|stück:80|kartoffel, salzkartoffeln, pellkartoffeln, ofenkartoffel
suesskart|Süßkartoffeln|86|1.6|20|0.1|250|g|stück:250|
pueree|Kartoffelpüree|90|2|13|3.2|250|g|el:40|kartoffelbrei, püree
bratkart|Bratkartoffeln|150|2.5|19|7|250|g||rösti
pommes|Pommes|290|3.5|36|14|150|g|handvoll:40|pommes frites, fritten
knoedel|Knödel|95|2.5|20|0.5|2|Stück:90||kartoffelknödel, klöße, kloß
spaetzle|Spätzle|160|6|28|2.5|250|g||
couscous|Couscous, gekocht|120|4|24|0.7|200|g|el:20|
bulgur|Bulgur, gekocht|95|3.5|19|0.3|200|g|el:20|
quinoa|Quinoa, gekocht|120|4.4|20|1.9|200|g|el:20|
gnocchi|Gnocchi|160|4|33|0.8|250|g||
brot|Vollkornbrot|105|3.5|19|0.7|2|Scheibe:50||brot, schwarzbrot, roggenbrot, körnerbrot, eiweißbrot
mischbrot|Mischbrot|110|3.3|22|0.6|2|Scheibe:50||graubrot, weißbrot, bauernbrot
toast|Toast|66|2|12|1|2|Scheibe:25||toastbrot, toastscheibe
semmel|Brötchen|160|5|31|1|1|Stück:60||semmel, weckle, wecken, weizenbrötchen
vkbroetchen|Vollkornbrötchen|150|5.5|26|1.2|1|Stück:65||körnerbrötchen
breze|Brezel|250|7|47|3.5|1|Stück:85||breze, laugenbrezel, laugenstange, laugenbrötchen
butterbrezel|Butterbrezel|325|7|47|12|1|Stück:95||butterbreze
croissant|Croissant|245|4.5|27|13|1|Stück:60||
fladen|Fladenbrot|250|8|50|1.5|100|g|stück:100|pide brot, naan
baguette|Baguette|260|8.5|53|1.3|80|g|scheibe:25 stück:80|ciabatta
wrap|Tortilla-Wrap|190|5|31|5|1|Stück:62||tortilla, weizentortilla, wrap
knaecke|Knäckebrot|37|1.1|7|0.2|2|Scheibe:11||
reiswaffel|Reiswaffel|31|0.6|6.5|0.2|2|Stück:8||maiswaffel
quark|Magerquark|67|12|4|0.2|250|g|becher:250 el:30 packung:250|quark, topfen
quark20|Quark 20 %|103|11|3.5|5|250|g|becher:250 el:30 packung:250|speisequark, sahnequark, kräuterquark
skyr|Skyr|63|11|4|0.2|200|g|becher:450 el:30 packung:450|skyr natur
joghurt|Naturjoghurt 3,5 %|65|3.5|4.7|3.5|150|g|becher:150 el:25|joghurt, jogurt, naturjoghurt
griech|Griechischer Joghurt|125|5|4|10|150|g|becher:150 el:30|griechischer joghurt, griechischer jogurt, sahnejoghurt
fruchtjog|Fruchtjoghurt|95|3.5|14|2.8|150|g|becher:150 el:25|erdbeerjoghurt
hpud|High-Protein-Pudding|77|10|6|1.5|200|g|becher:200|proteinpudding, protein pudding, high protein pudding, eiweißpudding
pudding|Pudding|110|3|17|3.2|200|g|becher:200|schokopudding, vanillepudding
milch|Milch 1,5 %|47|3.4|4.9|1.5|250|ml|glas:250 tasse:200 becher:250 schuss:30|milch, fettarme milch
vollmilch|Vollmilch 3,5 %|65|3.3|4.8|3.5|250|ml|glas:250 tasse:200 schuss:30|vollmilch, h milch
hafermilch|Haferdrink|44|1|6.7|1.5|250|ml|glas:250 tasse:200 schuss:30|hafermilch
mandelmilch|Mandeldrink ohne Zucker|15|0.5|0.2|1.2|250|ml|glas:250 tasse:200 schuss:30|mandelmilch
sojamilch|Sojadrink|42|3.5|2.5|2|250|ml|glas:250 tasse:200 schuss:30|sojamilch
kokosmilch|Kokosmilch|180|1.7|3|18|100|ml|dose:400 el:15|
kakao|Kakao|80|3.3|11|2.6|250|ml|glas:250 tasse:200|heiße schokolade, kakaogetränk, schokomilch
ayran|Ayran|37|1.8|2.6|2.2|250|ml|glas:250 becher:250|
buttermilch|Buttermilch|36|3.5|4|0.5|250|ml|glas:250 becher:500|kefir
huette|Hüttenkäse|98|12.5|2.7|4.2|200|g|becher:200 el:30 packung:200|körniger frischkäse, cottage cheese
gouda|Gouda|356|25|0|28.5|30|g|scheibe:30 el:10 handvoll:30|käse, emmentaler, edamer, scheibenkäse, reibekäse, bergkäse, schnittkäse
mozz|Mozzarella|250|18|1|19.5|125|g|kugel:125 packung:125 scheibe:20|
feta|Feta|263|16.5|1|21.5|50|g|packung:200|schafskäse, hirtenkäse, beyaz peynir
halloumi|Halloumi|321|22|2|25|100|g|scheibe:30 packung:225|grillkäse, hellim
frischk|Frischkäse|254|6|3.5|24|30|g|el:20 tl:10|philadelphia
parmesan|Parmesan|393|33|0|29|15|g|el:8|
sahne|Sahne|293|2.4|3.3|30|30|g|el:12 becher:200 schuss:30|schlagsahne
creme|Schmand|250|2.6|3.5|24|30|g|el:20 becher:200|creme fraiche, crème fraîche, saure sahne
butter|Butter|745|0.7|0.7|82|10|g|tl:5 el:12|margarine
ei|Ei|80|7|0.5|5.5|2|Stück:58||eier, spiegelei, spiegeleier, hühnerei, gekochtes ei, eiern
ruehrei|Rührei|285|20|1.5|22|1|Portion:180||omelett, omelette
huhn|Hähnchenbrust, gebraten|147|30|0|3|150|g|stück:150|hähnchen, hähnchenbrust, hähnchenbrustfilet, hähnchenfilet, hühnchen, hühnerbrust, huhn, chicken, geflügel, hähnchenfleisch~103,23,0,1.2,200
pute|Putenbrust, gebraten|142|30|0|2.5|150|g|stück:150|pute, putenfleisch, putenschnitzel, putensteak~105,24,0,1,200
keule|Hähnchenschenkel|390|38|0|26|1|Stück:180||hähnchenkeule, chickenkeule, hähnchenschenkel, schenkel
hack|Rinderhack, gebraten|253|25|0|17|120|g||hackfleisch, hack, rinderhackfleisch, rindfleischhack~233,20,0,17,150
gemhack|Gemischtes Hack, roh gewogen|254|18.5|0|20|150|g||gemischtes hackfleisch, gemischtes hack
steak|Rindersteak, gebraten|175|29|0|6.5|200|g|stück:200|steak, rindfleisch, rumpsteak, hüftsteak, rinderfilet, rind~124,22,0,4,250
schwein|Schweinefleisch, gebraten|188|28|0|8.5|150|g|stück:150|schweinefilet, schweinesteak, kotelett
lamm|Lammfleisch, gebraten|230|26|0|14|150|g|stück:60|lamm, lammkotelett
schnitzel|Schnitzel, paniert|430|33|25|22|1|Stück:180||schnitzel, wiener schnitzel, hähnchenschnitzel
lachs|Lachs, gebraten|213|23|0|13.5|130|g|stück:130|lachs, lachsfilet, fisch~201,20,0,13.5,150
raeucherlachs|Räucherlachs|178|22|0|10|50|g|scheibe:25|
weissfisch|Weißfisch, gebraten|110|23|0|2|150|g|stück:150|kabeljau, seelachs, zander, forelle, dorade
thun|Thunfisch im eigenen Saft|109|25|0|1|130|g|dose:130 stück:130|thunfisch, tunfisch, thunfischdose
thunoel|Thunfisch in Öl|190|24|0|10.5|130|g|dose:130|thunfisch in öl
fischst|Fischstäbchen|60|4|5.5|2.5|5|Stück:30||
garnelen|Garnelen|91|20|0.5|1|125|g|stück:10|shrimps, krabben
salami|Salami|372|20|1|32|24|g|scheibe:8|geflügelsalami
aufschnitt|Geflügelaufschnitt|104|20|1.5|2|45|g|scheibe:15|putenaufschnitt, hähnchenaufschnitt, aufschnitt, putenbrustaufschnitt, wurst
schinken|Kochschinken|115|20|1|3.5|40|g|scheibe:20|schinken
bratwurst|Bratwurst|290|13|1|26|1|Stück:100||rote wurst, grillwurst
wiener|Wiener Würstchen|139|6.5|0.3|12.5|2|Stück:50||wiener, würstchen, geflügelwürstchen
leberkaes|Leberkäse|286|12|1|26|150|g|scheibe:150|leberkäs, fleischkäse
sucuk|Sucuk|392|20|1.5|34|50|g|scheibe:8|knoblauchwurst
speck|Bacon|45|3|0|3.7|3|Scheibe:10||speck, frühstücksspeck
tofu|Tofu|129|14|1.5|7.5|200|g|packung:200|tofu natur, räuchertofu
linsen|Linsen, gekocht|115|9|17|0.5|200|g|dose:240 el:20|linsen, rote linsen~335,24,49,1.5,80
bohnen|Kidneybohnen|113|8|16|0.6|120|g|dose:240 el:20|bohnen, weiße bohnen, schwarze bohnen
kichererbsen|Kichererbsen|130|7.5|17|2.3|120|g|dose:240 el:20|
hummus|Hummus|278|8|12|22|50|g|el:25|
falafel|Falafel|57|2.4|5|3|5|Stück:20||
whey|Proteinpulver|390|77|7|6|30|g|el:10 portion:30 stück:30 messlöffel:30 scoop:30|whey, eiweißpulver, proteinshake, eiweißshake, protein shake
priegel|Proteinriegel|190|18|16|6|1|Stück:50||eiweißriegel, protein riegel
banane|Banane|110|1.3|25|0.3|1|Stück:120||
apfel|Apfel|78|0.4|18|0.3|1|Stück:150||äpfel
birne|Birne|80|0.6|18.5|0.4|1|Stück:150||
orange|Orange|75|1.5|14.5|0.3|1|Stück:160||apfelsine, grapefruit
mandarine|Mandarine|30|0.4|6.5|0.1|1|Stück:60||clementine
kiwi|Kiwi|42|0.8|8|0.4|1|Stück:75||
pfirsich|Pfirsich|55|1|11.5|0.2|1|Stück:130||nektarine
beeren|Beeren|45|1|7|0.4|150|g|handvoll:60 schale:250|erdbeeren, himbeeren, blaubeeren, heidelbeeren, erdbeere
trauben|Weintrauben|69|0.7|15.5|0.2|150|g|handvoll:80|trauben
melone|Melone|35|0.6|7.5|0.2|300|g|stück:250 scheibe:250|wassermelone, honigmelone
mango|Mango|62|0.7|14|0.4|200|g|stück:250|
ananas|Ananas|54|0.5|12.5|0.1|150|g|scheibe:80|
avocado|Avocado|240|3|3|22|0.5|Stück:150||
datteln|Datteln|280|2|67|0.5|40|g|stück:10|
rosinen|Rosinen|295|2.5|70|0.6|30|g|handvoll:30 el:10|trockenfrüchte, trockenobst
obst|Obst|55|0.6|12|0.2|150|g|stück:140|obstsalat, frisches obst
gemuese|Gemüse|30|2|4|0.3|200|g|handvoll:80 el:25|gemüsepfanne, gemüsemix, kaisergemüse
brokkoli|Brokkoli|35|3.5|2.7|0.4|200|g|handvoll:80|blumenkohl, rosenkohl
tomate|Tomaten|20|1|3|0.2|100|g|stück:80 handvoll:80 scheibe:15 dose:400|cherrytomaten, tomate
gurke|Gurke|14|0.6|2|0.2|150|g|stück:400 scheibe:8|salatgurke, essiggurke
paprika|Paprika|32|1.1|5|0.3|150|g|stück:150|
karotte|Karotten|40|1|7|0.2|100|g|stück:70|karotte, möhre, möhren, gelbe rüben
salat|Blattsalat|14|1.3|1.3|0.2|80|g|schale:80 teller:100 schüssel:150|grüner salat, kopfsalat, rucola, feldsalat, beilagensalat, gemischter salat
spinat|Spinat|25|2.8|1|0.4|150|g|handvoll:30|
mais|Mais|88|3|15|1.5|140|g|dose:285 el:20|
erbsen|Erbsen|80|5.5|11|0.5|150|g|dose:280 el:20|
zucchini|Zucchini|20|1.6|2.2|0.3|200|g|stück:200|aubergine
pilze|Champignons|20|2.7|0.6|0.3|150|g|handvoll:60|pilze
zwiebel|Zwiebeln|30|1.2|5|0.2|50|g|stück:80|röstzwiebeln, zwiebel
mandeln|Mandeln|610|22|6|53|30|g|handvoll:30 stück:1.2|
nuesse|Nussmischung|620|18|14|54|30|g|handvoll:30|nüsse, studentenfutter, haselnüsse, pistazien
walnuss|Walnüsse|690|15|10|65|30|g|handvoll:30 stück:4|walnuss
cashew|Cashewkerne|580|18|27|44|30|g|handvoll:30|cashews, cashew
erdnuesse|Erdnüsse|600|26|12|49|30|g|handvoll:30|
chia|Chiasamen|440|17|8|31|15|g|el:12 tl:4|leinsamen, kerne, sonnenblumenkerne
pbutter|Erdnussmus|620|26|12|50|20|g|el:20 tl:8|erdnussbutter, peanutbutter, peanut butter, mandelmus
nutella|Nuss-Nougat-Creme|539|6.3|57.5|30.9|20|g|el:20 tl:10|nutella, nutoka, schokocreme, schokoaufstrich
marmelade|Marmelade|254|0.4|63|0.1|20|g|el:20 tl:10|konfitüre
honig|Honig|322|0.4|80|0|20|g|el:20 tl:8|ahornsirup, agavendicksaft
zucker|Zucker|400|0|100|0|5|g|tl:5 el:12 stück:3|
oel|Öl|880|0|0|98|10|g|el:10 tl:4 schuss:10|olivenöl, rapsöl, sonnenblumenöl, pflanzenöl
mayo|Mayonnaise|700|1|3|76|20|g|el:15 tl:7|mayo
ketchup|Ketchup|103|1.2|24|0.1|20|g|el:15 tl:7|bbq soße, barbecuesoße
joghurtsosse|Joghurtsoße|130|3|5|11|40|g|el:15|joghurtsauce, knoblauchsoße, kräutersoße, tzatziki, zaziki, cacik, dressing, salatsoße
pesto|Pesto|430|5|6|43|30|g|el:20 tl:10|
tomsosse|Tomatensoße|48|1.5|7|1.5|150|g|el:20|tomatensauce, tomatensosse, passierte tomaten
sosse|Bratensoße|50|1.5|5|2.7|80|g|el:15|soße, sauce, sosse, bratensauce
sahnesosse|Sahnesoße|160|2.5|5|14.5|120|g|el:15|sahnesauce, rahmsoße, rahmsauce, käsesoße, käsesauce
doener|Döner im Brot|650|32|65|29|1|Stück:350||döner, döner kebab, kebab, kebap
dueruem|Dürüm|714|36|66|34|1|Stück:400||dürüm, yufka, dürüm döner
doenerteller|Dönerteller|845|45|60|47|1|Portion:500||döner teller
doenerbox|Dönerbox|750|30|70|39|1|Portion:400||döner box, pommdöner
lahmacun|Lahmacun|450|18|58|16|1|Stück:220||türkische pizza
boerek|Börek|300|9|30|16|150|g|stück:150|
pide|Pide|800|33|95|32|1|Stück:350||
koefte|Köfte|95|7|3|6|5|Stück:40||
cevapcici|Cevapcici|80|6|1|5.8|6|Stück:30||cevapi
frikadelle|Frikadelle|250|17|9|16|1|Stück:100||bulette, fleischküchle, fleischpflanzerl, hacksteak
menemen|Menemen|289|15|10|21|1|Portion:300||shakshuka
pizza|Pizza Margherita|850|35|105|32|1|Stück:350||pizza, tiefkühlpizza, tk pizza
pizzasal|Pizza Salami|950|40|105|41|1|Stück:360||salamipizza, pizza salami, pizza schinken, pizza speciale, pizza thunfisch
pizzastueck|Pizza, ein Stück|120|5|15|4.5|1|Stück:50||pizzastück, pizzaschnitte
flammkuchen|Flammkuchen|717|24|72|37|1|Stück:300||
burger|Cheeseburger|305|16|31|13|1|Stück:115||
hamburger|Hamburger|253|13|30|9|1|Stück:105||
bigburger|Großer Burger|600|30|45|33|1|Stück:250||burger, big mac, whopper, doppelburger, chickenburger
nuggets|Chicken Nuggets|43|2.6|2.8|2.4|9|Stück:17||nuggets, chickennuggets, chicken nugget
chwrap|Hähnchen-Wrap|480|25|45|22|1|Stück:220||chicken wrap, snack wrap
currywurst|Currywurst|449|18|20|33|1|Portion:220||
hotdog|Hotdog|300|10|30|15|1|Stück:130||hot dog
belegtes|Belegtes Brötchen|322|14|35|14|1|Stück:130||käsebrötchen, belegtes brötchen, salamibrötchen, sandwich, käsesemmel
kaesebrot|Käsebrot|240|11|19|13|1|Stück:90||wurstbrot, belegtes brot, butterbrot
haehnsalat|Salat mit Hähnchen|325|35|12|15|1|Portion:400||hähnchensalat, salat mit hähnchen, salat mit hühnchen, caesar salad, chicken salad, salat mit pute
bolognese|Nudeln Bolognese|680|35|78|25|1|Portion:450||spaghetti bolognese, nudeln bolognese, bolognese, nudeln mit hackfleischsoße
carbonara|Nudeln Carbonara|780|30|75|40|1|Portion:400||spaghetti carbonara, carbonara, nudeln carbonara
lasagne|Lasagne|147|8|13|7|400|g|stück:400|moussaka
kaesesp|Käsespätzle|800|34|76|40|1|Portion:400||kässpätzle, kasspatzen, mac and cheese
maultaschen|Maultaschen|162|7|20|6|4|Stück:85||maultasche, tortellini, ravioli
linsensp|Linsen mit Spätzle|596|28|85|16|1|Portion:450||linsen mit spätzle, linsen und spätzle
gulasch|Gulasch|118|11|4|6.5|300|g||eintopf, geschnetzeltes
auflauf|Auflauf|149|8|14|7|350|g|stück:350|nudelauflauf, kartoffelauflauf, gratin
chili|Chili con Carne|109|8|8|5|400|g||chili sin carne, chili
curryreis|Hähnchencurry mit Reis|640|38|75|21|1|Portion:450||hähnchencurry, curry mit reis, chicken curry, curry, butter chicken
gebrnudeln|Gebratene Nudeln|635|22|85|23|1|Portion:400||bratnudeln, asia nudeln, asianudeln, asiabox
gebrreis|Gebratener Reis|600|18|90|18|1|Portion:400||bratreis, reispfanne
sushi|Sushi|43|1.7|7.5|0.7|8|Stück:30||maki, nigiri
ramen|Ramen|549|28|62|21|1|Portion:600||nudelsuppe, pho
suppe|Gemüsesuppe|35|1.5|4.5|1.2|350|g|teller:350 schüssel:400 tasse:200|suppe, tomatensuppe, kürbissuppe
linsensuppe|Linsensuppe|73|4.5|10|1.6|350|g|teller:350 schüssel:400 tasse:200|mercimek, erbsensuppe
huehnersuppe|Hühnersuppe|39|3.5|3.5|1.2|350|g|teller:350 schüssel:400 tasse:200|
kartsalat|Kartoffelsalat|131|2|15|7|200|g|el:30|
nudelsalat|Nudelsalat|190|4.5|19|10.5|200|g|el:30|
pfannkuchen|Pfannkuchen|186|6.5|22|8|2|Stück:90||crepe, crêpe, palatschinken, pancake, pancakes
schmarrn|Kaiserschmarrn|247|7.5|29|11|300|g||
milchreis|Milchreis|118|3.3|20|2.8|250|g|becher:200|
griess|Grießbrei|102|3.7|15|3|250|g|becher:200|grießpudding
schoko|Schokolade|530|7|57|30|25|g|tafel:100 riegel:17 stück:5|milchschokolade, schoki, pralinen
zartbitter|Zartbitterschokolade|545|7.5|45|36|25|g|tafel:100 stück:5|dunkle schokolade
schokoriegel|Schokoriegel|245|4|30|12|1|Stück:50||snickers, twix, mars, kinder bueno, kitkat
mriegel|Müsliriegel|103|1.8|16|3.6|1|Stück:25||
kuchen|Kuchen|370|5|45|18.5|120|g|stück:120 scheibe:80|torte, apfelkuchen, käsekuchen
muffin|Muffin|348|5|43|17|1|Stück:90||brownie
keks|Kekse|49|0.7|6.5|2.2|4|Stück:10||keks, cookie, cookies, plätzchen, butterkeks
donut|Donut|248|3.5|28|13.5|1|Stück:60||berliner, krapfen
waffel|Waffel|249|5|28|13|1|Stück:80||
baklava|Baklava|180|2.8|18|10.8|2|Stück:40||
eis|Eis|205|3.5|24|10.5|120|g|kugel:60 becher:150|speiseeis, eiscreme
chips|Chips|530|6|50|34|50|g|tüte:175 handvoll:20 packung:175|kartoffelchips, nachos, flips
gummi|Gummibärchen|336|6.5|77|0.2|50|g|tüte:175 handvoll:30 packung:175|haribo, weingummi
popcorn|Popcorn|458|8|57|22|50|g|tüte:100 handvoll:10|
wasser|Wasser|0|0|0|0|250|ml|glas:250 flasche:500|mineralwasser, sprudel
cola|Cola|42|0|10.6|0|330|ml|dose:330 glas:250 flasche:500 becher:400|limo, limonade, fanta, sprite, spezi
colazero|Cola Zero|0|0|0|0|330|ml|dose:330 glas:250 flasche:500 becher:400|cola light, cola zero, pepsi max
eistee|Eistee|30|0|7.3|0|500|ml|glas:250 flasche:500 dose:330|
osaft|Orangensaft|43|0.7|9.5|0.2|250|ml|glas:250 flasche:330|o saft, multivitaminsaft
saft|Apfelsaft|46|0.1|11|0.1|250|ml|glas:250|saft, traubensaft
schorle|Apfelschorle|25|0.1|6|0|500|ml|glas:250 flasche:500|schorle, saftschorle
energy|Energydrink|46|0|11|0|250|ml|dose:250 flasche:500|energy, energy drink, red bull, monster
kaffee|Kaffee, schwarz|2|0.1|0.3|0|200|ml|tasse:200 becher:300 glas:200|kaffee, espresso, americano
latte|Cappuccino|45|2.5|3.8|2.2|250|ml|tasse:200 glas:300 becher:300|latte macchiato, latte, milchkaffee, kaffee mit milch, cappuccino
tee|Tee|1|0|0.2|0|250|ml|tasse:200 glas:200|çay, cay
smoothie|Smoothie|54|0.6|12|0.2|250|ml|glas:250 flasche:250|
bier|Bier|42|0.5|3|0|500|ml|flasche:500 glas:500 dose:500|weizen, pils, radler, weißbier
wein|Wein|80|0.1|2|0|200|ml|glas:200 flasche:750|weißwein, rotwein, sekt
`;
