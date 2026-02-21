import { useEffect, useState, useRef } from 'react';
import { useGame } from './hooks/useGame';
import { Board } from './components/Board';
import './App.css';

function App() {
  const { tiles, score, bestScore, status, move, resetGame, continuePlaying } = useGame();

  const [hasStarted, setHasStarted] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const prevScore = useRef(score);
  const prevBestScore = useRef(bestScore);

  // Touch handling
  const touchStart = useRef<{ x: number, y: number } | null>(null);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== 'PLAYING' || !hasStarted) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          move('UP');
          break;
        case 'ArrowDown':
        case 's':
          move('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
          move('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
          move('RIGHT');
          break;
        default:
          return;
      }
      e.preventDefault();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [move, status, hasStarted]);

  // Touch Controls
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current || status !== 'PLAYING' || !hasStarted) return;

    const touchEnd = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY
    };

    const dx = touchEnd.x - touchStart.current.x;
    const dy = touchEnd.y - touchStart.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (Math.max(absDx, absDy) > 30) { // Minimum swipe distance
      if (absDx > absDy) {
        if (dx > 0) move('RIGHT');
        else move('LEFT');
      } else {
        if (dy > 0) move('DOWN');
        else move('UP');
      }
    }
    touchStart.current = null;
  };

  // Feedback Messages
  useEffect(() => {
    const scoreDiff = score - prevScore.current;
    if (scoreDiff >= 512) {
      showFeedback("Amazing!");
    } else if (scoreDiff >= 128) {
      showFeedback("Great Move!");
    }

    if (bestScore > prevBestScore.current && prevBestScore.current > 0) {
      showFeedback("🏆 New High Score!");
      prevBestScore.current = bestScore;
    }

    // Almost there detection (if any tile is 1024)
    if (tiles.some(t => t.value === 1024) && prevScore.current === 0) { // Just a simple trigger
      // Maybe only show once, omitted for simplicity
    }

    prevScore.current = score;
  }, [score, bestScore, tiles]);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2000);
  };

  const startGame = () => {
    setHasStarted(true);
    if (tiles.length === 0) resetGame();
  };

  const restartRequested = () => {
    if (window.confirm("Start a new game?\nYour current progress will be lost.")) {
      resetGame();
    }
  };

  return (
    <div
      className="app-container"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* 1. Start Screen */}
      {!hasStarted && (
        <div className="overlay start-screen">
          <h1 className="title start-title">2048</h1>
          <p className="start-subtitle">Join the numbers. Reach 2048. Challenge your mind.</p>
          <button onClick={startGame}>▶ Start Game</button>

          <p className="start-helper">
            Swipe to move tiles.<br />
            When two tiles with the same number touch, they merge into one.
          </p>

          {bestScore > 0 && (
            <p className="start-best">Best Score: {bestScore}</p>
          )}
        </div>
      )}

      {/* Main Game Interface */}
      <div className="header">
        <h1 className="title">2048</h1>
        <div className="scores-container">
          <div className="score-box glass-panel">
            <span className="score-label">Score</span>
            <span className="score-value">{score}</span>
          </div>
          <div className="score-box glass-panel">
            <span className="score-label">Best</span>
            <span className="score-value">{bestScore}</span>
          </div>
        </div>
      </div>

      <Board tiles={tiles} />

      <div className="helper-text">
        {hasStarted && tiles.length <= 2 && score === 0 ? "Swipe up, down, left, or right to move tiles." : ""}
      </div>

      <div style={{ marginTop: '30px' }}>
        <button className="secondary" onClick={restartRequested}>
          🔄 Restart
        </button>
      </div>

      {/* Small Feedback Messages */}
      {feedback && (
        <div className="feedback-message">
          {feedback}
        </div>
      )}

      {/* 3. Win Screen */}
      {status === 'WON' && (
        <div className="overlay glass-panel">
          <h2 className="overlay-title">🎉 You Win!</h2>
          <p className="overlay-message">
            Congratulations!<br />
            You reached 2048.
          </p>
          <p className="overlay-message" style={{ fontSize: '1rem', marginTop: '-20px' }}>Can you reach 4096?</p>
          <div className="overlay-buttons">
            <button onClick={continuePlaying}>Continue Playing</button>
            <button className="secondary" onClick={resetGame}>New Game</button>
          </div>
        </div>
      )}

      {/* 4. Game Over Screen */}
      {status === 'LOST' && (
        <div className="overlay glass-panel">
          <h2 className="overlay-title">Game Over</h2>
          <p className="overlay-message">
            No more moves available.<br />
            Try again and beat your best score!
          </p>

          <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
            <div className="score-box" style={{ background: 'rgba(0,0,0,0.5)' }}>
              <span className="score-label">Final Score</span>
              <span className="score-value">{score}</span>
            </div>
            <div className="score-box" style={{ background: 'rgba(0,0,0,0.5)' }}>
              <span className="score-label">Best Score</span>
              <span className="score-value">{bestScore}</span>
            </div>
          </div>

          <div className="overlay-buttons">
            <button onClick={resetGame}>🔄 Restart</button>
            <button className="secondary" onClick={() => { resetGame(); setHasStarted(false); }}>🏠 Home</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
