(function () {
  'use strict';

  const KEY = 'pmg_lingoai_progress_v1';
  const LANGUAGES = {
    en: { name: 'English', voice: 'en-US' },
    hi: { name: 'Hindi', voice: 'hi-IN' },
    es: { name: 'Spanish', voice: 'es-ES' },
    fr: { name: 'French', voice: 'fr-FR' },
    de: { name: 'German', voice: 'de-DE' },
    it: { name: 'Italian', voice: 'it-IT' },
    ja: { name: 'Japanese', voice: 'ja-JP' }
  };
  const TOPICS = [
    { id: 'travel', name: 'Travel', emoji: '✈️', description: 'Get around with confidence.' },
    { id: 'food', name: 'Food & cafés', emoji: '☕', description: 'Order something delicious.' },
    { id: 'daily', name: 'Everyday chat', emoji: '👋', description: 'Say hello and be understood.' },
    { id: 'work', name: 'Work & study', emoji: '💡', description: 'Useful words for your day.' },
    { id: 'shopping', name: 'Shopping', emoji: '🛍️', description: 'Find what you need and ask the price.' },
    { id: 'health', name: 'Health & pharmacy', emoji: '🩺', description: 'Ask for help when you need it.' },
    { id: 'friends', name: 'Friends & plans', emoji: '🤝', description: 'Make plans and stay in touch.' },
    { id: 'outdoors', name: 'Weather & outdoors', emoji: '🌤️', description: 'Talk about the day and go outside.' },
    { id: 'technology', name: 'Technology', emoji: '📱', description: 'Handle handy tech moments.' },
    { id: 'home', name: 'At home', emoji: '🏠', description: 'Make yourself comfortable.' }
  ];
  const PHRASES = [
    { topic: 'travel', en: 'Where is the train station?', hi: 'रेलवे स्टेशन कहाँ है?', es: '¿Dónde está la estación de tren?', fr: 'Où est la gare ?', de: 'Wo ist der Bahnhof?', it: 'Dov’è la stazione ferroviaria?', ja: '駅はどこですか？' },
    { topic: 'travel', en: 'I need a ticket, please.', hi: 'मुझे एक टिकट चाहिए, कृपया।', es: 'Necesito un billete, por favor.', fr: 'J’ai besoin d’un billet, s’il vous plaît.', de: 'Ich brauche bitte eine Fahrkarte.', it: 'Mi serve un biglietto, per favore.', ja: '切符をください。' },
    { topic: 'travel', en: 'Can you help me?', hi: 'क्या आप मेरी मदद कर सकते हैं?', es: '¿Puede ayudarme?', fr: 'Pouvez-vous m’aider ?', de: 'Können Sie mir helfen?', it: 'Può aiutarmi?', ja: '手伝っていただけますか？' },
    { topic: 'travel', en: 'I am looking for the hotel.', hi: 'मैं होटल ढूँढ़ रहा/रही हूँ।', es: 'Estoy buscando el hotel.', fr: 'Je cherche l’hôtel.', de: 'Ich suche das Hotel.', it: 'Sto cercando l’hotel.', ja: 'ホテルを探しています。' },
    { topic: 'food', en: 'A coffee, please.', hi: 'एक कॉफ़ी, कृपया।', es: 'Un café, por favor.', fr: 'Un café, s’il vous plaît.', de: 'Einen Kaffee, bitte.', it: 'Un caffè, per favore.', ja: 'コーヒーをお願いします。' },
    { topic: 'food', en: 'Could I see the menu?', hi: 'क्या मैं मेन्यू देख सकता/सकती हूँ?', es: '¿Puedo ver el menú?', fr: 'Puis-je voir le menu ?', de: 'Kann ich die Speisekarte sehen?', it: 'Posso vedere il menù?', ja: 'メニューを見せていただけますか？' },
    { topic: 'food', en: 'This is delicious.', hi: 'यह बहुत स्वादिष्ट है।', es: 'Esto está delicioso.', fr: 'C’est délicieux.', de: 'Das ist köstlich.', it: 'È delizioso.', ja: 'とてもおいしいです。' },
    { topic: 'food', en: 'The bill, please.', hi: 'बिल दीजिए, कृपया।', es: 'La cuenta, por favor.', fr: 'L’addition, s’il vous plaît.', de: 'Die Rechnung, bitte.', it: 'Il conto, per favore.', ja: 'お会計をお願いします。' },
    { topic: 'daily', en: 'Good morning!', hi: 'सुप्रभात!', es: '¡Buenos días!', fr: 'Bonjour !', de: 'Guten Morgen!', it: 'Buongiorno!', ja: 'おはようございます！' },
    { topic: 'daily', en: 'My name is Alex.', hi: 'मेरा नाम एलेक्स है।', es: 'Me llamo Alex.', fr: 'Je m’appelle Alex.', de: 'Ich heiße Alex.', it: 'Mi chiamo Alex.', ja: 'アレックスと申します。' },
    { topic: 'daily', en: 'Nice to meet you.', hi: 'आपसे मिलकर अच्छा लगा।', es: 'Mucho gusto.', fr: 'Enchanté(e).', de: 'Freut mich, Sie kennenzulernen.', it: 'Piacere di conoscerti.', ja: 'はじめまして。' },
    { topic: 'daily', en: 'Could you repeat that?', hi: 'क्या आप इसे दोहरा सकते हैं?', es: '¿Puede repetirlo?', fr: 'Pouvez-vous répéter ?', de: 'Können Sie das wiederholen?', it: 'Può ripetere?', ja: 'もう一度お願いします。' },
    { topic: 'work', en: 'I have a question.', hi: 'मेरा एक सवाल है।', es: 'Tengo una pregunta.', fr: 'J’ai une question.', de: 'Ich habe eine Frage.', it: 'Ho una domanda.', ja: '質問があります。' },
    { topic: 'work', en: 'Let’s start the meeting.', hi: 'चलिए, बैठक शुरू करते हैं।', es: 'Empecemos la reunión.', fr: 'Commençons la réunion.', de: 'Beginnen wir mit dem Meeting.', it: 'Iniziamo la riunione.', ja: '会議を始めましょう。' },
    { topic: 'work', en: 'I will send the file today.', hi: 'मैं आज फ़ाइल भेजूँगा/भेजूँगी।', es: 'Enviaré el archivo hoy.', fr: 'J’enverrai le fichier aujourd’hui.', de: 'Ich schicke die Datei heute.', it: 'Invierò il file oggi.', ja: '今日ファイルを送ります。' },
    { topic: 'work', en: 'Could you explain that?', hi: 'क्या आप इसे समझा सकते हैं?', es: '¿Podría explicarlo?', fr: 'Pourriez-vous expliquer cela ?', de: 'Könnten Sie das erklären?', it: 'Potrebbe spiegarmelo?', ja: '説明していただけますか？' },
    { topic: 'shopping', en: 'I am just looking, thank you.', hi: 'मैं बस देख रहा/रही हूँ, धन्यवाद।', es: 'Solo estoy mirando, gracias.', fr: 'Je regarde seulement, merci.', de: 'Ich schaue mich nur um, danke.', it: 'Sto solo guardando, grazie.', ja: '見ているだけです、ありがとう。' },
    { topic: 'shopping', en: 'How much does this cost?', hi: 'इसकी कीमत कितनी है?', es: '¿Cuánto cuesta esto?', fr: 'Combien ça coûte ?', de: 'Wie viel kostet das?', it: 'Quanto costa?', ja: 'これはいくらですか？' },
    { topic: 'shopping', en: 'Do you have this in another size?', hi: 'क्या यह दूसरे साइज़ में उपलब्ध है?', es: '¿Lo tiene en otra talla?', fr: 'Vous l’avez dans une autre taille ?', de: 'Haben Sie das in einer anderen Größe?', it: 'Ce l’ha in un’altra taglia?', ja: '別のサイズはありますか？' },
    { topic: 'health', en: 'I need a pharmacy.', hi: 'मुझे एक फ़ार्मेसी चाहिए।', es: 'Necesito una farmacia.', fr: 'J’ai besoin d’une pharmacie.', de: 'Ich brauche eine Apotheke.', it: 'Ho bisogno di una farmacia.', ja: '薬局を探しています。' },
    { topic: 'health', en: 'I do not feel well.', hi: 'मेरी तबीयत ठीक नहीं है।', es: 'No me siento bien.', fr: 'Je ne me sens pas bien.', de: 'Mir geht es nicht gut.', it: 'Non mi sento bene.', ja: '気分がよくありません。' },
    { topic: 'health', en: 'Where is the nearest hospital?', hi: 'सबसे नज़दीकी अस्पताल कहाँ है?', es: '¿Dónde está el hospital más cercano?', fr: 'Où est l’hôpital le plus proche ?', de: 'Wo ist das nächste Krankenhaus?', it: 'Dov’è l’ospedale più vicino?', ja: '一番近い病院はどこですか？' },
    { topic: 'friends', en: 'Would you like to have lunch?', hi: 'क्या आप दोपहर का खाना खाना चाहेंगे?', es: '¿Te gustaría almorzar?', fr: 'Tu voudrais déjeuner ?', de: 'Möchtest du zu Mittag essen?', it: 'Ti va di pranzare?', ja: '一緒に昼食を食べませんか？' },
    { topic: 'friends', en: 'What do you like to do?', hi: 'आपको क्या करना पसंद है?', es: '¿Qué te gusta hacer?', fr: 'Qu’est-ce que tu aimes faire ?', de: 'Was machst du gern?', it: 'Cosa ti piace fare?', ja: '何をするのが好きですか？' },
    { topic: 'friends', en: 'See you soon!', hi: 'जल्द मिलते हैं!', es: '¡Hasta pronto!', fr: 'À bientôt !', de: 'Bis bald!', it: 'A presto!', ja: 'またすぐ会いましょう！' },
    { topic: 'outdoors', en: 'It is a beautiful day.', hi: 'आज का दिन बहुत सुहावना है।', es: 'Hace un día precioso.', fr: 'Il fait très beau aujourd’hui.', de: 'Heute ist ein wunderschöner Tag.', it: 'È una bella giornata.', ja: '今日はとてもいい天気です。' },
    { topic: 'outdoors', en: 'Is it going to rain?', hi: 'क्या बारिश होने वाली है?', es: '¿Va a llover?', fr: 'Est-ce qu’il va pleuvoir ?', de: 'Wird es regnen?', it: 'Pioverà?', ja: '雨が降りそうですか？' },
    { topic: 'outdoors', en: 'Let us go for a walk.', hi: 'चलो टहलने चलते हैं।', es: 'Vamos a dar un paseo.', fr: 'Allons nous promener.', de: 'Lass uns spazieren gehen.', it: 'Facciamo una passeggiata.', ja: '散歩に行きましょう。' },
    { topic: 'technology', en: 'Could I use your charger?', hi: 'क्या मैं आपका चार्जर इस्तेमाल कर सकता/सकती हूँ?', es: '¿Puedo usar tu cargador?', fr: 'Je peux utiliser ton chargeur ?', de: 'Kann ich dein Ladegerät benutzen?', it: 'Posso usare il tuo caricabatterie?', ja: '充電器を使ってもいいですか？' },
    { topic: 'technology', en: 'The Wi-Fi is not working.', hi: 'वाई-फ़ाई काम नहीं कर रहा है।', es: 'El wifi no funciona.', fr: 'Le Wi-Fi ne fonctionne pas.', de: 'Das WLAN funktioniert nicht.', it: 'Il Wi-Fi non funziona.', ja: 'Wi-Fiがつながりません。' },
    { topic: 'technology', en: 'Can you send me the link?', hi: 'क्या आप मुझे लिंक भेज सकते हैं?', es: '¿Puedes enviarme el enlace?', fr: 'Tu peux m’envoyer le lien ?', de: 'Kannst du mir den Link schicken?', it: 'Puoi mandarmi il link?', ja: 'リンクを送ってもらえますか？' },
    { topic: 'home', en: 'Please make yourself at home.', hi: 'कृपया इसे अपना घर समझें।', es: 'Por favor, siéntete como en casa.', fr: 'Faites comme chez vous, s’il vous plaît.', de: 'Fühl dich bitte wie zu Hause.', it: 'Fai come se fossi a casa tua.', ja: 'どうぞごゆっくりおくつろぎください。' },
    { topic: 'home', en: 'Where should I put this?', hi: 'मुझे इसे कहाँ रखना चाहिए?', es: '¿Dónde pongo esto?', fr: 'Où est-ce que je peux poser ça ?', de: 'Wohin soll ich das legen?', it: 'Dove metto questo?', ja: 'これはどこに置けばいいですか？' },
    { topic: 'home', en: 'Would you like some water?', hi: 'क्या आप थोड़ा पानी लेंगे?', es: '¿Quieres un poco de agua?', fr: 'Tu veux un peu d’eau ?', de: 'Möchtest du etwas Wasser?', it: 'Vuoi un po’ d’acqua?', ja: 'お水はいかがですか？' }
  ];
  const COMMON_PHRASES = [
    { en: 'Excuse me, may I ask you something?', hi: 'माफ़ कीजिए, क्या मैं आपसे कुछ पूछ सकता/सकती हूँ?', es: 'Disculpe, ¿puedo preguntarle algo?', fr: 'Excusez-moi, puis-je vous demander quelque chose ?', de: 'Entschuldigen Sie, darf ich Sie etwas fragen?', it: 'Mi scusi, posso chiederle una cosa?', ja: 'すみません、少しお聞きしてもいいですか？' },
    { en: 'Please speak a little more slowly.', hi: 'कृपया थोड़ा और धीरे बोलिए।', es: 'Por favor, hable un poco más despacio.', fr: 'Parlez un peu plus lentement, s’il vous plaît.', de: 'Bitte sprechen Sie etwas langsamer.', it: 'Parli un po’ più lentamente, per favore.', ja: 'もう少しゆっくり話してください。' },
    { en: 'I did not understand that.', hi: 'मुझे यह समझ नहीं आया।', es: 'No entendí eso.', fr: 'Je n’ai pas compris.', de: 'Das habe ich nicht verstanden.', it: 'Non ho capito.', ja: 'それが分かりませんでした。' },
    { en: 'Could you write it down for me?', hi: 'क्या आप इसे मेरे लिए लिख सकते हैं?', es: '¿Podría escribirlo para mí?', fr: 'Pourriez-vous l’écrire pour moi ?', de: 'Könnten Sie es für mich aufschreiben?', it: 'Potrebbe scriverlo per me?', ja: '書いていただけますか？' },
    { en: 'What does this word mean?', hi: 'इस शब्द का क्या मतलब है?', es: '¿Qué significa esta palabra?', fr: 'Que signifie ce mot ?', de: 'Was bedeutet dieses Wort?', it: 'Cosa significa questa parola?', ja: 'この言葉はどういう意味ですか？' },
    { en: 'Could you show me, please?', hi: 'क्या आप मुझे दिखा सकते हैं?', es: '¿Podría mostrármelo, por favor?', fr: 'Pourriez-vous me le montrer, s’il vous plaît ?', de: 'Könnten Sie es mir bitte zeigen?', it: 'Potrebbe mostrarmelo, per favore?', ja: '見せていただけますか？' },
    { en: 'I am still learning this language.', hi: 'मैं अभी भी यह भाषा सीख रहा/रही हूँ।', es: 'Todavía estoy aprendiendo este idioma.', fr: 'J’apprends encore cette langue.', de: 'Ich lerne diese Sprache noch.', it: 'Sto ancora imparando questa lingua.', ja: 'まだこの言語を勉強しています。' },
    { en: 'One moment, please.', hi: 'एक पल, कृपया।', es: 'Un momento, por favor.', fr: 'Un instant, s’il vous plaît.', de: 'Einen Moment, bitte.', it: 'Un momento, per favore.', ja: '少々お待ちください。' },
    { en: 'That sounds good to me.', hi: 'मुझे यह अच्छा लग रहा है।', es: 'Me parece bien.', fr: 'Cela me semble bien.', de: 'Das klingt gut für mich.', it: 'Mi sembra una buona idea.', ja: 'それはいいですね。' },
    { en: 'I will think about it.', hi: 'मैं इसके बारे में सोचूँगा/सोचूँगी।', es: 'Lo pensaré.', fr: 'Je vais y réfléchir.', de: 'Ich werde darüber nachdenken.', it: 'Ci penserò.', ja: '考えてみます。' },
    { en: 'Can I ask one more thing?', hi: 'क्या मैं एक और बात पूछ सकता/सकती हूँ?', es: '¿Puedo preguntar una cosa más?', fr: 'Puis-je poser une autre question ?', de: 'Kann ich noch etwas fragen?', it: 'Posso chiedere un’altra cosa?', ja: 'もう一つ聞いてもいいですか？' },
    { en: 'Could you be more specific?', hi: 'क्या आप थोड़ा और स्पष्ट बता सकते हैं?', es: '¿Podría ser más específico?', fr: 'Pourriez-vous être plus précis ?', de: 'Könnten Sie genauer sein?', it: 'Potrebbe essere più preciso?', ja: 'もう少し具体的に教えていただけますか？' },
    { en: 'I agree with you.', hi: 'मैं आपसे सहमत हूँ।', es: 'Estoy de acuerdo contigo.', fr: 'Je suis d’accord avec vous.', de: 'Ich stimme Ihnen zu.', it: 'Sono d’accordo con te.', ja: 'あなたに賛成です。' },
    { en: 'I am not sure yet.', hi: 'मुझे अभी यक़ीन नहीं है।', es: 'Todavía no estoy seguro/a.', fr: 'Je ne suis pas encore sûr(e).', de: 'Ich bin mir noch nicht sicher.', it: 'Non ne sono ancora sicuro/a.', ja: 'まだよく分かりません。' },
    { en: 'Thank you for your patience.', hi: 'धैर्य रखने के लिए धन्यवाद।', es: 'Gracias por su paciencia.', fr: 'Merci pour votre patience.', de: 'Vielen Dank für Ihre Geduld.', it: 'Grazie per la pazienza.', ja: 'お待ちいただきありがとうございます。' },
    { en: 'I would prefer something different.', hi: 'मैं कुछ और पसंद करूँगा/करूँगी।', es: 'Preferiría algo diferente.', fr: 'Je préférerais quelque chose de différent.', de: 'Ich hätte lieber etwas anderes.', it: 'Preferirei qualcosa di diverso.', ja: '別のものがいいです。' },
    { en: 'Is there another option?', hi: 'क्या कोई दूसरा विकल्प है?', es: '¿Hay otra opción?', fr: 'Y a-t-il une autre option ?', de: 'Gibt es noch eine andere Möglichkeit?', it: 'C’è un’altra possibilità?', ja: 'ほかの選択肢はありますか？' }
  ];
  const $ = id => document.getElementById(id);
  const todayKey = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };
  const emptyState = () => ({ native: 'en', lang: 'es', xp: 0, attempted: 0, correct: 0, streak: 0, lastDay: '', topics: {} });

  function readState() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      const state = emptyState();
      if (LANGUAGES[saved.native]) state.native = saved.native;
      if (LANGUAGES[saved.lang]) state.lang = saved.lang;
      if (state.lang === state.native) state.lang = Object.keys(LANGUAGES).find(code => code !== state.native);
      for (const key of ['xp', 'attempted', 'correct', 'streak']) {
        if (Number.isSafeInteger(saved[key]) && saved[key] >= 0) state[key] = saved[key];
      }
      if (typeof saved.lastDay === 'string') state.lastDay = saved.lastDay;
      if (saved.topics && typeof saved.topics === 'object' && !Array.isArray(saved.topics)) {
        TOPICS.forEach(topic => {
          const item = saved.topics[topic.id];
          if (item && Number.isSafeInteger(item.attempted) && Number.isSafeInteger(item.correct)) {
            state.topics[topic.id] = { attempted: Math.max(0, item.attempted), correct: Math.max(0, Math.min(item.attempted, item.correct)) };
          }
        });
      }
      return state;
    } catch (error) {
      console.error('Could not load Lingo AI progress:', error);
      showStatus('Saved progress could not be loaded. You can still practice in this session.');
      return emptyState();
    }
  }

  let state = readState();
  let quiz = null;
  let scene = null;
  let statusTimer;

  function saveState() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      console.error('Could not save Lingo AI progress:', error);
      showStatus('Progress could not be saved. Check your browser storage settings.');
      return false;
    }
  }

  function showStatus(message) {
    $('status').textContent = message;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { $('status').textContent = ''; }, 4000);
  }

  function recordAnswer(topicId, wasCorrect) {
    const today = todayKey();
    if (state.lastDay !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
      state.streak = state.lastDay === yesterdayKey ? state.streak + 1 : 1;
      state.lastDay = today;
    }
    state.attempted += 1;
    if (wasCorrect) state.correct += 1;
    state.xp += wasCorrect ? 10 : 2;
    const topic = state.topics[topicId] || { attempted: 0, correct: 0 };
    topic.attempted += 1;
    if (wasCorrect) topic.correct += 1;
    state.topics[topicId] = topic;
    saveState();
    renderStats();
  }

  function renderStats() {
    $('streak').textContent = state.streak;
    $('xp').textContent = state.xp;
    $('accuracy').textContent = state.attempted ? `${Math.round(state.correct / state.attempted * 100)}%` : '—';
    document.querySelectorAll('.lang-name').forEach(element => { element.textContent = LANGUAGES[state.lang].name; });
    $('native-language').value = state.native;
    $('language').value = state.lang;
    Array.from($('language').options).forEach(option => { option.disabled = option.value === state.native; });
  }

  function topicCards() {
    return TOPICS.map(topic => `<button class="topic-btn" type="button" data-topic="${topic.id}">
      <span class="topic-emoji" aria-hidden="true">${topic.emoji}</span>
      <span><strong>${topic.name}</strong><small>${topic.description}</small></span>
    </button>`).join('');
  }

  function showTab(tab) {
    document.querySelectorAll('[data-panel]').forEach(panel => { panel.hidden = panel.dataset.panel !== tab; });
    document.querySelectorAll('[data-tab]').forEach(button => button.setAttribute('aria-selected', String(button.dataset.tab === tab)));
    if (tab === 'progress') renderProgress();
  }

  function setMode(mode) {
    const conversation = mode === 'conversation';
    document.querySelectorAll('[data-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    $('quiz-wrap').hidden = conversation;
    $('conversation-wrap').hidden = !conversation;
    if (conversation && !scene) newScene();
  }

  function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function startQuiz(topicId) {
    const topic = TOPICS.find(item => item.id === topicId);
    if (!topic) return;
    const topicPhrases = PHRASES.filter(item => item.topic === topicId);
    const phrases = [...topicPhrases, ...COMMON_PHRASES.slice(0, 20 - topicPhrases.length)];
    quiz = { topic, phrases: shuffle(phrases), index: 0, score: 0, answered: false };
    $('quiz-start').hidden = true;
    $('quiz-done').hidden = true;
    $('quiz-card').hidden = false;
    showTab('practice');
    setMode('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    const phrase = quiz.phrases[quiz.index];
    quiz.answered = false;
    $('quiz-topic').textContent = `${quiz.topic.emoji} ${quiz.topic.name}`;
    $('quiz-count').textContent = `${quiz.index + 1} of ${quiz.phrases.length}`;
    $('quiz-progress').style.width = `${quiz.index / quiz.phrases.length * 100}%`;
    $('quiz-question').textContent = phrase[state.native];
    $('quiz-feedback').textContent = '';
    $('quiz-feedback').className = 'feedback';
    $('quiz-next').hidden = true;
    const correct = phrase[state.lang];
    const allTranslations = [...new Set(PHRASES.map(item => item[state.lang]).filter(value => value !== correct))];
    const options = shuffle([correct, ...shuffle(allTranslations).slice(0, 3)]);
    $('answers').innerHTML = options.map(option => `<button class="answer" type="button" data-answer="${option === correct ? 'true' : 'false'}">${option}</button>`).join('');
  }

  function answerQuestion(button) {
    if (!quiz || quiz.answered) return;
    quiz.answered = true;
    const wasCorrect = button.dataset.answer === 'true';
    const correctText = quiz.phrases[quiz.index][state.lang];
    button.classList.add(wasCorrect ? 'correct' : 'incorrect');
    if (!wasCorrect) $('answers').querySelector('[data-answer="true"]').classList.add('correct');
    $('answers').querySelectorAll('button').forEach(answer => { answer.disabled = true; });
    quiz.score += wasCorrect ? 1 : 0;
    recordAnswer(quiz.topic.id, wasCorrect);
    $('quiz-feedback').textContent = wasCorrect ? 'Exactly right! +10 points ✨' : `Good try. The phrase is: ${correctText}`;
    $('quiz-feedback').classList.add(wasCorrect ? 'good' : 'bad');
    $('quiz-progress').style.width = `${(quiz.index + 1) / quiz.phrases.length * 100}%`;
    $('quiz-next').textContent = quiz.index + 1 === quiz.phrases.length ? 'See my result →' : 'Continue →';
    $('quiz-next').hidden = false;
  }

  function finishQuiz() {
    $('quiz-card').hidden = true;
    $('quiz-done').hidden = false;
    $('quiz-summary').textContent = `You got ${quiz.score} of ${quiz.phrases.length} right in ${quiz.topic.name}. Every try helps you remember.`;
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) {
      showStatus('Text-to-speech is not available in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANGUAGES[state.lang].voice;
    window.speechSynthesis.speak(utterance);
  }

  function normalize(text) {
    return text.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:。！、]/g, '').replace(/\s+/g, ' ').trim();
  }

  function addBubble(text, who, translation) {
    const bubble = document.createElement('div');
    bubble.className = `bubble${who === 'user' ? ' user' : ''}`;
    bubble.textContent = text;
    if (translation) {
      const small = document.createElement('small');
      small.textContent = translation;
      bubble.appendChild(small);
    }
    $('chat-box').appendChild(bubble);
    $('chat-box').scrollTop = $('chat-box').scrollHeight;
  }

  function newScene() {
    const topicId = $('chat-topic').value || 'food';
    const options = [...PHRASES.filter(item => item.topic === topicId), ...COMMON_PHRASES];
    const next = options.filter(item => !scene || item !== scene.phrase);
    const phrase = (next.length ? next : options)[Math.floor(Math.random() * (next.length || options.length))];
    scene = { topic: phrase.topic, phrase };
    const topic = TOPICS.find(item => item.id === phrase.topic);
    $('chat-box').replaceChildren();
    const prompt = phrase[state.native];
    addBubble(`Let’s practice ${topic.name.toLowerCase()}. ${prompt}`, 'coach', `${LANGUAGES[state.lang].name} guided roleplay`);
    $('chat-input').value = '';
    $('chat-hint').textContent = 'Reply in the language you’re learning. The lesson checks your phrase against the example.';
  }

  function sendChat(event) {
    event.preventDefault();
    const value = $('chat-input').value.trim();
    if (!value || !scene) return;
    addBubble(value, 'user');
    $('chat-input').value = '';
    const expected = scene.phrase[state.lang];
    const accepted = normalize(value) === normalize(expected);
    recordAnswer(scene.topic, accepted);
    if (accepted) {
      addBubble('Well said! That fits the situation. Try another prompt when you’re ready.', 'coach', `Example reply: ${expected}`);
      $('chat-hint').textContent = 'Great job — +10 points. You can practice this one again or ask for a new prompt.';
    } else {
      addBubble(`Good effort! A natural reply here is: ${expected}`, 'coach', 'Tap the speaker to hear it, then try again.');
      $('chat-hint').textContent = 'Your reply didn’t match the example yet. You still earned 2 points for practicing.';
    }
  }

  function startSpeechInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showStatus('Speech recognition is not available in this browser. You can type your reply instead.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = LANGUAGES[state.lang].voice;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    $('speak-input').disabled = true;
    recognition.onresult = event => {
      $('chat-input').value = event.results[0][0].transcript;
      $('chat-input').focus();
    };
    recognition.onerror = event => showStatus(event.error === 'not-allowed' ? 'Microphone access was denied. You can type your reply instead.' : 'Could not hear that clearly. Please try again or type your reply.');
    recognition.onend = () => { $('speak-input').disabled = false; };
    recognition.start();
  }

  function renderProgress() {
    const total = state.attempted;
    $('questions-total').textContent = total;
    $('correct-total').textContent = state.correct;
    $('questions-bar').style.width = `${Math.min(100, total / 20 * 100)}%`;
    $('correct-bar').style.width = `${total ? state.correct / total * 100 : 0}%`;
    $('topic-progress').innerHTML = TOPICS.map(topic => {
      const item = state.topics[topic.id] || { attempted: 0, correct: 0 };
      const percent = item.attempted ? Math.round(item.correct / item.attempted * 100) : 0;
      return `<div class="bar-row"><span>${topic.emoji} ${topic.name}</span><div class="bar"><i style="width:${percent}%"></i></div><b>${item.attempted ? `${percent}%` : '—'}</b></div>`;
    }).join('');
  }

  $('topic-grid').innerHTML = topicCards();
  $('practice-topics').innerHTML = topicCards();
  $('chat-topic').innerHTML = TOPICS.map(topic => `<option value="${topic.id}">${topic.emoji} ${topic.name}</option>`).join('');
  renderStats();
  document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => showTab(button.dataset.tab)));
  document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
  document.addEventListener('click', event => {
    const topicButton = event.target.closest('[data-topic]');
    if (topicButton) startQuiz(topicButton.dataset.topic);
    const answerButton = event.target.closest('[data-answer]');
    if (answerButton) answerQuestion(answerButton);
  });
  $('quick-start').addEventListener('click', () => startQuiz('daily'));
  $('native-language').addEventListener('change', event => {
    if (!LANGUAGES[event.target.value]) return;
    state.native = event.target.value;
    const switchedLearningLanguage = state.lang === state.native;
    if (switchedLearningLanguage) state.lang = Object.keys(LANGUAGES).find(code => code !== state.native);
    saveState();
    renderStats();
    quiz = null;
    $('quiz-card').hidden = true;
    $('quiz-done').hidden = true;
    $('quiz-start').hidden = false;
    showStatus(switchedLearningLanguage
      ? `Native language set to ${LANGUAGES[state.native].name}; learning ${LANGUAGES[state.lang].name} instead.`
      : `Native language set to ${LANGUAGES[state.native].name}.`);
    if (!$('conversation-wrap').hidden) newScene();
  });
  $('language').addEventListener('change', event => {
    if (!LANGUAGES[event.target.value] || event.target.value === state.native) {
      renderStats();
      return;
    }
    state.lang = event.target.value;
    saveState();
    renderStats();
    quiz = null;
    $('quiz-card').hidden = true;
    $('quiz-done').hidden = true;
    $('quiz-start').hidden = false;
    showStatus(`Ready to practice ${LANGUAGES[state.lang].name}.`);
    if (!$('conversation-wrap').hidden) newScene();
  });
  $('quiz-say').addEventListener('click', () => {
    if (quiz) speak(quiz.phrases[quiz.index][state.lang]);
  });
  $('quiz-next').addEventListener('click', () => {
    if (!quiz) return;
    if (quiz.index + 1 >= quiz.phrases.length) finishQuiz();
    else { quiz.index += 1; renderQuestion(); }
  });
  $('again').addEventListener('click', () => {
    $('quiz-done').hidden = true;
    $('quiz-start').hidden = false;
  });
  $('chat-form').addEventListener('submit', sendChat);
  $('new-scene').addEventListener('click', newScene);
  $('chat-topic').addEventListener('change', () => { scene = null; newScene(); });
  $('show-reply').addEventListener('click', () => {
    if (!scene) return;
    const reply = scene.phrase[state.lang];
    addBubble(`Try this: ${reply}`, 'coach', 'Tap the speaker to hear this phrase.');
    speak(reply);
  });
  $('speak-input').addEventListener('click', startSpeechInput);
  $('reset-progress').addEventListener('click', () => {
    if (!confirm('Reset all language-learning points, streaks and answers on this device?')) return;
    const lang = state.lang;
    state = emptyState();
    state.lang = lang;
    saveState();
    renderStats();
    renderProgress();
    showStatus('Your learning progress has been reset.');
  });
})();
