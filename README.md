# Chess.com Move Grader (Stockfish)

Tampermonkey userscript that grades every chess.com move (Brilliant, Great, Tricky, Best, Excellent, Good, Book, Inaccuracy, Mistake, Miss, Blunder, Forced, Checkmate) using chess.com's own Stockfish 19 Lite WASM worker and shows a chess.com Game Review style badge on the destination square. No square fills.

Moves that follow published opening theory get the **Book** badge (embedded opening book generated from lichess-org/chess-openings, CC0; keyed on position, side to move and castling rights so transpositions match).

A green arrow shows the engine's best move for the player who is to move right now (toggle **Show best** in the panel; on by default). It appears from the start of the match, then updates when either side moves, so it always points at the best move for whoever is on the clock. The panel row and toast also name the best move when the played move was not the best.

## Install

Open the raw userscript in Tampermonkey:

https://raw.githubusercontent.com/Ojtek1/chess/main/chess-com-move-grader.user.js

Tampermonkey also checks `@updateURL` / `@downloadURL` (pointing at this repo) for updates automatically.

## Badge icons

The badge artwork lives in this repository as `icon-<key>.png` / `icon-<key>.svg` and the userscript loads it from `raw.githubusercontent.com/Ojtek1/chess/main/` (jsDelivr mirror as fallback, inline SVG glyphs as last resort).

| Key | Badge |
| --- | --- |
| brilliant | !! |
| great | ! |
| tricky | ! (tricky) |
| best | star |
| excellent | thumbs up |
| good | check |
| book | book |
| forced | arrow |
| inaccuracy | ?! |
| mistake | ? |
| miss | X |
| blunder | ?? |
| checkmate | # |
| draw | 1/2 |
| resignLight / resignDark | flag icons |
