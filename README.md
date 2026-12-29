# Chess.com Move Grader (Stockfish)

Tampermonkey userscript that grades every chess.com move (Brilliant, Great, Tricky, Best, Excellent, Good, Inaccuracy, Mistake, Miss, Blunder, Forced, Checkmate) using chess.com's own Stockfish 19 Lite WASM worker and shows a chess.com Game Review style badge on the destination square. No square fills, no arrows.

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
