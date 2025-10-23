'use client'

import { useState, useEffect } from 'react'
import { supabase, GameScore } from '../lib/supabase'

type Player = 'X' | 'O' | null

export default function Home() {
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null))
  const [isXNext, setIsXNext] = useState(true)
  const [winner, setWinner] = useState<Player | 'Draw' | null>(null)
  const [winningLine, setWinningLine] = useState<number[]>([])
  const [playerName, setPlayerName] = useState('Player')
  const [opponentName, setOpponentName] = useState('Opponent')
  const [scores, setScores] = useState<GameScore[]>([])
  const [moveCount, setMoveCount] = useState(0)
  const [gameStartTime, setGameStartTime] = useState<number | null>(null)

  useEffect(() => {
    fetchScores()
  }, [])

  useEffect(() => {
    const result = calculateWinner(board)
    if (result) {
      setWinner(result.winner)
      setWinningLine(result.line)
      if (gameStartTime) {
        saveGameScore(result.winner)
      }
    } else if (board.every(square => square !== null)) {
      setWinner('Draw')
      if (gameStartTime) {
        saveGameScore('Draw')
      }
    }
  }, [board])

  const fetchScores = async () => {
    const { data, error } = await supabase
      .from('tic_tac_toe_scores')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)

    if (!error && data) {
      setScores(data)
    }
  }

  const saveGameScore = async (gameWinner: Player | 'Draw') => {
    if (!gameStartTime) return

    const durationSeconds = Math.floor((Date.now() - gameStartTime) / 1000)

    let winnerValue: 'player' | 'opponent' | 'draw'
    if (gameWinner === 'Draw') {
      winnerValue = 'draw'
    } else if (gameWinner === 'X') {
      winnerValue = 'player'
    } else {
      winnerValue = 'opponent'
    }

    const score: GameScore = {
      player_name: playerName,
      opponent_name: opponentName,
      winner: winnerValue,
      moves: moveCount,
      duration_seconds: durationSeconds
    }

    await supabase.from('tic_tac_toe_scores').insert([score])
    fetchScores()
  }

  const calculateWinner = (squares: Player[]): { winner: Player; line: number[] } | null => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ]

    for (const [a, b, c] of lines) {
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: [a, b, c] }
      }
    }
    return null
  }

  const handleClick = (index: number) => {
    if (board[index] || winner) return

    if (!gameStartTime) {
      setGameStartTime(Date.now())
    }

    const newBoard = [...board]
    newBoard[index] = isXNext ? 'X' : 'O'
    setBoard(newBoard)
    setIsXNext(!isXNext)
    setMoveCount(moveCount + 1)
  }

  const resetGame = () => {
    setBoard(Array(9).fill(null))
    setIsXNext(true)
    setWinner(null)
    setWinningLine([])
    setMoveCount(0)
    setGameStartTime(null)
  }

  const getStatus = () => {
    if (winner === 'Draw') return "It's a Draw!"
    if (winner) return `Winner: ${winner === 'X' ? playerName : opponentName}!`
    return `Next player: ${isXNext ? playerName + ' (X)' : opponentName + ' (O)'}`
  }

  return (
    <div className="container">
      <div className="header">
        <h1>🎮 Tic-Tac-Toe</h1>
      </div>

      <div className="name-input-section">
        <input
          type="text"
          className="name-input"
          placeholder="Player Name (X)"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value || 'Player')}
          disabled={moveCount > 0}
        />
        <input
          type="text"
          className="name-input"
          placeholder="Opponent Name (O)"
          value={opponentName}
          onChange={(e) => setOpponentName(e.target.value || 'Opponent')}
          disabled={moveCount > 0}
        />
      </div>

      <div className="game-info">
        <div className="status">{getStatus()}</div>
      </div>

      <div className="board">
        {board.map((value, index) => (
          <button
            key={index}
            className={`square ${winningLine.includes(index) ? 'winner' : ''}`}
            onClick={() => handleClick(index)}
            disabled={!!winner || !!value}
          >
            {value}
          </button>
        ))}
      </div>

      <div className="controls">
        <button className="button button-primary" onClick={resetGame}>
          New Game
        </button>
      </div>

      <div className="scores-section">
        <h2>🏆 Recent Scores</h2>
        {scores.length > 0 ? (
          <table className="score-table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Opponent</th>
                <th>Result</th>
                <th>Moves</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((score) => (
                <tr key={score.id}>
                  <td>{score.player_name}</td>
                  <td>{score.opponent_name}</td>
                  <td>
                    {score.winner === 'player' && (
                      <span className="badge badge-win">Win (X)</span>
                    )}
                    {score.winner === 'opponent' && (
                      <span className="badge badge-loss">Loss (O)</span>
                    )}
                    {score.winner === 'draw' && (
                      <span className="badge badge-draw">Draw</span>
                    )}
                  </td>
                  <td>{score.moves}</td>
                  <td>
                    {score.duration_seconds
                      ? `${score.duration_seconds}s`
                      : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ textAlign: 'center', color: '#6c757d' }}>
            No games played yet. Start playing to see scores!
          </p>
        )}
      </div>
    </div>
  )
}
