/* Quiz 2026
   Pas de avond hier aan. De rest van de site leest alleen deze lijsten.

   Teams            namen hieronder
   Geluid           assets/geluid/1.mp4 …  en het veld antwoord
   AI-foto's        assets/ai — verschijnen random tussen slides, zonder tekst
   Kennis           KENNIS meerkeuze hieronder
   Extra momenten   { titel, tekst }   (verschijnen vlak voor de puzzel)
   Muziek ronde     LIEDJES hieronder, bestanden in assets/muziek/
   Achtergrond      MUZIEK_AAN + music: true/false of "naam.mp3"
*/

(function () {
  const pad = (n) => String(n).padStart(2, "0");

  const teams = [
    { id: "t1", names: ["Jolien", "Lisette", "Arno", "Laurens"], color: "#ff5a2a" },
    { id: "t2", names: ["Andreas", "Cara", "Alexandra", "Jonas"], color: "#79b8ff" },
  ];

  const themes = {
    ember: { ink: "#140e0b", text: "#f7f1e8", muted: "rgba(247,241,232,0.68)", line: "rgba(247,241,232,0.16)", g1: "#ff4d1c", g2: "#ffb15a", g3: "#6e1834", accent: "#ffb15a" },
    ocean: { ink: "#071018", text: "#eef5f8", muted: "rgba(238,245,248,0.7)", line: "rgba(238,245,248,0.16)", g1: "#2f6bff", g2: "#3ddecf", g3: "#12284a", accent: "#8ee7ff" },
    pulp: { ink: "#1a0c10", text: "#fff0f3", muted: "rgba(255,240,243,0.7)", line: "rgba(255,240,243,0.16)", g1: "#ff2f7b", g2: "#ff8a3d", g3: "#4a1230", accent: "#ffd0b0" },
    violet: { ink: "#0e0a16", text: "#f5f0ff", muted: "rgba(245,240,255,0.7)", line: "rgba(245,240,255,0.16)", g1: "#7b4dff", g2: "#ff4d9a", g3: "#241448", accent: "#d8c8ff" },
    acid: { ink: "#07110c", text: "#f3ffe8", muted: "rgba(243,255,232,0.7)", line: "rgba(243,255,232,0.16)", g1: "#c6ff4a", g2: "#14b89a", g3: "#10281c", accent: "#d6ff6b" },
    gold: { ink: "#14100a", text: "#fff6e4", muted: "rgba(255,246,228,0.7)", line: "rgba(255,246,228,0.16)", g1: "#f0b429", g2: "#ff7a3c", g3: "#3a2410", accent: "#ffd36a" },
    news: { ink: "#14080a", text: "#fff1f0", muted: "rgba(255,241,240,0.72)", line: "rgba(255,241,240,0.16)", g1: "#ff3b30", g2: "#ffb199", g3: "#3d1016", accent: "#ffb4a8" },
    pine: { ink: "#07110e", text: "#eef8f2", muted: "rgba(238,248,242,0.7)", line: "rgba(238,248,242,0.16)", g1: "#1fa971", g2: "#c6f25a", g3: "#0c2a22", accent: "#c6f25a" },
    paper: { ink: "#f4ecdf", text: "#1b140f", muted: "rgba(27,20,15,0.66)", line: "rgba(27,20,15,0.14)", g1: "#ffb088", g2: "#ffe08a", g3: "#f3b7c4", accent: "#c4551a", light: true },
  };

  // Zet op true om achtergrondmuziek weer aan te zetten.
  const MUZIEK_AAN = false;

  // Bestanden in assets/muziek/ — bv. "open.mp3". Lege lijst = zachte generated ambient.
  const MUZIEK = [
    "Dominic Fike - Babydoll (Lyrics).mp3",
    "Cameron Whitcomb - The Hard Way (Official Lyric Video).mp3",
    "Mackenzy Mackay - Looking Like That (Official Audio).mp3",
    "Temper City - Self Aware (Official Video).mp3",
  ];

  // Eerste fragment = meeste punten. Puntentelling blijft offline op score.html.
  const FRAGMENTEN = [
    { ms: 200, label: "0,2 s", punten: 5 },
    { ms: 500, label: "0,5 s", punten: 5 },
    { ms: 2000, label: "2 s", punten: 2 },
    { ms: 8000, label: "8 s", punten: 1 },
  ];

  // start slaat stille seconden aan het begin over, zodat 0,5 s echt muziek is.
  const TEAM1_LIEDJES = [
    { titel: "Under the Bridge", artiest: "Red Hot Chili Peppers", bestand: "Red Hot Chili Peppers - Under The Bridge [Official Music Video].mp3", start: 1.12 },
    { titel: "Don't Stop Believin'", artiest: "Journey", bestand: "Journey - Don't Stop Believin' (Lyrics).mp3", start: 0 },
    { titel: "All Star", artiest: "Smash Mouth", bestand: "Smash Mouth - All Star (Lyrics).mp3", start: 0.42 },
    { titel: "Undressed", artiest: "sombr", bestand: "sombr - undressed (Lyrics) i don't wanna get undressed for a new person.mp3", start: 0 },
    { titel: "Denk maar niet aan morgen", artiest: "Bazart", bestand: "BAZART - Denk Maar Niet Aan Morgen (lyric video).mp3", start: 0 },
    { titel: "Better Now", artiest: "Post Malone", bestand: "Post Malone - Better Now (Lyrics).mp3", start: 0 },
    { titel: "The Nights", artiest: "Avicii", bestand: "Avicii - The Nights (Lyrics) my father told me.mp3", start: 1.8 },
  ];

  const TEAM2_LIEDJES = [
    { titel: "Wonderwall", artiest: "Oasis", bestand: "Oasis - Wonderwall (Lyrics).mp3", start: 0.52 },
    { titel: "Under Pressure", artiest: "Queen & David Bowie", bestand: "David Bowie - Under Pressure【歌詞和訳 Japanese Lyrics Lyrics Video 日本語字幕】.mp3", start: 0.78 },
    { titel: "Dreams", artiest: "Fleetwood Mac", bestand: "Fleetwood Mac - Dreams (Lyrics).mp3", start: 0.42 },
    { titel: "The A Team", artiest: "Ed Sheeran", bestand: "Ed Sheeran - The A Team (Lyric Video).mp3", start: 0 },
    { titel: "Noodgeval", artiest: "Goldband", bestand: "Goldband - Noodgeval (LYRICS) from the Roosters trailer song.mp3", start: 0 },
    { titel: "God's Plan", artiest: "Drake", bestand: "Drake – God's Plan (Lyrics).mp3", start: 0 },
    { titel: "Pray for Me", artiest: "The Weeknd & Kendrick Lamar", bestand: "The Weeknd, Kendrick Lamar - Pray For Me (Lyrics).mp3", start: 0.76 },
  ];

  const GELUID = [
    "IMG_3660",
    "IMG_3662",
    "IMG_3664",
    "IMG_3665",
    "IMG_3670",
    "IMG_3671",
    "IMG_3678",
    "IMG_3680",
    "IMG_3682",
  ].map((name) => ({ bestand: `assets/geluid/mp4/${name}.mp4`, antwoord: "" }));
  GELUID[3].bestand += "?v=2";
  GELUID[8].bestand += "?v=2";

  const AI = [
    "assets/ai/9449e650-458e-4355-b8c4-05cab9e4acd8.png",
    "assets/ai/8041e41c-709f-4baa-955d-1916a5c5d3f6.png",
    "assets/ai/bb0cbcbe-1aa2-435b-93e7-0010ff46a2e7.png",
    "assets/ai/ab676bb6-eb38-418f-8945-54d0507e74a2.png",
  ];

  const KENNIS = [
    {
      vraag: "Welk land heeft de meeste buurlanden?",
      keuzes: ["China", "Rusland", "Brazilië", "Duitsland"],
      antwoord: "China",
    },
    {
      vraag: "Hoeveel sterren staan er op de vlag van de Europese Unie?",
      keuzes: ["12", "15", "27", "28"],
      antwoord: "12",
    },
    {
      vraag: "Welke planeet draait het snelst om haar as?",
      keuzes: ["Aarde", "Mars", "Jupiter", "Mercurius"],
      antwoord: "Jupiter",
    },
    {
      vraag: "In welk land staat de Machu Picchu?",
      keuzes: ["Chili", "Bolivia", "Peru", "Ecuador"],
      antwoord: "Peru",
    },
    {
      vraag: "Wat is de chemische formule van tafelzout?",
      keuzes: ["H2O", "CO2", "NaCl", "O2"],
      antwoord: "NaCl",
    },
    {
      vraag: "Welke Belgische stad heet ook wel de Metropool?",
      keuzes: ["Gent", "Antwerpen", "Brussel", "Luik"],
      antwoord: "Antwerpen",
    },
    {
      vraag: "Hoeveel tanden heeft een volwassen mens normaal?",
      keuzes: ["28", "30", "32", "36"],
      antwoord: "32",
    },
    {
      vraag: "Welke componist werd doof maar bleef componeren?",
      keuzes: ["Mozart", "Bach", "Beethoven", "Vivaldi"],
      antwoord: "Beethoven",
    },
  ];

  const EXTRA = [
    // { titel: "Snelle bonus", tekst: "…" },
  ];

  const DISCIPLINES = [
    { name: "Alpineskiën", also: ["alpineski"] },
    { name: "Biatlon", also: ["biathlon"] },
    { name: "Bobsleeën", also: ["bobslee", "bobsleigh"] },
    { name: "Curling" },
    { name: "Freestyleskiën", also: ["freestyleski"] },
    { name: "IJshockey", also: ["icehockey"] },
    { name: "Kunstschaatsen", also: ["kunstrijden"] },
    { name: "Langebaanschaatsen", also: ["langebaan"] },
    { name: "Langlaufen", also: ["langlauf"] },
    { name: "Noordse combinatie", also: ["noordsecombinatie"] },
    { name: "Rodelen", also: ["luge"] },
    { name: "Schansspringen", also: ["skispringen"] },
    { name: "Shorttrack" },
    { name: "Skeleton" },
    { name: "Skimountaineering", also: ["skibergbeklimmen"] },
    { name: "Snowboarden", also: ["snowboard"] },
    { name: "Artistiek zwemmen", also: ["synchroonzwemmen"] },
    { name: "Atletiek" },
    { name: "Badminton" },
    { name: "Baanwielrennen" },
    { name: "Basketbal", also: ["basketball"] },
    { name: "Beachvolleybal", also: ["beachvolley"] },
    { name: "BMX", also: ["bmxfreestyle", "bmxracing"] },
    { name: "Boogschieten", also: ["boogschutter"] },
    { name: "Boksen", also: ["boxing", "boks"] },
    { name: "Cricket" },
    { name: "Dressuur" },
    { name: "Eventing" },
    { name: "Gewichtheffen" },
    { name: "Golf" },
    { name: "Handbal", also: ["handball"] },
    { name: "Hockey", also: ["veldhockey"] },
    { name: "Honkbal", also: ["baseball"] },
    { name: "Judo" },
    { name: "Kanovaren", also: ["kano", "kajak"] },
    { name: "Kanoslalom" },
    { name: "Lacrosse" },
    { name: "Moderne vijfkamp", also: ["vijfkamp"] },
    { name: "Mountainbike" },
    { name: "Openwaterzwemmen", also: ["marathonzwemmen"] },
    { name: "Ritmische gymnastiek" },
    { name: "Paardensport", also: ["paardrijden"] },
    { name: "Roeien", also: ["kustroeien"] },
    { name: "Rugby", also: ["rugbysevens", "zevenrugby"] },
    { name: "Schaatsen" },
    { name: "Schermen", also: ["fencing"] },
    { name: "Schieten", also: ["schietsport"] },
    { name: "Schoonspringen" },
    { name: "Skiën", also: ["skien", "skiing"] },
    { name: "Skateboarden", also: ["skateboard"] },
    { name: "Softbal", also: ["softball"] },
    { name: "Sportklimmen", also: ["klimsport", "klimmen"] },
    { name: "Springen", also: ["springconcours"] },
    { name: "Squash" },
    { name: "Surfen", also: ["surfing"] },
    { name: "Tafeltennis", also: ["pingpong"] },
    { name: "Taekwondo" },
    { name: "Tennis" },
    { name: "Trampoline" },
    { name: "Triatlon", also: ["triathlon"] },
    { name: "Turnen", also: ["gymnastiek"] },
    { name: "Vlaggenvoetbal", also: ["flagfootball"] },
    { name: "Voetbal", also: ["soccer", "football"] },
    { name: "Volleybal", also: ["volleyball"] },
    { name: "Waterpolo" },
    { name: "Wielrennen", also: ["wielersport", "fietsen"] },
    { name: "Worstelen", also: ["wrestling"] },
    { name: "Zeilen", also: ["zeilsport"] },
    { name: "Zwemmen", also: ["zwemsport"] },
    { name: "3x3-basketbal", also: ["3x3"] },
  ];

  const FILMS = [
    { title: "Avengers: Endgame", year: "2019", gross: "2,94 mrd" },
    { title: "Avatar", year: "2009", gross: "2,92 mrd" },
    { title: "Spider-Man: Brand New Day", year: "2026", gross: "2,52 mrd" },
    { title: "Avatar: The Way of Water", year: "2022", gross: "2,33 mrd" },
    { title: "Ne Zha 2", year: "2025", gross: "2,27 mrd" },
    { title: "Titanic", year: "1997", gross: "2,26 mrd" },
    { title: "Star Wars: The Force Awakens", year: "2015", gross: "2,07 mrd" },
    { title: "Avengers: Infinity War", year: "2018", gross: "2,05 mrd" },
    { title: "Spider-Man: No Way Home", year: "2021", gross: "1,92 mrd" },
    { title: "Zootopia 2", year: "2025", gross: "1,87 mrd" },
  ];

  const REFLEX = [
    ["Hoofdstad van Australië?", "Canberra"],
    ["Hoeveel harten heeft een octopus?", "3"],
    ["Chemisch symbool van goud?", "Au"],
    ["Wie schilderde de Nachtwacht?", "Rembrandt"],
    ["Welke planeet staat het dichtst bij de zon?", "Mercurius"],
    ["Hoeveel nullen heeft een miljard?", "9"],
  ];

  const DICHTSTBIJ = [
    { vraag: "Hoeveel weegt een doorsnee stapelwolk?", antwoord: "500.000", eenheid: "kilo", extra: "Een typische cumulus. Ongeveer, niet tot op de gram." },
    { vraag: "Hoe ver staat de maan gemiddeld van de aarde?", antwoord: "384.400", eenheid: "kilometer", extra: "De afstand schommelt. Dit is het gemiddelde." },
    { vraag: "Hoe hoog is de Eiffeltoren, antenne meegerekend?", antwoord: "330", eenheid: "meter", extra: "Zonder antenne is ze lager." },
    { vraag: "In welk jaar vertrok de allereerste sms?", antwoord: "1992", eenheid: "", extra: "3 december 1992. De tekst was Merry Christmas." },
    { vraag: "Hoeveel gouden olympische medailles won Michael Phelps?", antwoord: "23", eenheid: "keer goud", extra: "28 medailles in totaal. De vraag is goud." },
    { vraag: "Hoeveel km² meet België?", antwoord: "30.689", eenheid: "km²", extra: "De totale oppervlakte van het land." },
  ];

  const SOLO = [
    {
      id: "burrito",
      title: "Burrito slapbattle",
      skill: "Vrolijke bij",
      blurb: "Ruzie los je op zonder handen.",
      trap: "Jullie kozen de vrolijke bij.",
      lead: "Twee spelers, twee burrito's. Loslaten is verliezen.",
      video: "assets/slap/battle.mp4?v=5",
    },
    {
      id: "worst",
      title: "Het worstje",
      skill: "Tafelmanieren",
      blurb: "Mes, vork, servet. Nooit met je handen.",
      trap: "Jullie kozen de keurige.",
      lead: "Vast rond de taille. Handen op de rug. Eet je een weg naar de knoop.",
      video: "assets/worstje/actie.mp4",
    },
    {
      id: "adem",
      title: "Eén adem",
      skill: "De fluisteraar",
      blurb: "Een kaarsje doof je zacht, van heel dichtbij.",
      trap: "Jullie kozen de fluisteraar.",
      lead: "Tien kaarsjes. Eén teug. Wie de meeste dooft, wint.",
      fine: "Haar uit het gezicht.",
      video: "assets/kaars/blazen.mp4?v=3",
    },
    {
      id: "toren",
      title: "Toren bouwen",
      skill: "Toren bouwen",
      blurb: "Hoe hoger, hoe beter.",
      trap: "Jullie kozen toren bouwen.",
      lead: "Bouw de hoogste toren. Wie het hoogst komt, wint.",
    },
  ];

  const TEAM = [
    {
      title: "Cola, ontmoet Mentos",
      boom: true,
      lead: "Om de beurt een Mentos in een fles.",
      fine: "Tot iemand per ongeluk de cola heeft. Die verliest.",
    },
    {
      title: "Wat is de echte",
      lead: "Cola proeven. Eén glas is echt. Wijs het aan.",
    },
    {
      title: "Wie heeft wat",
      lead: "Iedereen een glas. Bijna allemaal hetzelfde.",
      fine: "Zout of suiker in het water. Of water, en één vodka.",
    },
  ];

  const slides = [];
  const add = (slide) => slides.push(slide);

  add({
    layout: "poster",
    theme: "ember",
    transition: "bloom",
    round: "Open",
    kicker: "Vanavond",
    title: "Quiz",
    year: "2026",
    hosts: ["Romi", "Robin", "Thibaut"],
    music: "Dominic Fike - Babydoll (Lyrics).mp3",
  });

  add({
    layout: "teams",
    theme: "ember",
    round: "Open",
    kicker: "4 tegen 4",
    title: "Teams",
  });

  add({
    layout: "section",
    theme: "ocean",
    transition: "bloom",
    round: "1V1",
    kicker: "Ronde 01",
    title: "Eén tegen één",
    lead: "Vier duels, kies wijs.",
    watermark: "01",
  });

  add({
    layout: "lineup",
    theme: "ocean",
    round: "1V1",
    kicker: "Verdeel",
    title: "Wie neemt wat",
    categories: [
      { id: "sport", title: "Sport" },
      { id: "film", title: "Film" },
      { id: "aardrijkskunde", title: "Aardrijkskunde" },
      { id: "reflex", title: "Algemene kennis" },
    ],
  });

  add({
    layout: "question",
    theme: "ocean",
    round: "1V1",
    duel: "sport",
    kicker: "Sport",
    title: "Hoeveel olympische disciplines ken jij?",
    steps: [
      "Schat in hoeveel je er kent.",
      "De hoogste inschatting mag starten.",
      "Haal je het: 10 punten. Anders 5 voor de ander.",
    ],
  });

  add({
    layout: "recall",
    theme: "ocean",
    round: "1V1",
    duel: "sport",
    kicker: "Sport",
    title: "Tijd",
    items: DISCIPLINES,
    seconds: 60,
  });

  add({
    layout: "question",
    theme: "ocean",
    round: "1V1",
    duel: "film",
    confirm: true,
    swap: true,
    kicker: "Film",
    title: "De tien films die het meest opbrachten.",
    lead: "Wereldwijd. De kassa, niet kritiek.",
    listKind: "ranks",
    items: FILMS,
    footer: "Wereldwijde opbrengst in dollar, afgerond. Stand 25 oktober 2026.",
  });

  add({
    layout: "question",
    theme: "ocean",
    round: "1V1",
    duel: "aardrijkskunde",
    kicker: "Aardrijkskunde",
    title: "Buurlanden.",
    lead: "Starten met België. Om de beurt een buurland. Wie niets meer weet, verliest de ronde.",
  });

  add({
    layout: "question",
    theme: "ocean",
    round: "1V1",
    duel: "reflex",
    kicker: "Algemene kennis",
    title: "Pak het flesje.",
    lead: "Als je het weet, grijp je. Eerste hand, juist antwoord.",
  });

  REFLEX.forEach(([vraag, antwoord], i) => {
    add({
      layout: "question",
      theme: "ocean",
      round: "1V1",
      duel: "reflex",
      confirm: true,
      swap: true,
      kicker: `Algemene kennis · ${pad(i + 1)}`,
      title: vraag,
      number: antwoord,
    });
  });

  add({
    layout: "section",
    theme: "pulp",
    transition: "bloom",
    round: "Alleen",
    kicker: "Ronde 02",
    title: "Alleen",
    lead: "Vier opdrachten. Eén persoon per team.",
    watermark: "02",
  });

  add({
    layout: "lineup",
    theme: "pulp",
    round: "Alleen",
    kicker: "Verdeel",
    title: "Wie doet het",
    lead: "Eén persoon per team. Die namen staan daarna op de opdracht.",
    categories: SOLO.map((item) => ({ id: item.id, title: item.skill })),
  });

  SOLO.forEach((item, i) => {
    add({
      layout: "question",
      theme: "pulp",
      round: "Alleen",
      duel: item.id,
      trap: item.trap,
      kicker: `Alleen · ${pad(i + 1)}`,
      title: item.title,
      lead: item.lead || "",
      fine: item.fine || "",
      src: item.src || "",
      video: item.video || "",
      watermark: pad(i + 1),
    });
  });

  add({
    layout: "section",
    theme: "pulp",
    transition: "bloom",
    round: "Samen",
    kicker: "Ronde 03",
    title: "Samen",
    lead: "Drie opdrachten. Het hele team.",
    watermark: "03",
  });

  TEAM.forEach((item, i) => {
    add({
      layout: "question",
      theme: "pulp",
      round: "Samen",
      kicker: `Samen · ${pad(i + 1)}`,
      title: item.title,
      boom: Boolean(item.boom),
      watermark: pad(i + 1),
    });
  });

  add({
    layout: "section",
    theme: "violet",
    transition: "bloom",
    round: "Geluid",
    kicker: "Ronde 04",
    title: "Geluiden",
    lead: "Eerst horen. Daarna pas zien.",
    watermark: "04",
  });

  GELUID.forEach((item, i) => {
    add({
      layout: "listen",
      theme: "violet",
      round: "Geluid",
      confirm: true,
      kicker: "",
      title: `Geluid ${pad(i + 1)}`,
      src: item.bestand,
    });
    add({
      layout: "proof",
      theme: "violet",
      round: "Geluid",
      title: `Geluid ${pad(i + 1)}`,
      src: item.bestand,
    });
  });

  add({
    layout: "section",
    theme: "acid",
    transition: "bloom",
    round: "Kennis",
    kicker: "Ronde 05",
    title: "Kennis",
    lead: "Meerkeuze. Eén juist antwoord.",
    watermark: "05",
  });

  KENNIS.forEach((item, i) => {
    add({
      layout: "question",
      theme: "acid",
      round: "Kennis",
      confirm: true,
      swap: true,
      kicker: `Kennis · ${pad(i + 1)}`,
      title: item.vraag,
      choices: item.keuzes,
      number: item.antwoord,
    });
  });

  add({
    layout: "section",
    theme: "gold",
    transition: "bloom",
    round: "Dichtstbij",
    kicker: "Ronde 06",
    title: "Dichtstbij",
    lead: "Niet weten. Raden. Het dichtste cijfer wint.",
    watermark: "06",
  });

  add({
    layout: "question",
    theme: "gold",
    round: "Dichtstbij",
    kicker: "De regel",
    title: "Schrijf één getal.",
    lead: "Dichtst bij het antwoord wint.",
  });

  DICHTSTBIJ.forEach((item, i) => {
    add({
      layout: "question",
      theme: "gold",
      round: "Dichtstbij",
      kicker: `Dichtstbij · ${pad(i + 1)}`,
      title: item.vraag,
      lead: "",
      confirm: true,
      swap: true,
      number: item.antwoord,
      unit: item.eenheid,
      extra: item.extra,
    });
  });

  add({
    layout: "section",
    theme: "news",
    transition: "bloom",
    round: "Muziek",
    kicker: "Ronde 07",
    title: "Muziek",
    lead: "Om de beurt. Korte snipper. Welk nummer is het?",
    watermark: "07",
  });

  const liedjes = [];
  for (let n = 0; n < Math.max(TEAM1_LIEDJES.length, TEAM2_LIEDJES.length); n += 1) {
    if (TEAM1_LIEDJES[n]) liedjes.push({ ...TEAM1_LIEDJES[n], team: 0, beurt: n + 1 });
    if (TEAM2_LIEDJES[n]) liedjes.push({ ...TEAM2_LIEDJES[n], team: 1, beurt: n + 1 });
  }

  liedjes.forEach((lied) => {
    add({
      layout: "snippet",
      theme: "news",
      round: "Muziek",
      confirm: true,
      swap: true,
      kicker: `Team ${lied.team + 1} · ${pad(lied.beurt)}`,
      title: "Welk nummer?",
      number: lied.titel,
      unit: lied.artiest,
      team: lied.team,
      clips: FRAGMENTEN,
      start: lied.start || 0,
      src: `assets/muziek/${lied.bestand}`,
    });
  });

  EXTRA.forEach((item) => {
    add({
      layout: "question",
      theme: "gold",
      transition: "bloom",
      round: "Tussendoor",
      kicker: "Tussendoor",
      title: item.titel,
      lead: item.tekst || "",
      music: true,
    });
  });

  add({
    layout: "finale",
    theme: "paper",
    transition: "bloom",
    round: "Einde",
    kicker: "Einde",
    title: "Dat was hem.",
    lead: "Tot de volgende.",
    music: true,
  });

  const fotoPool = AI.slice();
  for (let i = fotoPool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [fotoPool[i], fotoPool[j]] = [fotoPool[j], fotoPool[i]];
  }
  fotoPool.forEach((src) => {
    const min = 3;
    const max = Math.max(min, slides.length - 1);
    const at = min + Math.floor(Math.random() * (max - min));
    slides.splice(at, 0, {
      layout: "photo",
      theme: "acid",
      bare: true,
      src,
      music: true,
    });
  });

  const musicLayouts = new Set(["poster", "teams", "section", "lineup", "photo", "finale"]);
  slides.forEach((slide) => {
    if (slide.music == null) slide.music = musicLayouts.has(slide.layout);
  });

  window.QUIZ = {
    teams,
    themes,
    slides,
    musicOn: MUZIEK_AAN,
    music: MUZIEK.map((name) => (String(name).includes("/") ? String(name) : `assets/muziek/${name}`)),
  };
})();
