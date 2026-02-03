
import { GoogleGenAI, Type } from "@google/genai";
import { GameState, PlayerColor } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async getAIMove(state: GameState, availableMoves: number[]): Promise<{ pieceIndex: number, comment: string }> {
    const currentPlayer = state.players[state.currentPlayerIndex];
    const prompt = `
      Act as a professional Ludo player and commentator.
      Current Game State:
      - Player: ${currentPlayer.name} (${currentPlayer.color})
      - Dice Rolled: ${state.diceValue}
      - Piece Positions: ${JSON.stringify(currentPlayer.pieces.map(p => ({ id: p.id, pos: p.position })))}
      - Opponent Positions: ${JSON.stringify(state.players.filter(p => p.id !== currentPlayer.id).map(p => ({ color: p.color, pieces: p.pieces.map(pc => pc.position) })))}
      - Available Move Options (piece indices): ${availableMoves.join(', ')}

      Rules to consider:
      1. Moving a piece out of base (requires 6) is usually top priority.
      2. Capturing an opponent's piece is high priority.
      3. Reaching the home path or safe zones is good.
      4. Avoid being captured.

      Select the best piece index to move and provide a short, fun piece of commentary about the move.
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              pieceIndex: { type: Type.NUMBER, description: "The index of the piece to move (0-3)" },
              comment: { type: Type.STRING, description: "A short piece of trash talk or encouragement" }
            },
            required: ["pieceIndex", "comment"]
          }
        }
      });

      const result = JSON.parse(response.text.trim());
      // Validate pieceIndex is in availableMoves
      if (!availableMoves.includes(result.pieceIndex)) {
        return { pieceIndex: availableMoves[0], comment: "I'll take the safe bet!" };
      }
      return result;
    } catch (error) {
      console.error("Gemini Move Error:", error);
      return { pieceIndex: availableMoves[0], comment: "Let's see where this goes..." };
    }
  }

  async getCommentary(state: GameState): Promise<string> {
    const prompt = `
      Provide a one-sentence witty commentary on the current Ludo game state.
      Players: ${state.players.map(p => p.name).join(', ')}.
      Current turn: ${state.players[state.currentPlayerIndex].name}.
      Recent events: ${state.history.slice(-3).join('. ')}.
      Keep it brief and humorous.
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
           thinkingConfig: { thinkingBudget: 0 }
        }
      });
      return response.text.trim();
    } catch (error) {
      return "The tension is palpable!";
    }
  }
}

export const gemini = new GeminiService();
