import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GRID_SIZE, INITIAL_SNAKE, INITIAL_DIRECTION, GAME_SPEED } from '../constants';
import { SnakeSegment } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCw, Play } from 'lucide-react';

interface SnakeGameProps {
  accentColor: string;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ accentColor }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<SnakeSegment[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState<SnakeSegment>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [highScore, setHighScore] = useState(0);

  const generateFood = useCallback((currentSnake: SnakeSegment[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Ensure food doesn't land on snake
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
          y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
        };

        // Check self-collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(intervalId);
  }, [direction, food, gameOver, isPaused, generateFood, highScore]);

  // Canvas Rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width / GRID_SIZE;

    // Clear background
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.beginPath();
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.moveTo(i * size, 0);
      ctx.lineTo(i * size, canvas.height);
      ctx.moveTo(0, i * size);
      ctx.lineTo(canvas.width, i * size);
    }
    ctx.stroke();

    // Draw snake
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? accentColor : `${accentColor}cc`;
      ctx.shadowBlur = index === 0 ? 15 : 5;
      ctx.shadowColor = accentColor;
      
      // Rounded snake segments
      const x = segment.x * size;
      const y = segment.y * size;
      const padding = 1;
      ctx.beginPath();
      ctx.roundRect(x + padding, y + padding, size - padding * 2, size - padding * 2, 4);
      ctx.fill();
    });

    // Draw food
    ctx.fillStyle = '#fff';
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#fff';
    ctx.beginPath();
    ctx.arc(
      food.x * size + size / 2,
      food.y * size + size / 2,
      size / 3,
      0,
      Math.PI * 2
    );
    ctx.fill();
    
    // Reset shadow for performance
    ctx.shadowBlur = 0;
  }, [snake, food, accentColor]);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md mx-auto">
      {/* Stats Board */}
      <div className="flex justify-between w-full px-4 font-mono">
        <div className="flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500">Score</span>
          <span className="text-2xl font-bold text-glow-green" style={{ color: accentColor }}>{score.toString().padStart(4, '0')}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500">High Score</span>
          <div className="flex items-center gap-1">
             <Trophy size={14} className="text-zinc-500" />
             <span className="text-xl font-bold text-zinc-300">{highScore.toString().padStart(4, '0')}</span>
          </div>
        </div>
      </div>

      {/* Game Canvas Container */}
      <div 
        className="relative p-1 rounded-sm border border-zinc-800 transition-all duration-500"
        style={{ borderColor: `${accentColor}33`, boxShadow: `0 0 40px ${accentColor}11` }}
      >
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="rounded-sm block shadow-2xl"
        />

        <AnimatePresence>
          {(isPaused || gameOver) && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center"
            >
              {gameOver ? (
                <>
                  <h2 className="text-4xl font-black mb-2 uppercase tracking-tighter" style={{ color: accentColor }}>System Failure</h2>
                  <p className="text-zinc-400 mb-8 font-mono text-sm leading-relaxed">The serpent has consumed itself.<br/>Final Output: {score}</p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={resetGame}
                    className="flex items-center gap-2 px-8 py-3 rounded-full font-bold uppercase tracking-widest text-sm transition-all"
                    style={{ backgroundColor: accentColor, color: '#000', boxShadow: `0 0 20px ${accentColor}66` }}
                  >
                    <RefreshCw size={18} />
                    Reboot
                  </motion.button>
                </>
              ) : (
                <>
                  <h2 className="text-4xl font-black mb-6 uppercase tracking-tighter text-white">Standby Mode</h2>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsPaused(false)}
                    className="flex items-center gap-2 px-8 py-3 rounded-full font-bold uppercase tracking-widest text-sm transition-all bg-white text-black"
                  >
                    <Play size={18} />
                    Initiate
                  </motion.button>
                  <p className="mt-8 text-zinc-500 font-mono text-[10px] uppercase tracking-widest">Use WASD or Arrows to maneuver</p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
