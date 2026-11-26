import MainMenu from './components/MainMenu.jsx';
import GameCanvas from './components/GameCanvas.jsx';
import { sound } from './game/audio.js';

const { useState } = window.React;

export default function App() {
  // Screen state: 'menu' | 'solo' | 'multi'
  const [screen, setScreen] = useState('menu');
  const [soundEnabled, setSoundEnabled] = useState(sound.enabled);

  const handleStartGame = (selectedMode) => {
    setScreen(selectedMode); // 'solo' or 'multi'
  };

  const handleBackToMenu = () => {
    sound.init();
    sound.playBounce();
    setScreen('menu');
  };

  const handleToggleSound = () => {
    sound.enabled = !soundEnabled;
    setSoundEnabled(sound.enabled);
  };

  return (
    <main>
      {screen === 'menu' ? (
        <MainMenu
          onStartGame={handleStartGame}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      ) : (
        <GameCanvas
          mode={screen}
          onBackToMenu={handleBackToMenu}
        />
      )}
    </main>
  );
}
