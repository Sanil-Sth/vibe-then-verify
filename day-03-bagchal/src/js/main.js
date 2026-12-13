// main.js: where the app starts. It connects the addresses to the screens.
//
//   #/                     home            #/history      past games
//   #/welcome              first launch    #/settings     theme, language, sound
//   #/setup                new game        #/how-to-play  the four steps
//   #/game/:mode/:side     the game        #/result       the game that just finished
//
// Until a username exists, every screen except Welcome sends the player to Welcome.

import { route, startRouter, navigate } from './ui/router.js';
import { renderWelcome } from './ui/screens/welcome.js';
import { renderHome } from './ui/screens/home.js';
import { renderSetup } from './ui/screens/setup.js';
import { renderGame } from './ui/screens/game.js';
import { renderResult } from './ui/screens/result.js';
import { renderHistory } from './ui/screens/history.js';
import { renderSettings } from './ui/screens/settings.js';
import { renderHowToPlay } from './ui/screens/how-to-play.js';
import { initLang } from './i18n/i18n.js';
import { storage } from './storage/storage.js';

initLang();

// Wrap a screen so it is only shown once the player has a username.
function needsProfile(screen) {
  return (params, container) => {
    if (!storage.loadProfile()) {
      navigate('/welcome');
      return null;
    }
    return screen(params, container);
  };
}

route('/welcome', (params, container) => {
  if (storage.loadProfile()) {
    navigate('/');
    return null;
  }
  return renderWelcome(params, container);
});
route('/', needsProfile(renderHome));
route('/setup', needsProfile(renderSetup));
route('/game/:mode/:side', needsProfile(renderGame), { redrawsItself: true }); // the game keeps itself when the language changes
route('/result', needsProfile(renderResult));
route('/history', needsProfile(renderHistory));
route('/settings', needsProfile(renderSettings));
route('/how-to-play', needsProfile(renderHowToPlay));

startRouter(document.getElementById('app'));
