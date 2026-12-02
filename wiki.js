/* Wissen: Lexikon zu Mitteln, Substanzen, Übungen, Begriffen, Mythen und Kanälen.
   Texte sind Zusammenfassungen zum Einordnen – keine medizinische Beratung. */
(function () {
  const FP = (window.FP = window.FP || {});
  const items = [];
  // E(Kategorie, Titel, Status, [[Überschrift, Text], …], Extra)
  const E = (c, t, st, x, o) => items.push(Object.assign({ c, t, st, x }, o || {}));

  const CATS = [
    ['supp', 'Supplements'], ['sub', 'Substanzen & Doping'], ['ex', 'Übungen'], ['basic', 'Grundlagen'],
    ['gloss', 'Glossar'], ['myth', 'Mythen'], ['ytde', 'YouTube deutsch'], ['yten', 'YouTube englisch'],
  ];
  const STATUS = {
    ok: ['Gut belegt', 'ok'], mid: ['Teils belegt', 'warn'], low: ['Kaum Nutzen', 'warn'],
    rx: ['Verschreibungspflichtig', 'warn'], ban: ['Verboten / Doping', 'bad'], risk: ['Gefährlich', 'bad'], legal: ['Legal, aber riskant', 'warn'],
  };

  /* ---------- Supplements ---------- */
  E('supp', 'Kreatin (Monohydrat)', 'ok', [
    ['Was es ist', 'Körpereigener Stoff, der in den Muskeln als schneller Energiespeicher dient. Steckt auch in Fleisch und Fisch.'],
    ['Wirkung', 'Das am besten untersuchte Supplement überhaupt: etwas mehr Kraft und Wiederholungen bei kurzen, intensiven Belastungen, dadurch langfristig mehr Muskelaufbau. Die Muskeln speichern 1–2 kg Wasser – das ist kein Fett.'],
    ['Einnahme', '3–5 g täglich, Zeitpunkt egal, dauerhaft. Eine Ladephase ist nicht nötig. Monohydrat reicht, teurere Formen sind nicht besser.'],
    ['Risiken', 'Bei gesunden Nieren gilt es als sicher. Bei Nierenerkrankungen vorher ärztlich abklären. Selten Magenbeschwerden.'],
  ]);
  E('supp', 'Whey-Protein (Molkenprotein)', 'ok', [
    ['Was es ist', 'Eiweißpulver aus Milch. Kein Wundermittel, sondern Lebensmittel in Pulverform.'],
    ['Wirkung', 'Hilft, den Proteinbedarf zu decken, wenn das mit normalem Essen schwerfällt. Es baut nicht mehr Muskeln auf als dieselbe Menge Protein aus Quark, Fleisch oder Linsen.'],
    ['Einnahme', '20–40 g pro Portion, wann es passt. Das „anabole Fenster“ direkt nach dem Training ist viel größer als früher gedacht.'],
    ['Risiken', 'Bei Laktoseintoleranz lieber Isolat oder veganes Protein. Sonst unproblematisch.'],
  ]);
  E('supp', 'Casein', 'ok', [
    ['Was es ist', 'Das langsam verdauliche Milcheiweiß – der Hauptbestandteil von Quark.'],
    ['Wirkung', 'Sättigt lange. Als Pulver praktisch, aber 250 g Magerquark leisten dasselbe.'],
    ['Einnahme', '30–40 g, gern abends oder als sättigender Snack.'],
  ]);
  E('supp', 'Veganes Protein (Erbse, Reis, Soja)', 'ok', [
    ['Wirkung', 'Funktioniert für den Muskelaufbau, wenn die Menge stimmt. Mischungen (z. B. Erbse + Reis) haben ein vollständigeres Aminosäureprofil.'],
    ['Einnahme', 'Etwas größere Portionen als bei Whey (30–40 g).'],
  ]);
  E('supp', 'Koffein', 'ok', [
    ['Wirkung', 'Steigert Wachheit, Ausdauer und etwas die Kraftleistung. Einer der wenigen Wirkstoffe mit klarer Leistungswirkung.'],
    ['Einnahme', 'Etwa 3 mg pro kg Körpergewicht 30–60 Minuten vor dem Training – das sind bei 80 kg rund 2–3 Tassen Kaffee. Nicht mehr als ca. 400 mg am Tag.'],
    ['Risiken', 'Schlafprobleme (nicht nach dem Nachmittag nehmen), Herzrasen, Unruhe, Gewöhnung. Bei Bluthochdruck oder Herzproblemen vorsichtig.'],
  ]);
  E('supp', 'Pre-Workout-Booster', 'mid', [
    ['Was es ist', 'Mischungen, meist aus Koffein, Citrullin, Beta-Alanin und Aromen.'],
    ['Wirkung', 'Die Wirkung kommt fast nur vom Koffein. Ein Kaffee ist günstiger. Das Kribbeln stammt vom Beta-Alanin und sagt nichts über die Wirkung.'],
    ['Risiken', 'Oft sehr hoch dosiertes Koffein. Produkte aus unsicheren Quellen enthielten schon verbotene Stimulanzien (z. B. DMAA).'],
  ]);
  E('supp', 'Beta-Alanin', 'mid', [
    ['Wirkung', 'Puffert Säure im Muskel. Kleiner Vorteil bei Belastungen von etwa 1–4 Minuten (z. B. 400–800-m-Läufe, hohe Wiederholungszahlen). Für normales Krafttraining kaum relevant.'],
    ['Einnahme', '3–6 g täglich über Wochen. Harmloses Hautkribbeln ist normal.'],
  ]);
  E('supp', 'Citrullin (Citrullin-Malat)', 'mid', [
    ['Wirkung', 'Soll die Durchblutung verbessern („Pump“). Studien zeigen teils ein paar zusätzliche Wiederholungen, die Ergebnisse sind gemischt.'],
    ['Einnahme', '6–8 g Citrullin-Malat etwa eine Stunde vor dem Training.'],
  ]);
  E('supp', 'BCAA', 'low', [
    ['Was es ist', 'Drei Aminosäuren (Leucin, Isoleucin, Valin).'],
    ['Wirkung', 'Wer genug Protein isst, hat davon keinen zusätzlichen Nutzen – in jedem Proteinshake stecken sie ohnehin.'],
  ]);
  E('supp', 'EAA', 'low', [
    ['Was es ist', 'Alle neun essenziellen Aminosäuren.'],
    ['Wirkung', 'Sinnvoller als BCAA, aber bei ausreichend Protein ebenfalls überflüssig. Höchstens interessant, wenn man Protein schlecht verträgt.'],
  ]);
  E('supp', 'Glutamin', 'low', [
    ['Wirkung', 'Für Muskelaufbau und Regeneration bei Gesunden ohne belegten Nutzen.'],
  ]);
  E('supp', 'Omega-3 (Fischöl, Algenöl)', 'mid', [
    ['Wirkung', 'Wichtig für Herz, Gefäße und Entzündungsregulation. Auf Muskelaufbau hat es keinen direkten Effekt.'],
    ['Einnahme', 'Sinnvoll, wenn du selten fetten Fisch isst: etwa 1–2 g EPA + DHA täglich. Algenöl ist die vegane Variante.'],
  ]);
  E('supp', 'Vitamin D', 'mid', [
    ['Wirkung', 'Wichtig für Knochen, Muskeln und Immunsystem. Ein Mangel ist in Deutschland im Winter häufig; ihn auszugleichen hilft, mehr als „normal“ bringt nichts.'],
    ['Einnahme', 'Üblich sind 800–2.000 IE täglich im Winterhalbjahr. Am besten den Blutwert bestimmen lassen. Sehr hohe Dosen über lange Zeit sind schädlich.'],
  ]);
  E('supp', 'Magnesium', 'mid', [
    ['Wirkung', 'Wichtig für Muskeln und Nerven. Gegen Krämpfe hilft es nur, wenn wirklich ein Mangel besteht.'],
    ['Einnahme', '200–400 mg am Abend; Citrat wird gut aufgenommen. Zu viel wirkt abführend.'],
  ]);
  E('supp', 'Zink', 'mid', [
    ['Wirkung', 'Bei Mangel sinnvoll (häufiger bei starkem Schwitzen oder veganer Ernährung). Erhöht bei normalem Spiegel kein Testosteron.'],
    ['Einnahme', '10–15 mg täglich reichen. Dauerhaft hohe Dosen stören die Kupferaufnahme.'],
  ]);
  E('supp', 'Multivitamin', 'low', [
    ['Wirkung', 'Bei abwechslungsreicher Ernährung überflüssig. Kann in einer strengen Diät oder bei sehr einseitigem Essen eine Absicherung sein – ersetzt aber kein Gemüse.'],
  ]);
  E('supp', 'Elektrolyte', 'mid', [
    ['Wirkung', 'Natrium, Kalium und Magnesium gehen über Schweiß verloren. Sinnvoll bei Einheiten über 60–90 Minuten, bei Hitze oder sehr starkem Schwitzen.'],
    ['Einnahme', 'Für normales Training reicht Wasser. Sonst: eine Prise Salz ins Getränk oder ein Elektrolytpulver.'],
  ]);
  E('supp', 'Kohlenhydrat-Gels und Sportgetränke', 'ok', [
    ['Wirkung', 'Liefern schnell Energie bei langen Ausdauereinheiten und verhindern den „Hungerast“.'],
    ['Einnahme', 'Ab etwa 90 Minuten Belastung 30–60 g Kohlenhydrate pro Stunde. Für eine Stunde Krafttraining unnötig.'],
  ]);
  E('supp', 'Weight Gainer', 'low', [
    ['Was es ist', 'Pulver aus viel Zucker bzw. Maltodextrin und etwas Protein.'],
    ['Wirkung', 'Hilft nur Menschen, die es partout nicht schaffen, genug zu essen. Haferflocken, Banane, Erdnussbutter und Milch im Mixer leisten dasselbe – günstiger und nährstoffreicher.'],
  ]);
  E('supp', 'Kollagen', 'mid', [
    ['Wirkung', 'Es gibt Hinweise, dass 10–15 g Kollagen mit Vitamin C vor Belastung Sehnen und Gelenken helfen können. Die Datenlage ist noch dünn. Für Muskelaufbau ist es ein minderwertiges Protein.'],
  ]);
  E('supp', 'Ashwagandha', 'mid', [
    ['Wirkung', 'Pflanzenextrakt, der in einigen Studien Stress und Schlaf leicht verbessert. Effekte auf Kraft und Testosteron sind klein und unsicher.'],
    ['Risiken', 'Einzelfälle von Leberschäden sind beschrieben. Nicht in der Schwangerschaft und nicht bei Schilddrüsenerkrankungen ohne ärztlichen Rat.'],
  ]);
  E('supp', 'Testosteron-Booster (Tribulus, D-Asparaginsäure, Bockshornklee)', 'low', [
    ['Wirkung', 'Frei verkäufliche „Testo-Booster“ erhöhen den Testosteronspiegel bei gesunden Männern nicht in einem Maß, das Muskeln aufbaut. Schlaf, normales Körpergewicht und Krafttraining wirken stärker.'],
  ]);
  E('supp', 'Fatburner', 'low', [
    ['Was es ist', 'Meist Koffein, Grüntee-Extrakt, Synephrin, Chili-Extrakt.'],
    ['Wirkung', 'Der zusätzliche Kalorienverbrauch liegt bei wenigen Dutzend kcal am Tag. Abgenommen wird über das Kaloriendefizit.'],
    ['Risiken', 'Herzrasen und Blutdruckanstieg. Hoch dosierter Grüntee-Extrakt kann die Leber schädigen. Produkte aus dem Internet enthielten schon verbotene Stoffe wie DNP oder Sibutramin.'],
  ]);
  E('supp', 'L-Carnitin', 'low', [
    ['Wirkung', 'Transportiert Fettsäuren in die Zellen. Zusätzliches Carnitin verbrennt bei Gesunden aber nicht mehr Fett.'],
  ]);
  E('supp', 'CLA', 'low', [['Wirkung', 'Konjugierte Linolsäure: In Studien am Menschen praktisch kein Effekt auf Körperfett.']]);
  E('supp', 'HMB', 'low', [['Wirkung', 'Abbauprodukt von Leucin. Bei Trainierten, die genug Protein essen, ohne nennenswerten Effekt.']]);
  E('supp', 'ZMA', 'low', [['Wirkung', 'Kombination aus Zink, Magnesium und Vitamin B6. Wirkt nur, wenn einer der Stoffe fehlt – dann reicht das Einzelpräparat.']]);
  E('supp', 'Melatonin', 'mid', [
    ['Wirkung', 'Schlafhormon. Hilft vor allem bei Jetlag und verschobenem Schlafrhythmus, weniger bei normalen Einschlafproblemen.'],
    ['Einnahme', 'Niedrige Dosen (0,5–1 mg) reichen oft. Schlafhygiene (dunkel, kühl, feste Zeiten) wirkt nachhaltiger.'],
  ]);
  E('supp', 'Nitrat (Rote-Bete-Saft)', 'mid', [
    ['Wirkung', 'Kann die Ausdauerleistung leicht verbessern, vor allem bei Freizeitsportlern.'],
    ['Einnahme', 'Etwa 500 ml Rote-Bete-Saft oder ein Konzentrat 2–3 Stunden vor der Belastung.'],
  ]);
  E('supp', 'Natriumbicarbonat (Natron)', 'mid', [
    ['Wirkung', 'Puffert Säure im Blut, hilft bei harten Belastungen von 1–7 Minuten.'],
    ['Risiken', 'Verursacht häufig Magen-Darm-Probleme. Eher etwas für Wettkampfsportler.'],
  ]);
  E('supp', 'Proteinriegel', 'mid', [
    ['Wirkung', 'Praktisch für unterwegs. Viele enthalten aber ähnlich viele Kalorien wie ein Schokoriegel und Zuckeralkohole, die blähen können. Auf Protein pro 100 kcal achten.'],
  ]);

  /* ---------- Substanzen & Doping ---------- */
  const LAW = 'In Deutschland verschreibungspflichtig. Herstellung, Handel und der Besitz größerer Mengen zum Zweck des Dopings sind nach dem Anti-Doping-Gesetz strafbar. Im Wettkampfsport verboten (WADA-Liste).';
  E('sub', 'Anabole Steroide (Überblick)', 'ban', [
    ['Was es ist', 'Künstliche Abkömmlinge des männlichen Sexualhormons Testosteron. Medizinisch eingesetzt bei Hormonmangel und Muskelschwund.'],
    ['Warum genommen', 'Deutlich schnellerer Muskel- und Kraftaufbau, schnellere Erholung, weniger Muskelverlust in der Diät. Der Effekt ist real und groß – deshalb sind viele Körper in sozialen Medien ohne sie nicht erreichbar.'],
    ['Risiken', 'Die eigene Testosteronproduktion wird heruntergefahren (Hodenschrumpfung, Unfruchtbarkeit, nach dem Absetzen oft monatelang Antriebslosigkeit und Depression). Dazu Akne, Haarausfall, Brustbildung beim Mann, Bluthochdruck, schlechtere Blutfette, verdicktes Herz, erhöhtes Risiko für Herzinfarkt und Schlaganfall. Tabletten belasten zusätzlich die Leber. Bei Frauen teils bleibende Vermännlichung (tiefe Stimme, Bartwuchs). Bei Jugendlichen vorzeitiger Wachstumsstopp.'],
    ['Psyche', 'Stimmungsschwankungen, Reizbarkeit, Abhängigkeit vom Körperbild. Viele hören nicht mehr auf, weil sie die Muskeln nicht verlieren wollen.'],
    ['Schwarzmarkt', 'Die meisten Präparate stammen aus Untergrundlaboren: falsch dosiert, verunreinigt oder ein ganz anderer Wirkstoff.'],
    ['Rechtslage', LAW],
  ]);
  E('sub', 'Testosteron (Enantat, Cypionat, Propionat, Gel)', 'ban', [
    ['Was es ist', 'Das körpereigene Hormon als Medikament – Grundlage fast jeder Steroid-„Kur“. Ärztlich verordnet als Ersatztherapie (TRT) bei nachgewiesenem Mangel.'],
    ['Wirkung', 'Muskelaufbau, mehr Kraft, mehr Antrieb. In Dopingdosen ein Vielfaches der ärztlichen Dosis.'],
    ['Risiken', 'Wie bei allen Steroiden: Unterdrückung der Eigenproduktion, Unfruchtbarkeit, Blutverdickung, Herz-Kreislauf-Risiken, Akne, Haarausfall, Brustbildung durch Umwandlung in Östrogen.'],
    ['Rechtslage', LAW],
  ]);
  E('sub', 'Nandrolon (Deca-Durabolin)', 'ban', [
    ['Wirkung', 'Lang wirkendes Steroid, bekannt für Masseaufbau und angeblich „gelenkschonend“ (tatsächlich nur mehr Wassereinlagerung).'],
    ['Risiken', 'Besonders starke und lange Unterdrückung der Eigenproduktion, Erektionsstörungen („Deca-Dick“), Herzbelastung. Monate bis über ein Jahr nachweisbar.'],
    ['Rechtslage', LAW],
  ]);
  E('sub', 'Trenbolon', 'ban', [
    ['Was es ist', 'Sehr starkes Steroid aus der Tiermast, für Menschen nie zugelassen.'],
    ['Risiken', 'Gilt als eines der härtesten: Schlaflosigkeit, Nachtschweiß, starke Aggressivität und Paranoia, Atemnot („Tren-Husten“), massive Herz-Kreislauf-Belastung, Nierenbelastung.'],
    ['Rechtslage', 'Kein zugelassenes Arzneimittel für Menschen. ' + LAW],
  ]);
  E('sub', 'Boldenon, Stanozolol (Winstrol), Oxandrolon (Anavar), Metandienon (Dianabol), Oxymetholon (Anadrol)', 'ban', [
    ['Was es ist', 'Weitere verbreitete Steroide. Boldenon stammt aus der Tiermedizin; die anderen sind überwiegend Tabletten.'],
    ['Risiken', 'Tabletten-Steroide sind chemisch so verändert, dass sie die Leber überstehen – und schädigen sie dabei (bis hin zu Lebertumoren und Gelbsucht). Dazu kommen alle allgemeinen Steroidrisiken. „Milde“ Steroide wie Oxandrolon unterdrücken die Eigenproduktion ebenfalls und verschlechtern die Blutfette stark.'],
    ['Rechtslage', LAW],
  ]);
  E('sub', 'SARMs (Ostarine, Ligandrol/LGD-4033, RAD-140)', 'ban', [
    ['Was es ist', 'Selektive Androgenrezeptor-Modulatoren: sollten wie Steroide wirken, aber gezielter. Keines ist als Medikament zugelassen.'],
    ['Wirkung', 'Muskelaufbau schwächer als bei Steroiden, aber messbar.'],
    ['Risiken', 'Entgegen der Werbung unterdrücken sie die eigene Testosteronproduktion, verschlechtern Blutfette und es gibt Berichte über Leberschäden. Langzeitdaten fehlen völlig. Als „Forschungschemikalien“ verkaufte Produkte enthalten häufig etwas anderes als angegeben.'],
    ['Rechtslage', 'Nicht zugelassene Arzneimittel; Handel strafbar, im Sport verboten.'],
  ]);
  E('sub', 'MK-677 (Ibutamoren)', 'ban', [
    ['Was es ist', 'Kein SARM, sondern ein Wirkstoff, der die Ausschüttung von Wachstumshormon anregt. Nicht zugelassen.'],
    ['Risiken', 'Starker Hunger, Wassereinlagerungen, erhöhter Blutzucker bis hin zu Insulinresistenz, Taubheitsgefühle in den Händen.'],
  ]);
  E('sub', 'Cardarine (GW-501516)', 'risk', [
    ['Was es ist', 'Oft als SARM verkauft, ist aber keiner. Sollte Ausdauer und Fettverbrennung steigern.'],
    ['Risiken', 'Die Entwicklung wurde abgebrochen, weil im Tierversuch schnell Tumoren in vielen Organen auftraten. Die Welt-Anti-Doping-Agentur hat ausdrücklich vor der Einnahme gewarnt.'],
  ]);
  E('sub', 'Prohormone', 'ban', [
    ['Was es ist', 'Vorstufen, die der Körper in Steroide umwandelt. Früher als Nahrungsergänzung verkauft.'],
    ['Risiken', 'Wirken und schaden wie Steroide, oft mit besonders hoher Leberbelastung. Heute überwiegend verboten.'],
  ]);
  E('sub', 'Wachstumshormon (HGH, Somatropin)', 'ban', [
    ['Was es ist', 'Körpereigenes Hormon; als Medikament bei Kleinwuchs und Hormonmangel.'],
    ['Warum genommen', 'Fettabbau, bessere Regeneration, in Kombination mit Steroiden und Insulin mehr Masse.'],
    ['Risiken', 'Wassereinlagerungen, Gelenkschmerzen, Karpaltunnelsyndrom, Diabetesrisiko, Wachstum von Organen, Kiefer, Händen und Füßen (Akromegalie), „Roid-Bauch“. Sehr teuer und oft gefälscht.'],
    ['Rechtslage', LAW],
  ]);
  E('sub', 'Insulin (als Dopingmittel)', 'risk', [
    ['Was es ist', 'Lebenswichtiges Medikament für Diabetiker. Im Bodybuilding missbraucht, weil es Nährstoffe in die Muskelzellen schleust.'],
    ['Risiken', 'Akut lebensgefährlich: Eine Fehldosierung führt zu Unterzuckerung mit Bewusstlosigkeit, Hirnschäden oder Tod – auch im Schlaf. Dazu Fettzunahme und langfristig Insulinresistenz. Es gab Todesfälle im Kraftsport.'],
  ]);
  E('sub', 'Peptide (BPC-157, TB-500, CJC-1295, Ipamorelin)', 'ban', [
    ['Was es ist', 'Kurze Eiweißketten, die als „Heilungs-“ oder „Wachstumshormon-Peptide“ beworben werden.'],
    ['Wirkung', 'Die Belege stammen fast nur aus Tierversuchen. Für Menschen gibt es kaum belastbare Studien.'],
    ['Risiken', 'Nicht zugelassen, Qualität vom Schwarzmarkt unklar, Injektionsrisiken, Langzeitfolgen unbekannt. Im Sport verboten.'],
  ]);
  E('sub', 'Clenbuterol', 'ban', [
    ['Was es ist', 'Asthmamittel aus der Tiermedizin, als „Fatburner“ missbraucht.'],
    ['Risiken', 'Herzrasen, Zittern, Krämpfe, Herzrhythmusstörungen, Herzmuskelschäden. Der Fettabbau-Effekt ist klein, das Risiko hoch.'],
    ['Rechtslage', LAW],
  ]);
  E('sub', 'Ephedrin und ECA-Stack', 'ban', [
    ['Was es ist', 'Stimulans, früher in Erkältungsmitteln. Der ECA-Stack kombiniert Ephedrin, Koffein und Aspirin.'],
    ['Risiken', 'Blutdruckkrisen, Herzrhythmusstörungen, Schlaganfälle – es gab Todesfälle. Hohes Abhängigkeitspotenzial.'],
    ['Rechtslage', 'Verschreibungspflichtig, streng überwacht, im Wettkampf verboten.'],
  ]);
  E('sub', 'DNP (2,4-Dinitrophenol)', 'risk', [
    ['Was es ist', 'Industriechemikalie, die als „Fatburner“ im Internet verkauft wird.'],
    ['Risiken', 'Lebensgefährlich. Die Zellen verpuffen Energie als Wärme; der Körper überhitzt unkontrollierbar. Es gibt kein Gegenmittel, und der Abstand zwischen „wirkt“ und „tödlich“ ist winzig. Zahlreiche Todesfälle, auch in Deutschland.'],
    ['Rechtslage', 'Kein Arzneimittel, kein Lebensmittel; Verkauf zum Verzehr ist verboten.'],
  ]);
  E('sub', 'Schilddrüsenhormone (T3, T4)', 'rx', [
    ['Was es ist', 'Medikamente bei Schilddrüsenunterfunktion. Missbraucht, um den Stoffwechsel hochzufahren.'],
    ['Risiken', 'Es wird nicht nur Fett, sondern auch viel Muskulatur abgebaut. Herzrasen, Rhythmusstörungen, Knochenschwund; die eigene Schilddrüse kann dauerhaft aus dem Takt geraten.'],
  ]);
  E('sub', 'Diuretika (Entwässerungsmittel)', 'ban', [
    ['Warum genommen', 'Vor Wettkämpfen, um Wasser unter der Haut loszuwerden oder eine Gewichtsklasse zu erreichen – und um andere Dopingmittel zu verschleiern.'],
    ['Risiken', 'Austrocknung und entgleiste Elektrolyte: Krämpfe, Nierenversagen, Herzstillstand. Mehrere Bodybuilder sind daran gestorben.'],
  ]);
  E('sub', 'EPO und Blutdoping', 'ban', [
    ['Was es ist', 'EPO regt die Bildung roter Blutkörperchen an; beim Blutdoping wird Eigen- oder Fremdblut zurückgegeben. Beides erhöht die Sauerstoff-Transportkapazität.'],
    ['Risiken', 'Das Blut wird dick: Thrombosen, Lungenembolie, Herzinfarkt, Schlaganfall.'],
  ]);
  E('sub', 'DMAA, DMHA und ähnliche Stimulanzien', 'ban', [
    ['Was es ist', 'Amphetamin-ähnliche Stoffe, die in „Hardcore“-Boostern aus dem Ausland stecken.'],
    ['Risiken', 'Starker Blutdruckanstieg, Herzinfarkte und Hirnblutungen sind dokumentiert. In Deutschland nicht verkehrsfähig, im Wettkampf verboten.'],
  ]);
  E('sub', 'Abnehmspritzen (Semaglutid/Ozempic/Wegovy, Tirzepatid/Mounjaro)', 'rx', [
    ['Was es ist', 'Medikamente, die ein Sättigungshormon nachahmen. Zugelassen bei Diabetes und starkem Übergewicht.'],
    ['Wirkung', 'Deutlich weniger Hunger; in Studien 15–20 % Gewichtsverlust. Kein Doping, sondern eine echte Therapieoption unter ärztlicher Begleitung.'],
    ['Risiken', 'Übelkeit, Erbrechen, Verstopfung, selten Bauchspeicheldrüsenentzündung und Gallenprobleme. Ohne Krafttraining und genug Protein geht viel Muskelmasse verloren. Nach dem Absetzen kommt das Gewicht meist zurück. Fälschungen aus dem Internet sind gefährlich.'],
  ]);
  E('sub', 'Aromatasehemmer und Tamoxifen („Absetzmittel“)', 'rx', [
    ['Was es ist', 'Brustkrebsmedikamente, die Östrogen blockieren oder senken. Im Steroid-Umfeld gegen Brustbildung und nach „Kuren“ eingesetzt.'],
    ['Risiken', 'Zu niedriges Östrogen schadet auch Männern: Gelenkschmerzen, schlechtere Blutfette, Knochenschwund, Libidoverlust. Sie machen eine Steroid-Kur nicht sicher.'],
  ]);
  E('sub', 'Schmerzmittel (Ibuprofen, Diclofenac) vor dem Training', 'legal', [
    ['Warum genommen', 'Um trotz Schmerzen zu trainieren oder Wettkämpfe durchzustehen.'],
    ['Risiken', 'Schmerz ist ein Warnsignal; ihn zu überdecken führt zu schwereren Verletzungen. Bei Ausdauerbelastung steigt das Risiko für Nierenschäden und Magen-Darm-Blutungen. Regelmäßig genommen können sie den Muskelaufbau bremsen.'],
  ]);
  E('sub', 'Alkohol', 'legal', [
    ['Wirkung auf Fitness', '7 kcal pro Gramm ohne Nährwert. Bremst die Muskelproteinsynthese, verschlechtert den Schlaf und die Regeneration und senkt Testosteron bei größeren Mengen. Der Körper baut zuerst den Alkohol ab – Fettverbrennung pausiert so lange.'],
    ['Praxis', 'Gelegentlich ein, zwei Getränke ruinieren keinen Fortschritt. Regelmäßige Trinkabende schon.'],
  ]);
  E('sub', 'Nikotin (Zigaretten, Vapes, Snus)', 'legal', [
    ['Wirkung auf Fitness', 'Nikotin dämpft den Appetit und macht kurz wach – und stark abhängig. Rauchen verschlechtert Ausdauer, Durchblutung und Wundheilung massiv. Snus und Nikotinbeutel schonen die Lunge, belasten aber Herz, Gefäße und Zahnfleisch.'],
  ]);
  E('sub', 'Cannabis', 'legal', [
    ['Wirkung auf Fitness', 'Kann Schmerzen und Einschlafen subjektiv verbessern, verschlechtert aber Reaktionszeit, Koordination und Motivation. Geraucht schadet es der Lunge. Heißhunger erschwert die Diät.'],
    ['Rechtslage', 'In Deutschland für Erwachsene in Grenzen legal; im Wettkampf verboten.'],
  ]);
  E('sub', 'Synthol und Öl-Injektionen', 'risk', [
    ['Was es ist', 'Öl, das direkt in den Muskel gespritzt wird, damit er größer aussieht. Baut keine Muskulatur auf.'],
    ['Risiken', 'Abszesse, absterbendes Gewebe, Nervenschäden, Embolien bis zum Tod. Bleibende Entstellungen.'],
  ]);
  E('sub', 'Hilfe und Beratung', '', [
    ['Wenn du schon etwas nimmst', 'Sprich offen mit deinem Hausarzt – er unterliegt der Schweigepflicht. Blutwerte (Blutbild, Leber, Niere, Blutfette, Hormone) zeigen, wie es deinem Körper geht. Suchtberatungsstellen beraten kostenlos und anonym, auch zu Steroiden.'],
    ['Wenn du überlegst', 'Die ersten Jahre Training bringen ohne jede Substanz den größten Fortschritt. Wer Schlaf, Protein und Trainingsplan noch nicht im Griff hat, verschenkt mehr, als jedes Mittel bringt – ohne die Risiken.'],
  ]);

  /* ---------- Übungen (re = passt auf Übungsnamen im Trainingsplan) ---------- */
  const X = (t, re, m, how, err, tip) => E('ex', t, '', [['Muskeln', m], ['Ausführung', how], ['Häufige Fehler', err]].concat(tip ? [['Tipp', tip]] : []), { re });
  X('Kniebeuge', /kniebeuge|squat(?!.*split)/i, 'Oberschenkel-Vorderseite, Gesäß, Rumpf.',
    'Füße etwa schulterbreit, Zehen leicht nach außen. Brust raus, Rumpf anspannen, Hüfte nach hinten-unten schieben, als würdest du dich setzen. So tief, wie der Rücken gerade bleibt – ideal bis die Oberschenkel waagerecht sind. Über den ganzen Fuß hochdrücken.',
    'Knie fallen nach innen, Fersen heben ab, Rücken wird rund, nur halbe Wiederholungen.',
    'Goblet Squats (Gewicht vor der Brust) sind die beste Variante zum Lernen. Box-Kniebeugen auf einen Stuhl geben Sicherheit bei Knieproblemen.');
  X('Beinpresse', /beinpresse/i, 'Oberschenkel, Gesäß.',
    'Füße schulterbreit mittig auf die Platte, Rücken und Gesäß fest ins Polster. Kontrolliert absenken, bis die Knie etwa 90° erreichen, dann drücken, ohne die Knie ganz durchzustrecken.',
    'Gesäß hebt sich vom Polster (unterer Rücken wird rund), Knie durchschlagen, zu viel Gewicht mit Mini-Bewegung.');
  X('Kreuzheben', /^kreuzheben/i, 'Gesamte Rückseite: Gesäß, Beinbeuger, Rückenstrecker, dazu Griffkraft.',
    'Stange über dem Mittelfuß, Griff knapp außerhalb der Beine. Rücken gerade, Brust raus, Schultern leicht vor der Stange. Spannung aufbauen, dann den Boden „wegdrücken“ und die Hüfte nach vorn bringen. Stange bleibt nah am Körper.',
    'Runder Rücken, Reißen mit den Armen, Stange weit vor dem Körper, Überstrecken am Ende.',
    'Im Zweifel leichter starten und filmen. Bei Rückenproblemen eignen sich rumänisches Kreuzheben mit Kurzhanteln oder Hip Thrusts besser.');
  X('Rumänisches Kreuzheben', /rumän/i, 'Beinbeuger, Gesäß, unterer Rücken.',
    'Im Stand beginnen, Knie leicht gebeugt. Hüfte weit nach hinten schieben, Gewichte gleiten an den Beinen herunter, Rücken bleibt gerade. Bis zur Dehnung in den Beinbeugern, dann Hüfte nach vorn.',
    'Daraus wird eine Kniebeuge (zu viel Kniebeugung), Rücken wird rund, Gewichte entfernen sich vom Körper.');
  X('Hip Thrust / Hüftheben / Glute Bridge', /hip thrust|hüftheben|glute bridge/i, 'Gesäß, Beinbeuger.',
    'Oberer Rücken auf einer Bank (oder flach am Boden), Füße hüftbreit. Hüfte hochdrücken, bis Oberkörper und Oberschenkel eine Linie bilden, oben das Gesäß fest anspannen, kontrolliert senken.',
    'Hohlkreuz statt Hüftstreckung, Füße zu nah oder zu weit weg (Schienbeine sollten oben senkrecht stehen).');
  X('Kettlebell Swing', /swing/i, 'Gesäß, Beinbeuger, Rumpf, Kondition.',
    'Die Kraft kommt aus der Hüfte, nicht aus den Armen: Hüfte nach hinten, Kettlebell zwischen die Beine, dann Hüfte explosiv nach vorn. Die Kugel schwingt bis Brusthöhe.',
    'Kniebeuge statt Hüftbewegung, Hochheben mit den Schultern, runder Rücken.');
  X('Bankdrücken', /bankdrücken|floor press/i, 'Brust, vordere Schulter, Trizeps.',
    'Schulterblätter nach hinten-unten ziehen und in die Bank drücken, Füße fest am Boden. Stange oder Hanteln kontrolliert zur unteren Brust senken, Ellbogen etwa 45–70° vom Körper, dann hochdrücken.',
    'Ellbogen im 90°-Winkel abgespreizt (Schulterstress), Abprallen von der Brust, Gesäß hebt ab, Schultern rollen nach vorn.',
    'Mit schweren Langhantel-Gewichten nie ohne Sicherung oder Trainingspartner. Kurzhanteln und Floor Press sind schulterfreundlicher.');
  X('Schrägbankdrücken', /schrägbank/i, 'Obere Brust, vordere Schulter, Trizeps.',
    'Bank auf 15–30° stellen. Sonst wie Bankdrücken: Schulterblätter fixieren, zur oberen Brust senken, hochdrücken.',
    'Bank zu steil (dann arbeitet fast nur die Schulter), Schultern rollen nach vorn.');
  X('Liegestütze', /liegestütz|pike push/i, 'Brust, Schulter, Trizeps, Rumpf.',
    'Hände etwas breiter als schulterbreit, Körper von Kopf bis Ferse eine Linie, Bauch und Gesäß angespannt. Brust bis kurz über den Boden senken, Ellbogen etwa 45° vom Körper.',
    'Durchhängende Hüfte, nur halbe Tiefe, Kopf schiebt nach vorn.',
    'Zu schwer? Hände erhöht auf Bank oder Tisch. Zu leicht? Füße erhöhen, enger greifen oder ein Band über den Rücken. Pike Push-ups (Hüfte hoch) verlagern die Last auf die Schultern.');
  X('Schulterdrücken', /schulterdrücken|kettlebell-drücken/i, 'Schultern, Trizeps, oberer Brustanteil.',
    'Gewichte auf Schulterhöhe, Unterarme senkrecht, Rumpf und Gesäß fest. Senkrecht nach oben drücken, bis die Arme gestreckt sind, kontrolliert zurück.',
    'Starkes Hohlkreuz, Schwung aus den Beinen, Gewichte wandern vor den Körper.');
  X('Seitheben', /seitheben/i, 'Seitlicher Schultermuskel – macht die Schultern breiter.',
    'Leicht vorgebeugt, Ellbogen minimal gebeugt. Arme seitlich bis etwa Schulterhöhe heben, kurz halten, langsam senken. Leichtes Gewicht, viele saubere Wiederholungen.',
    'Schwung holen, Schultern zu den Ohren ziehen, zu schweres Gewicht.');
  X('Rudern (Langhantel, Kurzhantel, Kabel, Band)', /rudern|inverted row/i, 'Breiter Rückenmuskel, mittlerer Rücken, hintere Schulter, Bizeps.',
    'Rücken gerade, Brust raus. Gewicht zum Bauchnabel bzw. zur Hüfte ziehen, Ellbogen führen nach hinten, Schulterblätter am Ende zusammenziehen. Kontrolliert zurück, Arme ganz strecken.',
    'Reißen mit Schwung aus dem Oberkörper, runder Rücken, Schultern hochziehen.',
    'Inverted Rows unter einem stabilen Tisch oder einer tiefen Stange sind die Körpergewichts-Variante.');
  X('Latzug', /latzug/i, 'Breiter Rückenmuskel, Bizeps.',
    'Etwas breiter als schulterbreit greifen, leicht zurücklehnen. Stange zur oberen Brust ziehen, Ellbogen nach unten-hinten, langsam wieder hochlassen bis die Arme lang sind.',
    'In den Nacken ziehen, weit nach hinten lehnen und reißen, nur halbe Bewegung.');
  X('Klimmzüge / Chin-ups', /klimmz|chin-up/i, 'Breiter Rückenmuskel, Bizeps, Unterarme, Rumpf.',
    'Aus dem gestreckten Hang die Schulterblätter nach unten ziehen, dann hochziehen, bis das Kinn über der Stange ist. Kontrolliert ablassen.',
    'Schwung aus den Beinen, nicht ganz ablassen, Schultern hängen passiv in den Ohren.',
    'Noch kein Klimmzug? Negative: hochspringen oder -steigen und 3–5 Sekunden langsam ablassen. Oder ein Band als Hilfe. Untergriff (Chin-up) ist etwas leichter.');
  X('Überzüge (Kurzhantel)', /überzüge/i, 'Breiter Rückenmuskel, Brust, Trizeps.',
    'Rücklings auf der Bank, Hantel mit beiden Händen über der Brust. Mit fast gestreckten Armen hinter den Kopf senken, bis du die Dehnung spürst, dann zurück über die Brust.',
    'Zu schwer, Hohlkreuz, Ellbogen stark beugen.');
  X('Ausfallschritte / Bulgarian Split Squat / Step-ups', /ausfallschritt|split squat|step-up/i, 'Oberschenkel, Gesäß, Gleichgewicht.',
    'Großer Schritt, Oberkörper aufrecht. Hinteres Knie Richtung Boden senken, vorderes Knie bleibt über dem Fuß. Über die vordere Ferse hochdrücken. Beim Bulgarian Split Squat liegt der hintere Fuß auf einer Bank.',
    'Zu kurzer Schritt, vorderes Knie kippt nach innen, Abstoßen mit dem hinteren Bein.');
  X('Wandsitzen', /wandsitzen/i, 'Oberschenkel (isometrisch).',
    'Rücken flach an die Wand, Knie in einem schmerzfreien Winkel bis maximal 90°, halten.',
    'Hände auf die Oberschenkel stützen, Luft anhalten.');
  X('Beinbeuger / Nordic Curl', /beinbeuger|nordic/i, 'Oberschenkel-Rückseite.',
    'An der Maschine: Polster knapp über der Ferse, Hüfte bleibt liegen, kontrolliert beugen und langsam zurück. Nordic Curl: kniend, Füße fixiert, mit geradem Körper langsam nach vorn sinken.',
    'Hüfte hebt ab, Schwung, Gewicht fallen lassen.');
  X('Wadenheben', /wadenheben/i, 'Wadenmuskulatur.',
    'Auf einer Stufe: Ferse tief absenken, kurz halten, so hoch wie möglich drücken, oben kurz halten.',
    'Wippen ohne volle Bewegung, zu schnell.');
  X('Bizepscurls', /curl/i, 'Bizeps, Unterarme.',
    'Ellbogen bleiben am Körper. Gewicht hochbeugen, oben kurz anspannen, langsam senken, unten ganz strecken.',
    'Schwung aus dem Rücken, Ellbogen wandern nach vorn, halbe Wiederholungen.');
  X('Trizepsdrücken / Überkopfstrecken / Dips', /trizeps|dips/i, 'Trizeps (Armrückseite).',
    'Oberarme bleiben ruhig, nur der Unterarm bewegt sich. Bis zur vollen Streckung drücken, kontrolliert zurück. Überkopf-Varianten dehnen den Trizeps stärker.',
    'Ellbogen wandern nach außen, Schultern helfen mit. Bei Stuhl-Dips nicht zu tief gehen – das belastet die Schulter.');
  X('Butterfly / Flys', /butterfly|flys/i, 'Brust.',
    'Arme leicht gebeugt, in weitem Bogen öffnen bis zur Dehnung in der Brust, dann wie bei einer Umarmung schließen.',
    'Zu schwer (wird zum Drücken), Schultern rollen nach vorn, zu tief gehen.');
  X('Face Pulls / Reverse Flys', /face pull|reverse fly|snow angel|y-raise|wand-slide/i, 'Hintere Schulter, mittlerer Trapez, Rotatorenmanschette – wichtig für gesunde Schultern und Haltung.',
    'Seil oder Band auf Gesichtshöhe. Zu den Ohren ziehen, Ellbogen hoch und nach außen, Hände am Ende hinter den Ellbogen. Kurz halten.',
    'Zu schwer, Oberkörper lehnt zurück, zu den Schultern statt zum Gesicht ziehen.');
  X('Plank / Seitstütz', /plank|seitstütz/i, 'Gesamter Rumpf.',
    'Unterarme unter den Schultern, Körper eine Linie, Bauch und Gesäß fest, ruhig weiteratmen.',
    'Durchhängende Hüfte oder Hüfte zu hoch, Luft anhalten.',
    'Lieber 30 saubere Sekunden als zwei Minuten im Hohlkreuz.');
  X('Dead Bug', /dead bug/i, 'Tiefe Bauchmuskulatur – sehr rückenfreundlich.',
    'Rückenlage, Arme zur Decke, Knie 90°. Unteren Rücken in den Boden drücken, dann gegenüberliegenden Arm und Bein langsam strecken und zurück.',
    'Der untere Rücken hebt vom Boden ab, zu schnell.');
  X('Hängendes Beinheben', /beinheben/i, 'Gerade Bauchmuskeln, Hüftbeuger, Griff.',
    'Im Hang ohne Schwung die Knie (leichter) oder gestreckten Beine anheben und das Becken dabei einrollen. Langsam senken.',
    'Pendeln, nur die Beine heben ohne Beckenbewegung.');
  X('Handtuch-Rudern', /handtuch/i, 'Rücken, Bizeps – ohne Geräte.',
    'Handtuch um eine stabile Türklinke oder einen Pfosten, zurücklehnen, Körper gerade, zur Brust ziehen.',
    'Tür nicht gesichert (immer in Schließrichtung ziehen), Hüfte knickt ein.');

  /* ---------- Grundlagen ---------- */
  E('basic', 'Kalorienbilanz', '', [['Kurz erklärt', 'Ob du ab- oder zunimmst, entscheidet die Bilanz aus aufgenommener und verbrauchter Energie. Ein Kilo Körperfett entspricht etwa 7.700 kcal: 500 kcal Defizit am Tag ergeben rund ein halbes Kilo pro Woche. Keine Diätform umgeht das – sie unterscheiden sich nur darin, wie leicht dir das Defizit fällt.']]);
  E('basic', 'Protein: wie viel und warum', '', [['Kurz erklärt', 'Protein liefert die Bausteine für Muskeln und sättigt am besten. Für Muskelaufbau und in der Diät sind etwa 1,6–2,2 g pro kg Körpergewicht am Tag sinnvoll (bei starkem Übergewicht bezogen auf ein Normalgewicht). Mehr schadet gesunden Nieren nicht, bringt aber auch nichts. Verteilt auf 3–5 Mahlzeiten mit je 25–40 g.']]);
  E('basic', 'Progressive Überlastung', '', [['Kurz erklärt', 'Muskeln wachsen nur, wenn die Anforderung steigt: mehr Gewicht, mehr Wiederholungen, mehr Sätze oder sauberere Ausführung. Schreib dein Training auf und versuch jede Woche, irgendwo ein bisschen besser zu sein. Das ist wichtiger als jeder spezielle Plan.']]);
  E('basic', 'Wie nah ans Muskelversagen?', '', [['Kurz erklärt', 'Die meisten Sätze sollten enden, wenn noch 1–3 saubere Wiederholungen möglich wären. Das reicht für fast den vollen Wachstumsreiz und ermüdet deutlich weniger als jeder Satz bis zum Anschlag. Bei schweren Grundübungen eher Reserve lassen, bei Maschinen und Isolationsübungen darf es näher ran.']]);
  E('basic', 'Trainingsvolumen und Häufigkeit', '', [['Kurz erklärt', 'Als Richtwert gelten 10–20 harte Sätze pro Muskelgruppe und Woche; Anfänger kommen mit deutlich weniger aus. Jede Muskelgruppe etwa zweimal pro Woche zu trainieren funktioniert für die meisten am besten.']]);
  E('basic', 'Schlaf und Regeneration', '', [['Kurz erklärt', 'Muskeln wachsen in der Erholung, nicht im Training. 7–9 Stunden Schlaf verbessern Kraft, Hunger-Regulation und Motivation messbar. Wer dauerhaft schlecht schläft, baut schlechter auf, nimmt schwerer ab und verletzt sich häufiger. Muskelkater ist kein Maß für ein gutes Training.']]);
  E('basic', 'Deload (Entlastungswoche)', '', [['Kurz erklärt', 'Alle 4–8 Wochen eine Woche mit halbem Umfang oder leichteren Gewichten. Gelenke, Sehnen und Nervensystem erholen sich, danach geht es oft besser weiter. Spätestens nötig, wenn Leistung und Lust mehrere Einheiten lang sinken.']]);
  E('basic', 'Aufwärmen', '', [['Kurz erklärt', '5 Minuten locker in Bewegung kommen, dann 2–3 leichtere Aufwärmsätze der ersten Übung. Langes statisches Dehnen vor dem Krafttraining ist unnötig; Mobilisieren der Gelenke, die du brauchst, reicht.']]);
  E('basic', 'Cardio und Krafttraining kombinieren', '', [['Kurz erklärt', 'Beides zusammen ist für Gesundheit und Körperzusammensetzung ideal. Wenn Kraft und Muskeln Vorrang haben: Cardio nach dem Krafttraining oder an anderen Tagen. Zone-2-Training (du kannst dich noch unterhalten) baut die Grundlage, Intervalle geben die Spitze.']]);
  E('basic', 'Plateau beim Abnehmen', '', [['Kurz erklärt', 'Mit sinkendem Gewicht sinkt der Verbrauch, und unbewusst bewegt man sich weniger. Prüfe zuerst ehrlich das Tracking (Öl, Getränke, Snacks, Wochenenden). Wenn zwei bis drei Wochen wirklich nichts passiert: 100–200 kcal weniger oder 2.000 Schritte mehr am Tag. Tägliche Schwankungen von 1–2 kg durch Wasser sind normal.']]);
  E('basic', 'Bulk, Cut und Recomp', '', [['Kurz erklärt', 'Bulk: leichter Kalorienüberschuss (200–400 kcal) für Muskelaufbau. Cut: Defizit zum Fettabbau bei viel Protein. Recomp: auf Erhaltung essen, Fett verlieren und Muskeln aufbauen – klappt gut bei Einsteigern, Wiedereinsteigern und mit höherem Körperfett.']]);
  E('basic', 'Schritte und Alltagsbewegung (NEAT)', '', [['Kurz erklärt', 'Der Kalorienverbrauch durch Alltagsbewegung schwankt zwischen Menschen um mehrere hundert kcal am Tag und ist oft größer als der durchs Training. 7.000–10.000 Schritte täglich sind der unterschätzteste Hebel beim Abnehmen.']]);
  E('basic', 'Ballaststoffe', '', [['Kurz erklärt', 'Unverdauliche Pflanzenbestandteile aus Vollkorn, Hülsenfrüchten, Gemüse und Obst. Sie sättigen, füttern die Darmbakterien und senken das Risiko für Herzkrankheiten und Diabetes. Ziel: mindestens 30 g am Tag. Langsam steigern und genug trinken.']]);
  E('basic', 'Wasser und Trinken', '', [['Kurz erklärt', 'Etwa 30–40 ml pro kg Körpergewicht am Tag, bei Hitze und Sport mehr. Heller Urin ist ein gutes Zeichen. Schon 2 % Flüssigkeitsverlust kosten spürbar Leistung.']]);
  E('basic', 'Verletzungen vorbeugen', '', [['Kurz erklärt', 'Die meisten Verletzungen entstehen durch zu schnelle Steigerung, nicht durch „falsche“ Übungen. Technik vor Gewicht, Belastung langsam erhöhen, stechenden Schmerz ernst nehmen (dumpfer Muskelkater ist okay). Bei Schmerz die Übung anpassen statt komplett pausieren.']]);

  /* ---------- Glossar ---------- */
  const G = (t, x) => E('gloss', t, '', [['', x]]);
  G('Grundumsatz (BMR)', 'Energie, die dein Körper in völliger Ruhe für Organe, Atmung und Körpertemperatur braucht. Zielwerk rechnet mit der Mifflin-St-Jeor-Formel.');
  G('Gesamtumsatz (TDEE)', 'Grundumsatz plus Alltag, Verdauung und Training – also dein gesamter Tagesverbrauch.');
  G('Makros', 'Die drei Hauptnährstoffe: Protein (4 kcal/g), Kohlenhydrate (4 kcal/g) und Fett (9 kcal/g).');
  G('1RM (One-Rep-Max)', 'Das Gewicht, das du genau einmal sauber bewegen kannst. Lässt sich aus mehreren Wiederholungen schätzen – siehe Rechner.');
  G('RPE und RIR', 'RPE: Anstrengung auf einer Skala bis 10. RIR: „Reps in Reserve“, also wie viele Wiederholungen noch gegangen wären. RPE 8 entspricht etwa 2 RIR.');
  G('Satz und Wiederholung', '10 Wiederholungen am Stück sind ein Satz. „3 × 10“ heißt drei Sätze mit je zehn Wiederholungen.');
  G('Hypertrophie', 'Muskelwachstum durch Vergrößerung der Muskelfasern. Funktioniert in einem weiten Bereich von etwa 5–30 Wiederholungen, solange der Satz anstrengend genug ist.');
  G('Split', 'Aufteilung des Trainings auf Tage, z. B. Ganzkörper, Oberkörper/Unterkörper oder Push/Pull/Beine.');
  G('Push / Pull / Beine', 'Dreier-Split: Drückmuskeln (Brust, Schulter, Trizeps), Zugmuskeln (Rücken, Bizeps), Beine.');
  G('Grundübung (Compound)', 'Übung über mehrere Gelenke, z. B. Kniebeuge, Bankdrücken, Klimmzug. Trainiert viel Muskelmasse auf einmal.');
  G('Isolationsübung', 'Übung über ein Gelenk, z. B. Bizepscurl oder Seitheben. Gut für gezielte Schwachstellen.');
  G('Supersatz', 'Zwei Übungen direkt hintereinander ohne Pause. Spart Zeit, besonders bei gegensätzlichen Muskeln wie Bizeps und Trizeps.');
  G('Dropsatz', 'Nach dem letzten Satz Gewicht reduzieren und sofort weitermachen. Intensitätstechnik für das Ende einer Einheit.');
  G('Exzentrik / Negative', 'Die absenkende Phase einer Bewegung. Langsam ausgeführt ein starker Wachstumsreiz.');
  G('ROM (Bewegungsumfang)', 'Wie weit ein Gelenk in einer Übung bewegt wird. Voller Bewegungsumfang, besonders in der gedehnten Position, ist für den Aufbau meist überlegen.');
  G('Zone 2', 'Lockere Ausdauerintensität, bei der du noch in ganzen Sätzen sprechen kannst. Grundlage für Herz und Fettstoffwechsel.');
  G('HIIT', 'Hochintensives Intervalltraining: kurze, sehr harte Belastungen im Wechsel mit Pausen. Zeitsparend, aber belastend – 1–2× pro Woche genügt.');
  G('VO2max', 'Maximale Sauerstoffaufnahme – der wichtigste Messwert für Ausdauerleistung und ein starker Marker für Langlebigkeit.');
  G('Körperfettanteil (KFA)', 'Anteil der Fettmasse am Körpergewicht. Gesund sind grob 10–20 % bei Männern und 18–28 % bei Frauen. Waagen mit Messfunktion sind ungenau, taugen aber für den Trend.');
  G('BMI', 'Gewicht geteilt durch Größe im Quadrat. Grobe Einordnung für die Allgemeinbevölkerung; unterscheidet nicht zwischen Muskeln und Fett – siehe Rechner.');
  G('Muskelkater (DOMS)', 'Verzögerter Muskelschmerz 1–3 Tage nach ungewohnter Belastung. Harmlos, kein Maß für Trainingsqualität, lässt mit Gewöhnung nach.');
  G('Übertraining', 'Echtes Übertraining ist selten. Häufiger ist zu wenig Erholung: Leistung sinkt über Wochen, Schlaf und Laune leiden. Lösung: Umfang senken, mehr schlafen, genug essen.');
  G('Refeed und Diätpause', 'Refeed: ein bis zwei Tage auf Erhaltung mit mehr Kohlenhydraten. Diätpause: ein bis zwei Wochen auf Erhaltung. Beides hilft vor allem dem Kopf, durchzuhalten.');
  G('Intervallfasten', 'Essen nur in einem Zeitfenster, z. B. 16:8. Funktioniert, wenn es dir hilft, weniger zu essen – ein Stoffwechselvorteil gegenüber derselben Kalorienmenge ist nicht belegt.');
  G('Kalorien-Dichte', 'Kalorien pro Gramm Lebensmittel. Gemüse, Obst, Kartoffeln und mageres Eiweiß machen bei wenig Kalorien satt; Öl, Nüsse und Süßes sind sehr dicht.');
  G('PR / PB', 'Persönlicher Rekord bzw. persönliche Bestleistung.');
  G('Mind-Muscle-Connection', 'Bewusstes Spüren des Zielmuskels. Hilft bei Isolationsübungen, ist bei schweren Grundübungen weniger wichtig.');
  G('Natural', 'Training ohne Dopingmittel.');
  G('TRT', 'Testosteron-Ersatztherapie: ärztliche Behandlung eines nachgewiesenen Mangels – nicht dasselbe wie Doping-Dosierungen.');

  /* ---------- Mythen ---------- */
  const M = (t, x) => E('myth', t, '', [['Was stimmt', x]]);
  M('„Fett verbrennt man gezielt am Bauch.“', 'Nein. Wo der Körper Fett abbaut, bestimmen Gene und Hormone. Bauchübungen stärken die Muskeln darunter, das Fett geht nur über ein Kaloriendefizit.');
  M('„Abends essen macht dick.“', 'Entscheidend ist die Gesamtmenge über den Tag, nicht die Uhrzeit.');
  M('„Kohlenhydrate machen dick.“', 'Ein Kalorienüberschuss macht dick. Bei gleichen Kalorien und gleichem Protein nimmt man mit Low Carb und Low Fat gleich gut ab.');
  M('„Viel Protein schadet den Nieren.“', 'Bei gesunden Nieren gibt es dafür keine Belege. Bei bestehender Nierenerkrankung gelten ärztliche Vorgaben.');
  M('„Frauen werden vom Krafttraining schnell massig.“', 'Muskelaufbau ist langsam, bei Frauen wegen des niedrigeren Testosterons noch langsamer. Krafttraining formt und strafft.');
  M('„Man muss alle 2–3 Stunden essen, um den Stoffwechsel anzukurbeln.“', 'Die Mahlzeitenfrequenz hat keinen messbaren Einfluss auf den Stoffwechsel. Iss so oft, wie es zu deinem Alltag passt.');
  M('„Ohne Muskelkater war das Training umsonst.“', 'Muskelkater zeigt nur, dass ein Reiz ungewohnt war. Fortschritt erkennt man an steigenden Leistungen.');
  M('„Schwitzen verbrennt Fett.“', 'Schweiß ist Wasser zur Kühlung. Das verlorene Gewicht ist nach dem Trinken wieder da.');
  M('„Kniebeugen sind schlecht für die Knie.“', 'Sauber ausgeführt und langsam gesteigert stärken sie Knie und umliegende Strukturen – auch tief.');
  M('„Nach 30 Minuten beginnt erst die Fettverbrennung.“', 'Der Körper verbrennt immer eine Mischung aus Fett und Kohlenhydraten. Entscheidend ist die Tagesbilanz.');
  M('„Detox-Tees und Saftkuren entgiften.“', 'Leber und Nieren entgiften. Der Gewichtsverlust solcher Kuren ist Wasser und Darminhalt.');
  M('„Muskeln verwandeln sich in Fett, wenn man aufhört.“', 'Das sind zwei verschiedene Gewebe. Ohne Training schrumpfen Muskeln; wer weiter gleich viel isst, legt Fett zu.');
  M('„Das Protein muss in 30 Minuten nach dem Training rein.“', 'Das Zeitfenster ist mehrere Stunden groß. Wichtig ist die Tagesmenge.');
  M('„Leichte Gewichte und viele Wiederholungen definieren.“', '„Definition“ entsteht durch wenig Körperfett. Trainiere in der Diät genauso schwer wie im Aufbau, um Muskeln zu halten.');
  M('„Kreatin ist ein Steroid und schadet.“', 'Kreatin ist ein körpereigener Stoff, legal und eines der sichersten Supplements.');
  M('„Süßstoff macht dick oder krank.“', 'In üblichen Mengen gelten zugelassene Süßstoffe als sicher. Zero-Getränke helfen vielen beim Abnehmen, weil sie Zucker ersetzen.');
  M('„Dehnen verhindert Muskelkater und Verletzungen.“', 'Beides ist nicht belegt. Dehnen verbessert die Beweglichkeit – das ist sein Nutzen.');
  M('„Die Fitness-Vorbilder im Netz sind alle natural.“', 'Viele sehr muskulöse und gleichzeitig sehr definierte Körper sind ohne Dopingmittel, Licht, Pump und Bildbearbeitung nicht erreichbar. Vergleiche dich mit dir selbst von vor drei Monaten.');

  /* ---------- YouTube (aus dem Gedächtnis zusammengestellt; Links öffnen die YouTube-Suche) ---------- */
  const Y = (c, t, x) => E(c, t, '', [['Worum es geht', x]], { yt: t });
  Y('ytde', 'Sascha Huber', 'Calisthenics, Kraft-Challenges und Selbstexperimente; sehr unterhaltsam, viel Motivation.');
  Y('ytde', 'Pamela Reif', 'Kurze, harte Workouts für zuhause ohne Geräte, dazu Wochenpläne. Mitmach-Videos ohne viel Gerede.');
  Y('ytde', 'growingannanas', 'Home-Workouts in Echtzeit, viel HIIT und Kraft mit Kurzhanteln.');
  Y('ytde', 'Mady Morrison', 'Yoga, Dehnen und Mobility – ruhig erklärt, ideal für Ruhetage.');
  Y('ytde', 'Gabi Fastner', 'Gymnastik, Rücken- und Ganzkörperprogramme, auch für Einsteiger und Ältere.');
  Y('ytde', 'Liebscher & Bracht', 'Übungen und Dehnungen bei Schmerzen (Rücken, Knie, Schulter). Als Ergänzung zur ärztlichen Abklärung.');
  Y('ytde', 'Strong & Flex', 'Zwei Physiotherapeuten erklären Übungen gegen Beschwerden und für bessere Beweglichkeit.');
  Y('ytde', 'Smartgains', 'Krafttraining, Ernährung und ehrliche Einordnung der Fitnessszene.');
  Y('ytde', 'Tim Gabel', 'Bodybuilding, Alltag, Trainings- und Ernährungstipps; einer der bekanntesten deutschen Fitness-Kanäle.');
  Y('ytde', 'Mischa Janiec', 'Veganer Kraftsportler aus der Schweiz: Training, Ernährung, Trainingssysteme.');
  Y('ytde', 'Sjard Roscher', 'Natural Bodybuilding, Trainingspläne, Diät-Dokumentationen.');
  Y('ytde', 'Flying Uwe', 'Bodybuilding, Kampfsport und Unterhaltung.');
  Y('ytde', 'Sophia Thiel', 'Training, Ernährung und offener Umgang mit Essstörung und mentaler Gesundheit.');
  Y('ytde', 'BodyKiss (Anne Kissner)', 'Home-Workouts, Bauch-Beine-Po-Programme, Ernährungstipps.');
  Y('ytde', 'Fitness Oskar', 'Trainingsvideos, Challenges und Vergleiche aus der Fitnesswelt.');
  Y('ytde', 'Run with the Flow (Florian Neuschwander)', 'Laufen von 5 km bis Ultramarathon: Training, Wettkämpfe, Motivation.');
  Y('ytde', 'Urs Kalecinski', 'Deutscher Profi-Bodybuilder (Classic Physique): Wettkampfvorbereitung und Training auf Top-Niveau.');
  Y('ytde', 'Calisthenic Movement', 'Zwei Deutsche, Videos auf Englisch: sehr saubere Technik-Erklärungen für Klimmzug, Liegestütz, Handstand.');

  Y('yten', 'Jeff Nippard', 'Wissenschaftlich fundiertes Bodybuilding: Übungsvergleiche, Technik, Studien verständlich erklärt.');
  Y('yten', 'Renaissance Periodization (Dr. Mike Israetel)', 'Muskelaufbau-Theorie, Trainingsvolumen, Diät – mit viel Humor und Fachwissen.');
  Y('yten', 'Jeremy Ethier (Built With Science)', 'Kurze, studienbasierte Videos zu Übungen und Fettabbau, gut für Einsteiger.');
  Y('yten', 'ATHLEAN-X (Jeff Cavaliere)', 'Physiotherapeut mit riesigem Übungsarchiv; guter Blick auf Gelenkgesundheit, manche Aussagen sind zugespitzt.');
  Y('yten', 'Stronger By Science (Greg Nuckols)', 'Tiefgehende Analysen der Trainingsforschung für Fortgeschrittene.');
  Y('yten', 'Barbell Medicine', 'Zwei Ärzte und Kraftsportler über Training, Schmerz und Gesundheit.');
  Y('yten', 'Squat University (Dr. Aaron Horschig)', 'Technik und Beschwerden bei Kniebeuge, Kreuzheben und Gewichtheben beheben.');
  Y('yten', 'Alan Thrall', 'Bodenständige Technik-Anleitungen für die Langhantel-Grundübungen.');
  Y('yten', 'Juggernaut Training Systems', 'Powerlifting und Gewichtheben: Technik-Serien und Programmgestaltung.');
  Y('yten', 'Biolayne (Dr. Layne Norton)', 'Ernährungswissenschaft und Mythen-Checks, oft in Kurzform.');
  Y('yten', 'Sean Nalewanyj', 'Ruhige, ehrliche Einordnung von Trainings- und Ernährungsfragen ohne Hype.');
  Y('yten', 'Eugene Teo', 'Biomechanik und kreative Übungsvarianten für den Muskelaufbau.');
  Y('yten', 'Mike Thurston', 'Trainingsroutinen, Technik und Lifestyle eines Fitnessmodels.');
  Y('yten', 'MegSquats (Meg Gallagher)', 'Krafttraining und Powerlifting, besonders für Frauen und Einsteigerinnen.');
  Y('yten', 'Natacha Océane', 'Abwechslungsreiches Training zwischen Kraft, Ausdauer und Athletik, wissenschaftlich begründet.');
  Y('yten', 'Caroline Girvan', 'Komplette kostenlose Trainingsprogramme für zuhause mit Kurzhanteln – anspruchsvoll.');
  Y('yten', 'Sydney Cummings Houdyshell', 'Jeden Tag ein neues, vollständiges Mitmach-Workout.');
  Y('yten', 'MadFit', 'Kurze Home-Workouts, viele ohne Geräte, auch tanzbasierte Einheiten.');
  Y('yten', 'Chloe Ting', 'Bekannte kostenlose Home-Workout-Challenges.');
  Y('yten', 'Hybrid Calisthenics', 'Körpergewichtstraining Schritt für Schritt, außergewöhnlich freundlich und einsteigertauglich.');
  Y('yten', 'FitnessFAQs', 'Calisthenics für Fortgeschrittene: Muscle-up, Front Lever, Planche.');
  Y('yten', 'Tom Merrick', 'Beweglichkeit und Mobility-Routinen zum Mitmachen.');
  Y('yten', 'Yoga With Adriene', 'Der bekannteste Yoga-Kanal: Einheiten für jedes Level und jede Stimmung.');
  Y('yten', 'Nick Bare', 'Hybrid-Training: Kraft und Marathon/Ultra kombinieren.');
  Y('yten', 'The Running Channel', 'Lauftraining, Ausrüstung und Wettkampfvorbereitung für alle Niveaus.');
  Y('yten', 'Will Tennyson', 'Unterhaltung rund um Fitness: Diät-Selbstversuche und Training mit Profis.');

  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  FP.wiki = {
    CATS, STATUS, items,
    list(cat, q) {
      const t = norm(q || '').split(/\s+/).filter(Boolean);
      return items.filter((i) => (t.length ? true : i.c === cat) && t.every((w) => norm(i.t + ' ' + i.x.map((p) => p.join(' ')).join(' ')).includes(w)));
    },
    exercise: (name) => items.find((i) => i.c === 'ex' && i.re && i.re.test(name)) || null,
    // Bekannte Ketten mit Circa-Monatspreisen (aus dem Gedächtnis, können veraltet sein)
    GYM_PRICES: [
      [/mcfit/i, 'ab ca. 25–35 €'], [/fitx/i, 'ca. 29 €'], [/clever\s?fit/i, 'ab ca. 30–45 €'], [/john reed/i, 'ab ca. 30–40 €'], [/fit\s?star/i, 'ab ca. 25–35 €'],
      [/easyfitness/i, 'ab ca. 25–40 €'], [/ai fitness/i, 'ab ca. 25–35 €'], [/fitness first/i, 'ab ca. 50–80 €'], [/kieser/i, 'ca. 55–70 €'], [/holmes place/i, 'ab ca. 80–110 €'],
      [/mrs\.? ?sporty/i, 'ca. 40–60 €'], [/jumpers/i, 'ab ca. 25–35 €'], [/superfit/i, 'ab ca. 25–35 €'], [/injoy/i, 'ca. 50–80 €'], [/benefit/i, 'ab ca. 25–40 €'],
      [/fitness\s?loft/i, 'ab ca. 20–30 €'], [/xtrafit/i, 'ab ca. 25–30 €'], [/wellyou/i, 'ab ca. 20–30 €'], [/body\s?street/i, 'ca. 80–120 € (EMS)'], [/fit\+|fitplus/i, 'ab ca. 25–35 €'],
      [/anytime fitness/i, 'ca. 40–60 €'], [/pure gym|puregym/i, 'ab ca. 20–30 €'], [/basic[- ]fit/i, 'ab ca. 20–30 €'], [/elements/i, 'ab ca. 60–100 €'], [/david lloyd|meridian/i, 'ab ca. 80–120 €'],
    ],
  };
})();
