import { useState, useEffect, useCallback } from "react";
import { Tile, Direction } from "../types";
import { initializeGame, moveTiles, isGameOver, addRandomTile } from "../logic/game";

export const useGame = () => {
    const [tiles, setTiles] = useState<Tile[]>([]);
    const [score, setScore] = useState(0);
    const [bestScore, setBestScore] = useState(0);
    const [status, setStatus] = useState<"PLAYING" | "WON" | "LOST">("PLAYING");
    const [hasWonBefore, setHasWonBefore] = useState(false);

    // Initialize from local storage or create new game
    useEffect(() => {
        const savedBest = localStorage.getItem("2048-best");
        if (savedBest) setBestScore(parseInt(savedBest, 10));

        const savedGame = localStorage.getItem("2048-save");
        if (savedGame) {
            const state = JSON.parse(savedGame);
            setTiles(state.tiles);
            setScore(state.score);
            setStatus(state.status);
        } else {
            resetGame();
        }
    }, []);

    const resetGame = useCallback(() => {
        setTiles(initializeGame());
        setScore(0);
        setStatus("PLAYING");
        setHasWonBefore(false);
    }, []);

    const continuePlaying = useCallback(() => {
        setStatus("PLAYING");
    }, []);

    // Save game state
    useEffect(() => {
        if (tiles.length > 0) {
            localStorage.setItem("2048-save", JSON.stringify({ tiles, score, status }));
        }
        if (score > bestScore) {
            setBestScore(score);
            localStorage.setItem("2048-best", score.toString());
        }
    }, [tiles, score, bestScore, status]);

    const move = useCallback((direction: Direction) => {
        if (status !== "PLAYING") return;

        setTiles((prevTiles) => {
            const { newTiles, scoreIncrement, moved } = moveTiles(prevTiles, direction);

            if (!moved) return prevTiles;

            setScore((prev) => prev + scoreIncrement);

            let finalTiles = newTiles;

            // Check for win
            if (!hasWonBefore && finalTiles.some(t => t.value === 2048)) {
                setStatus("WON");
                setHasWonBefore(true);
            } else {
                finalTiles = addRandomTile(finalTiles);
            }

            if (isGameOver(finalTiles)) {
                setStatus("LOST");
            }

            return finalTiles;
        });
    }, [status, hasWonBefore]);

    return {
        tiles,
        score,
        bestScore,
        status,
        move,
        resetGame,
        continuePlaying
    };
};
