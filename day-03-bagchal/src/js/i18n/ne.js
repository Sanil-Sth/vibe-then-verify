// ne.js: every Nepali string in the app, with the same keys as en.js.
//
// NEEDS NATIVE-SPEAKER REVIEW. This whole file is an AI draft. The lines for Raju and Baje
// (speech.*) come from Appendix B of the spec. Everything else was written for this
// build. Please check in particular:
//   - formal or casual address (this draft uses तपाईं, the polite form, for the app)
//   - Baje's "बाबु" and his casual तिमी/गर
//   - the terms for goat (बाख्रा), tiger (बाघ), "capture" (समात्नु) and "trapped" (फसेको)
// Placeholders such as {name} and {n} are kept exactly as in en.js.

export default {
  // ---- general ----
  'app.name': 'बाघचाल',
  'app.nameOther': 'Bagchal',
  'app.tagline': 'बाघ र बाख्राको खेल, नेपालको परम्परागत बोर्ड खेल।',
  'nav.home': 'गृहपृष्ठ',
  'nav.play': 'खेल्नुहोस्',
  'nav.history': 'इतिहास',
  'nav.settings': 'सेटिङ',
  'nav.logoHome': 'बाघचाल, गृहपृष्ठमा जानुहोस्',
  'board.showcase': 'चार कुनामा चार बाघ र बीचमा एउटा बाख्रा भएको बाघचाल बोर्ड।',
  'nav.main': 'मुख्य',
  'nav.menu': 'मेनु',
  'nav.close': 'मेनु बन्द गर्नुहोस्',
  'theme.toLight': 'उज्यालो थिममा जानुहोस्',
  'theme.toDark': 'अँध्यारो थिममा जानुहोस्',
  'lang.switch': 'अंग्रेजीमा जानुहोस्',
  'lang.short': 'EN',

  // ---- sides, pieces, characters ----
  'side.tigers': 'बाघहरू',
  'side.goats': 'बाख्राहरू',
  'piece.tiger': 'बाघ',
  'piece.goat': 'बाख्रा',
  'char.raju': 'राजु',
  'char.baje': 'बाजे',
  'player.you': 'तपाईं',
  'player.one': 'खेलाडी 1',
  'player.two': 'खेलाडी 2',
  'mode.local': 'दुई जनाको खेल',

  // ---- welcome ----
  'welcome.title': 'बाघचालमा स्वागत छ',
  'welcome.intro': 'सानो बोर्डमा चार बाघले बीस बाख्रालाई शिकार गर्छन्। बाख्राहरूले बाघलाई फसाउन खोज्छन्। राजु वा बाजेसँग खेल्नुहोस्, वा साथीसँग एउटै स्क्रिनमा।',
  'welcome.nameLabel': 'प्रयोगकर्ता नाम रोज्नुहोस्',
  'welcome.nameHelp': '1 देखि 11 अक्षर: अंग्रेजी अक्षर, अंक र अन्डरस्कोर।',
  'welcome.errorEmpty': 'प्रयोगकर्ता नाम लेख्नुहोस्।',
  'welcome.errorLength': 'बढीमा 11 अक्षर प्रयोग गर्नुहोस्।',
  'welcome.errorChars': 'अंग्रेजी अक्षर A देखि Z, अंक र अन्डरस्कोर मात्र प्रयोग गर्नुहोस्।',
  'welcome.permanent': 'पछि प्रयोगकर्ता नाम बदल्न मिल्दैन।',
  'welcome.dataNote': 'तपाईंको नाम, अंक र इतिहास यही उपकरणमा रहन्छन्। ब्राउजरको डेटा मेटाउँदा ती हराउँछन्।',
  'welcome.continue': 'अगाडि बढ्नुहोस्',
  'welcome.hint': 'अगाडि बढ्न प्रयोगकर्ता नाम लेख्नुहोस्।',

  // ---- home ----
  'home.greeting': 'नमस्ते, {name}',
  'home.play': 'खेल्नुहोस्',
  'home.history': 'इतिहास',
  'home.howTo': 'कसरी खेल्ने',
  'home.offerTitle': 'बाघचाल पहिलो पटक खेल्दै हुनुहुन्छ?',
  'home.offerText': 'पहिले चार चरण पढ्नुहोस्। एक मिनेट मात्र लाग्छ।',
  'home.offerShow': 'देखाउनुहोस्',
  'home.offerDismiss': 'अहिले होइन',

  // ---- setup ----
  'setup.title': 'नयाँ खेल',
  'setup.opponent': 'विपक्षी',
  'setup.side': 'तपाईंको पक्ष',
  'setup.raju': 'मिलनसार र उदार। छिटो खेल्छ र धेरै गल्ती गर्छ।',
  'setup.baje': 'धैर्यवान र चलाख। हरेक चालअघि सोच्छन्।',
  'setup.local': 'दुई जना, एउटै स्क्रिन। खेलाडी 1 ले पक्ष रोज्छ।',
  'setup.tigersAbout': '5 वटा बाख्रा समात्नुहोस्',
  'setup.goatsAbout': 'सबै 4 बाघलाई फसाउनुहोस्',
  'setup.localNote': 'यो खेलमा अंक पाइँदैन। खेल इतिहासमा भने सुरक्षित हुन्छ।',
  'setup.start': 'सुरु गर्नुहोस्',

  // ---- game screen ----
  'game.boardLabel': 'बाघचाल बोर्ड',
  'game.thinking': 'सोच्दै…',
  'game.yourMove': 'तपाईंको पालो',
  'game.toMove': 'चाल्ने पालो',
  'game.moves': 'चालहरू',
  'game.noMovesYet': 'अहिलेसम्म कुनै चाल छैन।',
  'game.undo': 'फिर्ता',
  'game.hint': 'संकेत',
  'game.resign': 'हार मान्नुहोस्',
  'game.resignConfirm': 'हार मान्न फेरि थिच्नुहोस्',
  'game.placeHint': 'तपाईंको पालो। कुनै खाली बिन्दुमा बाख्रा राख्नुहोस्।',
  'game.pickTiger': 'तपाईंको पालो। बाघ थिच्नुहोस्, कहाँ जान सक्छ देखिन्छ।',
  'game.pickGoat': 'तपाईंको पालो। बाख्रा थिच्नुहोस्, कहाँ जान सक्छ देखिन्छ।',
  'game.movePrompt': 'चाल्न चिन्ह लगाइएको बिन्दु थिच्नुहोस्।',
  'game.isThinking': '{name} सोच्दै छ…',
  'game.toPlace': '{n} राख्न बाँकी',
  'game.lostOf': '{total} मध्ये {n} गुमे',
  'game.capturedOf': '{total} मध्ये {n} समातिए',
  'game.playerToMove': '{player} ({side}) को पालो',
  'game.seeResult': 'नतिजा हेर्नुहोस्',
  'game.hintShown': 'संकेत: सुझाइएको गोटी र बिन्दु चिन्ह लगाइएको छ।',
  'game.assistTitle': 'संकेत र फिर्ता',
  'game.assistText': 'संकेत वा फिर्ता प्रयोग गरेमा यो खेलमा अंक पाइँदैन।',
  'game.assistContinue': 'जारी राख्नुहोस्',
  'game.assistCancel': 'रद्द गर्नुहोस्',
  'game.assistedTag': 'सहायतासहित: अंक छैन',

  // ---- moves in the move list ----
  'move.place': '{piece} {to} मा',
  'move.step': '{piece} {from} बाट {to} मा',
  'move.capture': '{piece} {from} बाट {over} समातेर {to} मा पुग्यो',

  // ---- how a game ended ----
  'end.draw': 'बराबरी। उही स्थिति तीन पटक आयो।',
  'end.wins': '{side}को जित।',
  'end.captures': '5 वटा बाख्रा समातिए।',
  'end.trapped': 'चारै बाघ फसे।',
  'end.blockade': 'बाख्राहरू चल्न सक्दैनन्।',
  'end.resigned': '{loser}ले हार मान्यो।',

  // ---- result screen ----
  'result.title': 'नतिजा',
  'result.youWin': 'तपाईंले जित्नुभयो',
  'result.youLose': 'तपाईं हार्नुभयो',
  'result.draw': 'बराबरी',
  'result.sideWins': '{side}को जित',
  'result.points': '{n} अंक',
  'result.pointsEarned': 'तपाईंले {n} अंक पाउनुभयो।',
  'result.zeroAssisted': '0 अंक: संकेत वा फिर्ता प्रयोग भयो',
  'result.zeroLocal': 'दुई जनाको खेल: अंक छैन',
  'result.zeroNoWin': '0 अंक। जितेमा मात्र अंक पाइन्छ।',
  'result.playAgain': 'फेरि खेल्नुहोस्',
  'result.home': 'गृहपृष्ठ',
  'result.none': 'देखाउन कुनै सकिएको खेल छैन।',

  // ---- history ----
  'history.title': 'इतिहास',
  'history.empty': 'अहिलेसम्म कुनै खेल छैन। सकिएका खेलहरू यहाँ देखिन्छन्।',
  'history.play': 'पहिलो खेल खेल्नुहोस्',
  'history.totalPoints': 'अंक',
  'history.totalWins': 'जित',
  'history.totalGames': 'खेल',
  'history.win': 'जित',
  'history.loss': 'हार',
  'history.draw': 'बराबरी',
  'history.vs': '{opponent} विरुद्ध',
  'history.asSide': '{side}को रूपमा',
  'history.sideWon': '{side} जित्यो',
  'history.movesCount': '{n} चाल',
  'history.assisted': 'सहायतासहित',
  'history.rulesTitle': 'अंक कसरी पाइन्छ',
  'history.ruleBase': 'राजुलाई जित्दा {raju} अंक, बाजेलाई जित्दा {baje} अंक पाइन्छ।',
  'history.ruleGoat': 'बाख्राको पक्षबाट खेल्दा बचेको हरेक बाख्राको {each} अंक थपिन्छ, अर्थात् 0 देखि {max}।',
  'history.ruleTiger': 'बाघको पक्षबाट खेल्दा {start} अंकबाट प्रयोग गरेको हरेक बाघ चालको एक अंक घटाइन्छ।',
  'history.ruleNone': 'हार, बराबरी वा हार मान्दा 0 अंक हुन्छ। संकेत वा फिर्ता प्रयोग गरेको खेल र दुई जनाको खेलमा पनि 0 अंक हुन्छ।',

  // ---- settings ----
  'settings.title': 'सेटिङ',
  'settings.theme': 'थिम',
  'settings.themeDark': 'अँध्यारो',
  'settings.themeLight': 'उज्यालो',
  'settings.language': 'भाषा',
  'settings.sound': 'आवाज',
  'settings.soundOn': 'खुला',
  'settings.soundOff': 'बन्द',
  'settings.howTo': 'कसरी खेल्ने',
  'settings.open': 'खोल्नुहोस्',
  'settings.user': 'प्रयोगकर्ता नाम',
  'settings.dataNote': 'तपाईंको नाम, अंक र इतिहास यही उपकरणमा रहन्छन्। ब्राउजरको डेटा मेटाउँदा ती हराउँछन्।',

  // ---- how to play ----
  'howto.title': 'कसरी खेल्ने',
  'howto.step1Title': 'बाख्रा राख्नुहोस्',
  'howto.step1': 'चार बाघ कुनाबाट सुरु हुन्छन्। पहिले बाख्राको पालो हुन्छ। बाख्राको खेलाडीले हरेक पालो कुनै खाली बिन्दुमा एउटा नयाँ बाख्रा राख्छ, जबसम्म सबै 20 वटा बोर्डमा पुग्दैनन्।',
  'howto.step2Title': 'रेखा हुँदै चाल्नुहोस्',
  'howto.step2': 'त्यसपछि हरेक गोटी रेखामा एक पाइला सरेर छेउको खाली बिन्दुमा जान्छ। केही बिन्दुबाट मात्र तिरछा रेखा जान्छन्, त्यसैले बोर्डमा देखिएका रेखा हेर्नुहोस्।',
  'howto.step3Title': 'बाघले उफ्रेर समात्छ',
  'howto.step3': 'बाघको छेउमा बाख्रा छ र त्यसपछिको उही रेखामा खाली बिन्दु छ भने बाघ उफ्रेर त्यो बाख्रा समात्छ।',
  'howto.step4Title': 'कसरी जित्ने',
  'howto.step4': '5 वटा बाख्रा समातेपछि बाघ जित्छन्। चारै बाघलाई फसाएर कुनै चाल बाँकी नराखेमा बाख्रा जित्छन्। सबै 20 बाख्रा राखिसकेपछि बाख्राले चल्न नसके पनि बाघ जित्छन्। उही स्थिति तीन पटक आए खेल बराबरी हुन्छ।',
  'howto.diagram': 'बाघ बाख्रामाथि उफ्रेर खाली बिन्दुमा पुग्छ।',
  'howto.start': 'खेल्न सुरु गर्नुहोस्',

  // ---- board (screen reader labels) ----
  'board.tigerOn': '{point} मा बाघ',
  'board.goatOn': '{point} मा बाख्रा',
  'board.emptyPoint': 'खाली बिन्दु {point}',
  'board.selected': ', छानिएको',
  'board.moveHere': ', यहाँ चाल्नुहोस्',
  'board.captureHere': ', यहाँ समात्नुहोस्',

  // ---- character speech ----
  // The start, capture and ending lines come from Appendix B of the spec. Lines marked
  // "extra" were written for this build. ALL of them need a native-speaker check.
  'speech.raju.start.1': 'चलो खेलौं! अलि सजिलो खेल्नु है।',
  'speech.raju.charCaptures.1': 'हो! मैले एउटा समातेँ!',
  'speech.raju.playerCaptures.1': 'ओहो, मलाई त समात्नुभयो!',
  'speech.raju.charLoses.1': 'साँच्चै राम्रो खेल्नुभयो!',
  'speech.raju.charWins.1': 'मैले जितेँ! फेरि खेलौं?',
  // extra
  'speech.raju.playerStrong.1': 'ए, कस्तो चलाख चाल!',
  'speech.raju.playerStrong.2': 'ए, के गर्दै हुनुहुन्छ?',
  'speech.raju.playerStrong.3': 'ऊ, यो त सोचेकै थिइनँ।',
  'speech.raju.thinking.1': 'हम्म, कता जाऊँ...',
  'speech.raju.thinking.2': 'ए पर्ख्नुस्, सोच्न दिनुस्।',
  'speech.baje.start.1': 'बस, बाबु। हेरौं त के जान्दछौ।',
  'speech.baje.thinking.1': 'हम्म, चाल रोचक छ... धैर्य गर, बाबु।',
  'speech.baje.charCaptures.1': 'होसियार, बाबु। एक्लो बाख्रा हराउँछ नै।',
  'speech.baje.charLoses.1': 'राम्रो खेल्यौ, बाबु। अभ्यास गरेको देखिन्छ।',
  'speech.baje.charWins.1': 'राम्रो खेल थियो। तयार भएपछि फेरि आऊ।',
  // extra
  'speech.baje.playerStrong.1': 'हम्म। नराम्रो होइन, बाबु।',
  'speech.baje.playerStrong.2': 'ए, देख्यौ त। राम्रो आँखा, बाबु।',
  'speech.baje.playerCaptures.1': 'हा, एउटा लियौ। हेरौं त यो सजिलो थियो कि।',
  'speech.baje.playerCaptures.2': 'राम्रोसँग समात्यौ, बाबु।',
};
