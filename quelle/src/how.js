// Muskeln | Bild 1 (Start) | Bild 2 (Bewegung). cue in EX = worauf achten
const HOW = {
  bank: 'Brust, vordere Schulter, Trizeps|Flach auf die Bank legen, Stange etwas breiter als schulterbreit greifen und mit gestreckten Armen über die Brust halten.|Stange kontrolliert zur unteren Brust senken, kurz halten und wieder hochdrücken.',
  brustpresse: 'Brust, Trizeps|Griffe auf Brusthöhe nehmen, Ellbogen gebeugt, Rücken an der Lehne.|Griffe nach vorn drücken, bis die Arme fast gestreckt sind, dann langsam zurück.',
  khbank: 'Brust, Trizeps|Hanteln mit gestreckten Armen über der Brust halten.|Seitlich neben die Brust senken und wieder zusammen hochdrücken.',
  schraeg: 'Obere Brust, vordere Schulter|Auf die schräge Bank setzen, Hanteln über der oberen Brust halten, Arme gestreckt.|Hanteln seitlich neben die obere Brust senken und wieder hochdrücken.',
  schraegmasch: 'Obere Brust, vordere Schulter|Griffe auf Höhe der oberen Brust, Ellbogen gebeugt.|Schräg nach oben drücken, dann langsam zurück.',
  schraeglh: 'Obere Brust, vordere Schulter|Stange mit gestreckten Armen über der oberen Brust halten.|Zur oberen Brust senken und wieder hochdrücken.',
  rudern: 'Rücken, Bizeps|Aufrecht sitzen, Knie leicht gebeugt, Arme lang nach vorn.|Griff zum Bauch ziehen, Brust raus, Schulterblätter zusammen. Langsam zurück.',
  rudermasch: 'Rücken, Bizeps|Brust ans Polster, Arme lang nach vorn.|Griffe nach hinten ziehen, Schulterblätter zusammen, langsam zurück.',
  khrudern: 'Rücken, Bizeps|Ein Knie und eine Hand auf die Bank, Hantel am langen Arm hängen lassen.|Ellbogen eng am Körper nach oben ziehen, kurz halten, langsam ablassen.',
  seit: 'Seitliche Schulter|Aufrecht stehen, Hanteln neben den Oberschenkeln.|Arme zur Seite bis auf Schulterhöhe heben, langsam ablassen.',
  seitkabel: 'Seitliche Schulter|Seitlich zum Turm stehen, Griff mit der äußeren Hand nehmen.|Arm zur Seite bis auf Schulterhöhe heben, langsam ablassen.',
  seitmasch: 'Seitliche Schulter|Arme unter oder an die Polster legen, Ellbogen gebeugt.|Ellbogen bis auf Schulterhöhe heben, langsam ablassen.',
  sz: 'Bizeps|Stange mit den Handflächen nach vorn halten, Arme lang.|Unterarme nach oben beugen, oben kurz anspannen, langsam ablassen.',
  khcurl: 'Bizeps|Hanteln neben dem Körper, Arme lang.|Beide Hanteln zur Schulter beugen, langsam ablassen.',
  kabelcurl: 'Bizeps|Vor dem Turm stehen, Stange mit langen Armen halten.|Unterarme nach oben beugen, langsam zurück.',
  triz: 'Trizeps|Vor dem Turm stehen, Ellbogen am Körper, Unterarme etwa waagerecht.|Nach unten drücken, bis die Arme gestreckt sind, langsam zurück.',
  trizkopf: 'Trizeps|Hantel hinter dem Kopf, Ellbogen gebeugt.|Arme nach oben strecken, dann langsam wieder hinter den Kopf senken.',
  dipmasch: 'Trizeps, untere Brust|Griffe auf Hüfthöhe nehmen, Ellbogen gebeugt.|Nach unten drücken, bis die Arme fast gestreckt sind, langsam zurück.',
  knie: 'Vorderer Oberschenkel, Po|Stange auf dem oberen Rücken ablegen, Füße schulterbreit, Blick nach vorn.|Hüfte nach hinten und unten setzen, bis die Oberschenkel etwa waagerecht sind, dann hochdrücken.',
  hack: 'Vorderer Oberschenkel, Po|Rücken ans Polster, Füße schulterbreit auf die Platte, Beine fast gestreckt.|Langsam in die Knie gehen und wieder hochdrücken.',
  goblet: 'Vorderer Oberschenkel, Po|Gewicht dicht vor der Brust halten, Füße etwas breiter als die Schultern.|Aufrecht nach unten setzen, Ellbogen zwischen die Knie, wieder hoch.',
  rdl: 'Hinterer Oberschenkel, Po, unterer Rücken|Aufrecht stehen, Stange vor den Oberschenkeln, Knie leicht gebeugt.|Hüfte nach hinten schieben, Stange an den Beinen entlang bis unter das Knie, dann wieder aufrichten.',
  khrdl: 'Hinterer Oberschenkel, Po|Aufrecht stehen, Hanteln vor den Oberschenkeln, Knie leicht gebeugt.|Hüfte nach hinten schieben, bis es hinten im Bein zieht, dann wieder aufrichten.',
  hyper: 'Unterer Rücken, Po|Polster knapp unter die Hüfte, Körper in einer Linie.|Oberkörper mit geradem Rücken senken und wieder anheben.',
  waden: 'Waden|Fußballen auf die Kante, Fersen nach unten sinken lassen.|So hoch wie möglich auf die Zehen, oben kurz halten.',
  wadensitz: 'Waden|Fußballen auf die Platte, Polster auf die Oberschenkel, Fersen tief.|Fersen anheben, oben kurz halten, langsam senken.',
  wadenpresse: 'Waden|Nur die Fußballen unten auf die Platte stellen, Fersen nach hinten sinken lassen.|Platte mit den Zehen wegdrücken, kurz halten, langsam zurück.',
  crunch: 'Gerader Bauch|Vor den Turm knien, Seil neben dem Kopf halten.|Oberkörper einrollen, Ellbogen Richtung Oberschenkel, langsam zurück.',
  crunchmasch: 'Gerader Bauch|Hinsetzen, Griffe neben dem Kopf nehmen.|Oberkörper nach vorn einrollen, langsam zurück.',
  crunchboden: 'Gerader Bauch|Auf den Rücken legen, Unterschenkel auf eine Bank.|Schultern vom Boden lösen, kurz halten, langsam ablegen.',
  beinheben: 'Unterer Bauch, Hüfte|An die Stange hängen, Arme lang, Bauch fest.|Beine bis etwa auf Hüfthöhe heben, langsam senken.',
  knieheben: 'Unterer Bauch, Hüfte|Unterarme auf die Polster, Beine hängen lassen.|Knie zur Brust ziehen, langsam senken.',
  beinliegend: 'Unterer Bauch, Hüfte|Flach hinlegen, Hände neben den Po.|Beine heben, bis sie fast senkrecht sind, langsam senken.',
  schulter: 'Schulter, Trizeps|Aufrecht sitzen, Hanteln auf Ohrhöhe, Handflächen nach vorn.|Hanteln nach oben drücken, bis die Arme fast gestreckt sind, langsam senken.',
  schultermasch: 'Schulter, Trizeps|Griffe auf Schulterhöhe nehmen, Rücken an der Lehne.|Nach oben drücken, langsam zurück.',
  schulterlh: 'Schulter, Trizeps|Stange auf der oberen Brust, Hände etwas breiter als die Schultern.|Gerade nach oben drücken, langsam zurück zur Brust.',
  lat: 'Breiter Rücken, Bizeps|Knie unter das Polster, Stange breit greifen, Arme lang.|Stange zur oberen Brust ziehen, langsam wieder hoch.',
  lateng: 'Breiter Rücken, Bizeps|Engen Griff nehmen, Arme lang nach oben.|Griff zur oberen Brust ziehen, langsam wieder hoch.',
  klimm: 'Breiter Rücken, Bizeps|Etwas breiter als schulterbreit greifen, ganz aushängen.|Hochziehen, bis das Kinn über der Stange ist, langsam ablassen.',
  fly: 'Brust|Zwischen die Türme stellen, leicht nach vorn lehnen, Arme offen und leicht gebeugt.|Hände vor dem Körper zusammenführen, langsam öffnen.',
  butterfly: 'Brust|Griffe oder Polster auf Brusthöhe, Arme offen.|Vor der Brust zusammenführen, kurz anspannen, langsam öffnen.',
  khfly: 'Brust|Hanteln über der Brust halten, Ellbogen leicht gebeugt.|Arme zur Seite öffnen, bis die Brust sich dehnt, wieder schließen.',
  face: 'Hintere Schulter, oberer Rücken|Seil auf Gesichtshöhe oder etwas höher greifen, Arme lang.|Seil zur Stirn ziehen, Ellbogen nach außen, langsam zurück.',
  reverse: 'Hintere Schulter, oberer Rücken|Griffe vor dem Körper nehmen, Arme fast gestreckt.|Arme weit nach hinten öffnen, langsam zurück.',
  vorgeb: 'Hintere Schulter, oberer Rücken|Mit dem Bauch auf die Bank legen, Hanteln hängen lassen.|Arme zur Seite bis auf Schulterhöhe heben, langsam ablassen.',
  scurl: 'Bizeps|Auf die schräge Bank setzen, Arme nach unten hängen lassen.|Hanteln nach oben beugen, Oberarme bleiben hinten, langsam ablassen.',
  konz: 'Bizeps|Sitzen, Ellbogen innen an den Oberschenkel, Arm lang.|Hantel zur Schulter beugen, langsam ablassen.',
  preacher: 'Bizeps|Oberarme auf das Polster, Arme fast gestreckt.|Gewicht nach oben beugen, langsam ablassen.',
  hammer: 'Bizeps, Unterarm|Hanteln neben dem Körper, Daumen nach vorn.|Nach oben beugen, ohne das Handgelenk zu drehen, langsam ablassen.',
  seilhammer: 'Bizeps, Unterarm|Seil am unteren Turm greifen, Arme lang.|Nach oben beugen, Daumen zeigen zur Schulter, langsam zurück.',
  presse: 'Vorderer Oberschenkel, Po|Füße schulterbreit auf die Platte, Beine fast gestreckt, Sicherung lösen.|Platte senken, bis die Knie etwa 90 Grad haben, dann wegdrücken.',
  strecker: 'Vorderer Oberschenkel|Polster knapp über dem Fuß, Knie gebeugt, Rücken an der Lehne.|Beine strecken, oben kurz halten, langsam senken.',
  ausfall: 'Vorderer Oberschenkel, Po|Aufrecht stehen, Hanteln neben dem Körper.|Großen Schritt nach vorn, Hüfte senken, zurückdrücken und Bein wechseln.',
  beuger: 'Hinterer Oberschenkel|Auf den Bauch legen, Polster knapp über der Ferse.|Fersen Richtung Po ziehen, kurz halten, langsam zurück.',
  plank: 'Ganzer Bauch|Auf Unterarme und Zehen stützen und die Position halten. Ruhig weiteratmen.',
  seitstuetz: 'Seitlicher Bauch|Auf einen Arm und die Fußkante stützen, Hüfte hoch, Position halten.',
  radcrunch: 'Gerader und seitlicher Bauch|Auf den Rücken legen, Hände an den Kopf, Beine angehoben.|Ellbogen und Knie über Kreuz zueinander bringen, dann Seite wechseln.',
};
// Kein eigenes Bild: zeigt die gleiche Bewegung an einem anderen Geraet
const LIKE = {
  rudermasch: ['rudern', 'Das Bild zeigt das Kabel, die Bewegung ist die gleiche.'], seitkabel: ['seit', 'Das Bild zeigt Kurzhanteln, am Kabel arbeitest du mit einem Arm.'],
  seitmasch: ['seit', 'Das Bild zeigt Kurzhanteln, die Bewegung ist die gleiche.'], crunchmasch: ['sitzcrunch', 'Das Bild zeigt das Kabel, die Bewegung ist die gleiche.'],
  knieheben: ['beinheben', 'Das Bild zeigt gestreckte Beine. Du winkelst die Knie an.'],
};
LIKE.reverse = ['reverse', 'Das Bild zeigt das Kabel, an der Maschine ist die Bewegung die gleiche.'];
const imgId = ex => LIKE[ex] ? LIKE[ex][0] : ex;
const pic = (id, n) => window.BILD ? window.BILD[id + '-' + n] : `bilder/${id}-${n}.webp`;
const thumb = ex => `<img class="th" src="${pic(imgId(ex), HOW[ex].split('|').length > 2 ? 2 : 1)}" alt="" width="58" height="48" loading="lazy">`;
function howHtml(ex) {
  const [m, a, b] = HOW[ex].split('|'), id = imgId(ex);
  return `<p class="soft">Trainiert: ${m}</p><ol class="how${b ? '' : ' one'}"><li><img src="${pic(id, 1)}" alt="Startposition" width="440" height="360"><p>${a}</p></li>${b ? `<li><img src="${pic(id, 2)}" alt="Endposition" width="440" height="360"><p>${b}</p></li>` : ''}</ol>
  ${LIKE[ex] ? `<p class="soft" style="font-size:15px">${LIKE[ex][1]}</p>` : ''}<p class="tip" style="padding:14px 0 0"><span><b style="font-weight:600">Achte darauf:</b> ${EX[ex].cue}</span></p>`;
}

