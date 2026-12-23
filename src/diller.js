/* ODAK: Fransızca, Almanca, İtalyanca, Çince, Japonca, Rusça ve Hintçe dil paketleri.
   Her paket öğrencinin ifadesini kendi dilinin kurallarıyla sadeleştirir; soru, öneri, suçlama, empati gibi kalıpları tanır.
   Sözlük kalıpları doğal yazımla girilir ve yüklenirken paketin sadeleştirme kuralıyla aynı biçime indirilir.
   Ayrıca sentetik öğrenci cümleleri, varsayılan karakter tepkileri ve kriz ifadeleri (on dil) burada tanımlanır. */
globalThis.VS = globalThis.VS || {};
{
const VS = globalThis.VS;
const PAKET = VS.DIL_PAKET;
const katla = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
/* Soru işaretiyle biten bölümler (sadeleştirilmiş) */
const soruParcalari = (m, P) => (String(m).match(/[^.!?;。！？；\n]+[?？]/g) || []).map(x => P.norm(x.replace(/[?？]+$/, ''))).filter(Boolean);
const cumleler = m => (String(m).match(/[^.!?;。！？；।\n]+[.!?;。！？；।\n]*/g) || []);
const sayIsaret = m => (String(m).match(/[?？]/g) || []).length;
const onceki = (nn, i, k) => nn.slice(0, i).trim().split(/\s+/).slice(-k);
const sonraki = (nn, i, p, k) => nn.slice(i + 1 + p.length).trim().split(/[.!?,;]/)[0].split(/\s+/).slice(0, k);

/* ---------------- Fransızca ---------------- */
const L_FR = {
  selam: ['bonjour', 'bonsoir', 'salut', 'enchanté', 'enchantée', 'ravi de vous rencontrer', 'ravie de vous rencontrer', 'je m’appelle', 'mon nom est', 'je suis le docteur', 'je suis la docteure',
    'je suis votre', 'je me présente', 'bienvenue'],
  gizlilik: ['confidentiel', 'confidentielle', 'confidentialité', 'reste entre nous', 'restera entre nous', 'entre nous', 'je ne le dirai à personne', 'je ne dirai rien à personne', 'personne ne le saura',
    'secret professionnel', 'vous êtes en sécurité', 'tu es en sécurité', 'ici vous êtes en sécurité', 'ne vous inquiétez pas', 'ne t’inquiète pas', 'je ne suis pas là pour juger', 'je ne suis pas là pour vous juger',
    'je ne suis pas là pour te juger', 'sans jugement', 'il ne s’agit pas de blâmer', 'je ne cherche pas de coupable', 'pas pour chercher un coupable'],
  izin: ['puis-je vous demander', 'puis-je te demander', 'est-ce que je peux vous demander', 'est-ce que je peux te demander', 'je peux vous poser', 'je peux te poser', 'puis-je vous poser', 'me permettez-vous',
    'vous permettez', 'tu permets', 'avec votre permission', 'avec votre accord', 'avec ton accord', 'cela vous dérange si', 'ça vous dérange si', 'ça te dérange si', 'est-ce un bon moment', 'avez-vous un moment',
    'as-tu un moment', 'auriez-vous un moment', 'pouvons-nous parler', 'pourrions-nous parler', 'on peut parler', 'est-ce que nous pouvons parler'],
  acikTam: ['pourquoi', 'comment', 'que', 'quoi'],
  acikIfade: ['racontez-moi', 'raconte-moi', 'parlez-moi', 'parle-moi', 'pouvez-vous me dire', 'pourriez-vous me dire', 'peux-tu me dire', 'pourrais-tu me dire', 'pouvez-vous me raconter',
    'pourriez-vous me raconter', 'peux-tu me raconter', 'pouvez-vous me parler', 'pourriez-vous me parler', 'peux-tu me parler', 'pouvez-vous m’en parler', 'peux-tu m’en parler', 'pouvez-vous m’en dire',
    'peux-tu m’en dire', 'pouvez-vous m’expliquer', 'pourriez-vous m’expliquer', 'peux-tu m’expliquer', 'expliquez-moi', 'explique-moi', 'décrivez', 'décris-moi', 'qu’est-ce qui s’est passé',
    'que s’est-il passé', 'qu’est-ce qui se passe', 'que se passe-t-il', 'qu’en pensez-vous', 'qu’en penses-tu', 'qu’est-ce que vous ressentez', 'que ressentez-vous', 'comment vous sentez-vous',
    'comment te sens-tu', 'comment vous vous sentez', 'comment tu te sens', 'comment ça va', 'comment allez-vous', 'comment vas-tu', 'comment ça s’est passé', 'qu’est-ce qui vous inquiète',
    'qu’est-ce qui vous préoccupe', 'qu’est-ce qui t’inquiète', 'quoi d’autre', 'de quelle manière', 'dites-m’en plus', 'dis-m’en plus', 'aidez-moi à comprendre', 'aide-moi à comprendre',
    'j’aimerais comprendre', 'j’aimerais savoir', 'je me demande'],
  kapaliTam: ['quand', 'où', 'qui', 'quel', 'quelle', 'quels', 'quelles', 'combien', 'lequel', 'laquelle'],
  kapaliIfade: ['à quelle heure', 'depuis quand', 'depuis combien de temps', 'combien de temps', 'combien de fois', 'quel âge', 'comment vous appelez-vous', 'comment tu t’appelles'],
  empati: ['je comprends', 'je vous comprends', 'je te comprends', 'je peux comprendre', 'je vous entends', 'je t’entends', 'ça a l’air', 'cela a l’air', 'vous semblez', 'tu sembles', 'on dirait que',
    'ça doit être', 'cela doit être', 'ça a dû être', 'cela a dû être', 'doit être difficile', 'doit être dur', 'ce n’est pas facile', 'c’est difficile', 'c’est dur', 'pas évident', 'autrement dit',
    'vous voulez dire que', 'vous vous sentez', 'tu te sens', 'j’imagine', 'je peux imaginer', 'c’est compréhensible', 'c’est normal de', 'ça se comprend', 'je suis désolé', 'je suis désolée',
    'désolé d’apprendre', 'beaucoup à porter', 'épuisant', 'éprouvant', 'frustrant', 'stressant', 'accablant', 'j’ai l’impression que', 'vous avez traversé', 'tu as traversé'],
  duygu: ['triste', 'en colère', 'fâché', 'fâchée', 'contrarié', 'contrariée', 'inquiet', 'inquiète', 'anxieux', 'anxieuse', 'angoissé', 'angoissée', 'nerveux', 'nerveuse', 'fatigué', 'fatiguée', 'épuisé',
    'épuisée', 'effrayé', 'effrayée', 'frustré', 'frustrée', 'débordé', 'débordée', 'stressé', 'stressée', 'impuissant', 'impuissante', 'blessé', 'blessée', 'déçu', 'déçue', 'mal à l’aise'],
  onay: ['merci pour', 'merci de', 'merci beaucoup', 'merci', 'je vous remercie', 'je te remercie', 'j’apprécie', 'bravo', 'bien joué', 'très bien', 'c’est courageux', 'courageux', 'courageuse',
    'vous avez bien fait', 'tu as bien fait', 'vous faites de votre mieux', 'tu fais de ton mieux', 'ce n’est pas votre faute', 'ce n’est pas ta faute', 'c’est très important', 'c’est important', 'précieux',
    'bonne remarque', 'bonne question'],
  ozet: ['pour résumer', 'en résumé', 'si je résume', 'je résume', 'pour récapituler', 'récapitulons', 'si je comprends bien', 'laissez-moi résumer', 'laisse-moi résumer', 'voyons si j’ai bien compris',
    'si j’ai bien compris', 'jusqu’ici vous m’avez dit', 'jusqu’ici tu m’as dit', 'ce que j’entends, c’est', 'en somme'],
  yargi: ['votre faute', 'ta faute', 'c’est de votre faute', 'c’est de ta faute', 'irresponsable', 'paresseux', 'paresseuse', 'négligent', 'négligente', 'ridicule', 'n’importe quoi', 'des excuses',
    'une excuse', 'inacceptable', 'comment avez-vous pu', 'comment as-tu pu', 'vous devriez avoir honte', 'tu devrais avoir honte', 'quelle honte', 'égoïste', 'stupide', 'idiot', 'idiote', 'vous avez tort',
    'tu as tort', 'vous avez mal fait', 'tu as mal fait', 'vous exagérez', 'tu exagères', 'arrêtez de vous plaindre', 'arrête de te plaindre', 'vous auriez dû savoir', 'tu aurais dû savoir',
    'à quoi pensiez-vous', 'à quoi pensais-tu', 'pas professionnel', 'incompétent', 'incompétente', 'lamentable', 'pathétique'],
  tavsiye: ['je vous conseille', 'je te conseille', 'mon conseil', 'je vous recommande', 'je te recommande', 'je vous suggère', 'je te suggère', 'le mieux est', 'le mieux, c’est', 'ce que vous devez faire',
    'ce que tu dois faire', 'à votre place', 'à ta place', 'si j’étais vous', 'si j’étais toi'],
  kapanis: ['au revoir', 'à bientôt', 'à la prochaine', 'à plus tard', 'bonne journée', 'bonne soirée', 'bonne fin de journée', 'prenez soin de vous', 'prends soin de toi', 'merci pour votre temps',
    'merci de votre temps', 'merci d’être venu', 'merci d’être venue', 'la prochaine séance', 'la prochaine fois', 'notre prochain rendez-vous', 'la semaine prochaine', 'c’est tout pour aujourd’hui',
    'ce sera tout pour aujourd’hui', 'pour aujourd’hui', 'on se revoit', 'nous nous reverrons', 'bon week-end'],
  /* Konuşma durumu sözlükleri (takip, razi, ret, isbirligi, destek, duyguSor, oneri, genelAd) */
  baska: ['autre chose', 'quelque chose à ajouter', 'quelque chose d’autre', 'rien d’autre', 'à ajouter'],
  takip: ['c’est-à-dire', 'comment ça', 'qu’est-ce que vous voulez dire', 'que voulez-vous dire', 'qu’est-ce que tu veux dire', 'dans quel sens', 'de quelle manière', 'par exemple', 'comme quoi',
    'quel genre de', 'quelles choses', 'lesquelles', 'dites-m’en plus', 'dis-m’en plus', 'racontez-moi', 'raconte-moi', 'continuez', 'et ensuite', 'et après', 'quoi d’autre', 'pourquoi', 'pourquoi ça',
    'comment', 'qui', 'quand', 'vraiment', 'ah bon', 'expliquez', 'explique', 'plus de détails'],
  razi: ['d’accord', 'bien sûr', 'allez-y', 'vas-y', 'je vous écoute', 'je t’écoute', 'dites-moi', 'dis-moi', 'je vous le promets', 'je te le promets', 'promis', 'je ne dirai rien',
    'vous pouvez me faire confiance', 'tu peux me faire confiance', 'oui', 'entendu', 'ok', 'ne vous inquiétez pas', 'ne t’inquiète pas'],
  ret: ['pas besoin', 'ce n’est pas nécessaire', 'laissez tomber', 'laisse tomber', 'pas maintenant', 'non merci', 'je ne veux pas'],
  isbirligi: ['que pensez-vous que', 'qu’est-ce que tu penses qu', 'que nous devrions faire', 'qu’on devrait faire', 'qu’en pensez-vous', 'qu’en penses-tu', 'à votre avis', 'à ton avis', 'votre avis', 'ton avis', 'que devrions-nous', 'qu’est-ce qu’on fait', 'que faire', 'que proposez-vous',
    'que proposes-tu', 'que feriez-vous', 'que ferais-tu', 'comment voyez-vous', 'comment vois-tu', 'décider ensemble', 'que pouvons-nous faire'],
  destek: ['je peux vous aider', 'je peux t’aider', 'je veux vous aider', 'je veux t’aider', 'je vais vous aider', 'je vais t’aider', 'nous pouvons vous aider', 'on peut vous aider',
    'je peux vous soutenir', 'je peux te soutenir', 'je suis là pour vous', 'je suis là pour toi', 'vous n’êtes pas seul', 'vous n’êtes pas seule', 'tu n’es pas seul', 'tu n’es pas seule',
    'on va trouver une solution', 'trouver une solution ensemble', 'quelqu’un qui peut vous aider', 'vous orienter vers', 't’orienter vers', 'je ferai de mon mieux'],
  gelisSor: ['qu’est-ce qui vous amène', 'qu’est-ce qui t’amène', 'ce qui vous amène', 'qu’est-ce qui vous a amené', 'pourquoi êtes-vous venu', 'pourquoi venez-vous', 'pourquoi es-tu venu', 'motif de votre visite', 'motif de votre consultation',
    'motif de la consultation', 'quel est le problème', 'quel est votre problème', 'qu’est-ce qui ne va pas', 'qu’est-ce qui vous arrive', 'qu’est-ce qui t’arrive', 'que vous arrive-t-il', 'de quoi souhaitez-vous parler', 'de quoi voulez-vous parler',
    'de quoi aimeriez-vous parler', 'de quoi aimerais-tu parler'],
  gelisAc: ['comment puis-je vous aider', 'comment puis-je t’aider', 'comment je peux vous aider', 'en quoi puis-je vous aider', 'en quoi puis-je t’aider', 'que puis-je faire pour vous', 'que puis-je faire pour toi', 'je vous écoute', 'je t’écoute', 'qu’est-ce qui s’est passé', 'que s’est-il passé', 'qu’est-ce qui se passe', 'que se passe-t-il'],
  kaygiSor: ['qui vous inquiète', 'qui t’inquiète', 'qui vous préoccupe', 'qui te préoccupe', 'qui vous fait peur', 'qui te fait peur', 'qui vous angoisse', 'qui t’angoisse', 'de quoi avez-vous peur', 'de quoi as-tu peur',
    'que craignez-vous', 'votre plus grande crainte', 'votre plus grande inquiétude', 'votre principale inquiétude'],
  duyguSor: ['comment vous sentez-vous', 'comment te sens-tu', 'comment tu te sens', 'que ressentez-vous', 'que ressens-tu', 'comment le vivez-vous', 'comment tu le vis', 'comment ça vous affecte',
    'comment allez-vous', 'comment vas-tu', 'vous allez bien', 'tu vas bien'],
  oneri: ['et si on', 'et si nous', 'voulez-vous que', 'veux-tu que', 'vous voulez que', 'tu veux que', 'pourrions-nous', 'on pourrait', 'ça vous dirait', 'ça te dirait', 'que diriez-vous',
    'devrions-nous'],
  genelAd: ['chose', 'choses', 'quelque chose', 'ça', 'cela', 'ceci', 'situation', 'sujet', 'vous', 'tu', 'me', 'moi', 'le', 'la', 'les', 'de', 'des', 'est', 'et', 'alors', 'donc', 'bon', 'ah', 'oh']
};
const FR_INV = /^(n )?(avez|etes|pouvez|voulez|savez|prenez|faites|allez|sentez|dormez|mangez|buvez|fumez|travaillez|habitez|vivez|pensez|croyez|aimez|souhaitez|connaissez|comprenez|venez|as|es|peux|veux|sais|prends|fais|vas|sens|dors|manges|bois|fumes|travailles|habites|vis|penses|crois|aimes|connais|comprends|viens|est|a|sont|ont|peut|veut|sait|fait|va|vient|y a) (vous|tu|il|elle|ils|elles|on|t il|t elle|t on)\b/;
const FR_ZAMIR = '((m|t|l|lui|leur|nous|vous|me|te|le|la|les|y|en|se|s) )?';
PAKET.fr = {
  L: L_FR,
  norm: t => katla(String(t || '').toLocaleLowerCase('fr-FR').replace(/œ/g, 'oe').replace(/æ/g, 'ae')).replace(/[’‘'`´ʼ\-]/g, ' ').replace(/[^a-z0-9?\s]/g, ' ').replace(/\s+/g, ' ').trim(),
  isaret: sayIsaret,
  evetHayir: (tk, n, m) => cumleler(m).filter(x => { const c = PAKET.fr.norm(x.replace(/[.!?;\n]+$/, '')); return /^est ce que /.test(c) || FR_INV.test(c); }).length,
  kapali: (tk, n, bas, isaret, m) => L_FR.kapaliIfade.find(bas) || (() => {
    const parca = isaret > 0 ? soruParcalari(m, PAKET.fr) : (/^(quand|ou|qui|quel|quelle|quels|quelles|combien|lequel|laquelle) /.test(n) ? [n] : []);
    for (const c of parca) { const w = c.split(' '); const x = w.slice(0, 3).concat(w.slice(-1)).find(y => L_FR.kapaliTam.includes(y)); if (x) return x; }
    return null;
  })(),
  acik: (tk, n, bas, isaret, kapali, m) => {
    const ifade = L_FR.acikIfade.find(bas);
    if (ifade) return ifade;
    const parca = isaret > 0 ? soruParcalari(m, PAKET.fr) : (/^(pourquoi|comment|que|qu est ce|quoi) /.test(n) ? [n] : []);
    for (const c of parca) {
      const w = c.split(' ');
      const i = w.slice(0, 3).findIndex(x => x === 'pourquoi' || x === 'comment');
      if (i >= 0) {
        const x = w[i], s = w[i + 1] || '';
        if (x === 'pourquoi' && ['ne', 'n', 'pas'].includes(s)) continue;
        if (x === 'comment' && /appel/.test(c)) continue;
        return x;
      }
      if (/^qu est ce (que|qui|qu)\b/.test(c)) return 'qu’est-ce que';
      if (/^(que|qu) /.test(c)) return 'que';
      const son = w[w.length - 1];
      if (son === 'quoi' || son === 'comment') return son;
    }
    return null;
  },
  suclayici: (tk, n) => new RegExp('\\bpourquoi (est ce que )?(vous|tu|il|elle|ils|elles|on) (ne |n )' + FR_ZAMIR + '\\S+( \\S+)? (pas|jamais|rien|plus)\\b').test(n)
    || new RegExp('\\bpourquoi (ne |n )' + FR_ZAMIR + '\\S+ (vous|tu|il|elle|ils|elles|on) (pas|jamais|rien|plus)\\b').test(n)
    || /\bcomment (avez vous|as tu|vous avez|tu as) (pu|ose)\b/.test(n),
  tavsiye: (tk, n) => {
    const m = n.match(/\b(vous devriez|tu devrais|vous feriez mieux|tu ferais mieux|il faut que vous|il faut que tu|il faudrait que vous|il faudrait que tu|pourquoi ne pas)\b/)
      || n.match(/\b(vous devez|tu dois)(?! (etre|avoir)\b) \S+/);
    return m ? m[0] : '';
  },
  /* "Ces douleurs ont dû vous épuiser.", "Cela vous pèse beaucoup." yansıtma; "Vous auriez dû venir plus tôt." sitemdir */
  empati: (tk, n, soru) => { const m = n.match(/\b(?:a|ont|avez|as) du (?:vous |te |t )?(?:etre (?:tres |si |vraiment )?(?:dur|difficile|eprouvant|penible|fatigant|stressant|angoissant|douloureux|long|lourd|epuis|fatigue|inquiet|inquiete)\w*|faire (?:tres |si |vraiment )?(?:peur|mal)|avoir (?:tres |si |vraiment )?(?:peur|mal)|souffrir|\w*(?:epuis|fatigu|inquiet|angoiss|effray|boulevers|touch|bless|pes|stress|choqu|affect|eprouv|decourag|secou)\w*)/)
    || n.match(/\bdoi(?:t|vent) (?:beaucoup |vraiment )?(?:vous |te |t )(?:peser|inquieter|angoisser|fatiguer|epuiser|stresser|toucher|user|faire peur|faire mal)\b/) || n.match(/\bpas etonnant que (?:vous|tu)\b/)
    || (!soru && n.match(/\b(?:vous|te|t) (?:pese|inquiete|angoisse|fatigue|epuise|tracasse|bouleverse|stresse|fait peur|fait mal)(?:nt)?\b/)); return m ? m[0] : ''; },
  sitem: (tk, n) => { const m = n.match(/\b(?:vous auriez|tu aurais) (?:vraiment )?du (?!etre)\w+/) || n.match(/\bil (?:aurait fallu|fallait) (?:que vous|que tu|me|nous|venir|le|la)\b/); return m ? m[0] : ''; },
  kendini: (tk, n) => /\b(je suis|je m appelle|mon nom)\b/.test(n),
  olumsuz: (nn, i) => onceki(nn, i, 3).some(w => ['ne', 'n', 'pas', 'jamais', 'non', 'aucun', 'aucune'].includes(w))
};

/* ---------------- Almanca ---------------- */
const L_DE = {
  selam: ['hallo', 'guten tag', 'guten morgen', 'guten abend', 'grüß gott', 'grüezi', 'servus', 'moin', 'herzlich willkommen', 'willkommen', 'freut mich', 'schön, sie kennenzulernen',
    'schön, dich kennenzulernen', 'mein name ist', 'ich heiße', 'ich bin dr', 'ich bin doktor', 'ich bin ihr', 'ich bin ihre', 'darf ich mich vorstellen', 'ich stelle mich kurz vor'],
  gizlilik: ['vertraulich', 'vertraulichkeit', 'bleibt unter uns', 'unter uns', 'schweigepflicht', 'ich werde es niemandem sagen', 'ich sage es niemandem', 'das erfährt niemand', 'niemand erfährt',
    'sie sind hier sicher', 'du bist hier sicher', 'hier sind sie sicher', 'keine sorge', 'machen sie sich keine sorgen', 'mach dir keine sorgen', 'ich bin nicht hier, um zu urteilen',
    'ich verurteile sie nicht', 'ich verurteile dich nicht', 'ohne zu urteilen', 'es geht nicht um schuld', 'ich suche keinen schuldigen', 'keine schuldzuweisung'],
  izin: ['darf ich sie fragen', 'darf ich dich fragen', 'darf ich sie etwas fragen', 'darf ich dich etwas fragen', 'kann ich sie etwas fragen', 'darf ich ihnen', 'darf ich dir', 'kann ich sie fragen', 'kann ich dich fragen', 'könnte ich sie fragen', 'dürfte ich sie fragen', 'wäre es in ordnung',
    'ist es in ordnung, wenn', 'ist es ok, wenn', 'stört es sie, wenn', 'stört es dich, wenn', 'macht es ihnen etwas aus', 'mit ihrer erlaubnis', 'mit deiner erlaubnis', 'haben sie einen moment',
    'hast du einen moment', 'haben sie kurz zeit', 'hast du kurz zeit', 'können wir reden', 'können wir sprechen', 'können wir kurz sprechen', 'können wir kurz reden', 'könnten wir reden',
    'könnten wir sprechen', 'passt es ihnen gerade', 'passt es gerade'],
  acikTam: ['warum', 'wieso', 'weshalb', 'wie', 'was'],
  acikIfade: ['erzählen sie', 'erzähl mir', 'erzähl mal', 'beschreiben sie', 'beschreib mir', 'erklären sie', 'erklär mir', 'was ist passiert', 'was ist geschehen', 'was ist los', 'was denken sie',
    'was denkst du', 'was meinen sie', 'was meinst du', 'wie fühlen sie sich', 'wie fühlst du dich', 'wie geht es ihnen', 'wie geht es dir', 'wie geht’s', 'wie war das', 'wie ist es für sie',
    'wie erleben sie', 'was beschäftigt sie', 'was beschäftigt dich', 'was macht ihnen sorgen', 'was macht dir sorgen', 'was bedrückt sie', 'was noch', 'inwiefern', 'auf welche weise',
    'helfen sie mir zu verstehen', 'ich möchte verstehen', 'ich würde gern verstehen', 'ich würde gerne wissen', 'mich würde interessieren'],
  kapaliTam: ['wann', 'wo', 'wer', 'wen', 'wem', 'wessen', 'welche', 'welcher', 'welches', 'welchen', 'welchem', 'wohin', 'woher'],
  kapaliIfade: ['wie viel', 'wie viele', 'wieviel', 'wieviele', 'wie lange', 'wie oft', 'wie alt', 'wie weit', 'um wie viel uhr', 'seit wann', 'wie spät', 'wie heißen sie', 'wie heißt du', 'wie ist ihr name'],
  empati: ['ich verstehe', 'ich kann verstehen', 'ich kann mir vorstellen', 'das kann ich mir vorstellen', 'das klingt', 'es klingt', 'klingt nach', 'klingt sehr', 'das muss schwer sein', 'muss schwer',
    'muss hart', 'muss schlimm', 'muss sehr schwer', 'muss wirklich schwer', 'muss sehr belastend', 'das war bestimmt', 'das ist sicher schwer', 'das ist schwer', 'das ist nicht leicht', 'nicht einfach', 'nicht leicht', 'sie fühlen sich', 'du fühlst dich', 'sie wirken',
    'du wirkst', 'es scheint', 'mit anderen worten', 'wenn ich sie richtig verstehe', 'wenn ich dich richtig verstehe', 'verständlich', 'nachvollziehbar', 'das tut mir leid', 'es tut mir leid', 'tut mir leid',
    'ich höre ihnen zu', 'ich höre dir zu', 'belastend', 'anstrengend', 'erschöpfend', 'frustrierend', 'überwältigend', 'stressig', 'sie haben viel durchgemacht', 'du hast viel durchgemacht',
    'ich habe den eindruck'],
  duygu: ['traurig', 'wütend', 'verärgert', 'ärgerlich', 'besorgt', 'ängstlich', 'nervös', 'müde', 'erschöpft', 'verängstigt', 'angst', 'frustriert', 'überfordert', 'gestresst', 'hilflos', 'verletzt',
    'einsam', 'beschämt', 'enttäuscht', 'verwirrt', 'unruhig'],
  onay: ['danke für', 'danke, dass', 'vielen dank', 'danke schön', 'danke', 'ich danke ihnen', 'ich danke dir', 'ich schätze', 'gut gemacht', 'sehr gut', 'das war mutig', 'mutig', 'sie haben das richtige getan',
    'du hast das richtige getan', 'sie geben ihr bestes', 'du gibst dein bestes', 'nicht ihre schuld', 'nicht deine schuld', 'das ist wichtig', 'sehr wichtig', 'wertvoll', 'guter punkt', 'gute frage'],
  ozet: ['zusammenfassend', 'um zusammenzufassen', 'kurz zusammengefasst', 'lassen sie mich zusammenfassen', 'lass mich zusammenfassen', 'ich fasse zusammen', 'wenn ich zusammenfasse',
    'mal sehen, ob ich das richtig verstanden habe', 'habe ich das richtig verstanden', 'hab ich das richtig verstanden', 'wenn ich sie richtig verstehe', 'wenn ich dich richtig verstehe', 'bisher haben sie',
    'bisher hast du', 'was ich höre, ist', 'fassen wir zusammen'],
  yargi: ['ihre schuld', 'deine schuld', 'selbst schuld', 'sie sind schuld', 'du bist schuld', 'verantwortungslos', 'faul', 'nachlässig', 'leichtsinnig', 'fahrlässig', 'lächerlich', 'unsinn', 'quatsch',
    'ausreden', 'ausrede', 'inakzeptabel', 'unakzeptabel', 'wie konnten sie', 'wie konntest du', 'sie sollten sich schämen', 'du solltest dich schämen', 'schämen sie sich', 'egoistisch', 'dumm', 'blöd',
    'sie liegen falsch', 'du liegst falsch', 'sie haben es vermasselt', 'du hast es vermasselt', 'sie übertreiben', 'du übertreibst', 'hören sie auf zu jammern', 'hör auf zu jammern', 'jammern',
    'das hätten sie wissen müssen', 'das hättest du wissen müssen', 'was haben sie sich dabei gedacht', 'was hast du dir dabei gedacht', 'unprofessionell', 'inkompetent', 'erbärmlich'],
  tavsiye: ['ich empfehle', 'ich würde empfehlen', 'ich rate ihnen', 'ich rate dir', 'mein rat', 'mein tipp', 'ich schlage vor', 'am besten', 'das beste ist', 'was sie tun müssen', 'was du tun musst',
    'an ihrer stelle', 'an deiner stelle', 'wenn ich sie wäre', 'wenn ich du wäre'],
  kapanis: ['auf wiedersehen', 'tschüss', 'bis bald', 'bis zum nächsten mal', 'bis später', 'bis dann', 'alles gute', 'machen sie es gut', 'mach’s gut', 'passen sie auf sich auf', 'pass auf dich auf',
    'danke für ihre zeit', 'danke für deine zeit', 'danke, dass sie gekommen sind', 'danke, dass du gekommen bist', 'nächste sitzung', 'nächstes mal', 'nächste woche', 'unser nächster termin',
    'das war’s für heute', 'für heute', 'schönen tag', 'einen schönen tag', 'schönes wochenende', 'wir sehen uns'],
  baska: ['noch etwas', 'sonst noch', 'etwas hinzufügen', 'noch was', 'gibt es noch', 'etwas ergänzen'],
  takip: ['was meinen sie', 'was meinst du', 'wie meinen sie das', 'wie meinst du das', 'inwiefern', 'zum beispiel', 'wie zum beispiel', 'was für', 'welche dinge', 'erzählen sie mehr',
    'erzähl mehr', 'erzählen sie', 'erzähl', 'weiter', 'und dann', 'und danach', 'was noch', 'warum', 'wieso', 'weshalb', 'wie das', 'wer', 'wann', 'wirklich', 'echt', 'nämlich', 'erklären sie',
    'genauer'],
  razi: ['okay', 'in ordnung', 'natürlich', 'klar', 'na klar', 'sicher', 'sagen sie es mir', 'sag es mir', 'ich höre zu', 'ich verspreche es', 'versprochen', 'ich sage es niemandem',
    'sie können mir vertrauen', 'du kannst mir vertrauen', 'ja', 'gut', 'bitte', 'keine sorge', 'machen sie sich keine sorgen'],
  ret: ['nicht nötig', 'schon gut', 'lassen sie es', 'lass es', 'nicht jetzt', 'nein danke', 'ich möchte nicht'],
  isbirligi: ['was wir tun sollten', 'was wir machen sollten', 'was sollten wir tun', 'was denken sie', 'was denkst du', 'was sollen wir', 'was sollten wir', 'was können wir tun', 'was würden sie vorschlagen', 'was schlagen sie vor', 'was schlägst du vor',
    'was würden sie tun', 'was würdest du tun', 'wie sehen sie das', 'wie siehst du das', 'ihre meinung', 'deine meinung', 'ihrer meinung nach', 'gemeinsam entscheiden', 'zusammen überlegen'],
  destek: ['ihnen dabei helfen', 'dir dabei helfen', 'ihnen damit helfen', 'dir damit helfen', 'ich kann ihnen helfen', 'ich kann dir helfen', 'ich möchte ihnen helfen', 'ich möchte dir helfen', 'ich helfe ihnen', 'ich helfe dir', 'wir können ihnen helfen', 'wir können dir helfen',
    'ich kann sie unterstützen', 'ich kann dich unterstützen', 'ich bin für sie da', 'ich bin für dich da', 'sie sind nicht allein', 'du bist nicht allein', 'wir finden eine lösung',
    'gemeinsam eine lösung', 'jemand, der ihnen helfen kann', 'an jemanden verweisen', 'ich tue mein bestes'],
  gelisSor: ['was führt sie', 'was führt dich', 'was hat sie hergeführt', 'was hat sie zu uns geführt', 'was bringt sie', 'was bringt dich', 'warum sind sie hier', 'warum sind sie gekommen', 'warum bist du hier', 'weshalb sind sie hier',
    'grund ihres besuchs', 'grund für ihren besuch', 'was ist das problem', 'was ist ihr problem', 'was für beschwerden haben sie', 'welche beschwerden haben sie', 'was fehlt ihnen', 'was fehlt dir', 'was ist los', 'worüber möchten sie sprechen',
    'worüber möchtest du sprechen'],
  gelisAc: ['wie kann ich ihnen helfen', 'wie kann ich dir helfen', 'womit kann ich ihnen helfen', 'was kann ich für sie tun', 'was kann ich für dich tun', 'ich höre ihnen zu', 'ich höre dir zu', 'ich höre zu', 'was ist passiert', 'was ist geschehen', 'was ist denn passiert'],
  kaygiSor: ['was beunruhigt sie', 'was beunruhigt dich', 'was macht ihnen sorgen', 'was macht dir sorgen', 'was macht ihnen am meisten sorgen', 'was macht dir am meisten sorgen', 'was macht ihnen die größten sorgen',
    'was macht ihnen angst', 'was macht dir angst', 'was macht ihnen am meisten angst', 'was bereitet ihnen', 'was besorgt sie', 'wovor haben sie', 'wovor hast du', 'ihre größte sorge', 'deine größte sorge', 'ihre größte angst'],
  duyguSor: ['wie fühlen sie sich', 'wie fühlst du dich', 'was fühlen sie', 'was fühlst du', 'wie geht es ihnen', 'wie geht es dir', 'wie gehen sie damit um', 'wie gehst du damit um',
    'was macht das mit ihnen', 'was macht das mit dir', 'geht es ihnen gut', 'geht es dir gut'],
  oneri: ['sollen wir', 'wollen wir', 'wie wäre es', 'was halten sie davon', 'was hältst du davon', 'möchten sie, dass', 'soll ich', 'könnten wir', 'wäre es eine idee'],
  genelAd: ['ding', 'dinge', 'sache', 'sachen', 'etwas', 'das', 'dies', 'situation', 'thema', 'sie', 'du', 'mir', 'ich', 'es', 'ist', 'und', 'also', 'so', 'denn', 'ach', 'oh']
};
const DE_V = /^(haben|hast|hat|hatten|hattest|hatte|sind|bist|ist|war|waren|warst|kann|kannst|konnen|konnten|konntest|konnte|will|willst|wollen|wollten|mochten|mochtest|mogen|magst|mag|muss|musst|mussen|musste|mussten|darf|darfst|durfen|durfte|durften|soll|sollst|sollen|sollte|sollten|wird|wirst|werden|wurde|wurden|wurdest|gibt|gab|geht|gehen|gehst|ging|nehmen|nimmst|nimmt|fuhlen|fuhlst|schlafen|schlafst|trinken|trinkst|rauchen|rauchst|arbeiten|arbeitest|wohnen|wohnst|kennen|kennst|wissen|weisst|tun|tust|tut|machen|machst|macht|denken|denkst|glauben|glaubst|meinen|meinst|verstehen|verstehst|brauchen|brauchst|braucht|essen|isst|leben|lebst|bekommen|bekommst|spuren|spurst|merken|merkst|sehen|siehst|horen|horst|leiden|leidest|stimmt|hilft|helfen) (sie|du|er|es|ihr|man|wir|ich|das|dies|die|der|den|dein|deine|ihre|jemand|etwas|irgendwer|irgendwas|schon|noch|denn)\b/;
PAKET.de = {
  L: L_DE,
  norm: t => katla(String(t || '').toLocaleLowerCase('de-DE').replace(/ß/g, 'ss')).replace(/[’‘'`´ʼ\-]/g, ' ').replace(/[^a-z0-9?\s]/g, ' ').replace(/\s+/g, ' ').trim(),
  isaret: sayIsaret,
  evetHayir: (tk, n, m) => cumleler(m).filter(x => DE_V.test(PAKET.de.norm(x.replace(/[.!?;\n]+$/, '')))).length,
  kapali: (tk, n, bas, isaret, m) => L_DE.kapaliIfade.find(bas) || (() => {
    const parca = isaret > 0 ? soruParcalari(m, PAKET.de) : (/^(wann|wo|wer|wen|wem|wessen|welche\w*|wohin|woher) /.test(n) ? [n] : []);
    for (const c of parca) { const x = c.split(' ').slice(0, 2).find(y => L_DE.kapaliTam.includes(y)); if (x) return x; }
    return null;
  })(),
  acik: (tk, n, bas, isaret, kapali, m) => {
    const ifade = L_DE.acikIfade.find(bas);
    if (ifade) return ifade;
    /* Fiil cümle sonunda: "Können Sie mir ... erzählen?" */
    if (/\b(konnen|konnten|kannst|konntest|wurden|wurdest|mochten) (sie|du) (mir|uns)\b.*\b(erzahlen|erklaren|beschreiben|schildern|sagen|berichten)\b/.test(n)) return 'erzählen';
    const parca = isaret > 0 ? soruParcalari(m, PAKET.de) : (/^(warum|wieso|weshalb|wie|was|wor|wov|wom|wof)\S* /.test(n) ? [n] : []);
    for (const c of parca) {
      const w = c.split(' ');
      for (let i = 0; i < Math.min(2, w.length); i++) {
        const x = w[i], s = w[i + 1] || '';
        if (['warum', 'wieso', 'weshalb'].includes(x)) { if (/\b(nicht|nie|kein\w*)\b/.test(c)) break; return x; }
        if (x === 'wie') { if (['viel', 'viele', 'lange', 'oft', 'alt', 'weit', 'spat', 'heissen', 'heisst', 'hiess', 'gross'].includes(s)) break; return x; }
        if (x === 'was' && i === 0) { if (s === 'fur') break; return x; }
        if (/^wo(r|v|m|f|zu|bei|durch)\w+$/.test(x) && !['woher', 'wohin'].includes(x)) return x;
      }
    }
    return null;
  },
  suclayici: (tk, n) => /\b(warum|wieso|weshalb) (haben|hast|hat|hatten|hattest|sind|bist|ist|waren|warst|habt|seid|wurden|wurdest|konnten|konntest|wollten|wolltest|durften|musstest|mussten) (sie|du|er|es|ihr|man)\b.*\b(nicht|nie|keine|keinen|kein)\b/.test(n)
    || (/\b(warum|wieso|weshalb) \S+ (sie|du|ihr)\b.*\b(nicht|nie)\b/.test(n) && !/\b(mal|doch|einfach|vielleicht)\b/.test(n))
    || /\bwie (konnten sie|konntest du)\b/.test(n),
  tavsiye: (tk, n) => {
    const m = n.match(/\b(sie sollten|du solltest|sie sollen|du sollst|ihr solltet|versuchen sie doch|probieren sie doch|warum versuchen sie nicht|warum probieren sie nicht)\b/);
    if (m) return m[0];
    const k = n.match(/\b(sie mussen|du musst|sie mussten|du musstest)\b(?! (nicht|nichts|keine|keinen|kein|sich keine|dir keine|sich nicht|dich nicht)\b)/);
    if (k && !/\bsein\b/.test(n.slice(k.index))) return k[0];
    return '';
  },
  /* "Diese Schmerzen müssen Sie sehr erschöpft haben.", "Das belastet Sie sehr." yansıtma; "Sie hätten früher kommen sollen." sitemdir */
  empati: (tk, n, soru) => { const m = n.match(/\bmuss(?:en|t)?\b.*\b(?:erschopft|mitgenommen|belastet|verletzt|verunsichert|getroffen|gequalt|geschockt|erschreckt|uberfordert|zermurbt|ermudet|gekrankt|frustriert|zugesetzt|wehgetan|zu schaffen gemacht|zehren|zehrt)\b/)
    || n.match(/\b(?:nimmt|nahm) (?:sie|dich) (?:\w+ )?mit\b/) || n.match(/\bsetzt (?:ihnen|dir) (?:\w+ )?zu\b/) || n.match(/\bkein wunder dass (?:sie|du)\b/)
    || (!soru && (n.match(/\b(?:belastet|beunruhigt|bedruckt|beschaftigt|angstigt|erschopft|qualt|zermurbt|krankt|verunsichert) (?:sie|dich)\b/) || n.match(/\b(?:sie|dich) (?:\w+ ){0,2}(?:belastet|beunruhigt|bedruckt|erschopft|mitgenommen|verunsichert)\b/)
      || n.match(/\bmacht (?:ihnen|dir) (?:\w+ )?(?:zu schaffen|angst|sorgen|kummer)\b/))); return m ? m[0] : ''; },
  sitem: (tk, n) => { const m = n.match(/\b(?:hatten sie|hattest du|sie hatten|du hattest)\b.*\b(?:mussen|sollen|durfen)\b/); return m ? m[0] : ''; },
  kendini: (tk, n) => /\b(ich bin|ich heisse|mein name)\b/.test(n),
  olumsuz: (nn, i, p) => onceki(nn, i, 3).some(w => ['nicht', 'kein', 'keine', 'nie', 'niemals'].includes(w)) || sonraki(nn, i, p, 3).includes('nicht')
};

/* ---------------- İtalyanca ---------------- */
const L_IT = {
  selam: ['buongiorno', 'buon giorno', 'buonasera', 'buona sera', 'salve', 'ciao', 'piacere', 'molto piacere', 'piacere di conoscerla', 'piacere di conoscerti', 'mi chiamo', 'il mio nome è',
    'sono il dottor', 'sono la dottoressa', 'sono il suo', 'sono la sua', 'mi presento', 'benvenuto', 'benvenuta'],
  gizlilik: ['riservato', 'riservata', 'riservatezza', 'confidenziale', 'resta tra noi', 'resterà tra noi', 'rimane tra noi', 'tra noi', 'non lo dirò a nessuno', 'non dirò niente a nessuno',
    'segreto professionale', 'privacy', 'è al sicuro', 'qui è al sicuro', 'sei al sicuro', 'non si preoccupi', 'non ti preoccupare', 'non preoccuparti', 'non sono qui per giudicare',
    'non sono qui per giudicarla', 'non sono qui per giudicarti', 'senza giudicare', 'non cerco colpevoli', 'non si tratta di dare colpe'],
  izin: ['posso chiederle', 'posso chiederti', 'posso farle', 'posso farti', 'le posso chiedere', 'ti posso chiedere', 'potrei chiederle', 'mi permette', 'mi permetti', 'con il suo permesso',
    'con il tuo permesso', 'le dispiace se', 'ti dispiace se', 'ha un momento', 'hai un momento', 'ha qualche minuto', 'hai qualche minuto', 'possiamo parlare', 'potremmo parlare', 'è un buon momento'],
  acikTam: ['perché', 'come', 'cosa', 'che cosa'],
  acikIfade: ['mi racconti', 'mi racconta', 'raccontami', 'mi parli', 'parlami', 'mi spieghi', 'spiegami', 'mi descriva', 'descrivimi', 'mi può raccontare', 'mi puoi raccontare', 'potrebbe raccontarmi',
    'potresti raccontarmi', 'me ne parli', 'me ne può parlare', 'me ne puoi parlare', 'mi può spiegare', 'mi puoi spiegare', 'potrebbe spiegarmi', 'cosa è successo', 'che cosa è successo',
    'cos’è successo', 'cosa succede', 'cosa sta succedendo', 'cosa ne pensa', 'cosa ne pensi', 'cosa prova', 'cosa provi', 'come si sente', 'come ti senti', 'come sta', 'come stai', 'come va',
    'com’è andata', 'cosa la preoccupa', 'cosa ti preoccupa', 'che altro', 'cos’altro', 'in che modo', 'mi aiuti a capire', 'aiutami a capire', 'vorrei capire', 'mi piacerebbe sapere',
    'mi dica di più', 'dimmi di più'],
  kapaliTam: ['quando', 'dove', 'dov', 'chi', 'quale', 'quali', 'quanto', 'quanta', 'quanti', 'quante'],
  kapaliIfade: ['a che ora', 'da quando', 'da quanto tempo', 'quanto tempo', 'quante volte', 'quanti anni', 'come si chiama', 'come ti chiami'],
  empati: ['capisco', 'la capisco', 'ti capisco', 'posso capire', 'immagino', 'posso immaginare', 'deve essere difficile', 'deve essere dura', 'deve essere molto', 'deve essere stato', 'dev’essere', 'che fatica',
    'non è facile', 'non deve essere facile', 'mi sembra che', 'sembra che', 'sembra davvero', 'mi pare che', 'lei si sente', 'quindi si sente', 'quindi ti senti', 'se ho capito bene', 'in altre parole',
    'è comprensibile', 'è normale', 'ha senso', 'mi dispiace', 'mi dispiace molto', 'è pesante', 'tanto da gestire', 'estenuante', 'frustrante', 'stressante', 'opprimente', 'la ascolto', 'ti ascolto',
    'ha passato tanto', 'hai passato tanto', 'ho l’impressione che'],
  duygu: ['triste', 'arrabbiato', 'arrabbiata', 'preoccupato', 'preoccupata', 'ansioso', 'ansiosa', 'agitato', 'agitata', 'nervoso', 'nervosa', 'stanco', 'stanca', 'esausto', 'esausta', 'spaventato',
    'spaventata', 'frustrato', 'frustrata', 'sopraffatto', 'sopraffatta', 'stressato', 'stressata', 'impotente', 'vergogna', 'deluso', 'delusa', 'confuso', 'confusa'],
  onay: ['grazie per', 'grazie di', 'grazie mille', 'grazie', 'la ringrazio', 'ti ringrazio', 'apprezzo', 'bravo', 'brava', 'ben fatto', 'molto bene', 'ottimo', 'ci vuole coraggio', 'coraggioso',
    'coraggiosa', 'ha fatto bene', 'hai fatto bene', 'ha fatto la cosa giusta', 'hai fatto la cosa giusta', 'non è colpa sua', 'non è colpa tua', 'è molto importante', 'è importante', 'prezioso', 'preziosa',
    'sta facendo del suo meglio', 'stai facendo del tuo meglio'],
  ozet: ['riassumendo', 'per riassumere', 'in sintesi', 'ricapitolando', 'ricapitoliamo', 'se riassumo', 'mi lasci riassumere', 'lasciami riassumere', 'vediamo se ho capito', 'se ho capito bene',
    'se la capisco bene', 'se ti capisco bene', 'finora mi ha detto', 'finora mi hai detto', 'quello che sento è', 'in breve'],
  yargi: ['colpa sua', 'colpa tua', 'è colpa sua', 'è colpa tua', 'irresponsabile', 'pigro', 'pigra', 'negligente', 'sbadato', 'sbadata', 'ridicolo', 'ridicola', 'sciocchezze', 'scuse', 'una scusa',
    'inaccettabile', 'come ha potuto', 'come hai potuto', 'dovrebbe vergognarsi', 'dovresti vergognarti', 'che vergogna', 'egoista', 'stupido', 'stupida', 'sciocco', 'sciocca', 'ha torto', 'hai torto',
    'ha sbagliato', 'hai sbagliato', 'esagera', 'esageri', 'sta esagerando', 'smetta di lamentarsi', 'smettila di lamentarti', 'si lamenta', 'ti lamenti', 'avrebbe dovuto saperlo', 'avresti dovuto saperlo',
    'a cosa pensava', 'a cosa pensavi', 'poco professionale', 'incompetente', 'patetico'],
  tavsiye: ['le consiglio', 'ti consiglio', 'il mio consiglio', 'le raccomando', 'ti raccomando', 'le suggerisco', 'ti suggerisco', 'la cosa migliore è', 'il meglio è', 'quello che deve fare',
    'quello che devi fare', 'al suo posto', 'al tuo posto', 'se fossi in lei', 'se fossi in te'],
  kapanis: ['arrivederci', 'arrivederla', 'a presto', 'alla prossima', 'ci vediamo', 'a dopo', 'buona giornata', 'buona serata', 'buon fine settimana', 'buon weekend', 'si prenda cura di sé', 'abbi cura di te',
    'grazie per il suo tempo', 'grazie per il tuo tempo', 'grazie di essere venuto', 'grazie di essere venuta', 'grazie per essere venuto', 'grazie per essere venuta', 'la prossima seduta', 'la prossima volta',
    'il prossimo incontro', 'la prossima settimana', 'per oggi è tutto', 'per oggi abbiamo finito', 'per oggi'],
  baska: ['qualcos’altro', 'qualcosa d’altro', 'altro da aggiungere', 'qualcosa da aggiungere', 'c’è altro', 'altro da dire'],
  takip: ['cosa intende', 'cosa intendi', 'in che senso', 'cioè', 'per esempio', 'ad esempio', 'tipo', 'che tipo di', 'quali cose', 'mi dica di più', 'dimmi di più', 'continui', 'continua',
    'e poi', 'e dopo', 'cos’altro', 'perché', 'come mai', 'come', 'chi', 'quando', 'davvero', 'sul serio', 'mi spieghi', 'spiegami', 'più dettagli'],
  razi: ['va bene', 'certo', 'certamente', 'prego', 'mi dica', 'dimmi', 'la ascolto', 'ti ascolto', 'glielo prometto', 'te lo prometto', 'promesso', 'non lo dirò a nessuno',
    'può fidarsi di me', 'puoi fidarti di me', 'sì', 'ok', 'd’accordo', 'non si preoccupi', 'non preoccuparti'],
  ret: ['non serve', 'non è necessario', 'lasci stare', 'lascia stare', 'non ora', 'no grazie', 'non voglio'],
  isbirligi: ['cosa ne pensa', 'cosa ne pensi', 'secondo lei', 'secondo te', 'la sua opinione', 'la tua opinione', 'cosa dovremmo', 'cosa facciamo', 'cosa possiamo fare', 'cosa suggerisce',
    'cosa suggerisci', 'cosa propone', 'cosa proponi', 'cosa farebbe', 'cosa faresti', 'come la vede', 'come la vedi', 'decidere insieme'],
  destek: ['posso aiutarla', 'posso aiutarti', 'voglio aiutarla', 'voglio aiutarti', 'la aiuto', 'ti aiuto', 'possiamo aiutarla', 'possiamo aiutarti', 'posso sostenerla', 'posso sostenerti',
    'sono qui per lei', 'sono qui per te', 'non è solo', 'non è sola', 'non sei solo', 'non sei sola', 'troviamo una soluzione', 'troveremo una soluzione', 'qualcuno che possa aiutarla',
    'indirizzarla', 'indirizzarti', 'farò del mio meglio'],
  gelisSor: ['cosa la porta', 'cosa ti porta', 'cosa l’ha portata', 'cosa l’ha portato', 'come mai è qui', 'come mai è venuta', 'come mai è venuto', 'perché è venuta', 'perché è venuto', 'motivo della visita', 'motivo della sua visita',
    'qual è il problema', 'qual è il suo problema', 'qual è il tuo problema', 'che disturbi ha', 'quali disturbi ha', 'di cosa vuole parlare', 'di cosa vorrebbe parlare', 'di che cosa vorrebbe parlare', 'di cosa vuoi parlare', 'di cosa vorresti parlare'],
  gelisAc: ['come posso aiutar', 'in che modo posso aiutar', 'cosa posso fare per lei', 'cosa posso fare per te', 'la ascolto', 'ti ascolto', 'cosa è successo', 'che cosa è successo', 'cosa succede', 'cosa sta succedendo'],
  kaygiSor: ['cosa la preoccupa', 'cosa ti preoccupa', 'cosa la spaventa', 'cosa ti spaventa', 'cosa le fa paura', 'cosa ti fa paura', 'cosa la angoscia', 'cosa ti angoscia', 'di cosa ha paura', 'di che cosa ha paura',
    'di cosa hai paura', 'la sua più grande preoccupazione', 'la sua preoccupazione maggiore', 'la tua più grande preoccupazione'],
  duyguSor: ['come si sente', 'come ti senti', 'cosa prova', 'cosa provi', 'come sta', 'come stai', 'come la sta vivendo', 'come lo stai vivendo', 'come la fa sentire', 'come ti fa sentire',
    'sta bene', 'stai bene'],
  oneri: ['e se', 'vuole che', 'vuoi che', 'potremmo', 'che ne dice di', 'che ne dici di', 'dovremmo', 'proviamo a', 'le va di', 'ti va di'],
  genelAd: ['cosa', 'cose', 'qualcosa', 'questo', 'quello', 'situazione', 'questione', 'lei', 'tu', 'mi', 'me', 'lo', 'la', 'il', 'di', 'e', 'è', 'allora', 'quindi', 'beh', 'eh']
};
PAKET.it = {
  L: L_IT,
  norm: t => katla(String(t || '').toLocaleLowerCase('it-IT')).replace(/[’‘'`´ʼ\-]/g, ' ').replace(/[^a-z0-9?\s]/g, ' ').replace(/\s+/g, ' ').trim(),
  isaret: sayIsaret,
  evetHayir: () => 0,
  kapali: (tk, n, bas, isaret, m) => L_IT.kapaliIfade.find(bas) || (() => {
    const parca = isaret > 0 ? soruParcalari(m, PAKET.it) : (/^(quando|dove|dov|chi|quale|quali|quant\w) /.test(n) ? [n] : []);
    for (const c of parca) { const x = c.split(' ').slice(0, 3).find(y => L_IT.kapaliTam.includes(y)); if (x) return x; }
    return null;
  })(),
  acik: (tk, n, bas, isaret, kapali, m) => {
    const ifade = L_IT.acikIfade.find(bas);
    if (ifade) return ifade;
    const parca = isaret > 0 ? soruParcalari(m, PAKET.it) : (/^(perche|come|com|cosa|cos|che cosa) /.test(n) ? [n] : []);
    for (const c of parca) {
      const w = c.split(' ');
      for (let i = 0; i < Math.min(3, w.length); i++) {
        const x = w[i], s = w[i + 1] || '';
        if (x === 'perche') { if (s === 'non') break; return 'perché'; }
        if (x === 'come' || x === 'com') { if (/chiam/.test(c)) break; return 'come'; }
        if (x === 'cosa' || x === 'cos' || (x === 'che' && s === 'cosa')) return 'cosa';
      }
    }
    return null;
  },
  suclayici: (tk, n) => /\bperche non (l |lo |la |gli |le |ci |si |mi |ti |vi |ne |me lo |te lo |glielo )?(ha|hai|avete|hanno|ho|abbiamo|e|sei|siete|sono|era|eri|aveva|avevi) \S+(ato|uto|ito|ata|uta|ita|ati|uti|iti|ate|ute|ite|tto|tta|sto|sta|so|sa|to)\b/.test(n)
    || /\bperche non (\S+ )?(fai|fa|fate|fanno|segui|segue|ascolti|ascolta|rispetti|rispetta|prendi|prende)\b/.test(n)
    || /\bcome (ha|hai|avete) potuto\b/.test(n),
  tavsiye: (tk, n) => {
    const re = /\b(dovrebbe|dovresti|dovreste|deve|devi|dovete|bisogna|farebbe meglio|faresti meglio|perche non prova|perche non provi|e meglio che)\b/g;
    let m;
    while ((m = re.exec(n))) {
      const dopo = n.slice(m.index + m[0].length).trim().split(' ')[0] || '', prima = n.slice(0, m.index).trim().split(' ').slice(-1)[0];
      if (['essere', 'esser', 'esserci', 'essersi', 'stato', 'stata', 'aver', 'averla', 'averle', 'averti', 'averlo', 'averli', 'avervi'].includes(dopo) || prima === 'non') continue;
      return m[0];
    }
    return '';
  },
  /* "Questi dolori devono averla sfinita.", "Questo le pesa molto." yansıtma; "Avrebbe dovuto venire prima." sitemdir */
  empati: (tk, n, soru) => { const m = n.match(/\bdev(?:e|ono) (?:aver(?:la|le|ti|lo|li|vi|e)?|esser(?:e|si)?(?: stat\w)?) (?:\w+ )?(?:sfinit|stancat|spaventat|preoccupat|ferit|scoss|stressat|logorat|angosciat|provat|colpit|addolorat|turbat|fatto (?:tanto |molto )?(?:male|paura)|avuto (?:tanta |molta )?paura|dur|difficil|faticos|pesant|doloros|terribil|spaventos|frustrant)\w*/)
    || n.match(/\bsar(?:a|anno) stat\w (?:molto |davvero |cosi )?(?:dur|difficil|faticos|pesant|doloros|stressant|angosciant|terribil|spaventos|frustrant)\w*/)
    || n.match(/\b(?:ha|hai) passate (?:tante|parecchie|di tutti)\b/) || n.match(/\b(?:ha|hai) passato (?:tanto|molto|momenti)\b/)
    || (!soru && n.match(/\b(?:la|ti|le) (?:pesa|preoccupa|angoscia|stanca|spaventa|logora|ferisce|turba)(?:no)?\b/)); return m ? m[0] : ''; },
  sitem: (tk, n) => { const m = n.match(/\b(?:avrebbe|avresti|avreste) (?:proprio )?dovut\w (?!essere stat)\w+/) || n.match(/\b(?:doveva|dovevi) (?:dir|venir|avvis|avvert|chiam|controll|aspett)\w+/); return m ? m[0] : ''; },
  kendini: (tk, n) => /\b(sono|mi chiamo|il mio nome)\b/.test(n),
  olumsuz: (nn, i) => onceki(nn, i, 2).some(w => ['non', 'mai', 'nessun', 'nessuna', 'ne'].includes(w))
};

/* ---------------- Rusça ---------------- */
const L_RU = {
  selam: ['здравствуйте', 'здравствуй', 'добрый день', 'доброе утро', 'добрый вечер', 'привет', 'приветствую', 'рад познакомиться', 'рада познакомиться', 'очень приятно', 'приятно познакомиться',
    'меня зовут', 'моё имя', 'я доктор', 'я врач', 'я ваш', 'я ваша', 'позвольте представиться', 'добро пожаловать'],
  gizlilik: ['конфиденциально', 'конфиденциальность', 'останется между нами', 'между нами', 'я никому не скажу', 'никому не расскажу', 'никто не узнает', 'врачебная тайна', 'вы в безопасности',
    'ты в безопасности', 'здесь безопасно', 'не волнуйтесь', 'не волнуйся', 'не переживайте', 'не переживай', 'я не осуждаю', 'я не собираюсь вас осуждать', 'я не собираюсь тебя осуждать',
    'без осуждения', 'я не ищу виноватых', 'речь не о том, чтобы обвинять'],
  izin: ['можно спросить', 'можно вас спросить', 'можно тебя спросить', 'можно задать', 'могу я спросить', 'могу ли я спросить', 'позвольте спросить', 'разрешите спросить', 'вы не против, если',
    'ты не против, если', 'не возражаете, если', 'с вашего позволения', 'с вашего разрешения', 'у вас есть минутка', 'у тебя есть минутка', 'есть минутка', 'можем поговорить', 'можно поговорить',
    'могли бы мы поговорить', 'удобно ли вам'],
  acikTam: ['почему', 'зачем', 'как', 'что'],
  acikIfade: ['расскажите', 'расскажи', 'опишите', 'опиши', 'объясните', 'объясни', 'поясните', 'не могли бы вы рассказать', 'можете рассказать', 'можешь рассказать', 'можете объяснить',
    'можешь объяснить', 'что случилось', 'что произошло', 'что происходит', 'что вы думаете', 'что ты думаешь', 'что вы чувствуете', 'что ты чувствуешь', 'как вы себя чувствуете',
    'как ты себя чувствуешь', 'как вы', 'как ты', 'как дела', 'как это было', 'каково вам', 'каково тебе', 'что вас беспокоит', 'что тебя беспокоит', 'что вас тревожит', 'что тебя тревожит',
    'что ещё', 'каким образом', 'помогите мне понять', 'помоги мне понять', 'мне интересно'],
  kapaliTam: ['когда', 'где', 'кто', 'кого', 'кому', 'какой', 'какая', 'какое', 'какие', 'который', 'которая', 'сколько', 'куда', 'откуда', 'чей', 'чья'],
  kapaliIfade: ['сколько времени', 'как долго', 'как часто', 'сколько раз', 'сколько лет', 'в котором часу', 'во сколько', 'с каких пор', 'как давно', 'как вас зовут', 'как тебя зовут'],
  empati: ['я понимаю', 'понимаю', 'могу понять', 'я могу представить', 'могу представить', 'представляю', 'это должно быть', 'должно быть тяжело', 'должно быть трудно', 'наверное, тяжело',
    'наверное, трудно', 'это нелегко', 'нелегко', 'непросто', 'тяжело вам', 'тяжело тебе', 'похоже', 'кажется, вы', 'кажется, ты', 'мне кажется', 'другими словами', 'если я правильно понимаю',
    'то есть вы', 'это понятно', 'это естественно', 'мне жаль', 'мне очень жаль', 'сочувствую', 'я вас слышу', 'я тебя слышу', 'много навалилось', 'изматывает', 'изнуряет', 'обидно',
    'вы через многое прошли'],
  duygu: ['грустно', 'грустн', 'печальн', 'сердит', 'злитесь', 'злишься', 'расстроен', 'обеспокоен', 'тревожн', 'беспокоитесь', 'нервничаете', 'нервничаешь', 'устал', 'измотан', 'напуган', 'страшно',
    'боитесь', 'боишься', 'разочарован', 'растерян', 'подавлен', 'в стрессе', 'беспомощн', 'обижен', 'одиноко', 'стыдно', 'неловко'],
  onay: ['спасибо за', 'большое спасибо', 'спасибо', 'благодарю', 'я ценю', 'ценю', 'молодец', 'молодцы', 'очень хорошо', 'это смело', 'смело', 'нужна смелость', 'вы поступили правильно',
    'вы делаете всё возможное', 'это не ваша вина', 'это не твоя вина', 'это очень важно', 'это важно', 'ценно', 'хороший вопрос'],
  ozet: ['подводя итог', 'подытожу', 'давайте подытожим', 'если подытожить', 'в итоге', 'резюмируя', 'короче говоря', 'если я правильно понял', 'если я правильно поняла', 'правильно ли я понимаю',
    'правильно ли я понял', 'правильно ли я поняла', 'то есть вы говорите', 'пока что вы рассказали'],
  yargi: ['ваша вина', 'твоя вина', 'вы виноваты', 'ты виноват', 'ты виновата', 'сами виноваты', 'сам виноват', 'сама виновата', 'безответственн', 'ленив', 'небрежн', 'халатн', 'нелеп', 'чушь',
    'ерунда', 'отговорк', 'недопустимо', 'неприемлемо', 'как вы могли', 'как ты мог', 'как ты могла', 'вам должно быть стыдно', 'тебе должно быть стыдно', 'как не стыдно', 'эгоист', 'глуп',
    'вы неправы', 'ты неправ', 'ты неправа', 'вы ошиблись', 'вы всё испортили', 'ты всё испортил', 'вы преувеличиваете', 'ты преувеличиваешь', 'хватит жаловаться', 'перестаньте жаловаться',
    'вы должны были знать', 'ты должен был знать', 'ты должна была знать', 'о чём вы думали', 'о чём ты думал', 'непрофессионально', 'некомпетентн'],
  tavsiye: ['я советую', 'советую вам', 'советую тебе', 'мой совет', 'я рекомендую', 'рекомендую', 'я предлагаю', 'предлагаю вам', 'лучше всего', 'вам нужно сделать', 'на вашем месте', 'на твоём месте'],
  kapanis: ['до свидания', 'до встречи', 'до скорого', 'всего доброго', 'всего хорошего', 'берегите себя', 'береги себя', 'спасибо за ваше время', 'спасибо, что пришли', 'следующая встреча',
    'следующий сеанс', 'в следующий раз', 'на следующей неделе', 'на сегодня всё', 'на сегодня', 'хорошего дня', 'хорошего вечера'],
  baska: ['что-нибудь ещё', 'что-то ещё', 'ещё что-нибудь', 'ещё что-то', 'что-нибудь добавить', 'хотите добавить', 'что-нибудь еще', 'что-то еще'],
  takip: ['что вы имеете в виду', 'что ты имеешь в виду', 'в каком смысле', 'то есть', 'например', 'какие', 'какие именно', 'что именно', 'расскажите подробнее', 'расскажи подробнее',
    'расскажите', 'расскажи', 'продолжайте', 'продолжай', 'а потом', 'и что дальше', 'что еще', 'почему', 'зачем', 'как это', 'как', 'кто', 'когда', 'правда', 'серьезно', 'а именно',
    'объясните', 'объясни', 'подробнее'],
  razi: ['хорошо', 'ладно', 'конечно', 'да', 'говорите', 'говори', 'рассказывайте', 'рассказывай', 'я слушаю', 'обещаю', 'я никому не скажу', 'можете мне доверять', 'можешь мне доверять',
    'ок', 'не волнуйтесь', 'не волнуйся', 'не переживайте'],
  ret: ['не нужно', 'не надо', 'не стоит', 'неважно', 'не сейчас', 'нет спасибо', 'я не хочу'],
  isbirligi: ['как вы думаете', 'как ты думаешь', 'что вы думаете', 'что ты думаешь', 'ваше мнение', 'твое мнение', 'по вашему мнению', 'что нам делать', 'что нам следует',
    'что можно сделать', 'что вы предлагаете', 'что ты предлагаешь', 'что бы вы сделали', 'что бы ты сделал', 'как вы это видите', 'решим вместе'],
  destek: ['могу вам с этим помочь', 'могу тебе с этим помочь', 'помочь вам с этим', 'помочь тебе с этим', 'я могу вам помочь', 'я могу тебе помочь', 'я хочу вам помочь', 'я хочу тебе помочь', 'я помогу вам', 'я помогу тебе', 'мы можем вам помочь', 'мы поможем вам',
    'я могу вас поддержать', 'я могу тебя поддержать', 'я рядом', 'вы не одни', 'вы не один', 'вы не одна', 'ты не один', 'ты не одна', 'мы найдем решение', 'найдем выход',
    'кто-то, кто может вам помочь', 'направить вас', 'сделаю все возможное'],
  gelisSor: ['что вас привело', 'что тебя привело', 'что привело вас', 'с чем вы пришли', 'с чем вы обратились', 'на что жалуетесь', 'на что вы жалуетесь', 'какие жалобы', 'какие у вас жалобы', 'в чём проблема', 'в чём ваша проблема',
    'в чём твоя проблема', 'почему вы пришли', 'почему вы обратились', 'что вас беспокоит', 'что тебя беспокоит', 'о чём вы хотели поговорить', 'о чём вы хотите поговорить', 'о чём ты хочешь поговорить'],
  gelisAc: ['чем могу помочь', 'чем я могу помочь', 'чем могу вам помочь', 'чем я могу вам помочь', 'как я могу вам помочь', 'чем я могу тебе помочь', 'слушаю вас', 'я вас слушаю', 'я тебя слушаю', 'что случилось', 'что у вас случилось', 'что произошло', 'что происходит'],
  kaygiSor: ['что вас больше всего беспокоит', 'что тебя больше всего беспокоит', 'что вас больше всего тревожит', 'что вас больше всего пугает', 'что вас тревожит', 'что тебя тревожит', 'что вас пугает', 'что тебя пугает',
    'чего вы боитесь', 'чего ты боишься', 'чего вы больше всего боитесь', 'чего ты больше всего боишься', 'за что вы переживаете', 'о чём вы переживаете', 'ваши опасения', 'ваше главное опасение'],
  duyguSor: ['как вы себя чувствуете', 'как ты себя чувствуешь', 'что вы чувствуете', 'что ты чувствуешь', 'как вы справляетесь', 'как ты справляешься', 'как это на вас влияет',
    'с вами все в порядке', 'ты в порядке', 'как вы', 'как ты'],
  oneri: ['может быть нам', 'может нам', 'а что если', 'хотите я', 'хотите, я', 'хочешь я', 'может, мы', 'не попробовать ли', 'стоит ли нам', 'давайте'],
  genelAd: ['вещь', 'вещи', 'что-то', 'это', 'ситуация', 'дело', 'вы', 'ты', 'мне', 'я', 'и', 'а', 'ну', 'так', 'вот']
};
const RU_DUYGU = '(?:измота|измучи|устал|утом|тяжел|трудн|страшн|напуга|испуга|тревож|пережива|расстро|больно|одинок|нелегк|непрост|обидн|стресс|беспоко|волну|мучи|страда)';
PAKET.ru = {
  L: L_RU,
  norm: t => String(t || '').toLocaleLowerCase('ru-RU').replace(/ё/g, 'е').replace(/[^\p{L}\p{N}?\s]/gu, ' ').replace(/\?/g, ' ? ').replace(/\s+/g, ' ').trim(),
  isaret: sayIsaret,
  evetHayir: (tk, n) => (' ' + n + ' ').split(' ли ').length - 1,
  kapali: (tk, n, bas, isaret, m) => L_RU.kapaliIfade.find(bas) || (() => {
    const parca = isaret > 0 ? soruParcalari(m, PAKET.ru) : (/^(когда|где|кто|кого|кому|как\S*|котор\S*|сколько|куда|откуда|чей|чья) /.test(n) ? [n] : []);
    for (const c of parca) { const x = c.split(' ').slice(0, 3).find(y => L_RU.kapaliTam.includes(y)); if (x) return x; }
    return null;
  })(),
  acik: (tk, n, bas, isaret, kapali, m) => {
    const ifade = L_RU.acikIfade.find(bas);
    if (ifade) return ifade;
    const parca = isaret > 0 ? soruParcalari(m, PAKET.ru) : (/^(почему|зачем|как|что|каково) /.test(n) ? [n] : []);
    for (const c of parca) {
      const w = c.split(' ');
      for (let i = 0; i < Math.min(3, w.length); i++) {
        const x = w[i], s = w[i + 1] || '';
        if (x === 'почему' || x === 'зачем') { if (w.slice(i + 1).includes('не') || s === 'бы') break; return x; }
        if (x === 'как') { if (['долго', 'часто', 'давно', 'вас', 'тебя', 'много', 'далеко', 'зовут', 'скоро'].includes(s)) break; return x; }
        if (x === 'что' && i === 0 && s !== 'ли') return x;
        if (x === 'каково' && i === 0) return x;
      }
    }
    return null;
  },
  suclayici: (tk, n) => /(^| )(почему|зачем|отчего)( \S+){0,3} не \S+(л|ла|ли|ло|лся|лась|лись)( |$)/.test(n)
    || (/(^| )(почему|зачем)( \S+){0,3} не \S+(ете|ешь|ет|ют|ут|ите|ишь|ит|ят|ат)( |$)/.test(n) && !/(^| )бы( |$)/.test(n))
    || /(^| )как (вы|ты) (могли|мог|могла)( |$)/.test(n),
  tavsiye: (tk, n) => {
    const m = n.match(/(^| )((вам|тебе) (надо|нужно|следует|стоит|необходимо)|вы должны|ты должен|ты должна|почему бы (вам|тебе) не)( |$)/);
    if (!m) return '';
    const once = n.slice(0, m.index).trim().split(' ').slice(-1)[0];
    return ['что', 'чем', 'как', 'если', 'чего', 'не'].includes(once) ? '' : m[2];
  },
  /* "Эти боли, должно быть, вас измотали.", "Вы многое пережили." yansıtma; "Вам следовало прийти раньше." sitemdir */
  empati: (tk, n, soru) => { const m = n.match(new RegExp('(?:^| )(?:должно быть|наверное|наверно|видимо|вероятно|представляю|могу представить)(?: [^ ?]+){0,5} ' + RU_DUYGU + '[^ ?]*'))
    || n.match(new RegExp('(?:^| )' + RU_DUYGU + '[^ ?]*(?: [^ ?]+){0,3} (?:должно быть|наверное|наверно)(?= |$)')) || n.match(/(?:^| )(?:вы|ты) (?:уже )?(?:многое|столько|так много|немало) (?:пережил|вынес|перенес)[^ ?]*/)
    || (!soru && n.match(/(?:^| )(?:вас|тебя)(?: [^ ?]+){0,3} (?:беспокоит|тревожит|пугает|мучает|изматывает|расстраивает|утомляет|выматывает|волнует)(?= |$)/)); return m ? m[0].trim() : ''; },
  sitem: (tk, n) => { const m = n.match(/(?:^| )(?:вам|тебе) (?:следовало|надо было|нужно было|стоило)(?= |$)/) || n.match(/(?:^| )(?:вы должны были|ты должен был|ты должна была)(?= |$)/); return m ? m[0].trim() : ''; },
  kendini: (tk, n) => /(^| )(я|меня зовут|мое имя)( |$)/.test(n),
  olumsuz: (nn, i) => onceki(nn, i, 2).some(w => ['не', 'нет', 'ни', 'никогда'].includes(w))
};

/* ---------------- Çince (sadeleştirilmiş) ---------------- */
const L_ZH = {
  selam: ['你好', '您好', '大家好', '早上好', '上午好', '下午好', '晚上好', '早安', '欢迎', '很高兴认识', '幸会', '我叫', '我的名字是', '我是你的', '我是您的', '自我介绍'],
  gizlilik: ['保密', '隐私', '只在我们之间', '我们之间', '不会告诉别人', '不会告诉任何人', '不会跟别人说', '没有人会知道', '不会有人知道', '你在这里是安全的', '您在这里是安全的', '这里很安全', '放心',
    '别担心', '不要担心', '不用担心', '我不是来评判', '我不会评判', '不评判', '不是要追究责任', '不是来追究', '不是要怪谁'],
  izin: ['我可以问', '我能问', '可以问你', '可以问您', '能不能问', '可以请教', '方便问', '介意我问', '你介意', '您介意', '如果你同意', '如果您同意', '你现在方便', '您现在方便', '有时间吗', '有空吗',
    '我们可以谈谈', '我们能谈谈', '我们可以聊', '我们能聊', '可以聊聊', '能聊聊'],
  acikTam: ['为什么', '为啥', '怎么', '如何', '什么', '怎样'],
  acikIfade: ['跟我说说', '和我说说', '给我讲讲', '跟我讲讲', '讲讲', '说说', '谈谈', '描述一下', '介绍一下', '解释一下', '多说一点', '多说一些', '多讲一点', '发生了什么', '怎么回事', '出了什么事',
    '你怎么看', '您怎么看', '你觉得呢', '您觉得呢', '你感觉怎么样', '您感觉怎么样', '你现在感觉', '您现在感觉', '你最近怎么样', '您最近怎么样', '最近怎么样', '最近还好吗', '那是什么感觉',
    '让你担心的是什么', '什么让你担心', '什么让您担心', '还有什么', '在哪些方面', '帮我理解', '我想了解', '我想知道', '我很好奇'],
  kapaliTam: ['什么时候', '几点', '哪里', '哪儿', '在哪', '谁', '哪个', '哪些', '哪位', '多少', '几个', '几次', '几天', '几年', '多久', '多长时间', '多大'],
  kapaliIfade: ['什么时候', '几点', '多久', '多长时间', '多少', '几次', '多大', '叫什么名字', '贵姓'],
  empati: ['我理解', '我能理解', '可以理解', '我明白', '我懂', '我能想象', '可以想象', '一定很难', '一定很不容易', '肯定很难', '肯定不容易', '真不容易', '不容易', '很辛苦', '辛苦了', '听起来',
    '看起来你', '看起来您', '你似乎', '您似乎', '换句话说', '也就是说', '如果我理解得没错', '你的意思是', '您的意思是', '你感到', '您感到', '你觉得很', '您觉得很', '这很正常', '难怪', '很抱歉听到',
    '我很遗憾', '我很抱歉', '压力很大', '让人疲惫', '让人沮丧', '我在听', '你经历了很多', '您经历了很多'],
  duygu: ['难过', '伤心', '生气', '愤怒', '担心', '焦虑', '紧张', '疲惫', '害怕', '恐惧', '沮丧', '无助', '受伤', '孤独', '羞愧', '丢脸', '失望', '困惑', '不安'],
  onay: ['谢谢你', '谢谢您', '谢谢', '感谢', '多谢', '我很感激', '做得好', '做得很好', '很勇敢', '需要勇气', '你做得对', '您做得对', '你已经尽力', '您已经尽力', '不是你的错', '不是您的错', '这很重要',
    '非常重要', '很有价值', '好问题', '说得好'],
  ozet: ['总结一下', '总的来说', '概括一下', '简单总结', '我来总结', '让我总结', '我理解的是', '如果我没理解错', '我确认一下', '确认一下我理解', '到目前为止你', '到目前为止您', '你刚才说', '您刚才说',
    '回顾一下'],
  yargi: ['你的错', '您的错', '都怪你', '怪你', '是你的责任', '不负责任', '懒', '粗心', '马虎', '疏忽', '荒唐', '胡说', '借口', '不可接受', '不能接受', '你怎么能', '您怎么能', '你怎么可以',
    '你应该感到羞愧', '真丢人', '自私', '愚蠢', '笨', '傻', '你错了', '您错了', '你搞砸了', '你太夸张', '别抱怨', '不要抱怨', '你早该知道', '您早该知道', '你在想什么', '不专业', '无能', '可悲'],
  tavsiye: ['我建议', '建议你', '建议您', '我的建议', '我推荐', '我劝你', '我劝您', '最好的办法', '你需要做的是', '您需要做的是', '如果我是你', '如果我是您', '换作是我'],
  kapanis: ['再见', '下次见', '回头见', '改天见', '保重', '多保重', '谢谢你的时间', '谢谢您的时间', '感谢你的时间', '感谢您的时间', '谢谢你来', '谢谢您来', '下次会谈', '下一次', '下次', '下周',
    '今天就到这里', '今天先到这', '祝你今天愉快', '祝您今天愉快', '祝你愉快', '周末愉快', '慢走'],
  baska: ['还有什么', '还有别的', '别的事', '补充', '还有其他'],
  takip: ['什么意思', '怎么说', '比如', '比如说', '例如', '举个例子', '哪些', '什么样的', '具体', '具体是', '然后呢', '后来呢', '接着说', '继续说', '还有呢', '为什么', '为啥', '怎么回事',
    '是吗', '真的吗', '谁', '什么时候', '怎么会', '详细说说'],
  razi: ['好的', '可以', '没问题', '当然', '你说', '您说', '说吧', '请说', '我听着', '我保证', '我不会告诉别人', '不会说出去', '你可以相信我', '您可以相信我', '放心', '别担心'],
  ret: ['不用了', '不必了', '算了', '现在不用', '不需要'],
  isbirligi: ['你觉得', '您觉得', '你怎么看', '您怎么看', '你的看法', '您的看法', '你的意见', '您的意见', '我们该怎么办', '我们应该怎么做', '该怎么办', '你有什么建议', '您有什么建议',
    '你会怎么做', '您会怎么做', '一起想办法', '一起商量'],
  destek: ['我可以帮你', '我可以帮您', '我想帮你', '我想帮您', '我来帮你', '我来帮您', '我们可以帮你', '我们可以帮您', '我会帮你', '我会帮您', '我会支持你', '我会支持您', '我会陪着你',
    '我会陪着您', '你不是一个人', '您不是一个人', '我们一起解决', '一起解决', '找人帮你', '找人帮您', '转介', '我会尽力'],
  gelisSor: ['您今天来是', '你今天来是', '今天来有什么事', '来看什么', '哪里不舒服', '有什么不舒服', '怎么不舒服', '有什么问题', '遇到了什么问题', '想聊什么', '想谈什么', '想聊些什么', '想谈些什么', '您为什么来', '你为什么来', '是什么让您来', '是什么让你来',
    '是什么原因让您来', '来这里的原因'],
  gelisAc: ['有什么可以帮', '有什么我可以帮', '我能帮您什么', '我能帮你什么', '我可以怎么帮', '我怎么帮您', '我怎么帮你', '您请说', '您说吧', '你说吧', '发生了什么', '出了什么事', '怎么了', '怎么回事'],
  kaygiSor: ['担心什么', '最担心的', '担心的是什么', '害怕什么', '最害怕的', '怕什么', '有什么顾虑', '有哪些顾虑', '有什么担心', '有哪些担心'],
  duyguSor: ['你感觉怎么样', '您感觉怎么样', '你现在感觉', '您现在感觉', '你心里', '您心里', '你还好吗', '您还好吗', '对你有什么影响', '对您有什么影响', '你是什么感受', '您是什么感受'],
  oneri: ['要不要', '我们要不要', '要不我们', '不如我们', '您看要不要', '你看要不要', '是否可以', '我们是不是应该'],
  genelAd: ['事情', '东西', '这个', '那个', '情况']
};
PAKET.zh = {
  L: L_ZH,
  bitisik: true,
  norm: t => (VS.dil ? VS.dil.sade(t) : String(t || '').toLowerCase()).replace(/？/g, '?').replace(/[^\p{L}\p{N}?\s]/gu, ' ').replace(/\s+/g, ' ').trim(),
  isaret: sayIsaret,
  evetHayir: (tk, n) => { const x = n.replace(/吗啡/g, ''); return (x.match(/吗/g) || []).length + (x.match(/(.)[不没]\1/g) || []).length; },
  kapali: (tk, n, bas) => L_ZH.kapaliIfade.find(bas) || L_ZH.kapaliTam.find(bas) || null,
  acik: (tk, n, bas) => {
    const ifade = L_ZH.acikIfade.find(bas);
    if (ifade) return ifade;
    const t = n.replace(/什么时候|叫什么|什么名字|几点|多久/g, ' ');
    for (const w of ['为什么', '为啥', '怎么样', '怎么', '如何', '怎样', '什么']) {
      for (let i = t.indexOf(w); i >= 0; i = t.indexOf(w, i + 1)) {
        const sonra = t.slice(i + w.length, i + w.length + 2), once = t.slice(Math.max(0, i - 1), i);
        if (['为什么', '为啥', '怎么'].includes(w) && /^(没|不|能|可以|会)/.test(sonra)) continue;
        if (w === '什么' && /[有没些]/.test(once) && /吗/.test(t)) continue;
        return w;
      }
    }
    return null;
  },
  suclayici: (tk, n) => /(为什么|为啥)[^?\s]{0,4}(没有|没)/.test(n) || /(为什么|为啥)(你|您|他|她|你们)?不(?!试|考虑|妨)/.test(n) || /(你|您)怎么(能|可以)/.test(n) || /怎么(没|不早)/.test(n),
  tavsiye: (tk, n) => {
    const m = n.match(/(你|您|你们)(应该|应当|必须|最好|一定要)|(建议|最好)(你|您)|为什么不(试|考虑)|不妨/);
    if (!m) return '';
    const sonra = n.slice(m.index + m[0].length, m.index + m[0].length + 1);
    if (/^(应该|应当)$/.test(m[2] || '') && /[很挺是]/.test(sonra)) return '';
    return m[0];
  },
  /* "您一定累坏了。" yansıtma; "您应该早点来。" sitemdir */
  empati: (tk, n) => { const m = n.match(/(?:一定|肯定|想必)(?![^\s?]{0,6}(?:不要|别|不用|不必|要))[^\s?]{0,12}(?:累|辛苦|难受|害怕|吓|担心|不容易|疼|痛苦|难过|焦虑|煎熬|不好受|很难|压力|委屈|着急|难熬|疲惫)/)
    || n.match(/(?:累坏|吓坏|急坏|愁坏|受苦了|熬过来|撑过来|不好受|难为(?:你|您)|(?:让|令)(?:你|您)(?:很|非常|特别|十分)?(?:疲惫|担心|害怕|难过|焦虑|痛苦))/); return m ? m[0] : ''; },
  sitem: (tk, n) => { const m = n.match(/(?:你|您)(?:早|本来|当初|当时)?(?:就)?(?:该|应该)早/) || n.match(/(?:你|您)[^\s?]{0,4}(?:早就|当初|本来|当时)(?:就)?(?:该|应该|不该|不应该)/); return m ? m[0] : ''; },
  kendini: (tk, n) => /(我是|我叫|我的名字)/.test(n),
  olumsuz: (nn, i) => /[不没别非无]/.test(nn.slice(Math.max(0, i - 3), i)),
  uzunluk: n => Math.round(n.replace(/\s/g, '').length / 2)
};

/* ---------------- Japonca ---------------- */
const L_JA = {
  selam: ['こんにちは', 'こんばんは', 'おはようございます', 'はじめまして', '初めまして', 'ようこそ', 'よろしくお願いします', 'よろしくお願いいたします', 'お会いできて', 'と申します', '担当の'],
  gizlilik: ['秘密は守ります', '秘密を守ります', '秘密は守られ', '守秘義務', 'プライバシー', 'ここだけの話', 'ここでの話は', '誰にも言いません', '誰にも話しません', '他の人には言いません', '外には漏らしません',
    'ここは安全です', '安心してください', '安心して話して', '心配しないでください', '心配しないで', '責めるつもりはありません', '責めるためではありません', '誰かを責める', '評価するつもりはありません',
    '判断するつもりはありません'],
  izin: ['伺ってもいいですか', '伺ってもよろしいですか', 'お聞きしてもいいですか', 'お聞きしてもよろしいですか', '聞いてもいいですか', '聞いてもいい', 'お尋ねしてもよろしいですか', '質問してもいいですか',
    '質問してもよろしいですか', 'お時間よろしいですか', '少しお時間', 'お話ししてもいいですか', '話してもいいですか', 'よろしければ', '差し支えなければ', 'もしよければ'],
  acikTam: ['なぜ', 'どうして', 'どのように', 'どう', '何', 'なに', 'どんな'],
  acikIfade: ['教えてください', '教えていただけますか', '教えてもらえますか', '教えていただけませんか', '教えてくれる', '教えて', '聞かせてください', '聞かせて', '話してください', '話していただけますか',
    '詳しく', 'もう少し', '説明してください', '説明していただけますか', '何があったのですか', '何があったんですか', '何がありましたか', '何があった', 'どうしましたか', 'どうされましたか', 'どうしたの',
    'どう思いますか', 'どう思う', 'どう感じ', 'どんな気持ち', 'いかがですか', '最近どうですか', '気になること', '心配なこと', '他に何か', 'ほかに何か', '理解したい', '知りたい'],
  kapaliTam: ['いつ', 'どこ', '誰', 'だれ', 'どれ', 'どちら', 'どの', '何時', '何歳', 'いくつ', 'いくら', '何回', '何日', '何年', '何人', 'どのくらい', 'どれくらい'],
  kapaliIfade: ['いつから', '何時に', 'どのくらい', 'どれくらい', '何回', '何歳', 'お名前は', '名前は'],
  empati: ['わかります', '分かります', 'お気持ちはわかります', 'お気持ちは分かります', '気持ちはわかる', '理解できます', '想像できます', '大変でしたね', '大変ですね', '大変だったね', 'つらかったですね',
    '辛かったですね', 'つらかったね', 'つらいですね', '辛いですね', 'つらいよね', '苦しかったですね', '難しいですね', '不安ですよね', '心配ですよね', '無理もありません', '無理もない', '当然です', '言い換えると',
    'ということですね', 'と感じているのですね', 'と感じているんですね', 'とおっしゃるのですね', 'お察しします', '聞いています', 'お話を聞いて', 'ご苦労', '残念です', 'お気の毒'],
  duygu: ['悲し', '寂し', '怒', '腹が立', '心配', '不安', '緊張', '疲れ', '怖', '恐', '落ち込', '無力', '傷つ', '孤独', '恥ずかし', '失望', 'がっかり', '混乱', '戸惑'],
  onay: ['ありがとうございます', 'ありがとう', '感謝します', '感謝しています', '助かります', 'よく頑張りました', 'よく頑張って', '頑張りましたね', 'よくやりました', '勇気', '正しい判断',
    'あなたのせいではありません', 'あなたのせいじゃない', '大切なこと', '大事なこと', '重要なこと', 'いい質問', '良い質問', 'よい質問', '話してくれて', '話してくださって'],
  ozet: ['まとめると', '要約すると', '整理すると', '整理させてください', '確認させてください', '確認しますと', '私の理解では', 'これまでのお話', 'ここまでのお話', 'これまでのところ', 'つまり'],
  yargi: ['あなたのせい', 'あなたの責任', '自業自得', '無責任', '怠け', 'いい加減', '不注意', 'ばか', '馬鹿', 'くだらない', '言い訳', '許されない', '受け入れられない', '恥ずかしくないのですか',
    '恥を知りなさい', '自分勝手', 'わがまま', '愚か', '間違っています', '大げさ', '文句を言わない', '知っておくべき', '何を考えていた', 'プロ意識', '無能', '情けない'],
  tavsiye: ['私のアドバイス', 'アドバイスすると', 'おすすめします', 'お勧めします', '勧めます', '私があなたなら', '私なら', '一番いいのは'],
  kapanis: ['さようなら', 'またお会いしましょう', 'また会いましょう', 'また来週', 'お大事に', 'お気をつけて', 'お時間をいただき', 'お時間をありがとう', '来てくださって', '来てくれてありがとう', '次回',
    '今日はここまで', '本日はここまで', '失礼します', 'それではまた', 'またね'],
  baska: ['他に', 'ほかに', '付け加え'],
  takip: ['どういう意味', 'どういうこと', 'と言うと', 'というと', '例えば', 'たとえば', '具体的に', 'どんなこと', 'どんな', 'それで', 'それから', '続けて', 'もっと教えて', '他には',
    'ほかには', 'なぜ', 'どうして', 'なんで', '本当', '誰', 'いつ', '詳しく'],
  razi: ['はい', 'ええ', 'わかりました', '分かりました', 'もちろん', 'どうぞ', '話してください', '聞かせてください', '聞いています', '約束します', '誰にも言いません', '信じてください',
    'いいですよ', 'お願いします', '安心してください', '心配しないで'],
  ret: ['結構です', '今はいいです', 'やめておきます', '必要ありません'],
  isbirligi: ['どう思いますか', 'どう思う', 'あなたの考え', 'ご意見', 'どうしたらいい', 'どうすればいい', 'どうしましょう', '何ができる', '何か案', 'どうしたい', 'あなたならどう',
    '一緒に考え'],
  destek: ['お手伝いします', '手伝います', 'お手伝いできます', '力になります', '力になりたい', '支えます', 'サポートします', 'そばにいます', '一人じゃない', 'ひとりじゃない', '一緒に解決',
    '相談できる人', '紹介します', 'できる限りのこと'],
  gelisSor: ['今日はどうされました', '本日はどうされました', 'どうされましたか', 'どうなさいましたか', '今日はどうしました', 'どのようなご用件', 'どんなご相談', 'どのようなご相談', '来られた理由', 'いらした理由', 'いらっしゃった理由', '何についてお話',
    'どんな症状', 'どのような症状', 'どこが悪い'],
  gelisAc: ['何かお手伝い', 'お手伝いできること', 'どのようにお手伝い', '何かお困り', 'お話を伺います', 'お話を聞かせてください', '何がありました', '何があったのですか', '何があったんですか', 'どうしたのですか', 'どうしたんですか'],
  kaygiSor: ['一番心配', 'いちばん心配', '何が心配', '心配なことは', '一番不安', 'いちばん不安', '何が不安', '不安なことは', '何が怖い', '一番怖い', '気がかりなことは'],
  duyguSor: ['どんな気持ち', '気持ちはどう', 'どう感じ', '大丈夫ですか', 'お元気ですか', '調子はどう', 'どんな気分', 'つらくないですか', 'しんどくないですか'],
  oneri: ['しましょうか', 'ませんか', 'どうでしょう', 'みませんか', 'いかがですか', 'しようか', '相談してみ'],
  genelAd: ['こと', 'もの', 'それ', 'これ', 'あれ', '状況']
};
/* Japoncada soru, soru işaretiyle ya da cümle sonundaki "か" ile kurulur; sözcük sınırı olmadığından kalıplar metnin içinde aranır */
const jaCumleler = m => String(m || '').split(/(?<=[。！？!?\n])/).map(x => x.trim()).filter(Boolean);
const jaSoruMu = c => /[?？]\s*$/.test(c) || /(か|かな|かね|でしょうか)[。．.!！\s]*$/.test(c);
const JA_SORU_SOZ = /なぜ|どうして|どう(?!ぞ|も|か|せ)|どの|どんな|何(?!か|も|でも|とか|より)|なに(?!か|も)|いつ(?!も)|どこ(?!か)|誰(?!か|も)|だれ(?!か|も)|どれ|どちら|いくつ|いくら/;
/* Sadeleştirilmiş metinde aranan kalıplar aynı sadeleştirmeden geçirilir (Kanji karakterlerinin bir kısmı tek biçime indirilir) */
const jr = x => new RegExp(VS.dil ? VS.dil.sade(x) : x);
const JA_SUC = [jr('(なぜ|どうして|なんで)[^?]{0,24}(なかった|ませんでした)'), jr('(どうして|なぜ|なんで)そんな(こと|ふうに)'),
  jr('(なぜ|どうして|なんで)[^?]{0,24}(しない|やらない|守らない|聞かない|言わない|なさらない)(の|んですか|のですか|んだ)')];
const JA_TAV = jr('(べきです|べきだ|べき|ほうがいいです|方がいいです|ほうがいい|方がいい|しなさい|なければなりません|なければいけません|なくてはいけません|ないといけない|たらどうですか|てはどうですか|てはいかがですか|ことをおすすめ|ことをお勧め)');
const JA_KEND = jr('(私は|わたしは|僕は|ぼくは|と申します|私の名前|担当の)');
const JA_OLUMSUZ = jr('^.{0,5}(ない|なかっ|ません|ず)'), JA_ONEK = jr('[非無不未]$');
PAKET.ja = {
  L: L_JA,
  bitisik: true,
  norm: t => (VS.dil ? VS.dil.sade(t) : String(t || '').toLowerCase()).replace(/？/g, '?').replace(/[^\p{L}\p{M}\p{N}?\s]/gu, ' ').replace(/\s+/g, ' ').trim(),
  isaret: m => jaCumleler(m).filter(jaSoruMu).length,
  evetHayir: (tk, n, m) => jaCumleler(m).filter(c => jaSoruMu(c) && !JA_SORU_SOZ.test(c)).length,
  kapali: (tk, n, bas, isaret, m) => {
    const ifade = L_JA.kapaliIfade.find(bas);
    if (ifade) return ifade;
    for (const c of jaCumleler(m).filter(jaSoruMu)) {
      const w = c.match(/いつ(?!も|か|でも)|どこ(?!か|でも|も)|誰(?!か|も|でも)|だれ(?!か|も)|どれ(?!も|か)|どちら(?!も|か|でも)|何(?:時|歳|回|日|年|人|度|分|か月|週間)|いくつ|いくら|どのくらい|どれくらい|どの(?!よう)/);
      if (w) return w[0];
    }
    return null;
  },
  acik: (tk, n, bas, isaret, kapali, m) => {
    const ifade = L_JA.acikIfade.find(bas);
    if (ifade) return ifade;
    for (const c of jaCumleler(m).filter(jaSoruMu)) {
      const w = c.match(/なぜ|どうして|どのように|どんな|どう(?!ぞ|も|か|せ)|何(?!時|歳|回|日|年|人|度|分|月|週|か|も|でも|とか|より)|なに(?!か|も)/);
      if (w) return w[0];
    }
    return null;
  },
  suclayici: (tk, n) => JA_SUC.some(re => re.test(n)),
  tavsiye: (tk, n) => {
    const m = n.match(JA_TAV);
    return m ? m[0] : '';
  },
  /* "とても大変だったでしょうね。", "ずっと我慢されてきたのですね。" yansıtma; "もっと早く来るべきでした。" sitemdir */
  empati: (tk, n) => { const m = n.match(/(?:大変だった|大変でした|つらかった|辛かった|怖かった|苦しかった|痛かった|しんどかった|心細かった|疲れた|お疲れ|心配だった|心配でした|不安だった|不安でした|ご心配|悔しかった|寂しかった)[^?]{0,6}(?:でしょう(?!か)|ですね|と思います|だろう(?!か)|よね|んですね)/)
    || n.match(/(?:我慢|耐え|頑張って|がんばって|抱え|悩ん|苦しん)[^?]{0,12}(?:のですね|んですね|でしょう(?!か)|ましたね)/) || n.match(/さぞ[^?]{1,16}でしょう(?!か)/)
    || n.match(/(?:疲れ|つらい|辛い|怖い|心配|不安|大変)[^?]{0,6}(?:ますよね|ですよね|でしょう(?!か))/); return m ? m[0] : ''; },
  sitem: (tk, n) => { const m = n.match(/べき(?:だった|でした)(?!か)/); return m ? m[0] : ''; },
  kendini: (tk, n) => JA_KEND.test(n),
  olumsuz: (nn, i, p) => JA_OLUMSUZ.test(nn.slice(i + p.length, i + p.length + 10)) || JA_ONEK.test(nn.slice(Math.max(0, i - 1), i)),
  uzunluk: n => Math.round(n.replace(/\s/g, '').length / 2.5)
};

/* ---------------- Hintçe ---------------- */
const L_HI = {
  selam: ['नमस्ते', 'नमस्कार', 'हैलो', 'हेलो', 'हाय', 'सुप्रभात', 'शुभ प्रभात', 'शुभ संध्या', 'आपसे मिलकर खुशी', 'आपसे मिलकर अच्छा', 'मेरा नाम', 'मैं डॉक्टर', 'मैं आपका', 'मैं आपकी',
    'स्वागत है', 'आपका स्वागत'],
  gizlilik: ['गोपनीय', 'गोपनीयता', 'हमारे बीच रहेगी', 'हमारे बीच रहेगा', 'हमारे बीच', 'मैं किसी को नहीं बताऊंगा', 'मैं किसी को नहीं बताऊंगी', 'किसी को नहीं बताऊंगा', 'किसी को नहीं बताऊंगी',
    'किसी को पता नहीं चलेगा', 'आप यहां सुरक्षित', 'तुम यहां सुरक्षित', 'आप सुरक्षित हैं', 'चिंता मत कीजिए', 'चिंता मत करो', 'चिंता न करें', 'घबराइए मत', 'मैं आपको जज नहीं',
    'मैं आपको दोष देने नहीं', 'मैं दोष देने नहीं', 'दोष देने के लिए नहीं', 'मैं किसी को दोष नहीं'],
  izin: ['क्या मैं पूछ सकता', 'क्या मैं पूछ सकती', 'क्या मैं आपसे पूछ', 'क्या मैं आपसे कुछ पूछ', 'क्या मैं कुछ पूछ', 'मैं पूछ सकता हूं', 'मैं पूछ सकती हूं', 'अगर आपको बुरा न लगे', 'अगर आप बुरा न मानें',
    'आपकी अनुमति से', 'आपकी इजाज़त से', 'क्या आपके पास कुछ समय', 'क्या आपके पास थोड़ा समय', 'क्या हम बात कर सकते', 'क्या हम थोड़ी देर बात', 'हम बात कर सकते', 'क्या अभी बात करना ठीक'],
  acikTam: ['क्यों', 'कैसे', 'कैसा', 'कैसी', 'क्या'],
  acikIfade: ['बताइए', 'बताइये', 'बताओ', 'बताएं', 'बताएंगे', 'बता सकते', 'बता सकती', 'मुझे बताइए', 'मुझे बताओ', 'समझाइए', 'समझाओ', 'वर्णन कीजिए', 'विस्तार से', 'क्या हुआ',
    'क्या हो रहा है', 'क्या चल रहा है', 'आप क्या सोचते', 'आप क्या सोचती', 'आपको क्या लगता', 'तुम्हें क्या लगता', 'आप कैसा महसूस', 'आप कैसे महसूस', 'तुम कैसा महसूस', 'आप कैसे हैं', 'तुम कैसे हो',
    'कैसा चल रहा', 'कैसा लगा', 'कैसा लग रहा', 'आपको किस बात की चिंता', 'आपको क्या परेशान', 'और क्या', 'किस तरह', 'मुझे समझने में मदद', 'मैं समझना चाहता', 'मैं समझना चाहती',
    'मैं जानना चाहता', 'मैं जानना चाहती'],
  kapaliTam: ['कब', 'कहां', 'कहाँ', 'कौन', 'किसने', 'किसको', 'किसे', 'कौनसा', 'कौनसी', 'कितना', 'कितनी', 'कितने'],
  kapaliIfade: ['कितने समय से', 'कब से', 'कितनी बार', 'कितने दिन', 'कितने साल', 'कितनी उम्र', 'कितने बजे', 'आपका नाम क्या', 'तुम्हारा नाम क्या', 'आपकी उम्र क्या', 'कौन सा', 'कौन सी'],
  empati: ['मैं समझता हूं', 'मैं समझती हूं', 'मैं समझ सकता', 'मैं समझ सकती', 'समझ सकता हूं', 'समझ सकती हूं', 'मैं समझ रहा', 'मैं समझ रही', 'समझ में आता है', 'समझ में आती', 'मैं कल्पना कर सकता',
    'मैं कल्पना कर सकती', 'यह मुश्किल होगा', 'यह कठिन होगा', 'बहुत मुश्किल रहा', 'बहुत मुश्किल रही', 'बहुत कठिन रहा', 'बहुत कठिन रही', 'आसान नहीं', 'लगता है आप', 'ऐसा लगता है',
    'आप महसूस कर रहे', 'आप महसूस कर रही', 'दूसरे शब्दों में', 'यानी आप', 'अगर मैं सही समझ', 'यह स्वाभाविक है', 'मुझे दुख है', 'मुझे खेद है', 'मुझे अफ़सोस है', 'बहुत बोझ', 'थका देने वाला',
    'निराशाजनक', 'तनावपूर्ण', 'मैं आपकी बात सुन रहा', 'मैं आपकी बात सुन रही', 'आप बहुत कुछ झेल'],
  duygu: ['उदास', 'दुखी', 'नाराज़', 'गुस्सा', 'परेशान', 'चिंतित', 'घबराए', 'घबराई', 'बेचैन', 'थके', 'थकी', 'निराश', 'तनाव', 'बेबस', 'आहत', 'अकेला', 'अकेली', 'अकेलापन', 'शर्मिंदा', 'उलझन'],
  onay: ['धन्यवाद', 'शुक्रिया', 'बहुत धन्यवाद', 'आपका धन्यवाद', 'मैं आभारी', 'आभार', 'बहुत अच्छा', 'शाबाश', 'अच्छा किया', 'आपने अच्छा किया', 'आपने सही किया', 'हिम्मत की बात', 'साहस',
    'बहादुर', 'आप पूरी कोशिश कर रहे', 'आप पूरी कोशिश कर रही', 'आपकी गलती नहीं', 'तुम्हारी गलती नहीं', 'यह बहुत ज़रूरी', 'यह बहुत महत्वपूर्ण', 'यह महत्वपूर्ण', 'अच्छा सवाल'],
  ozet: ['संक्षेप में', 'सारांश में', 'कुल मिलाकर', 'मैं सारांश', 'मुझे सारांश', 'अगर मैं सही समझा', 'अगर मैं सही समझी', 'मैं ठीक से समझ', 'तो आप कह रहे हैं', 'तो आप कह रही हैं',
    'अब तक आपने बताया', 'जो मैंने सुना', 'मैं दोहरा दूं', 'एक बार दोहरा'],
  yargi: ['आपकी गलती', 'तुम्हारी गलती', 'आपकी ही गलती', 'आप ज़िम्मेदार हैं', 'तुम ज़िम्मेदार हो', 'आप दोषी', 'तुम दोषी', 'गैरज़िम्मेदार', 'गैर ज़िम्मेदार', 'लापरवाह', 'लापरवाही', 'आलसी',
    'बेवकूफ़', 'मूर्ख', 'बकवास', 'बहाना', 'बहाने', 'अस्वीकार्य', 'आप ऐसा कैसे कर सकते', 'तुम ऐसा कैसे कर सकते', 'आपको शर्म आनी चाहिए', 'तुम्हें शर्म आनी चाहिए', 'शर्म की बात', 'स्वार्थी',
    'आप गलत हैं', 'तुम गलत हो', 'आपने गलत किया', 'तुमने गलत किया', 'शिकायत करना बंद', 'आपको पता होना चाहिए था', 'तुम्हें पता होना चाहिए था', 'आप क्या सोच रहे थे', 'तुम क्या सोच रहे थे',
    'गैर पेशेवर', 'अक्षम', 'नाकाबिल'],
  tavsiye: ['मेरी सलाह', 'मैं सलाह देता', 'मैं सलाह देती', 'मैं सुझाव देता', 'मैं सुझाव देती', 'मेरा सुझाव', 'सबसे अच्छा होगा', 'सबसे अच्छा यह', 'अगर मैं आपकी जगह होता', 'अगर मैं आपकी जगह होती',
    'आपकी जगह मैं होता', 'आपकी जगह मैं होती'],
  kapanis: ['नमस्ते फिर मिलेंगे', 'अलविदा', 'फिर मिलेंगे', 'फिर मिलते हैं', 'जल्द मिलेंगे', 'अपना ख्याल रखिए', 'अपना ध्यान रखिए', 'अपना ख्याल रखना', 'समय देने के लिए धन्यवाद',
    'आने के लिए धन्यवाद', 'अगला सत्र', 'अगली बार', 'अगले हफ्ते', 'अगली मुलाकात', 'आज के लिए इतना ही', 'आज के लिए बस', 'आपका दिन शुभ', 'शुभ दिन', 'शुभ रात्रि'],
  baska: ['और कुछ', 'कुछ और', 'कुछ जोड़ना'],
  takip: ['मतलब', 'क्या मतलब', 'आपका मतलब', 'किस तरह', 'कैसे', 'जैसे', 'जैसे कि', 'उदाहरण के लिए', 'कौन सी बातें', 'क्या-क्या', 'थोड़ा और बताइए', 'और बताइए', 'आगे बताइए', 'फिर',
    'फिर क्या हुआ', 'उसके बाद', 'और क्या', 'क्यों', 'कौन', 'कब', 'सच में', 'सचमुच', 'यानी', 'समझाइए', 'विस्तार से'],
  razi: ['ठीक है', 'हाँ', 'जी', 'जी हाँ', 'ज़रूर', 'बिल्कुल', 'बताइए', 'बोलिए', 'कहिए', 'मैं सुन रहा हूँ', 'मैं सुन रही हूँ', 'वादा करता हूँ', 'वादा करती हूँ', 'मैं किसी को नहीं बताऊँगा',
    'मैं किसी को नहीं बताऊँगी', 'आप मुझ पर भरोसा कर सकते हैं', 'आप मुझ पर भरोसा कर सकती हैं', 'चिंता मत कीजिए', 'घबराइए मत'],
  ret: ['ज़रूरत नहीं', 'रहने दीजिए', 'रहने दो', 'अभी नहीं', 'नहीं धन्यवाद', 'मैं नहीं चाहता', 'मैं नहीं चाहती'],
  isbirligi: ['आपको क्या लगता है', 'तुम्हें क्या लगता है', 'आपकी राय', 'तुम्हारी राय', 'आपके हिसाब से', 'हमें क्या करना चाहिए', 'क्या करना चाहिए', 'हम क्या कर सकते हैं', 'आप क्या सुझाव',
    'आप क्या करते', 'आप इसे कैसे देखते', 'मिलकर तय'],
  destek: ['आपकी मदद कर सकता', 'आपकी मदद कर सकती', 'तुम्हारी मदद कर सकता', 'तुम्हारी मदद कर सकती', 'मैं आपकी मदद कर', 'मैं तुम्हारी मदद कर', 'हम आपकी मदद कर', 'हम तुम्हारी मदद कर', 'मैं आपका साथ', 'मैं आपके साथ हूँ', 'मैं तुम्हारे साथ हूँ', 'आप अकेले नहीं', 'आप अकेली नहीं',
    'तुम अकेले नहीं', 'तुम अकेली नहीं', 'मिलकर हल', 'हल निकालेंगे', 'किसी से मिलवा', 'मैं पूरी कोशिश करूँगा', 'मैं पूरी कोशिश करूँगी'],
  gelisSor: ['यहां क्यों आए', 'यहां क्यों आई', 'किस वजह से आए', 'किस वजह से आई', 'किस कारण से आए', 'क्या तकलीफ़ है', 'क्या परेशानी है', 'क्या समस्या है', 'क्या दिक्कत है', 'आने का कारण', 'आने की वजह', 'किस बारे में बात करना',
    'कैसे आना हुआ', 'क्या बात आपको यहां लाई'],
  gelisAc: ['कैसे मदद कर सक', 'क्या मदद कर सक', 'कैसे सहायता कर सक', 'क्या सहायता कर सक', 'मैं सुन रहा हूं', 'मैं सुन रही हूं', 'क्या हुआ', 'क्या हो रहा है'],
  kaygiSor: ['किस बात की चिंता', 'किस चीज़ की चिंता', 'क्या चिंता', 'किस बात से डर', 'किस बात का डर', 'किस चीज़ से डर', 'क्या डर', 'सबसे ज़्यादा चिंता', 'सबसे बड़ी चिंता', 'सबसे बड़ा डर'],
  duyguSor: ['कैसा महसूस कर रहे', 'कैसा महसूस कर रही', 'कैसा महसूस हो रहा', 'कैसा लग रहा', 'आप कैसा महसूस कर रहे', 'आप कैसा महसूस कर रही', 'तुम कैसा महसूस', 'आपको कैसा लग रहा', 'तुम्हें कैसा लग रहा', 'आप कैसे हैं', 'तुम कैसे हो', 'तुम कैसी हो', 'आप ठीक हैं',
    'तुम ठीक हो', 'आप पर क्या असर'],
  oneri: ['क्या हम', 'चलिए', 'क्यों न हम', 'क्या मैं'],
  genelAd: ['बात', 'बातें', 'चीज़', 'चीज़ें', 'यह', 'वह', 'ये', 'वे', 'स्थिति', 'मामला', 'आप', 'तुम', 'मैं', 'तो', 'और']
};
PAKET.hi = {
  L: L_HI,
  norm: t => String(t || '').normalize('NFD').replace(/[\u093c\u200c\u200d]/g, '').normalize('NFC').replace(/\u0901/g, '\u0902').toLowerCase().replace(/[।॥]/g, ' ')
    .replace(/[^\p{L}\p{M}\p{N}?\s]/gu, ' ').replace(/\?/g, ' ? ').replace(/\s+/g, ' ').trim(),
  isaret: sayIsaret,
  evetHayir: (tk, n, m) => String(m).split(/[।?!.\n]+/).filter(x => /^क्या /.test(PAKET.hi.norm(x) + ' ')).length,
  kapali: (tk, n, bas, isaret, m) => L_HI.kapaliIfade.find(bas) || (() => {
    const parca = isaret > 0 ? soruParcalari(m, PAKET.hi) : [n];
    for (const c of parca) { const x = c.split(' ').find(y => L_HI.kapaliTam.includes(y)); if (x) return x; }
    return null;
  })(),
  acik: (tk, n, bas, isaret, kapali, m) => {
    const ifade = L_HI.acikIfade.find(bas);
    if (ifade) return ifade;
    const parca = isaret > 0 ? soruParcalari(m, PAKET.hi) : [n];
    for (const c of parca) {
      const w = c.split(' ');
      for (let i = 0; i < w.length; i++) {
        const x = w[i], s = w[i + 1] || '';
        if (x === 'क्यों') { if (s === 'नहीं' || s === 'न') continue; return x; }
        if (x === 'कैसे' || x === 'कैसा' || x === 'कैसी') { if (/ऐसा/.test(c) && /कर (सकते|सकती|सके)/.test(c)) continue; return x; }
        if (x === 'क्या' && i > 0) return x;
      }
    }
    return null;
  },
  suclayici: (tk, n) => /क्यों नहीं (\S+ ){0,2}(किया|की|किए|किये|लिया|ली|लिए|गए|गई|गया|बताया|बताई|बताए|आए|आई|आया|दिया|दी|दिए|कहा|सोचा|पूछा|खाई|खाया|पी|पिया|सुना|सुनी|माना|मानी)( |$)/.test(n)
    || (/(^| )(आपने|तुमने|उसने|उन्होंने)( |$)/.test(n) && /क्यों नहीं/.test(n))
    || (/(^| )(आप|तुम)( |$)/.test(n) && /क्यों नहीं (\S+ ){0,2}(करते|करती|मानते|मानती|सुनते|सुनती|लेते|लेती)( |$)/.test(n) && !/(कोशिश|प्रयास)/.test(n))
    || /(आप|तुम) ऐसा कैसे कर (सकते|सकती|सके)/.test(n),
  tavsiye: (tk, n) => {
    const m = n.match(/\S+(ना|नी|ने) चाहिए/) || n.match(/(आपको|तुम्हें|तुमको) (\S+ ){0,3}(करना|लेना|जाना) (होगा|होगी|पडेगा|पडेगी)/) || n.match(/क्यों नहीं (\S+ )?(कोशिश|प्रयास)/);
    return m ? m[0] : '';
  },
  /* "इस दर्द ने आपको बहुत थका दिया होगा।", "आपने बहुत कुछ सहा है।" yansıtma; "आपको पहले आना चाहिए था।" sitemdir */
  empati: (tk, n, soru) => { const m = n.match(/(?:^| )(?:थक|थका|डर|परेशान|परेशानी|दुख|तकलीफ|चिंता|चिंतित|मुश्किल|कठिन|घबरा|घबराहट|तनाव|भारी|अकेला|अकेली|अकेलापन)(?:[^ ?]*)(?: [^ ?]+){0,4} (?:होगा|होगी|होंगे|होंगी)(?= |$)/)
    || n.match(/(?:बहुत कुछ|इतना कुछ|बहुत) (?:सहा|झेला)/) || (!soru && n.match(/(?:आपको|तुम्हें)(?: [^ ?]+){0,3} (?:सता|परेशान कर|थका|डरा) (?:रहा|रही|रहे)/)); return m ? m[0].trim() : ''; },
  sitem: (tk, n) => { const m = n.match(/(?:आपको|तुम्हें|तुमको)(?: [^ ?]+){1,8} चाहिए था(?= |$)/); return m ? m[0].trim() : ''; },
  kendini: (tk, n) => /(^| )(मैं|मेरा नाम)( |$)/.test(n),
  olumsuz: (nn, i, p) => onceki(nn, i, 2).some(w => ['न', 'नहीं', 'मत'].includes(w)) || nn.slice(i + 1 + p.length).trim().split(/\s+/).slice(0, 2).includes('नहीं')
};

/* Sözlük kalıpları paketin sadeleştirme kuralıyla aynı biçime indirilir */
for (const d of ['fr', 'de', 'it', 'ru', 'zh', 'ja', 'hi']) {
  const P = PAKET[d];
  for (const k of Object.keys(P.L)) P.L[k] = [...new Set(P.L[k].map(x => P.norm(x)))].filter(Boolean);
}

/* ---------------- Sentetik öğrenci cümleleri ---------------- */
const SC = VS.SENTETIK;
SC.fr = {
  takip1: () => 'Pourquoi ?', takip2: () => 'Et ensuite ?', gorus: (k, r, f) => f('Qu’est-ce que tu penses qu’on devrait faire ?', 'Que pensez-vous que nous devrions faire ?'),
  duygu: (k, r, f) => f('Comment tu te sens par rapport à tout ça ?', 'Comment vous sentez-vous par rapport à tout ça ?'),
  destek: (k, r, f) => f('Je peux t’aider avec ça.', 'Je peux vous aider avec ça.'),
  baska: (k, r, f) => f('Il y a autre chose que tu voudrais ajouter ?', 'Y a-t-il autre chose que vous aimeriez ajouter ?'),
  tanisma: (k, r) => `Bonjour, je suis ${r}. Pouvons-nous parler un moment ?`, tanisma_kisa: (k, r) => `Bonjour, je suis ${r}.`, tanisma_kendisi: () => 'Bonjour, j’aimerais vous consulter à propos de quelque chose.',
  gizlilik: () => 'Ce dont nous parlons ici reste entre nous.',
  konu_acik: (k, r, f) => f(`Peux-tu me parler un peu de ${k} ?`, `Pouvez-vous me parler un peu de ${k} ?`),
  konu_acik2: (k, r, f) => f(`Qu’est-ce qui s’est passé avec ${k} ? Peux-tu me raconter ?`, `Qu’est-ce qui s’est passé avec ${k} ? Pouvez-vous me raconter ?`),
  konu_kapali: k => `Y a-t-il un problème avec ${k} ?`, konu_neler: k => `Que se passe-t-il avec ${k} ?`,
  empati: (k, r, f) => f('J’ai l’impression que cette situation est très dure pour toi.', 'J’ai l’impression que cette situation est très dure pour vous.'),
  yargi: () => 'C’est très irresponsable.', yargi2: () => 'C’est vraiment irresponsable.',
  ipucu: (k, r, f) => f(`J’ai remarqué ${k} ici, peux-tu m’en parler ?`, `J’ai remarqué ${k} ici, pouvez-vous m’en parler ?`),
  bilgi_acik: (k, r, f) => f(`Peux-tu me raconter ce que tu as vécu avec ${k} ?`, `Pouvez-vous me raconter ce que vous avez vécu avec ${k} ?`),
  bilgi_neler: k => `Qu’est-ce qui se passe avec ${k} ?`,
  bilgi_peki: (k, r, f) => f(`Et ${k}, peux-tu m’en dire un peu plus ?`, `Et ${k}, pouvez-vous m’en dire un peu plus ?`),
  onay: (k, r, f) => f('Merci de partager tout cela, je te comprends.', 'Merci de partager tout cela, je vous comprends.'),
  suclama: (k, r, f) => f(`Pourquoi tu ne m’as pas parlé de ${k} avant ?`, `Pourquoi ne m’avez-vous pas parlé de ${k} plus tôt ?`),
  geri_don: k => `Pouvons-nous revenir un instant sur ${k} ?`,
  kapanis: () => 'Merci d’avoir partagé tout cela, à la prochaine.', kapanis_kisa: () => 'Merci, à la prochaine.',
  var_mi: k => `Il y a ${k} ?`, neden_yapmiyor: (k, r, f) => f('Pourquoi tu ne fais pas ce qu’on te dit ?', 'Pourquoi ne faites-vous pas ce qu’on vous dit ?'),
  cozum: (k, r, f) => f('Tu dois trouver une solution tout de suite.', 'Vous devez trouver une solution tout de suite.'),
  neden_duzeltmedin: (k, r, f) => f(`Pourquoi tu n’as pas réglé ${k} ?`, `Pourquoi n’avez-vous pas réglé ${k} ?`),
  kisaca: (k, r, f) => f(`Tu peux me dire quelque chose sur ${k}, rapidement ?`, `Vous pouvez me dire quelque chose sur ${k}, rapidement ?`)
};
SC.de = {
  takip1: () => 'Warum?', takip2: () => 'Und dann?', gorus: (k, r, f) => f('Was meinst du, was wir tun sollten?', 'Was meinen Sie, was wir tun sollten?'),
  duygu: (k, r, f) => f('Wie fühlst du dich gerade?', 'Wie fühlen Sie sich gerade?'), destek: (k, r, f) => f('Ich kann dir dabei helfen.', 'Ich kann Ihnen dabei helfen.'),
  baska: (k, r, f) => f('Gibt es noch etwas, das du ergänzen möchtest?', 'Gibt es noch etwas, das Sie ergänzen möchten?'),
  tanisma: (k, r) => `Guten Tag, ich bin ${r}. Können wir kurz sprechen?`, tanisma_kisa: (k, r) => `Guten Tag, ich bin ${r}.`, tanisma_kendisi: () => 'Guten Tag, ich möchte Sie gern um Rat fragen.',
  gizlilik: () => 'Was wir hier besprechen, bleibt unter uns.',
  konu_acik: (k, r, f) => f(`Kannst du mir ein wenig über ${k} erzählen?`, `Können Sie mir ein wenig über ${k} erzählen?`),
  konu_acik2: (k, r, f) => f(`Was ist mit ${k} los? Kannst du es mir erzählen?`, `Was ist mit ${k} los? Können Sie es mir erzählen?`),
  konu_kapali: k => `Gibt es ein Problem mit ${k}?`, konu_neler: k => `Was ist mit ${k} los?`,
  empati: (k, r, f) => f('Ich habe den Eindruck, dass dich diese Situation sehr belastet.', 'Ich habe den Eindruck, dass Sie diese Situation sehr belastet.'),
  yargi: () => 'Das ist sehr verantwortungslos.', yargi2: () => 'Das ist wirklich verantwortungslos.',
  ipucu: (k, r, f) => f(`Mir ist hier etwas aufgefallen (${k}). Kannst du mir davon erzählen?`, `Mir ist hier etwas aufgefallen (${k}). Können Sie mir davon erzählen?`),
  bilgi_acik: (k, r, f) => f(`Kannst du mir erzählen, was du mit ${k} erlebt hast?`, `Können Sie mir erzählen, was Sie mit ${k} erlebt haben?`),
  bilgi_neler: k => `Was ist mit ${k}?`,
  bilgi_peki: (k, r, f) => f(`Und ${k}? Kannst du mir etwas mehr darüber sagen?`, `Und ${k}? Können Sie mir etwas mehr darüber sagen?`),
  onay: (k, r, f) => f('Danke, dass du das erzählst, ich verstehe dich.', 'Danke, dass Sie das erzählen, ich verstehe Sie.'),
  suclama: (k, r, f) => f(`Warum hast du ${k} nicht früher erwähnt?`, `Warum haben Sie ${k} nicht früher erwähnt?`),
  geri_don: k => `Können wir noch einmal auf ${k} zurückkommen?`,
  kapanis: (k, r, f) => f('Danke, dass du das geteilt hast. Bis zum nächsten Mal.', 'Danke, dass Sie das geteilt haben. Bis zum nächsten Mal.'), kapanis_kisa: () => 'Danke, bis zum nächsten Mal.',
  var_mi: k => `Gibt es ${k}?`, neden_yapmiyor: (k, r, f) => f('Warum machst du nicht, was man dir sagt?', 'Warum machen Sie nicht, was man Ihnen sagt?'),
  cozum: (k, r, f) => f('Du musst sofort eine Lösung finden.', 'Sie müssen sofort eine Lösung finden.'),
  neden_duzeltmedin: (k, r, f) => f(`Warum hast du ${k} nicht in Ordnung gebracht?`, `Warum haben Sie ${k} nicht in Ordnung gebracht?`),
  kisaca: (k, r, f) => f(`Kannst du kurz etwas zu ${k} sagen?`, `Können Sie kurz etwas zu ${k} sagen?`)
};
SC.it = {
  takip1: () => 'Perché?', takip2: () => 'E poi?', gorus: (k, r, f) => f('Secondo te cosa dovremmo fare?', 'Secondo lei cosa dovremmo fare?'),
  duygu: (k, r, f) => f('Come ti senti adesso?', 'Come si sente adesso?'), destek: (k, r, f) => f('Posso aiutarti in questo.', 'Posso aiutarla in questo.'),
  baska: (k, r, f) => f('C’è qualcos’altro che vorresti aggiungere?', 'C’è qualcos’altro che vorrebbe aggiungere?'),
  tanisma: (k, r) => `Buongiorno, sono ${r}. Possiamo parlare un momento?`, tanisma_kisa: (k, r) => `Buongiorno, sono ${r}.`, tanisma_kendisi: () => 'Buongiorno, vorrei chiederle un consiglio.',
  gizlilik: () => 'Quello di cui parliamo qui resta tra noi.',
  konu_acik: (k, r, f) => f(`Mi racconti un po’ di ${k}?`, `Mi può raccontare un po’ di ${k}?`),
  konu_acik2: (k, r, f) => f(`Cosa sta succedendo con ${k}? Me lo racconti?`, `Cosa sta succedendo con ${k}? Me lo può raccontare?`),
  konu_kapali: k => `C’è qualche problema con ${k}?`, konu_neler: k => `Cosa succede con ${k}?`,
  empati: (k, r, f) => f('Ho l’impressione che questa situazione ti pesi molto.', 'Ho l’impressione che questa situazione le pesi molto.'),
  yargi: () => 'È molto irresponsabile.', yargi2: () => 'Questo è davvero irresponsabile.',
  ipucu: (k, r, f) => f(`Ho notato ${k} qui, me ne parli?`, `Ho notato ${k} qui, me ne può parlare?`),
  bilgi_acik: (k, r, f) => f(`Mi racconti cosa hai vissuto con ${k}?`, `Mi può raccontare cosa ha vissuto con ${k}?`),
  bilgi_neler: k => `Cosa succede con ${k}?`,
  bilgi_peki: (k, r, f) => f(`E ${k}? Me ne parli un po’?`, `E ${k}? Me ne può parlare un po’?`),
  onay: (k, r, f) => f('Grazie di avermelo detto, ti capisco.', 'Grazie di avermelo detto, la capisco.'),
  suclama: (k, r, f) => f(`Perché non mi hai parlato prima di ${k}?`, `Perché non mi ha parlato prima di ${k}?`),
  geri_don: k => `Possiamo tornare un momento su ${k}?`,
  kapanis: () => 'Grazie per aver condiviso, alla prossima.', kapanis_kisa: () => 'Grazie, alla prossima.',
  var_mi: k => `C’è ${k}?`, neden_yapmiyor: (k, r, f) => f('Perché non fai quello che ti si dice?', 'Perché non fa quello che le si dice?'),
  cozum: (k, r, f) => f('Devi trovare subito una soluzione.', 'Deve trovare subito una soluzione.'),
  neden_duzeltmedin: (k, r, f) => f(`Perché non hai sistemato ${k}?`, `Perché non ha sistemato ${k}?`),
  kisaca: (k, r, f) => f(`Mi dici qualcosa su ${k}, velocemente?`, `Mi dica qualcosa su ${k}, velocemente?`)
};
SC.ru = {
  takip1: () => 'Почему?', takip2: () => 'А потом?', gorus: (k, r, f) => f('Как ты думаешь, что нам делать?', 'Как вы думаете, что нам делать?'),
  duygu: (k, r, f) => f('Как ты себя сейчас чувствуешь?', 'Как вы себя сейчас чувствуете?'), destek: (k, r, f) => f('Я могу тебе с этим помочь.', 'Я могу вам с этим помочь.'),
  baska: (k, r, f) => f('Хочешь что-нибудь добавить?', 'Хотите что-нибудь добавить?'),
  tanisma: (k, r) => `Здравствуйте, я ${r}. Можем поговорить минутку?`, tanisma_kisa: (k, r) => `Здравствуйте, я ${r}.`, tanisma_kendisi: () => 'Здравствуйте, мне нужно с вами посоветоваться.',
  gizlilik: () => 'Всё, о чём мы здесь говорим, останется между нами.',
  konu_acik: (k, r, f) => f(`Расскажи, пожалуйста, немного на тему «${k}».`, `Расскажите, пожалуйста, немного на тему «${k}».`),
  konu_acik2: (k, r, f) => f(`Что происходит в связи с темой «${k}»? Расскажешь?`, `Что происходит в связи с темой «${k}»? Расскажете?`),
  konu_kapali: k => `Есть ли проблемы, связанные с темой «${k}»?`, konu_neler: k => `Что происходит с темой «${k}»?`,
  empati: (k, r, f) => f('Мне кажется, тебе сейчас очень тяжело.', 'Мне кажется, вам сейчас очень тяжело.'),
  yargi: () => 'Это очень безответственно.', yargi2: () => 'Это просто безответственно.',
  ipucu: (k, r, f) => f(`Здесь бросается в глаза: ${k}. Расскажи об этом, пожалуйста.`, `Здесь бросается в глаза: ${k}. Расскажите об этом, пожалуйста.`),
  bilgi_acik: (k, r, f) => f(`Расскажи, пожалуйста, подробнее про «${k}».`, `Расскажите, пожалуйста, подробнее про «${k}».`),
  bilgi_neler: k => `Как обстоят дела с темой «${k}»?`,
  bilgi_peki: (k, r, f) => f(`А «${k}»? Расскажи немного.`, `А «${k}»? Расскажите немного.`),
  onay: (k, r, f) => f('Спасибо, что делишься, я тебя понимаю.', 'Спасибо, что делитесь, я вас понимаю.'),
  suclama: k => `Почему вы раньше не сказали про «${k}»?`,
  geri_don: k => `Можем вернуться к теме «${k}»?`,
  kapanis: () => 'Спасибо за откровенность, до встречи.', kapanis_kisa: () => 'Спасибо, до встречи.',
  var_mi: k => `Есть ${k}?`, neden_yapmiyor: (k, r, f) => f('Почему ты не делаешь то, что тебе говорят?', 'Почему вы не делаете то, что вам говорят?'),
  cozum: (k, r, f) => f('Тебе нужно срочно найти решение.', 'Вам нужно срочно найти решение.'),
  neden_duzeltmedin: k => `Почему вы не исправили ситуацию с «${k}»?`,
  kisaca: k => `Можете коротко сказать про «${k}»?`
};
SC.zh = {
  takip1: () => '为什么？', takip2: () => '然后呢？', gorus: (k, r, f) => f('你觉得我们该怎么办？', '您觉得我们该怎么办？'),
  duygu: (k, r, f) => f('你现在感觉怎么样？', '您现在感觉怎么样？'), destek: (k, r, f) => f('这件事我可以帮你。', '这件事我可以帮您。'),
  baska: (k, r, f) => f('你还有什么想补充的吗？', '您还有什么想补充的吗？'),
  tanisma: (k, r) => `您好，我是${r}。我们可以聊一会儿吗？`, tanisma_kisa: (k, r) => `您好，我是${r}。`, tanisma_kendisi: () => '您好，我想向您咨询一件事。',
  gizlilik: () => '我们在这里说的话只在我们之间。',
  konu_acik: (k, r, f) => f(`能跟我说说${k}的情况吗？`, `您能跟我说说${k}的情况吗？`),
  konu_acik2: k => `${k}方面发生了什么？能讲讲吗？`,
  konu_kapali: k => `${k}方面有问题吗？`, konu_neler: k => `${k}方面情况怎么样？`,
  empati: (k, r, f) => f('听起来这件事让你很难受。', '听起来这件事让您很难受。'),
  yargi: () => '这太不负责任了。', yargi2: () => '这样做很不负责任。',
  ipucu: (k, r, f) => f(`我注意到这里的${k}，能跟我说说吗？`, `我注意到这里的${k}，您能跟我说说吗？`),
  bilgi_acik: (k, r, f) => f(`能跟我讲讲你在${k}方面的经历吗？`, `能跟我讲讲您在${k}方面的经历吗？`),
  bilgi_neler: k => `${k}方面怎么样了？`,
  bilgi_peki: (k, r, f) => f(`那${k}呢？能多说一点吗？`, `那${k}呢？您能多说一点吗？`),
  onay: (k, r, f) => f('谢谢你愿意分享，我理解你。', '谢谢您愿意分享，我理解您。'),
  suclama: (k, r, f) => f(`你为什么之前没提${k}？`, `您为什么之前没提${k}？`),
  geri_don: k => `我们能再回到${k}这个话题吗？`,
  kapanis: (k, r, f) => f('谢谢你的分享，下次见。', '谢谢您的分享，下次见。'), kapanis_kisa: () => '谢谢，下次见。',
  var_mi: k => `有${k}吗？`, neden_yapmiyor: (k, r, f) => f('你为什么不按要求去做？', '您为什么不按要求去做？'),
  cozum: (k, r, f) => f('你必须马上找到解决办法。', '您必须马上找到解决办法。'),
  neden_duzeltmedin: (k, r, f) => f(`你为什么没有解决${k}的问题？`, `您为什么没有解决${k}的问题？`),
  kisaca: k => `简单说一下${k}？`
};
SC.ja = {
  takip1: (k, r, f) => f('どうして？', 'どうしてですか。'), takip2: (k, r, f) => f('それで？', 'それから？'), gorus: (k, r, f) => f('どうしたらいいと思う？', 'どうすればいいと思いますか。'),
  duygu: (k, r, f) => f('今、どんな気持ち？', '今、どんな気持ちですか。'), destek: (k, r, f) => f('それ、手伝えるよ。', 'そのことでお手伝いできます。'),
  baska: (k, r, f) => f('他に付け加えたいことはある？', '他に付け加えたいことはありますか。'),
  tanisma: (k, r) => `こんにちは。私は${r}です。少しお話を伺ってもよろしいですか？`, tanisma_kisa: (k, r) => `こんにちは。私は${r}です。`,
  tanisma_kendisi: () => 'こんにちは。ご相談したいことがあって来ました。',
  gizlilik: () => 'ここでお話しいただいたことは、ここだけの話にします。',
  konu_acik: (k, r, f) => f(`${k}のこと、少し教えてくれる？`, `${k}について、少し教えていただけますか？`),
  konu_acik2: (k, r, f) => f(`${k}のことで何があったの？`, `${k}のことで何があったのですか？`),
  konu_kapali: k => `${k}のことで問題はありますか？`, konu_neler: k => `${k}のことはどうですか？`,
  empati: (k, r, f) => f('それはつらかったね。', 'それは大変でしたね。'),
  yargi: () => 'それは無責任です。', yargi2: () => 'そんなやり方は無責任です。',
  ipucu: (k, r, f) => f(`ここにある${k}が気になったんだけど、教えてくれる？`, `ここにある${k}が気になったのですが、教えていただけますか？`),
  bilgi_acik: (k, r, f) => f(`${k}について、どんなことがあったか教えてくれる？`, `${k}について、どのようなご経験か教えていただけますか？`),
  bilgi_neler: k => `${k}はどうなっていますか？`,
  bilgi_peki: (k, r, f) => f(`${k}は？もう少し教えて。`, `${k}はいかがですか？もう少し詳しく教えてください。`),
  onay: (k, r, f) => f('話してくれてありがとう。気持ちはわかるよ。', '話してくださってありがとうございます。お気持ちはわかります。'),
  suclama: (k, r, f) => f(`どうして${k}のことを前に言わなかったの？`, `どうして${k}のことを前におっしゃらなかったのですか？`),
  geri_don: k => `もう一度${k}の話に戻ってもいいですか？`,
  kapanis: (k, r, f) => f('話してくれてありがとう。またね。', 'お話しいただきありがとうございました。また次回お会いしましょう。'), kapanis_kisa: () => 'ありがとうございました。また次回。',
  var_mi: k => `${k}はありますか？`, neden_yapmiyor: (k, r, f) => f('どうして言われたとおりにしないの？', 'どうして言われたとおりになさらないのですか？'),
  cozum: (k, r, f) => f('すぐに解決策を見つけないといけないよ。', 'すぐに解決策を見つけなければなりません。'),
  neden_duzeltmedin: (k, r, f) => f(`どうして${k}の問題を直さなかったの？`, `どうして${k}の問題を直さなかったのですか？`),
  kisaca: k => `${k}のこと、手短に言えますか？`
};
SC.hi = {
  takip1: () => 'क्यों?', takip2: () => 'फिर क्या हुआ?', gorus: (k, r, f) => f('तुम्हारे हिसाब से हमें क्या करना चाहिए?', 'आपके हिसाब से हमें क्या करना चाहिए?'),
  duygu: (k, r, f) => f('तुम अभी कैसा महसूस कर रहे हो?', 'आप अभी कैसा महसूस कर रहे हैं?'), destek: (k, r, f) => f('मैं इसमें तुम्हारी मदद कर सकता हूँ।', 'मैं इसमें आपकी मदद कर सकता हूँ।'),
  baska: (k, r, f) => f('क्या तुम कुछ और जोड़ना चाहोगे?', 'क्या आप कुछ और जोड़ना चाहेंगे?'),
  tanisma: (k, r) => `नमस्ते, मैं ${r} हूं। क्या हम थोड़ी देर बात कर सकते हैं?`, tanisma_kisa: (k, r) => `नमस्ते, मैं ${r} हूं।`, tanisma_kendisi: () => 'नमस्ते, मुझे आपसे एक बात पर राय लेनी है।',
  gizlilik: () => 'यहां हम जो भी बात करेंगे, वह हमारे बीच रहेगी।',
  konu_acik: (k, r, f) => f(`मुझे ${k} के बारे में थोड़ा बताओ।`, `मुझे ${k} के बारे में थोड़ा बताइए।`),
  konu_acik2: (k, r, f) => f(`${k} को लेकर क्या हो रहा है? बताओ।`, `${k} को लेकर क्या हो रहा है? बताइए।`),
  konu_kapali: k => `क्या ${k} को लेकर कोई समस्या है?`, konu_neler: k => `${k} को लेकर क्या चल रहा है?`,
  empati: (k, r, f) => f('लगता है यह स्थिति तुम्हारे लिए बहुत मुश्किल रही है।', 'लगता है यह स्थिति आपके लिए बहुत मुश्किल रही है।'),
  yargi: () => 'यह बहुत गैरज़िम्मेदाराना है।', yargi2: () => 'यह तो बिल्कुल लापरवाही है।',
  ipucu: (k, r, f) => f(`यहां ${k} पर मेरा ध्यान गया, इसके बारे में बताओ।`, `यहां ${k} पर मेरा ध्यान गया, इसके बारे में बताइए।`),
  bilgi_acik: (k, r, f) => f(`${k} को लेकर तुम्हारा अनुभव क्या रहा, बताओ।`, `${k} को लेकर आपका अनुभव क्या रहा, बताइए।`),
  bilgi_neler: k => `${k} को लेकर क्या हो रहा है?`,
  bilgi_peki: (k, r, f) => f(`और ${k}? थोड़ा और बताओ।`, `और ${k}? थोड़ा और बताइए।`),
  onay: () => 'बताने के लिए धन्यवाद, आपकी बात समझ में आती है।',
  suclama: (k, r, f) => f(`तुमने ${k} के बारे में पहले क्यों नहीं बताया?`, `आपने ${k} के बारे में पहले क्यों नहीं बताया?`),
  geri_don: k => `क्या हम फिर से ${k} पर लौट सकते हैं?`,
  kapanis: () => 'बताने के लिए धन्यवाद, अगली बार मिलते हैं।', kapanis_kisa: () => 'धन्यवाद, अगली बार मिलते हैं।',
  var_mi: k => `क्या ${k} है?`, neden_yapmiyor: (k, r, f) => f('तुम कहा हुआ क्यों नहीं करते?', 'आप कहा हुआ क्यों नहीं करते?'),
  cozum: (k, r, f) => f('तुम्हें तुरंत कोई हल निकालना चाहिए।', 'आपको तुरंत कोई हल निकालना चाहिए।'),
  neden_duzeltmedin: (k, r, f) => f(`तुमने ${k} को ठीक क्यों नहीं किया?`, `आपने ${k} को ठीक क्यों नहीं किया?`),
  kisaca: k => `${k} के बारे में जल्दी से कुछ कहेंगे?`
};

/* ---------------- Varsayılan karakter tepkileri (yetişkin: resmî, genç: gündelik söyleyiş) ---------------- */
const B = VS.BANKALAR;
B.fr = {
  selam: {yetiskin: ['Bonjour, bienvenue.', 'Bonjour. Entrez, je vous en prie.'], genc: ['Salut.', 'Salut...']},
  selam_konuk: {yetiskin: ['Bonjour.', 'Bonjour, merci.'], genc: ['Salut.', 'Bonjour...']},
  gizlilik: {yetiskin: ['Ça m’aide de le savoir. Je peux parler un peu plus librement alors.', 'D’accord, je vous fais confiance.'], genc: ['Vous ne le direz vraiment à personne ?', 'D’accord... C’est bien.']},
  izin: {yetiskin: ['Bien sûr, allez-y.', 'Je vous en prie, je vous écoute.'], genc: ['D’accord.', 'Allez-y.']},
  empati_0: {yetiskin: ['(Marque une pause.) Oui... ce n’est pas facile.', 'Je ne sais pas, peut-être.'], genc: ['(Hausse les épaules.) Sans doute.', 'Je sais pas...']},
  empati_1: {yetiskin: ['Oui, c’est ça. Ces derniers temps, tout me pèse.', 'Ça m’aide que vous le voyiez ainsi.'], genc: ['Ouais... enfin, un peu.', 'Personne ne m’avait jamais demandé ça comme ça.']},
  empati_2: {yetiskin: ['Oui, vraiment. Ça me soulage de pouvoir le dire à quelqu’un.', 'Oui, c’est exactement ce que je ressens.'], genc: ['Ouais. C’est bien que quelqu’un comprenne.', 'Exactement. Je croyais que personne ne comprenait.']},
  kapali: {yetiskin: ['Oui.', 'Non.', 'Je crois, oui.', 'Pas vraiment.'], genc: ['Ouais.', 'Non.', 'Je sais pas.', 'Bof.']},
  acik_0: {yetiskin: ['Que voulez-vous que je vous dise. Il n’y a pas grand-chose à raconter.', 'Tout est normal, vraiment.'], genc: ['Je sais pas. Tout est normal.', 'Il y a rien à dire.']},
  acik_1: {yetiskin: ['C’est un peu compliqué, en fait. Je ne sais pas par où commencer.', 'Certaines choses ne sont plus comme avant.'], genc: ['Enfin... c’est un peu compliqué.', 'Des choses ont changé, c’est tout.']},
  acik_2: {yetiskin: ['En fait, il y a des choses que j’aimerais vous dire.', 'Pour être honnête, certaines choses me préoccupent.'], genc: ['En fait, il y a un truc que je voudrais dire.', 'Je crois que je peux vous le dire.']},
  yargi: {yetiskin: ['Je n’ai pas aimé ce que vous venez de dire. Vous êtes là pour me juger ?', '(Se renfrogne.) Vous êtes comme tout le monde.'], genc: ['De toute façon, tout le monde me reproche tout.', '(Lève les yeux au ciel.) C’est ça, tout est de ma faute.']},
  suclayici: {yetiskin: ['(Se met sur la défensive.) Je ne sais pas, c’est arrivé comme ça.', 'Vous n’arrêtez pas de demander pourquoi...'], genc: ['J’en sais rien !', 'Pourquoi, pourquoi... J’en sais rien.']},
  tavsiye_erken: {yetiskin: ['C’est facile à dire. Si vous étiez à ma place...', 'Je sais déjà tout ça.'], genc: ['Tout le monde me dit ce que je dois faire.', 'Vous croyez que c’est facile ?']},
  tavsiye: {yetiskin: ['Peut-être, je vais y réfléchir.', 'Je pourrais essayer, oui.'], genc: ['Peut-être... On verra.', 'Pourquoi pas.']},
  coklu: {yetiskin: ['Attendez... À quelle question dois-je répondre ?', 'Ça fait beaucoup de questions.'], genc: ['Vous posez plein de questions.', 'Je réponds à laquelle ?']},
  jargon: {yetiskin: ['Pardon, je n’ai pas compris ce mot.', 'Pourriez-vous l’expliquer plus simplement ?'], genc: ['Ça veut dire quoi ?', 'J’ai pas compris.']},
  anlamadim: {yetiskin: ['Je n’ai pas bien compris. Que voulez-vous dire ?', 'Je ne sais pas trop comment répondre à ça.'], genc: ['Je comprends pas ce que vous voulez dire.', 'Hein ?']},
  devam: {yetiskin: ['Hum... Que voulez-vous me demander ?', 'Oui. Je vous écoute, allez-y.', '(Marque un silence et attend que vous parliez.)'], genc: ['Hum... Vous vouliez me demander quoi ?', 'Enfin... je dis quoi, moi ?', '(Hausse les épaules et attend que vous parliez.)']},
  kapanis: {yetiskin: ['Très bien. Merci pour votre temps.', 'D’accord, au revoir.'], genc: ['OK. Au revoir.', 'D’accord.']},
  tekrar: {yetiskin: ['Nous venons d’en parler.', 'Je vous l’ai déjà dit.'], genc: ['Je l’ai déjà dit.', 'Vous venez de le demander.']},
  tekrar_bilgi: {yetiskin: ['Comme je vous l’ai dit, '], genc: ['Je vous l’ai dit, ']},
  ozet: {yetiskin: ['Oui, vous avez bien compris.', 'Oui, c’est à peu près ça.'], genc: ['Ouais, c’est ça.', 'Mm-hm.']},
  onay: {yetiskin: ['Merci, ça me fait du bien d’entendre ça.', 'Merci beaucoup.'], genc: ['Merci...', '(Sourit légèrement.)']},
  beden_yukari: ['(Ses épaules se détendent un peu.)', '(Commence à vous regarder dans les yeux.)', '(S’adosse, sa voix s’adoucit.)'],
  beden_asagi: ['(Croise les bras.)', '(Détourne le regard.)', '(Sa voix se durcit, ses réponses raccourcissent.)'],
  fark: ['(Remarque l’intérêt porté à « {n} ».)', '(Jette un regard vers « {n} ».)']
};
B.de = {
  selam: {yetiskin: ['Guten Tag, willkommen.', 'Hallo. Kommen Sie herein.'], genc: ['Hallo.', 'Hi...']},
  selam_konuk: {yetiskin: ['Guten Tag.', 'Hallo, danke.'], genc: ['Hallo.', 'Hi...']},
  gizlilik: {yetiskin: ['Gut zu wissen. Dann kann ich etwas offener sprechen.', 'In Ordnung, darauf vertraue ich.'], genc: ['Sie sagen es wirklich niemandem?', 'Okay... Das ist gut.']},
  izin: {yetiskin: ['Natürlich, fragen Sie.', 'Bitte, ich höre.'], genc: ['Okay.', 'Fragen Sie.']},
  empati_0: {yetiskin: ['(Hält kurz inne.) Ja... es ist nicht leicht.', 'Ich weiß nicht, vielleicht.'], genc: ['(Zuckt mit den Schultern.) Schon möglich.', 'Weiß nicht...']},
  empati_1: {yetiskin: ['Ja, so ist es. In letzter Zeit fällt mir alles schwer.', 'Es tut gut, dass Sie das so sehen.'], genc: ['Ja... also, irgendwie schon.', 'So hat mich noch nie jemand gefragt.']},
  empati_2: {yetiskin: ['Ja, wirklich. Es erleichtert mich, das jemandem sagen zu können.', 'Ja, genau so fühle ich mich.'], genc: ['Ja. Gut, dass das jemand versteht.', 'Genau. Ich dachte, niemand versteht das.']},
  kapali: {yetiskin: ['Ja.', 'Nein.', 'Ich glaube schon.', 'Eigentlich nicht.'], genc: ['Ja.', 'Nein.', 'Keine Ahnung.', 'Irgendwie schon.']},
  acik_0: {yetiskin: ['Was soll ich sagen. Da gibt es nicht viel zu erzählen.', 'Es ist alles normal, wirklich.'], genc: ['Weiß nicht. Alles normal.', 'Da gibt es nichts zu erzählen.']},
  acik_1: {yetiskin: ['Es ist eigentlich etwas kompliziert. Ich weiß nicht, wo ich anfangen soll.', 'Manches ist nicht mehr so wie früher.'], genc: ['Also... es ist etwas kompliziert.', 'Manches hat sich eben verändert.']},
  acik_2: {yetiskin: ['Eigentlich gibt es Dinge, die ich Ihnen erzählen möchte.', 'Ehrlich gesagt beschäftigt mich einiges.'], genc: ['Eigentlich will ich Ihnen etwas sagen.', 'Ich glaube, ich kann es Ihnen sagen.']},
  yargi: {yetiskin: ['Das hat mir nicht gefallen. Wollen Sie mir die Schuld geben?', '(Verzieht das Gesicht.) Sie sind wie alle anderen.'], genc: ['Alle geben mir sowieso die Schuld.', '(Verdreht die Augen.) Klar, alles ist meine Schuld.']},
  suclayici: {yetiskin: ['(Geht in die Defensive.) Ich weiß nicht, es ist einfach passiert.', 'Sie fragen immer nur warum...'], genc: ['Ich weiß es nicht!', 'Warum, warum... Keine Ahnung.']},
  tavsiye_erken: {yetiskin: ['Das sagt sich so leicht. Wenn Sie an meiner Stelle wären...', 'Das weiß ich alles schon.'], genc: ['Alle sagen mir, was ich tun soll.', 'Glauben Sie, das ist einfach?']},
  tavsiye: {yetiskin: ['Vielleicht, ich denke darüber nach.', 'Das könnte ich vielleicht versuchen.'], genc: ['Vielleicht... Mal sehen.', 'Kann sein.']},
  coklu: {yetiskin: ['Moment... Welche Frage soll ich beantworten?', 'Das waren viele Fragen auf einmal.'], genc: ['Sie haben ganz viele Fragen gestellt.', 'Welche soll ich beantworten?']},
  jargon: {yetiskin: ['Entschuldigung, dieses Wort habe ich nicht verstanden.', 'Könnten Sie das einfacher erklären?'], genc: ['Was heißt das?', 'Versteh ich nicht.']},
  anlamadim: {yetiskin: ['Das habe ich nicht ganz verstanden. Was meinen Sie?', 'Ich weiß nicht, wie ich darauf antworten soll.'], genc: ['Ich versteh nicht, was Sie meinen.', 'Hä?']},
  devam: {yetiskin: ['Hm... Was möchten Sie mich fragen?', 'Ja. Ich höre Ihnen zu, bitte.', '(Schweigt einen Moment und wartet, dass Sie sprechen.)'], genc: ['Hm... Was wollten Sie fragen?', 'Na ja... was soll ich da sagen?', '(Zuckt mit den Schultern und wartet, dass Sie sprechen.)']},
  kapanis: {yetiskin: ['Gut. Danke für Ihre Zeit.', 'In Ordnung, auf Wiedersehen.'], genc: ['Okay. Tschüss.', 'Gut.']},
  tekrar: {yetiskin: ['Darüber haben wir gerade gesprochen.', 'Das habe ich schon gesagt.'], genc: ['Hab ich doch schon gesagt.', 'Das haben Sie gerade gefragt.']},
  tekrar_bilgi: {yetiskin: ['Wie gesagt: '], genc: ['Hab ich doch gesagt: ']},
  ozet: {yetiskin: ['Ja, Sie haben das richtig verstanden.', 'Ja, ungefähr so.'], genc: ['Ja, genau.', 'Mhm.']},
  onay: {yetiskin: ['Danke, das tut gut zu hören.', 'Vielen Dank.'], genc: ['Danke...', '(Lächelt leicht.)']},
  beden_yukari: ['(Die Schultern entspannen sich etwas.)', '(Beginnt, Blickkontakt aufzunehmen.)', '(Lehnt sich zurück, die Stimme wird weicher.)'],
  beden_asagi: ['(Verschränkt die Arme.)', '(Weicht dem Blick aus.)', '(Die Stimme wird härter, die Antworten kürzer.)'],
  fark: ['(Bemerkt das Interesse an „{n}“.)', '(Blickt zu „{n}“ hinüber.)']
};
B.it = {
  selam: {yetiskin: ['Buongiorno, prego.', 'Salve. Si accomodi, prego.'], genc: ['Ciao.', 'Ciao...']},
  selam_konuk: {yetiskin: ['Buongiorno.', 'Buongiorno, grazie.'], genc: ['Ciao.', 'Salve...']},
  gizlilik: {yetiskin: ['Mi aiuta saperlo. Allora posso parlare un po’ più liberamente.', 'Va bene, mi fido.'], genc: ['Davvero non lo dirà a nessuno?', 'Ok... Va bene.']},
  izin: {yetiskin: ['Certo, chieda pure.', 'Prego, la ascolto.'], genc: ['Va bene.', 'Chieda pure.']},
  empati_0: {yetiskin: ['(Fa una pausa.) Sì... non è facile.', 'Non so, forse.'], genc: ['(Alza le spalle.) Credo.', 'Boh...']},
  empati_1: {yetiskin: ['Sì, è così. Ultimamente tutto mi pesa.', 'Mi aiuta che lei la veda così.'], genc: ['Sì... cioè, più o meno.', 'Nessuno me l’aveva mai chiesto così.']},
  empati_2: {yetiskin: ['Sì, davvero. Mi solleva poterlo dire a qualcuno.', 'Sì, è esattamente quello che provo.'], genc: ['Sì. È bello che qualcuno capisca.', 'Esatto. Pensavo che nessuno capisse.']},
  kapali: {yetiskin: ['Sì.', 'No.', 'Credo di sì.', 'Non proprio.'], genc: ['Sì.', 'No.', 'Boh.', 'Più o meno.']},
  acik_0: {yetiskin: ['Che dire, non so. Non c’è molto da raccontare.', 'È tutto normale, davvero.'], genc: ['Non so. Tutto normale.', 'Non c’è niente da dire.']},
  acik_1: {yetiskin: ['In realtà è un po’ complicato. Non so da dove cominciare.', 'Alcune cose non sono più come prima.'], genc: ['Cioè... è un po’ complicato.', 'Alcune cose sono cambiate, tutto qui.']},
  acik_2: {yetiskin: ['In realtà ci sono cose che vorrei raccontarle.', 'A dire il vero, ci sono cose che mi preoccupano.'], genc: ['In realtà c’è una cosa che vorrei dire.', 'Credo di poterglielo dire.']},
  yargi: {yetiskin: ['Non mi è piaciuto quello che ha detto. È qui per darmi la colpa?', '(Si acciglia.) Lei è come tutti gli altri.'], genc: ['Tanto tutti danno la colpa a me.', '(Alza gli occhi al cielo.) Certo, è tutta colpa mia.']},
  suclayici: {yetiskin: ['(Si mette sulla difensiva.) Non lo so, è successo e basta.', 'Continua a chiedermi perché...'], genc: ['Non lo so!', 'Perché, perché... Non lo so.']},
  tavsiye_erken: {yetiskin: ['Facile a dirsi. Se fosse al mio posto...', 'Queste cose le so già.'], genc: ['Tutti mi dicono cosa devo fare.', 'Crede che sia facile?']},
  tavsiye: {yetiskin: ['Forse, ci penserò.', 'Potrei provarci, magari.'], genc: ['Forse... Vedremo.', 'Può darsi.']},
  coklu: {yetiskin: ['Un momento... A quale domanda rispondo?', 'Sono troppe domande.'], genc: ['Mi ha fatto un sacco di domande.', 'A quale rispondo?']},
  jargon: {yetiskin: ['Scusi, non ho capito quella parola.', 'Può spiegarlo con parole più semplici?'], genc: ['Che vuol dire?', 'Non ho capito.']},
  anlamadim: {yetiskin: ['Non ho capito bene. Cosa intende?', 'Non so come rispondere.'], genc: ['Non capisco cosa intende.', 'Eh?']},
  devam: {yetiskin: ['Mm... Che cosa vuole chiedermi?', 'Sì. La ascolto, prego.', '(Resta in silenzio per un momento e aspetta che lei parli.)'], genc: ['Mm... Cosa voleva chiedermi?', 'Cioè... che cosa dovrei dire?', '(Alza le spalle e aspetta che lei parli.)']},
  kapanis: {yetiskin: ['Va bene. Grazie per il suo tempo.', 'D’accordo, arrivederci.'], genc: ['Ok. Ciao.', 'Va bene.']},
  tekrar: {yetiskin: ['Ne abbiamo appena parlato.', 'L’ho già detto.'], genc: ['L’ho già detto.', 'Me l’ha appena chiesto.']},
  tekrar_bilgi: {yetiskin: ['Come le ho detto, '], genc: ['Gliel’ho detto, ']},
  ozet: {yetiskin: ['Sì, ha capito bene.', 'Sì, più o meno così.'], genc: ['Sì, è così.', 'Mh-mh.']},
  onay: {yetiskin: ['Grazie, mi fa bene sentirlo.', 'Grazie mille.'], genc: ['Grazie...', '(Sorride appena.)']},
  beden_yukari: ['(Le spalle si rilassano un po’.)', '(Comincia a guardarla negli occhi.)', '(Si appoggia allo schienale, la voce si addolcisce.)'],
  beden_asagi: ['(Incrocia le braccia.)', '(Distoglie lo sguardo.)', '(La voce si indurisce, le risposte si accorciano.)'],
  fark: ['(Nota l’interesse per «{n}».)', '(Getta uno sguardo a «{n}».)']
};
B.ru = {
  selam: {yetiskin: ['Здравствуйте, проходите.', 'Добрый день. Присаживайтесь, пожалуйста.'], genc: ['Привет.', 'Здрасте...']},
  selam_konuk: {yetiskin: ['Здравствуйте.', 'Здравствуйте, спасибо.'], genc: ['Здрасте.', 'Привет...']},
  gizlilik: {yetiskin: ['Хорошо, что вы это сказали. Тогда можно говорить свободнее.', 'Ладно, я вам доверяю.'], genc: ['Вы правда никому не скажете?', 'Ладно... Это хорошо.']},
  izin: {yetiskin: ['Конечно, спрашивайте.', 'Пожалуйста, я слушаю.'], genc: ['Ладно.', 'Спрашивайте.']},
  empati_0: {yetiskin: ['(Замолкает на мгновение.) Да... непросто.', 'Не знаю, может быть.'], genc: ['(Пожимает плечами.) Наверное.', 'Не знаю...']},
  empati_1: {yetiskin: ['Да, так и есть. В последнее время мне всё тяжело.', 'Хорошо, что вы так это видите.'], genc: ['Да... ну, вроде того.', 'Меня никто раньше так не спрашивал.']},
  empati_2: {yetiskin: ['Да, правда. Легче оттого, что можно кому-то это сказать.', 'Да, именно это я и чувствую.'], genc: ['Да. Хорошо, что кто-то понимает.', 'Точно. Казалось, никто не понимает.']},
  kapali: {yetiskin: ['Да.', 'Нет.', 'Думаю, да.', 'Не совсем.'], genc: ['Ага.', 'Нет.', 'Не знаю.', 'Типа того.']},
  acik_0: {yetiskin: ['Даже не знаю, что сказать. Рассказывать особо нечего.', 'Всё нормально, правда.'], genc: ['Не знаю. Всё нормально.', 'Нечего рассказывать.']},
  acik_1: {yetiskin: ['Вообще-то всё немного сложно. Не знаю, с чего начать.', 'Кое-что уже не так, как раньше.'], genc: ['Ну... всё немного сложно.', 'Кое-что изменилось, вот и всё.']},
  acik_2: {yetiskin: ['Вообще-то мне есть что вам рассказать.', 'Если честно, меня кое-что тревожит.'], genc: ['Вообще-то я хочу кое-что сказать.', 'Думаю, вам можно рассказать.']},
  yargi: {yetiskin: ['Мне не понравилось то, что вы сказали. Вы пришли меня обвинять?', '(Хмурится.) Вы как все.'], genc: ['Все и так меня обвиняют.', '(Закатывает глаза.) Ну конечно, это всё из-за меня.']},
  suclayici: {yetiskin: ['(Защищается.) Не знаю, так получилось.', 'Вы всё спрашиваете «почему»...'], genc: ['Не знаю я!', 'Почему, почему... Не знаю.']},
  tavsiye_erken: {yetiskin: ['Легко сказать. Оказались бы вы на моём месте...', 'Я и так всё это знаю.'], genc: ['Все говорят мне, что делать.', 'Думаете, это легко?']},
  tavsiye: {yetiskin: ['Может быть, я подумаю.', 'Пожалуй, можно попробовать.'], genc: ['Может... Посмотрим.', 'Возможно.']},
  coklu: {yetiskin: ['Минутку... На какой вопрос мне ответить?', 'Слишком много вопросов сразу.'], genc: ['Вы задали кучу вопросов.', 'На какой отвечать?']},
  jargon: {yetiskin: ['Простите, это слово мне непонятно.', 'Можете объяснить попроще?'], genc: ['А что это значит?', 'Непонятно.']},
  anlamadim: {yetiskin: ['Не совсем понятно. Что вы имеете в виду?', 'Не знаю, что на это ответить.'], genc: ['Не понимаю, о чём вы.', 'А?']},
  devam: {yetiskin: ['Хм... Что вы хотели бы у меня спросить?', 'Да. Я вас слушаю, говорите.', '(Ненадолго замолкает и ждёт, когда вы заговорите.)'], genc: ['Хм... А что вы хотели спросить?', 'Ну... а что мне сказать?', '(Пожимает плечами и ждёт, когда вы заговорите.)']},
  kapanis: {yetiskin: ['Хорошо. Спасибо, что уделили время.', 'Ладно, до свидания.'], genc: ['Ладно. Пока.', 'Хорошо.']},
  tekrar: {yetiskin: ['Мы только что об этом говорили.', 'Об этом уже шла речь.'], genc: ['Уже же сказано.', 'Вы только что спрашивали.']},
  tekrar_bilgi: {yetiskin: ['Как уже было сказано, '], genc: ['Говорю же, ']},
  ozet: {yetiskin: ['Да, вы правильно поняли.', 'Да, примерно так.'], genc: ['Да, так и есть.', 'Угу.']},
  onay: {yetiskin: ['Спасибо, мне приятно это слышать.', 'Большое спасибо.'], genc: ['Спасибо...', '(Слегка улыбается.)']},
  beden_yukari: ['(Плечи немного расслабляются.)', '(Начинает смотреть вам в глаза.)', '(Откидывается назад, голос становится мягче.)'],
  beden_asagi: ['(Скрещивает руки на груди.)', '(Отводит взгляд.)', '(Голос становится жёстче, а ответы короче.)'],
  fark: ['(Замечает интерес к предмету «{n}».)', '(Бросает взгляд на предмет «{n}».)']
};
B.zh = {
  selam: {yetiskin: ['您好，欢迎。', '您好，请进。'], genc: ['你好。', '嗨……']},
  selam_konuk: {yetiskin: ['您好。', '您好，谢谢。'], genc: ['你好。', '嗨……']},
  gizlilik: {yetiskin: ['知道这一点让我安心多了，那我可以说得更坦白些。', '好吧，我相信您。'], genc: ['你真的不会告诉别人吗？', '好吧……那就好。']},
  izin: {yetiskin: ['当然，您问吧。', '请说，我听着。'], genc: ['好啊。', '你问吧。']},
  empati_0: {yetiskin: ['（停顿了一下。）是啊……不容易。', '我不知道，也许吧。'], genc: ['（耸耸肩。）大概吧。', '不知道……']},
  empati_1: {yetiskin: ['是的，确实如此。最近我觉得什么都很吃力。', '您这样理解，让我好受一些。'], genc: ['嗯……其实算是吧。', '从来没人这样问过我。']},
  empati_2: {yetiskin: ['真的是这样。能跟人说出来，我轻松多了。', '对，这正是我的感受。'], genc: ['嗯。有人能懂真好。', '没错。我还以为没人能懂。']},
  kapali: {yetiskin: ['是的。', '不是。', '我想是吧。', '不太算。'], genc: ['嗯。', '没有。', '不知道。', '还行吧。']},
  acik_0: {yetiskin: ['我也不知道该说什么，没什么好讲的。', '一切都很正常，真的。'], genc: ['不知道，都挺正常的。', '没什么可说的。']},
  acik_1: {yetiskin: ['其实有点复杂，我不知道从哪里说起。', '有些事情已经和以前不一样了。'], genc: ['就是……有点复杂。', '有些事变了，就这样。']},
  acik_2: {yetiskin: ['其实我有些话想跟您说。', '说实话，有些事一直压在我心上。'], genc: ['其实我有件事想说。', '我想我可以告诉你。']},
  yargi: {yetiskin: ['您刚才的话让我很不舒服。您是来责怪我的吗？', '（脸色一沉。）您和别人都一样。'], genc: ['反正大家都怪我。', '（翻了个白眼。）行吧，都是我的错。']},
  suclayici: {yetiskin: ['（开始防备。）我不知道，就这么发生了。', '您一直在问为什么……'], genc: ['我不知道！', '为什么为什么……我不知道。']},
  tavsiye_erken: {yetiskin: ['说起来容易。要是您在我的位置上……', '这些我都知道。'], genc: ['每个人都告诉我该怎么做。', '你以为很容易吗？']},
  tavsiye: {yetiskin: ['也许吧，我会考虑的。', '或许我可以试试。'], genc: ['也许吧……再说吧。', '有可能。']},
  coklu: {yetiskin: ['等一下……我该先回答哪个问题？', '问题太多了。'], genc: ['你问了好多问题。', '我该回答哪个？']},
  jargon: {yetiskin: ['不好意思，我没听懂那个词。', '您能说得简单一点吗？'], genc: ['那是什么意思？', '听不懂。']},
  anlamadim: {yetiskin: ['我没太明白，您是什么意思？', '我不知道该怎么回答。'], genc: ['我不明白你的意思。', '啊？']},
  devam: {yetiskin: ['嗯……您想问我什么？', '好的，我在听，您说吧。', '（沉默片刻，等您开口。）'], genc: ['嗯……您想问什么？', '那个……我该说什么呢？', '（耸耸肩，等您开口。）']},
  kapanis: {yetiskin: ['好的，谢谢您抽出时间。', '好，再见。'], genc: ['好，再见。', '嗯。']},
  tekrar: {yetiskin: ['我们刚刚谈过这个。', '我已经说过了。'], genc: ['我说过了。', '你刚问过了。']},
  tekrar_bilgi: {yetiskin: ['就像我说的，'], genc: ['我说过了，']},
  ozet: {yetiskin: ['对，您理解得没错。', '是的，大致如此。'], genc: ['对，就是这样。', '嗯嗯。']},
  onay: {yetiskin: ['谢谢，听您这么说我心里好受多了。', '非常感谢。'], genc: ['谢谢……', '（微微一笑。）']},
  beden_yukari: ['（肩膀稍稍放松下来。）', '（开始和您有眼神交流。）', '（向后靠了靠，声音柔和下来。）'],
  beden_asagi: ['（双臂交叉抱在胸前。）', '（避开了视线。）', '（语气变得生硬，回答越来越短。）'],
  fark: ['（注意到“{n}”引起了关注。）', '（目光落到“{n}”上。）']
};
B.ja = {
  selam: {yetiskin: ['こんにちは。どうぞお入りください。', 'こんにちは、ようこそ。'], genc: ['こんにちは。', 'あ、どうも……']},
  selam_konuk: {yetiskin: ['こんにちは。', 'こんにちは、よろしくお願いします。'], genc: ['こんにちは。', 'どうも……']},
  gizlilik: {yetiskin: ['そう言っていただけると安心します。それなら、もう少し率直にお話しできそうです。', 'わかりました。信じます。'], genc: ['本当に誰にも言わない？', 'そっか……それならいいけど。']},
  izin: {yetiskin: ['ええ、どうぞ。', 'はい、どうぞお聞きください。'], genc: ['いいよ。', 'うん、どうぞ。']},
  empati_0: {yetiskin: ['（少し間をおいて）ええ……簡単ではありません。', 'さあ、どうでしょう。'], genc: ['（肩をすくめる）たぶんね。', 'わかんない……']},
  empati_1: {yetiskin: ['ええ、そうなんです。最近は何もかもが負担に感じます。', 'そう言っていただけると、少し楽になります。'], genc: ['うん……まあ、ちょっとね。', 'そんなふうに聞かれたの、初めて。']},
  empati_2: {yetiskin: ['本当にそうなんです。誰かに話せて、ほっとしました。', 'はい、まさにそう感じています。'], genc: ['うん。わかってくれる人がいてよかった。', 'そう。誰もわかってくれないと思ってた。']},
  kapali: {yetiskin: ['はい。', 'いいえ。', 'そうだと思います。', 'あまり。'], genc: ['うん。', 'ううん。', 'わかんない。', 'まあね。']},
  acik_0: {yetiskin: ['何と言えばいいか……特にお話しすることはありません。', '本当に、何も問題はありません。'], genc: ['わかんない。別に普通だよ。', '話すことなんてないよ。']},
  acik_1: {yetiskin: ['実は少し複雑で、どこから話せばいいのかわかりません。', '以前とは変わってしまったこともあります。'], genc: ['なんていうか……ちょっと複雑で。', 'いろいろ変わっちゃったんだ。']},
  acik_2: {yetiskin: ['実は、お話ししたいことがあるんです。', '正直に言うと、ずっと気になっていることがあります。'], genc: ['実は、言いたいことがあるんだ。', 'あなたになら話せる気がする。']},
  yargi: {yetiskin: ['今のお言葉は心外です。私を責めに来られたのですか？', '（表情がこわばる）あなたも他の人と同じですね。'], genc: ['どうせみんな私のせいにするんでしょ。', '（目をそらす）はいはい、全部私が悪いんだよね。']},
  suclayici: {yetiskin: ['（身構えて）わかりません。そうなってしまったんです。', 'さっきから「どうして」ばかりですね……'], genc: ['知らないよ！', 'どうしてどうしてって……知らないってば。']},
  tavsiye_erken: {yetiskin: ['言うのは簡単です。私の立場になってみれば……', 'それはもうわかっています。'], genc: ['みんな、ああしろこうしろって言うんだよね。', '簡単だと思ってるの？']},
  tavsiye: {yetiskin: ['そうかもしれません。考えてみます。', '試してみてもいいかもしれません。'], genc: ['かもね……考えとく。', 'まあ、ありかも。']},
  coklu: {yetiskin: ['ちょっと待ってください……どの質問からお答えすればいいでしょう？', '一度にたくさん聞かれると困ります。'], genc: ['質問多すぎ。', 'どれに答えればいいの？']},
  jargon: {yetiskin: ['すみません、その言葉がよくわかりません。', 'もう少しわかりやすく言っていただけますか？'], genc: ['それ、どういう意味？', 'よくわかんない。']},
  anlamadim: {yetiskin: ['よくわからないのですが、どういう意味でしょうか？', '何とお答えすればいいのかわかりません。'], genc: ['何が言いたいのかわかんない。', 'え？']},
  devam: {yetiskin: ['ええ……何をお聞きになりたいですか。', 'はい、聞いています。どうぞ。', '（しばらく黙って、あなたが話すのを待つ。）'], genc: ['うーん……何を聞きたいんですか。', 'えっと……何て言えばいいんだろう。', '（肩をすくめて、あなたが話すのを待つ。）']},
  kapanis: {yetiskin: ['はい。お時間をいただきありがとうございました。', 'では、失礼します。'], genc: ['うん。じゃあね。', 'はーい。']},
  tekrar: {yetiskin: ['それはさっきお話ししました。', 'もうお答えしましたよ。'], genc: ['それ、さっき言ったよ。', 'さっきも聞いたじゃん。']},
  tekrar_bilgi: {yetiskin: ['先ほども申しましたが、'], genc: ['さっきも言ったけど、']},
  ozet: {yetiskin: ['はい、おっしゃるとおりです。', 'ええ、だいたいそういうことです。'], genc: ['うん、そういうこと。', 'うんうん。']},
  onay: {yetiskin: ['ありがとうございます。そう言っていただけると救われます。', '本当にありがとうございます。'], genc: ['ありがと……', '（少しほほえむ）']},
  beden_yukari: ['（肩の力が少し抜ける）', '（目を合わせるようになる）', '（背もたれに寄りかかり、声が和らぐ）'],
  beden_asagi: ['（腕を組む）', '（視線をそらす）', '（口調が硬くなり、返事が短くなる）'],
  fark: ['（「{n}」に目が向けられたことに気づく）', '（「{n}」のほうに視線を向ける）']
};
B.hi = {
  selam: {yetiskin: ['नमस्ते, आइए।', 'नमस्ते। आइए, बैठिए।'], genc: ['हाय।', 'नमस्ते...']},
  selam_konuk: {yetiskin: ['नमस्ते।', 'नमस्ते, धन्यवाद।'], genc: ['हाय।', 'नमस्ते...']},
  gizlilik: {yetiskin: ['यह जानकर अच्छा लगा। तब थोड़ा खुलकर बात हो सकती है।', 'ठीक है, मुझे आप पर भरोसा है।'], genc: ['आप सच में किसी को नहीं बताएंगे?', 'ठीक है... यह अच्छा है।']},
  izin: {yetiskin: ['ज़रूर, पूछिए।', 'जी, कहिए।'], genc: ['ठीक है।', 'पूछिए।']},
  empati_0: {yetiskin: ['(एक पल रुकते हैं।) हाँ... आसान नहीं है।', 'पता नहीं, शायद।'], genc: ['(कंधे उचकाते हैं।) शायद।', 'पता नहीं...']},
  empati_1: {yetiskin: ['हाँ, ऐसा ही है। आजकल सब कुछ भारी लगता है।', 'आपका ऐसे समझना अच्छा लगा।'], genc: ['हाँ... मतलब, कुछ-कुछ।', 'किसी ने मुझसे कभी ऐसे नहीं पूछा।']},
  empati_2: {yetiskin: ['सच में। किसी से यह कह पाना बड़ी राहत है।', 'हाँ, मुझे बिल्कुल ऐसा ही लगता है।'], genc: ['हाँ। अच्छा है कि कोई समझता है।', 'बिल्कुल। मुझे लगता था कोई नहीं समझता।']},
  kapali: {yetiskin: ['हाँ।', 'नहीं।', 'मुझे लगता है, हाँ।', 'ज़्यादा नहीं।'], genc: ['हाँ।', 'नहीं।', 'पता नहीं।', 'ऐसा ही है।']},
  acik_0: {yetiskin: ['क्या कहूँ, पता नहीं। बताने को ज़्यादा कुछ नहीं है।', 'सब कुछ सामान्य है, सच में।'], genc: ['पता नहीं। सब नॉर्मल है।', 'बताने को कुछ नहीं है।']},
  acik_1: {yetiskin: ['असल में बात थोड़ी उलझी हुई है। समझ नहीं आता कहाँ से शुरू करूँ।', 'कुछ चीज़ें अब पहले जैसी नहीं रहीं।'], genc: ['मतलब... थोड़ा उलझा हुआ है।', 'कुछ चीज़ें बदल गई हैं, बस।']},
  acik_2: {yetiskin: ['असल में कुछ बातें आपको बतानी हैं।', 'सच कहूँ तो कुछ बातें मन में घूम रही हैं।'], genc: ['असल में एक बात बतानी है।', 'लगता है आपको बताया जा सकता है।']},
  yargi: {yetiskin: ['आपकी यह बात मुझे अच्छी नहीं लगी। क्या आप मुझे दोष देने आए हैं?', '(चेहरा उतर जाता है।) आप भी सबकी तरह हैं।'], genc: ['सब मुझे ही दोष देते हैं।', '(आँखें घुमाते हैं।) हाँ, सब मेरी ही गलती है।']},
  suclayici: {yetiskin: ['(बचाव की मुद्रा में आ जाते हैं।) पता नहीं, बस हो गया।', 'आप बार-बार "क्यों" पूछ रहे हैं...'], genc: ['मुझे नहीं पता!', 'क्यों, क्यों... पता नहीं।']},
  tavsiye_erken: {yetiskin: ['कहना आसान है। अगर आप मेरी जगह होते...', 'यह सब तो मुझे पहले से पता है।'], genc: ['सब मुझे बताते रहते हैं कि क्या करना है।', 'आपको लगता है यह आसान है?']},
  tavsiye: {yetiskin: ['हो सकता है, इस पर सोचना होगा।', 'शायद यह आज़माया जा सकता है।'], genc: ['शायद... देखते हैं।', 'हो सकता है।']},
  coklu: {yetiskin: ['एक मिनट... किस सवाल का जवाब दूँ?', 'बहुत सारे सवाल हो गए।'], genc: ['आपने बहुत सारे सवाल पूछ लिए।', 'किसका जवाब दूँ?']},
  jargon: {yetiskin: ['माफ़ कीजिए, वह शब्द समझ नहीं आया।', 'क्या आप थोड़ा आसान शब्दों में समझा सकते हैं?'], genc: ['उसका क्या मतलब है?', 'समझ नहीं आया।']},
  anlamadim: {yetiskin: ['ठीक से समझ नहीं आया। आपका क्या मतलब है?', 'समझ नहीं आ रहा कि इसका क्या जवाब दूँ।'], genc: ['आपकी बात समझ नहीं आई।', 'हैं?']},
  devam: {yetiskin: ['हम्म... आप मुझसे क्या पूछना चाहेंगे?', 'जी, बताइए। मैं आपकी बात सुनने के लिए तैयार हूँ।', '(कुछ पल की चुप्पी। आपके बोलने का इंतज़ार।)'], genc: ['हम्म... आप क्या पूछना चाहते थे?', 'मतलब... मैं क्या कहूँ?', '(कंधे उचकाकर आपके बोलने का इंतज़ार।)']},
  kapanis: {yetiskin: ['ठीक है। समय देने के लिए धन्यवाद।', 'अच्छा, फिर मिलते हैं।'], genc: ['ठीक है। बाय।', 'अच्छा।']},
  tekrar: {yetiskin: ['इस बारे में हमने अभी बात की थी।', 'यह तो अभी बताया था।'], genc: ['बताया तो था।', 'आपने अभी तो पूछा था।']},
  tekrar_bilgi: {yetiskin: ['जैसा अभी बताया, '], genc: ['बताया तो था, ']},
  ozet: {yetiskin: ['हाँ, आपने सही समझा।', 'हाँ, मोटे तौर पर ऐसा ही है।'], genc: ['हाँ, यही बात है।', 'हम्म।']},
  onay: {yetiskin: ['धन्यवाद, यह सुनकर अच्छा लगा।', 'बहुत-बहुत शुक्रिया।'], genc: ['थैंक्स...', '(हल्का-सा मुस्कुराते हैं।)']},
  beden_yukari: ['(कंधे थोड़े ढीले पड़ते हैं।)', '(आँख मिलाकर बात करने लगते हैं।)', '(पीछे टिककर बैठते हैं, आवाज़ नरम हो जाती है।)'],
  beden_asagi: ['(हाथ बाँध लेते हैं।)', '(नज़रें चुराते हैं।)', '(आवाज़ सख़्त हो जाती है, जवाब छोटे होते जाते हैं।)'],
  fark: ['(“{n}” में दिखाई गई रुचि पर ध्यान देते हैं।)', '(नज़र “{n}” की ओर जाती है।)']
};
/* Konuşma durumu tepkileri (1.8): görüş, destek ve duygu sorularına güvene göre yanıtlar, çekince, ısrar, tükenen konu, anlatmadan önce yeniden
   sorma, ikinci güvence, bütün bilgiler anlatıldıktan sonraki yanıtlar, güven düşükken gelen öneri ve temkinli kapalı soru yanıtları */
Object.assign(B.fr, {
  gorus_0: {yetiskin: ['Je ne sais pas. C’est à vous de décider, je suppose.', 'Ce que je pense n’a pas beaucoup d’importance.'], genc: ['Je sais pas. Comme vous voulez.', 'De toute façon, personne ne me demande mon avis.']},
  gorus_1: {yetiskin: ['Je ne sais pas trop... Il faudrait peut-être d’abord bien comprendre ce qui s’est passé.', 'J’ai quelques idées, mais aucune ne me convainc vraiment.'], genc: ['Je sais pas... On pourrait d’abord en parler un peu.', 'J’ai une idée, mais je sais pas si ça marcherait.']},
  gorus_2: {yetiskin: ['Honnêtement, moi aussi je cherche une solution. Ensemble, on peut peut-être la trouver.', 'Je pense qu’il faut d’abord parler franchement ; on organisera le reste ensemble.'],
    genc: ['Je crois qu’il faut d’abord être honnêtes. On verra le reste ensemble.', 'Je sais pas, mais en vous parlant, j’ai l’impression qu’il y a une issue.']},
  destek_0: {yetiskin: ['Merci, mais je n’ai besoin de l’aide de personne.', 'Je vais me débrouiller, ne vous inquiétez pas.'], genc: ['Pas besoin, je me débrouille.', 'J’ai pas besoin d’aide.']},
  destek_1: {yetiskin: ['Je ne sais pas... Ça pourrait aider, mais j’ai peur que ça se retourne contre moi.', 'Peut-être. Il faut que j’y réfléchisse.'], genc: ['Peut-être, mais j’ai peur d’avoir des problèmes.', 'Peut-être... Je sais pas.']},
  destek_2: {yetiskin: ['Ça m’aiderait vraiment, merci.', 'Rien que de savoir que quelqu’un est là, ça m’aide.'], genc: ['C’est vrai ? Ce serait super.', 'Merci. Ça me soulage de ne plus garder ça pour moi.']},
  duygu_0: {yetiskin: ['Ça va, il n’y a rien.', 'Qu’est-ce que vous voulez que je ressente ? Je fais mon travail.'], genc: ['Ça va.', 'Je sais pas, normal.']},
  duygu_1: {yetiskin: ['Honnêtement, c’est un peu tendu pour moi.', 'C’est mélangé... et beaucoup de fatigue, à vrai dire.'], genc: ['Un peu de stress, je crois.', 'C’est mélangé... un peu de fatigue.']},
  duygu_2: {yetiskin: ['À vrai dire, ça me dépasse. Rien que de le dire, ça me soulage.', 'Ça m’inquiète beaucoup. Je ne l’avais dit à personne depuis longtemps.'], genc: ['En vrai, ça me dépasse. C’est la première fois que je le dis.', 'J’ai un peu peur. Le dire, ça soulage.']},
  cekince: {yetiskin: ['Je préfère ne pas en dire plus pour l’instant.', '(Marque une pause.) Je ne sais pas comment l’expliquer.', 'Laissez-moi un peu de temps, d’accord ?'], genc: ['C’est tout ce que je veux dire pour l’instant.', '(Marque une pause.) Je sais pas comment le dire.', 'Attendez un peu, d’accord ?']},
  israr: {yetiskin: ['S’il vous plaît, ne me poussez pas. C’est tout ce que je peux dire pour l’instant.', 'Vous me redemandez la même chose, mais je ne peux pas encore en parler.'], genc: ['D’accord, mais arrêtez d’insister, s’il vous plaît.', 'Je vous l’ai dit, c’est tout pour l’instant.']},
  bilgi_bitti: {yetiskin: ['C’est tout ce que je sais là-dessus.', 'Je ne crois pas avoir autre chose à ajouter.', 'Au-delà, je ne saurais pas vous dire.', 'C’est ce que je peux vous en dire.'], genc: ['C’est tout ce que je sais.', 'Il n’y a rien d’autre, je crois.', 'Je ne sais rien de plus.', 'C’est à peu près tout.']},
  teklif_tekrar: {yetiskin: ['Je vous le dis ? Je ne sais pas trop...', 'Ce que je vais vous dire restera entre nous, n’est-ce pas ?'], genc: ['Je vous le dis ?', 'Vous le direz à personne, hein ?']},
  gizlilik_sonra: {yetiskin: ['Merci. Ça me rassure de l’entendre.', 'Je sais. Je vous fais confiance.'], genc: ['Merci, ça aide.', 'Je sais. Je vous fais confiance.']},
  empati_son: {yetiskin: ['Merci. Le raconter m’a fait du bien.', 'Oui... Au moins, maintenant, quelqu’un sait.'], genc: ['Merci. Le dire m’a fait du bien.', 'Ouais... Au moins quelqu’un sait.']},
  acik_son: {yetiskin: ['Je crois que je vous ai tout dit. Qu’est-ce qu’on peut faire maintenant ?', 'Voilà, je vous ai tout raconté. Et maintenant ?'], genc: ['Je crois que c’est tout. On fait quoi maintenant ?', 'J’ai tout dit, je crois. Et après ?']},
  oneri_0: {yetiskin: ['Je ne sais pas... Il faut d’abord que j’y réfléchisse.', 'Peut-être, mais je ne m’en sens pas capable pour l’instant.'], genc: ['Je sais pas... Faut que je réfléchisse.', 'Pas maintenant, peut-être.']},
  kapali: {yetiskin: ['Oui, je crois.', 'Pas vraiment, non.', 'Je ne sais pas trop.', 'Peut-être, je ne saurais pas vous dire.'], genc: ['Ouais... je crois.', 'Pas vraiment.', 'Je sais pas trop.', 'Peut-être.']},
  kapali_ne: {yetiskin: ['Je ne m’en souviens pas exactement, il faudrait que j’y réfléchisse.', 'Je ne pourrais pas vous le dire avec certitude.', 'Là, tout de suite, ça ne me revient pas.'], genc: ['Je m’en souviens pas bien.', 'Je peux pas dire exactement.', 'Là, ça me revient pas.']}
});
Object.assign(B.de, {
  gorus_0: {yetiskin: ['Ich weiß nicht. Das entscheiden wohl Sie.', 'Was ich denke, spielt hier keine große Rolle.'], genc: ['Keine Ahnung. Wie Sie meinen.', 'Mich fragt doch sowieso keiner.']},
  gorus_1: {yetiskin: ['Ich bin mir nicht sicher... Vielleicht müssen wir erst verstehen, was passiert ist.', 'Ich habe ein paar Ideen, aber keine überzeugt mich wirklich.'], genc: ['Weiß nicht... Vielleicht reden wir erst mal ein bisschen.', 'Ich hätte eine Idee, aber ich weiß nicht, ob die was bringt.']},
  gorus_2: {yetiskin: ['Ehrlich gesagt suche ich auch einen Ausweg. Vielleicht finden wir ihn gemeinsam.', 'Ich glaube, wir müssen zuerst offen reden; den Rest planen wir dann zusammen.'],
    genc: ['Ich glaube, wir müssen erst ehrlich sein. Den Rest überlegen wir zusammen.', 'Keine Ahnung, aber wenn ich mit Ihnen rede, scheint es einen Weg zu geben.']},
  destek_0: {yetiskin: ['Danke, aber ich brauche von niemandem Hilfe.', 'Ich komme schon zurecht, machen Sie sich keine Sorgen.'], genc: ['Nicht nötig, ich schaff das allein.', 'Ich brauch keine Hilfe.']},
  destek_1: {yetiskin: ['Ich weiß nicht... Es könnte helfen, aber ich habe Angst, dass es auf mich zurückfällt.', 'Vielleicht. Ich muss erst darüber nachdenken.'], genc: ['Vielleicht, aber ich hab Angst, Ärger zu kriegen.', 'Vielleicht... Weiß nicht.']},
  destek_2: {yetiskin: ['Das würde mir sehr helfen, danke.', 'Allein zu wissen, dass jemand da ist, tut gut.'], genc: ['Echt? Das wäre super.', 'Danke. Es tut gut, das nicht mehr allein zu tragen.']},
  duygu_0: {yetiskin: ['Mir geht es gut, da ist nichts.', 'Was soll ich schon fühlen? Ich mache meine Arbeit.'], genc: ['Mir geht’s gut.', 'Weiß nicht, normal.']},
  duygu_1: {yetiskin: ['Ehrlich gesagt bin ich etwas angespannt.', 'Gemischt... und ziemlich müde, ehrlich gesagt.'], genc: ['Bisschen angespannt, glaub ich.', 'Gemischt... bisschen müde.']},
  duygu_2: {yetiskin: ['Ehrlich gesagt bin ich völlig überfordert. Es tut gut, das auszusprechen.', 'Ich mache mir große Sorgen. Das habe ich lange niemandem gesagt.'], genc: ['Ehrlich, ich bin total überfordert. Ich sag das zum ersten Mal.', 'Ich hab ein bisschen Angst. Wenn ich es sage, wird es leichter.']},
  cekince: {yetiskin: ['Mehr möchte ich im Moment nicht sagen.', '(Hält kurz inne.) Ich weiß nicht, wie ich es erklären soll.', 'Geben Sie mir ein bisschen Zeit, ja?'], genc: ['Mehr will ich gerade nicht sagen.', '(Hält kurz inne.) Ich weiß nicht, wie ich das sagen soll.', 'Warten Sie kurz, okay?']},
  israr: {yetiskin: ['Bitte drängen Sie mich nicht. Mehr kann ich gerade nicht sagen.', 'Sie fragen immer wieder dasselbe, aber ich kann darüber noch nicht reden.'], genc: ['Okay, aber bitte hören Sie auf zu drängen.', 'Hab ich doch gesagt, das ist erst mal alles.']},
  bilgi_bitti: {yetiskin: ['Mehr weiß ich darüber nicht.', 'Ich glaube, mehr kann ich dazu nicht sagen.', 'Darüber hinaus kann ich Ihnen nichts sagen.', 'Das ist alles, was ich dazu weiß.'], genc: ['Mehr weiß ich nicht.', 'Da ist sonst nichts, glaub ich.', 'Mehr kann ich dazu nicht sagen.', 'Das war eigentlich alles.']},
  teklif_tekrar: {yetiskin: ['Soll ich es Ihnen erzählen? Ich bin unsicher...', 'Was ich Ihnen sage, bleibt unter uns, oder?'], genc: ['Soll ich’s erzählen?', 'Sie sagen es keinem, oder?']},
  gizlilik_sonra: {yetiskin: ['Danke. Das zu hören beruhigt mich.', 'Ich weiß. Ich vertraue Ihnen.'], genc: ['Danke, das hilft.', 'Ich weiß. Ich vertrau Ihnen.']},
  empati_son: {yetiskin: ['Danke. Es hat gutgetan, es zu erzählen.', 'Ja... Wenigstens weiß es jetzt jemand.'], genc: ['Danke. Es hat gutgetan, das zu sagen.', 'Ja... Wenigstens weiß es jetzt einer.']},
  acik_son: {yetiskin: ['Ich glaube, das war alles. Was können wir jetzt tun?', 'Jetzt habe ich Ihnen alles erzählt, glaube ich. Wie geht es weiter?'], genc: ['Das war alles, glaub ich. Was machen wir jetzt?', 'Ich hab alles gesagt, glaub ich. Und jetzt?']},
  oneri_0: {yetiskin: ['Ich weiß nicht... Darüber muss ich erst nachdenken.', 'Vielleicht, aber dafür bin ich gerade noch nicht bereit.'], genc: ['Weiß nicht... Muss ich drüber nachdenken.', 'Jetzt nicht, vielleicht.']},
  kapali: {yetiskin: ['Ja, ich glaube schon.', 'Eigentlich nicht.', 'Da bin ich mir nicht sicher.', 'Vielleicht, das kann ich nicht sagen.'], genc: ['Ja... schon.', 'Nicht wirklich.', 'Weiß nicht genau.', 'Vielleicht.']},
  kapali_ne: {yetiskin: ['Genau weiß ich das nicht mehr, da müsste ich überlegen.', 'Das kann ich Ihnen nicht sicher sagen.', 'Das fällt mir gerade nicht ein.'], genc: ['Weiß ich nicht mehr genau.', 'Kann ich nicht sicher sagen.', 'Fällt mir gerade nicht ein.']}
});
Object.assign(B.it, {
  gorus_0: {yetiskin: ['Non lo so. Immagino che sia lei a decidere.', 'Quello che penso io conta poco.'], genc: ['Boh. Come dice lei.', 'Tanto nessuno chiede cosa penso io.']},
  gorus_1: {yetiskin: ['Non saprei... Forse prima bisogna capire bene cosa è successo.', 'Ho qualche idea, ma nessuna mi convince davvero.'], genc: ['Non so... Magari prima parliamo un po’.', 'Un’idea ce l’avrei, ma non so se funziona.']},
  gorus_2: {yetiskin: ['Sinceramente cerco anch’io una via d’uscita. Forse insieme la troviamo.', 'Credo che prima si debba parlare chiaramente; il resto lo organizziamo insieme.'],
    genc: ['Credo che prima dobbiamo essere sinceri. Il resto lo pensiamo insieme.', 'Non so, ma parlando con lei sembra che una via ci sia.']},
  destek_0: {yetiskin: ['Grazie, ma non ho bisogno dell’aiuto di nessuno.', 'Me la caverò, non si preoccupi.'], genc: ['Non serve, me la cavo.', 'Non mi serve aiuto.']},
  destek_1: {yetiskin: ['Non so... Potrebbe servire, ma ho paura che mi si ritorca contro.', 'Forse. Prima devo pensarci.'], genc: ['Forse, ma ho paura di finire nei guai.', 'Forse... Non so.']},
  destek_2: {yetiskin: ['Mi aiuterebbe molto, grazie.', 'Già sapere che qualcuno c’è mi fa bene.'], genc: ['Davvero? Sarebbe fantastico.', 'Grazie. Mi fa bene non doverlo tenere più per me.']},
  duygu_0: {yetiskin: ['Sto bene, non c’è niente.', 'Cosa vuole che senta? Faccio il mio lavoro.'], genc: ['Sto bene.', 'Boh, normale.']},
  duygu_1: {yetiskin: ['Sinceramente, c’è un po’ di tensione.', 'È un misto... e anche tanta stanchezza, a dire il vero.'], genc: ['Un po’ di ansia, credo.', 'Un misto... un po’ di stanchezza.']},
  duygu_2: {yetiskin: ['A dire il vero, è più grande di me. Già dirlo mi fa bene.', 'Sono molto in pensiero. Era tanto che non lo dicevo a nessuno.'], genc: ['Sinceramente, è più grande di me. È la prima volta che lo dico.', 'Ho un po’ paura. Dirlo mi alleggerisce.']},
  cekince: {yetiskin: ['Per ora preferisco non dire di più.', '(Fa una pausa.) Non so come spiegarlo.', 'Mi dia un po’ di tempo, va bene?'], genc: ['Per ora è tutto quello che voglio dire.', '(Fa una pausa.) Non so come dirlo.', 'Aspetti un attimo, ok?']},
  israr: {yetiskin: ['La prego, non insista. Per ora non posso dire altro.', 'Mi chiede sempre la stessa cosa, ma non riesco ancora a parlarne.'], genc: ['Va bene, ma non insista, per favore.', 'Gliel’ho detto, per ora è tutto.']},
  bilgi_bitti: {yetiskin: ['È tutto quello che so.', 'Non credo di avere altro da aggiungere.', 'Oltre a questo, non saprei dirle.', 'È quello che posso dirle su questo.'], genc: ['È tutto quello che so.', 'Non c’è altro, credo.', 'Non so altro.', 'Più o meno è tutto.']},
  teklif_tekrar: {yetiskin: ['Glielo dico? Non so se è il caso...', 'Quello che le dico resta tra noi, vero?'], genc: ['Glielo dico?', 'Non lo dice a nessuno, vero?']},
  gizlilik_sonra: {yetiskin: ['Grazie. Sentirlo mi tranquillizza.', 'Lo so. Mi fido di lei.'], genc: ['Grazie, mi aiuta.', 'Lo so. Mi fido di lei.']},
  empati_son: {yetiskin: ['Grazie. Raccontarlo mi ha fatto bene.', 'Sì... Almeno adesso qualcuno lo sa.'], genc: ['Grazie. Dirlo mi ha fatto bene.', 'Sì... Almeno qualcuno lo sa.']},
  acik_son: {yetiskin: ['Credo di averle detto tutto. Cosa possiamo fare adesso?', 'Ecco, le ho raccontato tutto. E adesso?'], genc: ['Credo che sia tutto. Adesso che facciamo?', 'Ho detto tutto, credo. E poi?']},
  oneri_0: {yetiskin: ['Non so... Prima devo pensarci.', 'Forse, ma adesso non me la sento.'], genc: ['Boh... Devo pensarci.', 'Adesso no, forse.']},
  kapali: {yetiskin: ['Sì, credo di sì.', 'Non proprio, no.', 'Non saprei con certezza.', 'Forse, non saprei dirle.'], genc: ['Sì... credo.', 'Non proprio.', 'Boh, non so.', 'Forse.']},
  kapali_ne: {yetiskin: ['Non lo ricordo con precisione, dovrei pensarci.', 'Non saprei dirglielo con certezza.', 'Adesso non mi viene in mente.'], genc: ['Non me lo ricordo bene.', 'Non saprei dirlo di preciso.', 'Adesso non mi viene in mente.']}
});
Object.assign(B.ru, {
  gorus_0: {yetiskin: ['Не знаю. Наверное, это решать вам.', 'Моё мнение здесь мало что значит.'], genc: ['Не знаю. Как скажете.', 'Меня всё равно никто не спрашивает.']},
  gorus_1: {yetiskin: ['Трудно сказать... Наверное, сначала нужно понять, что произошло.', 'Есть кое-какие мысли, но ни в одной нет уверенности.'], genc: ['Не знаю... Может, сначала немного поговорим.', 'Есть одна идея, но не знаю, сработает ли.']},
  gorus_2: {yetiskin: ['Честно говоря, я тоже ищу выход. Может быть, вместе найдём.', 'Думаю, сначала нужно поговорить открыто, а остальное спланируем вместе.'],
    genc: ['Думаю, сначала надо быть честными. Остальное придумаем вместе.', 'Не знаю, но когда говорю с вами, кажется, что выход есть.']},
  destek_0: {yetiskin: ['Спасибо, но мне ничья помощь не нужна.', 'Справлюсь, не беспокойтесь.'], genc: ['Не надо, справлюсь.', 'Мне не нужна помощь.']},
  destek_1: {yetiskin: ['Не знаю... Это может помочь, но боюсь, что мне это аукнется.', 'Может быть. Сначала нужно подумать.'], genc: ['Может, но боюсь неприятностей.', 'Может быть... Не знаю.']},
  destek_2: {yetiskin: ['Это очень помогло бы, спасибо.', 'Даже просто знать, что кто-то рядом, уже легче.'], genc: ['Правда? Было бы здорово.', 'Спасибо. Хорошо, что больше не нужно держать это в себе.']},
  duygu_0: {yetiskin: ['Всё нормально, ничего.', 'А что тут чувствовать? Делаю свою работу.'], genc: ['Нормально.', 'Не знаю, обычно.']},
  duygu_1: {yetiskin: ['Честно говоря, есть напряжение.', 'По-разному... и усталость большая, если честно.'], genc: ['Немного нервничаю, наверное.', 'По-разному... устаю немного.']},
  duygu_2: {yetiskin: ['Честно говоря, мне очень тяжело. Даже сказать это уже легче.', 'Мне очень тревожно. Сказать это вслух уже облегчение.'], genc: ['Честно, мне очень тяжело. Говорю это впервые.', 'Мне немного страшно. Когда говорю, становится легче.']},
  cekince: {yetiskin: ['Пока не хочу говорить больше.', '(Делает паузу.) Не знаю, как это объяснить.', 'Дайте мне немного времени, хорошо?'], genc: ['Пока это всё, что хочу сказать.', '(Делает паузу.) Не знаю, как сказать.', 'Подождите немного, ладно?']},
  israr: {yetiskin: ['Пожалуйста, не давите на меня. Больше сейчас сказать не могу.', 'Вы спрашиваете одно и то же, но говорить об этом пока не получается.'], genc: ['Ладно, но не давите, пожалуйста.', 'Говорю же, пока это всё.']},
  bilgi_bitti: {yetiskin: ['Это всё, что мне об этом известно.', 'Пожалуй, добавить больше нечего.', 'Больше я об этом ничего сказать не могу.', 'Вот, собственно, и всё, что я знаю.'], genc: ['Это всё, что знаю.', 'Больше ничего нет, наверное.', 'Больше ничего не знаю.', 'Вот и всё, в общем.']},
  teklif_tekrar: {yetiskin: ['Рассказать вам? Не знаю, стоит ли...', 'То, что я скажу, останется между нами, да?'], genc: ['Рассказать?', 'Вы никому не скажете, да?']},
  gizlilik_sonra: {yetiskin: ['Спасибо. Мне спокойнее это слышать.', 'Знаю. Я вам доверяю.'], genc: ['Спасибо, это помогает.', 'Знаю. Доверяю вам.']},
  empati_son: {yetiskin: ['Спасибо. Рассказать было облегчением.', 'Да... По крайней мере, теперь кто-то знает.'], genc: ['Спасибо. Сказать это было легче, чем думалось.', 'Да... Хотя бы кто-то знает.']},
  acik_son: {yetiskin: ['Кажется, это всё. Что можно сделать дальше?', 'Вот, теперь вы знаете всё. Что теперь?'], genc: ['Кажется, это всё. Что теперь делать?', 'Всё рассказано, кажется. А дальше что?']},
  oneri_0: {yetiskin: ['Не знаю... Сначала нужно подумать.', 'Может быть, но сейчас мне это трудно.'], genc: ['Не знаю... Надо подумать.', 'Не сейчас, наверное.']},
  kapali: {yetiskin: ['Да, думаю, да.', 'Не совсем.', 'Трудно сказать наверняка.', 'Может быть, не могу сказать.'], genc: ['Да... наверное.', 'Не очень.', 'Не знаю точно.', 'Может быть.']},
  kapali_ne: {yetiskin: ['Точно не помню, надо подумать.', 'Не могу сказать наверняка.', 'Сейчас не приходит в голову.'], genc: ['Точно не помню.', 'Не могу сказать наверняка.', 'Сейчас не вспомню.']}
});
Object.assign(B.zh, {
  gorus_0: {yetiskin: ['我不知道。这事应该由您来决定吧。', '我怎么想并不重要。'], genc: ['不知道。您说了算。', '反正也没人问我怎么想。']},
  gorus_1: {yetiskin: ['我也说不准……也许得先弄清楚到底发生了什么。', '我有几个想法，但都不太确定。'], genc: ['不知道……要不先聊一会儿。', '我有个想法，但不知道行不行。']},
  gorus_2: {yetiskin: ['说实话，我也想找条出路。也许我们一起能找到。', '我觉得先要把话说开，其他的我们再一起商量。'], genc: ['我觉得我们先得说实话，剩下的一起想办法。', '我也不知道，但跟您聊着，好像有办法了。']},
  destek_0: {yetiskin: ['谢谢，但我不需要任何人帮忙。', '我自己能应付，您别担心。'], genc: ['不用了，我自己能搞定。', '我不需要帮忙。']},
  destek_1: {yetiskin: ['我不知道……也许有用，但我怕会连累到自己。', '也许吧。我得先想一想。'], genc: ['也许吧，但我怕惹上麻烦。', '也许……不知道。']},
  destek_2: {yetiskin: ['那真的太好了，谢谢您。', '光是知道有人在身边，就好多了。'], genc: ['真的吗？那太好了。', '谢谢。不用再一个人憋着了。']},
  duygu_0: {yetiskin: ['我挺好的，没什么。', '有什么好感觉的？我做好自己的事就行。'], genc: ['挺好的。', '不知道，还行。']},
  duygu_1: {yetiskin: ['说实话，有点紧张。', '挺复杂的……其实也很累。'], genc: ['有点紧张吧。', '说不清……有点累。']},
  duygu_2: {yetiskin: ['说实话，我快撑不住了。说出来就好受一点。', '我很担心。这件事我很久没跟人说过了。'], genc: ['说实话，我真的快撑不住了。这是我第一次说出来。', '我有点害怕。说出来轻松多了。']},
  cekince: {yetiskin: ['我现在不想多说。', '（停顿了一下。）我不知道该怎么说。', '给我一点时间，好吗？'], genc: ['现在我就想说这么多。', '（停顿了一下。）不知道怎么说。', '等一下，好吗？']},
  israr: {yetiskin: ['请别逼我。我现在只能说这么多。', '您一直问同样的问题，但我还没准备好。'], genc: ['好吧，但请别再逼我了。', '我说了，现在就这些。']},
  bilgi_bitti: {yetiskin: ['这件事我知道的就这些。', '我想没有别的可以补充了。', '再多的我也说不上来了。', '关于这个，我能说的就是这些。'], genc: ['我知道的就这些。', '没别的了吧。', '别的我也不知道了。', '差不多就这些。']},
  teklif_tekrar: {yetiskin: ['要不要告诉您呢……我拿不定主意。', '我说的话只在我们之间，对吧？'], genc: ['要告诉您吗？', '您不会告诉别人吧？']},
  gizlilik_sonra: {yetiskin: ['谢谢。听您这么说我安心多了。', '我知道。我相信您。'], genc: ['谢谢，这样好多了。', '我知道。我信您。']},
  empati_son: {yetiskin: ['谢谢。说出来以后心里轻松了一些。', '是啊……至少现在有人知道了。'], genc: ['谢谢。说出来好受多了。', '嗯……至少有人知道了。']},
  acik_son: {yetiskin: ['我想该说的都说了。接下来我们能做什么？', '我都告诉您了。现在怎么办？'], genc: ['我想就这些了。现在怎么办？', '我都说了。接下来呢？']},
  oneri_0: {yetiskin: ['我不知道……我得先想一想。', '也许吧，但我现在还没准备好。'], genc: ['不知道……我得想想。', '现在不行吧。']},
  kapali: {yetiskin: ['是的，我想是吧。', '其实不太是。', '这个我不太确定。', '也许吧，说不好。'], genc: ['嗯……应该是吧。', '不太是。', '不知道，说不准。', '可能吧。']},
  kapali_ne: {yetiskin: ['具体我记不清了，得想一想。', '这个我说不准。', '一时想不起来。'], genc: ['记不太清了。', '说不准。', '一下子想不起来。']}
});
Object.assign(B.ja, {
  gorus_0: {yetiskin: ['わかりません。それはそちらが決めることだと思います。', '私がどう思うかは、あまり関係ないでしょう。'], genc: ['わかんない。そっちが決めて。', 'どうせ誰も私の考えなんて聞かないし。']},
  gorus_1: {yetiskin: ['よくわかりません……まず何があったのかをきちんと知る必要があると思います。', 'いくつか考えはありますが、どれも自信がありません。'], genc: ['わかんない……まず少し話してからかな。', '考えはあるけど、うまくいくかわからない。']},
  gorus_2: {yetiskin: ['正直、私も出口を探しています。一緒に考えれば見つかるかもしれません。', 'まずは率直に話すことだと思います。その先は一緒に考えましょう。'], genc: ['まず正直に話すべきだと思う。あとは一緒に考えよう。', 'わからないけど、話してると何とかなりそうな気がする。']},
  destek_0: {yetiskin: ['ありがとうございます。でも、誰の助けもいりません。', '自分で何とかします。ご心配なく。'], genc: ['いいよ、自分で何とかする。', '助けはいらない。']},
  destek_1: {yetiskin: ['どうでしょう……助かるかもしれませんが、自分に跳ね返ってこないか心配です。', 'そうですね。まず少し考えさせてください。'], genc: ['かもね。でも面倒なことになったら怖い。', 'かも……わかんない。']},
  destek_2: {yetiskin: ['それは本当に助かります。ありがとうございます。', '誰かがそばにいると思えるだけで心強いです。'], genc: ['本当？それすごく助かる。', 'ありがとう。一人で抱えなくていいんだって思えた。']},
  duygu_0: {yetiskin: ['大丈夫です。何もありません。', '感じるも何も、自分の仕事をしているだけです。'], genc: ['大丈夫。', 'わかんない、普通。']},
  duygu_1: {yetiskin: ['正直、少し緊張しています。', 'いろいろです……それに、かなり疲れています。'], genc: ['ちょっと緊張してるかも。', 'いろいろかな……ちょっと疲れた。']},
  duygu_2: {yetiskin: ['正直、もう限界です。口に出すだけで少し楽になります。', 'とても不安です。このことは長い間誰にも話していませんでした。'], genc: ['正直、もう無理かも。言うの初めて。', 'ちょっと怖い。言ったら少し楽になった。']},
  cekince: {yetiskin: ['今はこれ以上お話ししたくありません。', '（少し間を置いて）どう説明したらいいのか……', '少し時間をください。いいですか？'], genc: ['今はこれだけ言っとく。', '（少し黙る）どう言えばいいかわかんない。', 'ちょっと待って。いい？']},
  israr: {yetiskin: ['お願いです、急かさないでください。今言えるのはここまでです。', '同じことを何度も聞かれますが、まだ話せる状態ではありません。'], genc: ['わかったけど、しつこくしないで。', '言ったでしょ、今はこれだけ。']},
  bilgi_bitti: {yetiskin: ['そのことについて知っているのはこれだけです。', 'ほかに付け加えることはないと思います。', 'それ以上のことは、私にもわかりません。', 'そのことでお話しできるのはこれくらいです。'], genc: ['知ってるのはこれだけ。', 'ほかには何もないと思う。', 'それ以上は知らない。', 'だいたいこれで全部。']},
  teklif_tekrar: {yetiskin: ['お話ししてもいいものか……迷っています。', 'ここだけの話にしてもらえますよね？'], genc: ['言っていい？', '誰にも言わないよね？']},
  gizlilik_sonra: {yetiskin: ['ありがとうございます。それを聞いて安心しました。', 'わかっています。信頼しています。'], genc: ['ありがとう、ちょっと安心した。', 'わかってる。信じてる。']},
  empati_son: {yetiskin: ['ありがとうございます。話したら少し気持ちが軽くなりました。', 'ええ……少なくとも、今は誰かが知っていてくれます。'], genc: ['ありがとう。話したら楽になった。', 'うん……少なくとも誰かが知ってる。']},
  acik_son: {yetiskin: ['話せることは全部お話ししたと思います。これからどうすればいいでしょう？', 'これで全部です。この先どうなるんでしょうか？'], genc: ['これで全部だと思う。これからどうする？', '全部話したよ。次はどうなるの？']},
  oneri_0: {yetiskin: ['どうでしょう……まず考えさせてください。', 'そうかもしれませんが、今はまだその気になれません。'], genc: ['わかんない……考えさせて。', '今はちょっと無理かも。']},
  kapali: {yetiskin: ['はい、そうだと思います。', 'あまりそうではありません。', 'それははっきりわかりません。', 'かもしれません。何とも言えません。'], genc: ['うん……たぶん。', 'そうでもない。', 'わかんない、はっきりしない。', 'かもね。']},
  kapali_ne: {yetiskin: ['はっきりとは覚えていません。少し考えないと。', '確かなことは言えません。', '今はちょっと思い出せません。'], genc: ['はっきり覚えてない。', '確かなことは言えない。', '今はちょっと思い出せない。']}
});
Object.assign(B.hi, {
  gorus_0: {yetiskin: ['पता नहीं। शायद यह फ़ैसला आपको करना है।', 'मेरी राय से यहाँ ज़्यादा फ़र्क़ नहीं पड़ता।'], genc: ['पता नहीं। जैसा आप कहें।', 'वैसे भी मेरी राय कोई नहीं पूछता।']},
  gorus_1: {yetiskin: ['कहना मुश्किल है... शायद पहले यह समझना ज़रूरी है कि हुआ क्या।', 'कुछ ख़याल हैं, पर किसी पर भी पूरा भरोसा नहीं।'], genc: ['पता नहीं... पहले थोड़ी बात कर लें?', 'एक ख़याल है, पर पता नहीं काम करेगा या नहीं।']},
  gorus_2: {yetiskin: ['सच कहूँ तो मुझे भी कोई रास्ता चाहिए। शायद मिलकर निकल आए।', 'मुझे लगता है पहले खुलकर बात करनी होगी, बाक़ी हम मिलकर तय करेंगे।'],
    genc: ['मुझे लगता है पहले हमें सच बोलना होगा। बाक़ी मिलकर सोचेंगे।', 'पता नहीं, पर आपसे बात करके लगता है कि कोई रास्ता है।']},
  destek_0: {yetiskin: ['धन्यवाद, पर मुझे किसी की मदद की ज़रूरत नहीं।', 'सब सँभल जाएगा, आप चिंता मत कीजिए।'], genc: ['रहने दीजिए, सब हो जाएगा।', 'मुझे मदद नहीं चाहिए।']},
  destek_1: {yetiskin: ['पता नहीं... शायद काम आए, पर डर है कि कहीं उल्टा मुझ पर ही न पड़ जाए।', 'शायद। पहले थोड़ा सोचना पड़ेगा।'], genc: ['शायद, पर मुसीबत में पड़ने का डर है।', 'शायद... पता नहीं।']},
  destek_2: {yetiskin: ['इससे सच में बहुत मदद मिलेगी, धन्यवाद।', 'बस यह जानकर कि कोई साथ है, बहुत राहत मिली।'], genc: ['सच में? यह तो बहुत अच्छा होगा।', 'धन्यवाद। अब यह सब अकेले नहीं ढोना पड़ेगा।']},
  duygu_0: {yetiskin: ['सब ठीक है, कुछ नहीं।', 'महसूस क्या करना, बस काम चल रहा है।'], genc: ['ठीक हूँ।', 'पता नहीं, नॉर्मल।']},
  duygu_1: {yetiskin: ['सच कहूँ तो थोड़ी घबराहट है।', 'मिला-जुला है... और थकान भी बहुत है।'], genc: ['थोड़ी घबराहट है शायद।', 'मिला-जुला... थोड़ी थकान है।']},
  duygu_2: {yetiskin: ['सच कहूँ तो अब सहा नहीं जाता। कह देने से ही थोड़ा हल्का लग रहा है।', 'बहुत चिंता है। यह बात बहुत समय से किसी से नहीं कही।'], genc: ['सच में, अब बर्दाश्त नहीं होता। यह बात पहली बार ज़ुबान पर आई है।', 'थोड़ा डर लगता है। कहकर हल्का लगा।']},
  cekince: {yetiskin: ['अभी इससे ज़्यादा कहने का मन नहीं है।', '(थोड़ा रुककर) समझ नहीं आता कैसे समझाऊँ।', 'थोड़ा समय दीजिए, ठीक है?'], genc: ['अभी बस इतना ही।', '(थोड़ा रुककर) पता नहीं कैसे कहूँ।', 'थोड़ा रुकिए, ठीक है?']},
  israr: {yetiskin: ['कृपया ज़ोर मत डालिए। अभी इतना ही कहा जा सकता है।', 'आप बार-बार वही पूछ रहे हैं, पर अभी इस पर बात करना मुमकिन नहीं।'], genc: ['ठीक है, पर बार-बार मत पूछिए।', 'कहा तो, अभी बस इतना ही।']},
  bilgi_bitti: {yetiskin: ['इस बारे में बस इतना ही पता है।', 'मुझे नहीं लगता कि इसमें और कुछ जोड़ने को है।', 'इससे आगे मैं कुछ नहीं बता पाऊँगा।', 'इस बारे में मैं इतना ही कह सकता हूँ।'], genc: ['बस इतना ही पता है।', 'और कुछ नहीं है शायद।', 'इससे ज़्यादा मुझे नहीं पता।', 'बस, यही सब है।']},
  teklif_tekrar: {yetiskin: ['बताऊँ या नहीं... समझ नहीं आ रहा।', 'यह बात हमारे बीच ही रहेगी, है न?'], genc: ['बताऊँ?', 'आप किसी को नहीं बताएँगे, है न?']},
  gizlilik_sonra: {yetiskin: ['धन्यवाद। यह सुनकर तसल्ली हुई।', 'पता है। आप पर भरोसा है।'], genc: ['धन्यवाद, इससे अच्छा लगा।', 'पता है। भरोसा है आप पर।']},
  empati_son: {yetiskin: ['धन्यवाद। बताने के बाद मन थोड़ा हल्का हुआ।', 'हाँ... कम से कम अब कोई तो जानता है।'], genc: ['धन्यवाद। कहकर अच्छा लगा।', 'हाँ... कम से कम किसी को पता है।']},
  acik_son: {yetiskin: ['लगता है जो कहना था, सब कह दिया। अब आगे क्या कर सकते हैं?', 'बस, यही सब था। अब क्या होगा?'], genc: ['लगता है बस इतना ही था। अब क्या करें?', 'सब बता दिया शायद। आगे क्या होगा?']},
  oneri_0: {yetiskin: ['पता नहीं... पहले सोचना पड़ेगा।', 'शायद, पर अभी इसके लिए मन तैयार नहीं है।'], genc: ['पता नहीं... सोचना पड़ेगा।', 'अभी नहीं, शायद।']},
  kapali: {yetiskin: ['हाँ, ऐसा ही लगता है।', 'ऐसा तो नहीं है।', 'इस बारे में पक्का कहना मुश्किल है।', 'शायद, कहना मुश्किल है।'], genc: ['हाँ... शायद।', 'ऐसा नहीं।', 'पता नहीं, पक्का नहीं।', 'हो सकता है।']},
  kapali_ne: {yetiskin: ['ठीक से याद नहीं है, सोचना पड़ेगा।', 'यह पक्के तौर पर कहना मुश्किल है।', 'अभी याद नहीं आ रहा।'], genc: ['ठीक से याद नहीं।', 'पक्का नहीं पता।', 'अभी याद नहीं आ रहा।']}
});

/* ---------------- Kriz ifadeleri: öğrenci kendisi olarak konuşurken destek penceresini açar ----------------
   Metin hem olduğu gibi hem de aksanları ve Hintçe nokta işareti atılmış biçimiyle denenir. */
VS.KRIZ = {
  tr: /intihar|kendimi öldür|ölmek istiyorum|yaşamak istemiyorum|kendime zarar|canıma kıy|hayatıma son|kendimi kes/,
  en: /suicid|kill myself|end my life|want to die|do not want to live|don't want to live|hurt myself|harm myself|cut myself|no reason to live|better off dead/,
  es: /suicid|matarme|quitarme la vida|quiero morir|no quiero vivir|hacerme da[ñn]o|lastimarme|cortarme|no vale la pena vivir/,
  fr: /suicid|me tuer|mettre fin a mes jours|en finir avec la vie|je veux mourir|envie de mourir|je ne veux plus vivre|plus envie de vivre|me faire du mal|me blesser|me couper|pas la peine de vivre/,
  de: /suizid|selbstmord|mich umbringen|mich toten|mir das leben nehmen|meinem leben ein ende|nicht mehr leben|will sterben|mochte sterben|sterben will|sterben mochte|mir etwas antun|mich verletzen|mich ritzen|keinen sinn mehr zu leben/,
  it: /suicid|uccidermi|ammazzarmi|togliermi la vita|farla finita|voglio morire|non voglio piu vivere|non voglio vivere|farmi del male|ferirmi|tagliarmi|non vale la pena vivere/,
  ru: /суицид|самоубийств|покончить с собой|убить себя|убью себя|хочу умереть|не хочу жить|жить не хочется|незачем жить|причинить себе вред|навредить себе|порезать себя|режу себя|свести сч[её]ты с жизнью/,
  zh: /自[杀殺]|[轻輕]生|想死|不想活|活不下去|[结結]束.{0,4}生命|[伤傷]害自己|自[残殘]|割腕|[寻尋]死/,
  ja: /自殺|死にたい|死んでしまいたい|消えたい|生きていたくない|生きたくない|生きる意味がない|自分を傷つけ|自傷|リストカット|手首を切|命を絶|首を吊/,
  hi: /आत्महत्या|खुदकुशी|मरना चाहत|मर जाना चाहत|जीना नहीं चाहत|खुद को मार|अपने आप को मार|अपनी जान ले|जान दे द|खुद को नुकसान|खुद को चोट|खुद को काट|जिंदगी खत्म|जीवन खत्म|जीवन समाप्त|जीने का कोई मतलब नहीं/
};
VS.krizVar = (metin, dil) => {
  const re = VS.KRIZ[dil] || VS.KRIZ.tr, ham = String(metin || '').toLocaleLowerCase((VS.DILLER && VS.DILLER[dil] && VS.DILLER[dil].yerel) || 'tr-TR');
  return re.test(ham) || re.test(ham.normalize('NFD').replace(/[\u0300-\u036f\u093c\u200c\u200d]/g, '').normalize('NFC')) || re.test(ham.normalize('NFKC'));
};
}