/* Ablauf: vom Reinkommen bis zum Rausgehen. [Titel, Text, Sekunden fuer Timer, Bild] */
const UP = [0, 2];
const PRE = d => [
  ['Ankommen', 'Umziehen, Trinkflasche füllen, Handtuch mitnehmen. Handy auf lautlos, die App bleibt offen.'],
  ['5 Minuten warm werden', 'Fahrrad, Crosstrainer oder Laufband. So locker, dass du dich noch unterhalten könntest.', 300, 'w_seil'],
  ...(UP.includes(d) ? [['Schultern lockern', '10 Armkreise vorwärts, 10 rückwärts.', 0, 'w_arm'], ['10 lockere Liegestütze', 'Geht auch auf den Knien oder an einer Bank.', 0, 'w_push']]
    : [['10 Kniebeugen ohne Gewicht', 'Langsam runter, unten kurz bleiben, wieder hoch.', 0, 'goblet'], ['Beine schwingen', '10 Mal pro Seite vor und zurück, dabei irgendwo festhalten.']]),
  ['Erstes Gerät einrichten', `Sitz, Bank oder Sicherungen einstellen, Handtuch drauf. Dann ${d === 1 || d === 0 ? 'nur mit der Stange' : 'mit wenig Gewicht'} 10 lockere Wiederholungen ${EX[slotEx(d, 0)].n}.`],
];
const POST = d => [
  ['Abräumen', 'Scheiben und Hanteln zurück an ihren Platz, Gerät abwischen.'],
  ['5 Minuten runterkommen', 'Locker gehen oder Rad fahren, bis der Puls ruhiger ist.', 300],
  ['Dehnen, wenn du magst', UP.includes(d) ? 'Je 30 Sekunden: Unterarm an den Türrahmen und die Brust öffnen, dann einen Arm vor der Brust zu dir ziehen.' : 'Je 30 Sekunden pro Seite: Ferse zum Po ziehen, dann ein Bein nach vorn strecken und mit geradem Rücken vorbeugen.'],
  ['Trinken und essen', 'Trink etwas und iss in den nächsten 2 bis 3 Stunden eine Mahlzeit mit 25 bis 40 g Eiweiß.'],
];
function flowSheet(d) {
  const D = DAYS[d], work = Math.round(D.plan.reduce((a, _, i) => { const s = slot(d, i); return a + s.n * (EX[s.ex].rest + 40); }, 0) / 300) * 5;
  const li = ([t, x]) => `<li><b>${t}</b><span>${x}</span></li>`;
  sheet(`<h2>So läuft dein Training ab</h2><p class="soft">Lektion ${D.no}, ${D.name}. Plan etwa ${mins(d)} Minuten ein. Die App führt dich Schritt für Schritt durch.</p>
  <p class="wk">Vorher, 10 Minuten</p><ol class="flow">${PRE(d).map(li).join('')}</ol>
  <p class="wk">Übungen, ${work} Minuten</p><ol class="flow">${D.plan.map((_, i) => { const s = slot(d, i); return li([EX[s.ex].n, `${s.n} Sätze, je ${range(s)} ${unit(EX[s.ex].t)} Dazwischen ${mmss(EX[s.ex].rest)} Minuten Pause.`]); }).join('')}</ol>
  <p class="wk">Danach, 10 Minuten</p><ol class="flow">${POST(d).map(li).join('')}</ol>
  <p class="wk">Gut zu wissen</p><ul class="bul"><li>Gerät besetzt? Frag „Wie viele Sätze hast du noch?“ oder tausch die Übung in der App.</li><li>Setz dich in der Pause nicht dauerhaft aufs Gerät, lass andere zwischendurch ran.</li><li>Unsicher bei einer Übung? Das Personal zeigt dir das gern.</li><li>Stechender Schmerz heißt aufhören. Brennen im Muskel ist normal.</li></ul>
  <button class="go ${D.c}" data-a="close">Verstanden</button>`);
}
