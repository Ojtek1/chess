// ==UserScript==
// @name         Chess.com Move Grader (Stockfish)
// @namespace    chesscom-move-grader
// @version      1.4.3
// @description  Grades every chess.com move (Brilliant, Great, Tricky, Best, Excellent, Good, Inaccuracy, Mistake, Miss, Blunder, Checkmate) with chess.com's own Stockfish 19 Lite WASM worker and shows review-style badge icons (hosted in Ojtek1/chess on GitHub) on the board. No square fills, no arrows.
// @author       olliE
// @match        *://*.chess.com/*
// @match        *://chess.com/*
// @include      https://*.chess.com/*
// @include      https://chess.com/*
// @downloadURL  https://raw.githubusercontent.com/Ojtek1/chess/main/chess-com-move-grader.user.js
// @updateURL    https://raw.githubusercontent.com/Ojtek1/chess/main/chess-com-move-grader.user.js
// @run-at       document-start
// @noframes
// @grant        GM_addStyle
// @grant        unsafeWindow

// ==/UserScript==

(function () {
  'use strict';

  // chess.js 0.10.3 (BSD-2-Clause, (c) Jeff Hlywa) is bundled inline so this
  // script never depends on a CDN fetch / @require at install time.
  const ChessCtor = (function (exports, define, module) {
    try {
      /*
 * Copyright (c) 2020, Jeff Hlywa (jhlywa@gmail.com)
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice,
 *    this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
 * POSSIBILITY OF SUCH DAMAGE.
 *
 *----------------------------------------------------------------------------*/

/* minified license below  */

/* @license
 * Copyright (c) 2018, Jeff Hlywa (jhlywa@gmail.com)
 * Released under the BSD license
 * https://github.com/jhlywa/chess.js/blob/master/LICENSE
 */

var Chess = function(fen) {
  var BLACK = 'b'
  var WHITE = 'w'

  var EMPTY = -1

  var PAWN = 'p'
  var KNIGHT = 'n'
  var BISHOP = 'b'
  var ROOK = 'r'
  var QUEEN = 'q'
  var KING = 'k'

  var SYMBOLS = 'pnbrqkPNBRQK'

  var DEFAULT_POSITION =
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

  var POSSIBLE_RESULTS = ['1-0', '0-1', '1/2-1/2', '*']

  var PAWN_OFFSETS = {
    b: [16, 32, 17, 15],
    w: [-16, -32, -17, -15]
  }

  var PIECE_OFFSETS = {
    n: [-18, -33, -31, -14, 18, 33, 31, 14],
    b: [-17, -15, 17, 15],
    r: [-16, 1, 16, -1],
    q: [-17, -16, -15, 1, 17, 16, 15, -1],
    k: [-17, -16, -15, 1, 17, 16, 15, -1]
  }

  // prettier-ignore
  var ATTACKS = [
    20, 0, 0, 0, 0, 0, 0, 24,  0, 0, 0, 0, 0, 0,20, 0,
     0,20, 0, 0, 0, 0, 0, 24,  0, 0, 0, 0, 0,20, 0, 0,
     0, 0,20, 0, 0, 0, 0, 24,  0, 0, 0, 0,20, 0, 0, 0,
     0, 0, 0,20, 0, 0, 0, 24,  0, 0, 0,20, 0, 0, 0, 0,
     0, 0, 0, 0,20, 0, 0, 24,  0, 0,20, 0, 0, 0, 0, 0,
     0, 0, 0, 0, 0,20, 2, 24,  2,20, 0, 0, 0, 0, 0, 0,
     0, 0, 0, 0, 0, 2,53, 56, 53, 2, 0, 0, 0, 0, 0, 0,
    24,24,24,24,24,24,56,  0, 56,24,24,24,24,24,24, 0,
     0, 0, 0, 0, 0, 2,53, 56, 53, 2, 0, 0, 0, 0, 0, 0,
     0, 0, 0, 0, 0,20, 2, 24,  2,20, 0, 0, 0, 0, 0, 0,
     0, 0, 0, 0,20, 0, 0, 24,  0, 0,20, 0, 0, 0, 0, 0,
     0, 0, 0,20, 0, 0, 0, 24,  0, 0, 0,20, 0, 0, 0, 0,
     0, 0,20, 0, 0, 0, 0, 24,  0, 0, 0, 0,20, 0, 0, 0,
     0,20, 0, 0, 0, 0, 0, 24,  0, 0, 0, 0, 0,20, 0, 0,
    20, 0, 0, 0, 0, 0, 0, 24,  0, 0, 0, 0, 0, 0,20
  ];

  // prettier-ignore
  var RAYS = [
     17,  0,  0,  0,  0,  0,  0, 16,  0,  0,  0,  0,  0,  0, 15, 0,
      0, 17,  0,  0,  0,  0,  0, 16,  0,  0,  0,  0,  0, 15,  0, 0,
      0,  0, 17,  0,  0,  0,  0, 16,  0,  0,  0,  0, 15,  0,  0, 0,
      0,  0,  0, 17,  0,  0,  0, 16,  0,  0,  0, 15,  0,  0,  0, 0,
      0,  0,  0,  0, 17,  0,  0, 16,  0,  0, 15,  0,  0,  0,  0, 0,
      0,  0,  0,  0,  0, 17,  0, 16,  0, 15,  0,  0,  0,  0,  0, 0,
      0,  0,  0,  0,  0,  0, 17, 16, 15,  0,  0,  0,  0,  0,  0, 0,
      1,  1,  1,  1,  1,  1,  1,  0, -1, -1,  -1,-1, -1, -1, -1, 0,
      0,  0,  0,  0,  0,  0,-15,-16,-17,  0,  0,  0,  0,  0,  0, 0,
      0,  0,  0,  0,  0,-15,  0,-16,  0,-17,  0,  0,  0,  0,  0, 0,
      0,  0,  0,  0,-15,  0,  0,-16,  0,  0,-17,  0,  0,  0,  0, 0,
      0,  0,  0,-15,  0,  0,  0,-16,  0,  0,  0,-17,  0,  0,  0, 0,
      0,  0,-15,  0,  0,  0,  0,-16,  0,  0,  0,  0,-17,  0,  0, 0,
      0,-15,  0,  0,  0,  0,  0,-16,  0,  0,  0,  0,  0,-17,  0, 0,
    -15,  0,  0,  0,  0,  0,  0,-16,  0,  0,  0,  0,  0,  0,-17
  ];

  var SHIFTS = { p: 0, n: 1, b: 2, r: 3, q: 4, k: 5 }

  var FLAGS = {
    NORMAL: 'n',
    CAPTURE: 'c',
    BIG_PAWN: 'b',
    EP_CAPTURE: 'e',
    PROMOTION: 'p',
    KSIDE_CASTLE: 'k',
    QSIDE_CASTLE: 'q'
  }

  var BITS = {
    NORMAL: 1,
    CAPTURE: 2,
    BIG_PAWN: 4,
    EP_CAPTURE: 8,
    PROMOTION: 16,
    KSIDE_CASTLE: 32,
    QSIDE_CASTLE: 64
  }

  var RANK_1 = 7
  var RANK_2 = 6
  var RANK_3 = 5
  var RANK_4 = 4
  var RANK_5 = 3
  var RANK_6 = 2
  var RANK_7 = 1
  var RANK_8 = 0

  // prettier-ignore
  var SQUARES = {
    a8:   0, b8:   1, c8:   2, d8:   3, e8:   4, f8:   5, g8:   6, h8:   7,
    a7:  16, b7:  17, c7:  18, d7:  19, e7:  20, f7:  21, g7:  22, h7:  23,
    a6:  32, b6:  33, c6:  34, d6:  35, e6:  36, f6:  37, g6:  38, h6:  39,
    a5:  48, b5:  49, c5:  50, d5:  51, e5:  52, f5:  53, g5:  54, h5:  55,
    a4:  64, b4:  65, c4:  66, d4:  67, e4:  68, f4:  69, g4:  70, h4:  71,
    a3:  80, b3:  81, c3:  82, d3:  83, e3:  84, f3:  85, g3:  86, h3:  87,
    a2:  96, b2:  97, c2:  98, d2:  99, e2: 100, f2: 101, g2: 102, h2: 103,
    a1: 112, b1: 113, c1: 114, d1: 115, e1: 116, f1: 117, g1: 118, h1: 119
  };

  var ROOKS = {
    w: [
      { square: SQUARES.a1, flag: BITS.QSIDE_CASTLE },
      { square: SQUARES.h1, flag: BITS.KSIDE_CASTLE }
    ],
    b: [
      { square: SQUARES.a8, flag: BITS.QSIDE_CASTLE },
      { square: SQUARES.h8, flag: BITS.KSIDE_CASTLE }
    ]
  }

  var board = new Array(128)
  var kings = { w: EMPTY, b: EMPTY }
  var turn = WHITE
  var castling = { w: 0, b: 0 }
  var ep_square = EMPTY
  var half_moves = 0
  var move_number = 1
  var history = []
  var header = {}

  /* if the user passes in a fen string, load it, else default to
   * starting position
   */
  if (typeof fen === 'undefined') {
    load(DEFAULT_POSITION)
  } else {
    load(fen)
  }

  function clear(keep_headers) {
    if (typeof keep_headers === 'undefined') {
      keep_headers = false
    }

    board = new Array(128)
    kings = { w: EMPTY, b: EMPTY }
    turn = WHITE
    castling = { w: 0, b: 0 }
    ep_square = EMPTY
    half_moves = 0
    move_number = 1
    history = []
    if (!keep_headers) header = {}
    update_setup(generate_fen())
  }

  function reset() {
    load(DEFAULT_POSITION)
  }

  function load(fen, keep_headers) {
    if (typeof keep_headers === 'undefined') {
      keep_headers = false
    }

    var tokens = fen.split(/\s+/)
    var position = tokens[0]
    var square = 0

    if (!validate_fen(fen).valid) {
      return false
    }

    clear(keep_headers)

    for (var i = 0; i < position.length; i++) {
      var piece = position.charAt(i)

      if (piece === '/') {
        square += 8
      } else if (is_digit(piece)) {
        square += parseInt(piece, 10)
      } else {
        var color = piece < 'a' ? WHITE : BLACK
        put({ type: piece.toLowerCase(), color: color }, algebraic(square))
        square++
      }
    }

    turn = tokens[1]

    if (tokens[2].indexOf('K') > -1) {
      castling.w |= BITS.KSIDE_CASTLE
    }
    if (tokens[2].indexOf('Q') > -1) {
      castling.w |= BITS.QSIDE_CASTLE
    }
    if (tokens[2].indexOf('k') > -1) {
      castling.b |= BITS.KSIDE_CASTLE
    }
    if (tokens[2].indexOf('q') > -1) {
      castling.b |= BITS.QSIDE_CASTLE
    }

    ep_square = tokens[3] === '-' ? EMPTY : SQUARES[tokens[3]]
    half_moves = parseInt(tokens[4], 10)
    move_number = parseInt(tokens[5], 10)

    update_setup(generate_fen())

    return true
  }

  /* TODO: this function is pretty much crap - it validates structure but
   * completely ignores content (e.g. doesn't verify that each side has a king)
   * ... we should rewrite this, and ditch the silly error_number field while
   * we're at it
   */
  function validate_fen(fen) {
    var errors = {
      0: 'No errors.',
      1: 'FEN string must contain six space-delimited fields.',
      2: '6th field (move number) must be a positive integer.',
      3: '5th field (half move counter) must be a non-negative integer.',
      4: '4th field (en-passant square) is invalid.',
      5: '3rd field (castling availability) is invalid.',
      6: '2nd field (side to move) is invalid.',
      7: "1st field (piece positions) does not contain 8 '/'-delimited rows.",
      8: '1st field (piece positions) is invalid [consecutive numbers].',
      9: '1st field (piece positions) is invalid [invalid piece].',
      10: '1st field (piece positions) is invalid [row too large].',
      11: 'Illegal en-passant square'
    }

    /* 1st criterion: 6 space-seperated fields? */
    var tokens = fen.split(/\s+/)
    if (tokens.length !== 6) {
      return { valid: false, error_number: 1, error: errors[1] }
    }

    /* 2nd criterion: move number field is a integer value > 0? */
    if (isNaN(tokens[5]) || parseInt(tokens[5], 10) <= 0) {
      return { valid: false, error_number: 2, error: errors[2] }
    }

    /* 3rd criterion: half move counter is an integer >= 0? */
    if (isNaN(tokens[4]) || parseInt(tokens[4], 10) < 0) {
      return { valid: false, error_number: 3, error: errors[3] }
    }

    /* 4th criterion: 4th field is a valid e.p.-string? */
    if (!/^(-|[abcdefgh][36])$/.test(tokens[3])) {
      return { valid: false, error_number: 4, error: errors[4] }
    }

    /* 5th criterion: 3th field is a valid castle-string? */
    if (!/^(KQ?k?q?|Qk?q?|kq?|q|-)$/.test(tokens[2])) {
      return { valid: false, error_number: 5, error: errors[5] }
    }

    /* 6th criterion: 2nd field is "w" (white) or "b" (black)? */
    if (!/^(w|b)$/.test(tokens[1])) {
      return { valid: false, error_number: 6, error: errors[6] }
    }

    /* 7th criterion: 1st field contains 8 rows? */
    var rows = tokens[0].split('/')
    if (rows.length !== 8) {
      return { valid: false, error_number: 7, error: errors[7] }
    }

    /* 8th criterion: every row is valid? */
    for (var i = 0; i < rows.length; i++) {
      /* check for right sum of fields AND not two numbers in succession */
      var sum_fields = 0
      var previous_was_number = false

      for (var k = 0; k < rows[i].length; k++) {
        if (!isNaN(rows[i][k])) {
          if (previous_was_number) {
            return { valid: false, error_number: 8, error: errors[8] }
          }
          sum_fields += parseInt(rows[i][k], 10)
          previous_was_number = true
        } else {
          if (!/^[prnbqkPRNBQK]$/.test(rows[i][k])) {
            return { valid: false, error_number: 9, error: errors[9] }
          }
          sum_fields += 1
          previous_was_number = false
        }
      }
      if (sum_fields !== 8) {
        return { valid: false, error_number: 10, error: errors[10] }
      }
    }

    if (
      (tokens[3][1] == '3' && tokens[1] == 'w') ||
      (tokens[3][1] == '6' && tokens[1] == 'b')
    ) {
      return { valid: false, error_number: 11, error: errors[11] }
    }

    /* everything's okay! */
    return { valid: true, error_number: 0, error: errors[0] }
  }

  function generate_fen() {
    var empty = 0
    var fen = ''

    for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
      if (board[i] == null) {
        empty++
      } else {
        if (empty > 0) {
          fen += empty
          empty = 0
        }
        var color = board[i].color
        var piece = board[i].type

        fen += color === WHITE ? piece.toUpperCase() : piece.toLowerCase()
      }

      if ((i + 1) & 0x88) {
        if (empty > 0) {
          fen += empty
        }

        if (i !== SQUARES.h1) {
          fen += '/'
        }

        empty = 0
        i += 8
      }
    }

    var cflags = ''
    if (castling[WHITE] & BITS.KSIDE_CASTLE) {
      cflags += 'K'
    }
    if (castling[WHITE] & BITS.QSIDE_CASTLE) {
      cflags += 'Q'
    }
    if (castling[BLACK] & BITS.KSIDE_CASTLE) {
      cflags += 'k'
    }
    if (castling[BLACK] & BITS.QSIDE_CASTLE) {
      cflags += 'q'
    }

    /* do we have an empty castling flag? */
    cflags = cflags || '-'
    var epflags = ep_square === EMPTY ? '-' : algebraic(ep_square)

    return [fen, turn, cflags, epflags, half_moves, move_number].join(' ')
  }

  function set_header(args) {
    for (var i = 0; i < args.length; i += 2) {
      if (typeof args[i] === 'string' && typeof args[i + 1] === 'string') {
        header[args[i]] = args[i + 1]
      }
    }
    return header
  }

  /* called when the initial board setup is changed with put() or remove().
   * modifies the SetUp and FEN properties of the header object.  if the FEN is
   * equal to the default position, the SetUp and FEN are deleted
   * the setup is only updated if history.length is zero, ie moves haven't been
   * made.
   */
  function update_setup(fen) {
    if (history.length > 0) return

    if (fen !== DEFAULT_POSITION) {
      header['SetUp'] = '1'
      header['FEN'] = fen
    } else {
      delete header['SetUp']
      delete header['FEN']
    }
  }

  function get(square) {
    var piece = board[SQUARES[square]]
    return piece ? { type: piece.type, color: piece.color } : null
  }

  function put(piece, square) {
    /* check for valid piece object */
    if (!('type' in piece && 'color' in piece)) {
      return false
    }

    /* check for piece */
    if (SYMBOLS.indexOf(piece.type.toLowerCase()) === -1) {
      return false
    }

    /* check for valid square */
    if (!(square in SQUARES)) {
      return false
    }

    var sq = SQUARES[square]

    /* don't let the user place more than one king */
    if (
      piece.type == KING &&
      !(kings[piece.color] == EMPTY || kings[piece.color] == sq)
    ) {
      return false
    }

    board[sq] = { type: piece.type, color: piece.color }
    if (piece.type === KING) {
      kings[piece.color] = sq
    }

    update_setup(generate_fen())

    return true
  }

  function remove(square) {
    var piece = get(square)
    board[SQUARES[square]] = null
    if (piece && piece.type === KING) {
      kings[piece.color] = EMPTY
    }

    update_setup(generate_fen())

    return piece
  }

  function build_move(board, from, to, flags, promotion) {
    var move = {
      color: turn,
      from: from,
      to: to,
      flags: flags,
      piece: board[from].type
    }

    if (promotion) {
      move.flags |= BITS.PROMOTION
      move.promotion = promotion
    }

    if (board[to]) {
      move.captured = board[to].type
    } else if (flags & BITS.EP_CAPTURE) {
      move.captured = PAWN
    }
    return move
  }

  function generate_moves(options) {
    function add_move(board, moves, from, to, flags) {
      /* if pawn promotion */
      if (
        board[from].type === PAWN &&
        (rank(to) === RANK_8 || rank(to) === RANK_1)
      ) {
        var pieces = [QUEEN, ROOK, BISHOP, KNIGHT]
        for (var i = 0, len = pieces.length; i < len; i++) {
          moves.push(build_move(board, from, to, flags, pieces[i]))
        }
      } else {
        moves.push(build_move(board, from, to, flags))
      }
    }

    var moves = []
    var us = turn
    var them = swap_color(us)
    var second_rank = { b: RANK_7, w: RANK_2 }

    var first_sq = SQUARES.a8
    var last_sq = SQUARES.h1
    var single_square = false

    /* do we want legal moves? */
    var legal =
      typeof options !== 'undefined' && 'legal' in options
        ? options.legal
        : true

    /* are we generating moves for a single square? */
    if (typeof options !== 'undefined' && 'square' in options) {
      if (options.square in SQUARES) {
        first_sq = last_sq = SQUARES[options.square]
        single_square = true
      } else {
        /* invalid square */
        return []
      }
    }

    for (var i = first_sq; i <= last_sq; i++) {
      /* did we run off the end of the board */
      if (i & 0x88) {
        i += 7
        continue
      }

      var piece = board[i]
      if (piece == null || piece.color !== us) {
        continue
      }

      if (piece.type === PAWN) {
        /* single square, non-capturing */
        var square = i + PAWN_OFFSETS[us][0]
        if (board[square] == null) {
          add_move(board, moves, i, square, BITS.NORMAL)

          /* double square */
          var square = i + PAWN_OFFSETS[us][1]
          if (second_rank[us] === rank(i) && board[square] == null) {
            add_move(board, moves, i, square, BITS.BIG_PAWN)
          }
        }

        /* pawn captures */
        for (j = 2; j < 4; j++) {
          var square = i + PAWN_OFFSETS[us][j]
          if (square & 0x88) continue

          if (board[square] != null && board[square].color === them) {
            add_move(board, moves, i, square, BITS.CAPTURE)
          } else if (square === ep_square) {
            add_move(board, moves, i, ep_square, BITS.EP_CAPTURE)
          }
        }
      } else {
        for (var j = 0, len = PIECE_OFFSETS[piece.type].length; j < len; j++) {
          var offset = PIECE_OFFSETS[piece.type][j]
          var square = i

          while (true) {
            square += offset
            if (square & 0x88) break

            if (board[square] == null) {
              add_move(board, moves, i, square, BITS.NORMAL)
            } else {
              if (board[square].color === us) break
              add_move(board, moves, i, square, BITS.CAPTURE)
              break
            }

            /* break, if knight or king */
            if (piece.type === 'n' || piece.type === 'k') break
          }
        }
      }
    }

    /* check for castling if: a) we're generating all moves, or b) we're doing
     * single square move generation on the king's square
     */
    if (!single_square || last_sq === kings[us]) {
      /* king-side castling */
      if (castling[us] & BITS.KSIDE_CASTLE) {
        var castling_from = kings[us]
        var castling_to = castling_from + 2

        if (
          board[castling_from + 1] == null &&
          board[castling_to] == null &&
          !attacked(them, kings[us]) &&
          !attacked(them, castling_from + 1) &&
          !attacked(them, castling_to)
        ) {
          add_move(board, moves, kings[us], castling_to, BITS.KSIDE_CASTLE)
        }
      }

      /* queen-side castling */
      if (castling[us] & BITS.QSIDE_CASTLE) {
        var castling_from = kings[us]
        var castling_to = castling_from - 2

        if (
          board[castling_from - 1] == null &&
          board[castling_from - 2] == null &&
          board[castling_from - 3] == null &&
          !attacked(them, kings[us]) &&
          !attacked(them, castling_from - 1) &&
          !attacked(them, castling_to)
        ) {
          add_move(board, moves, kings[us], castling_to, BITS.QSIDE_CASTLE)
        }
      }
    }

    /* return all pseudo-legal moves (this includes moves that allow the king
     * to be captured)
     */
    if (!legal) {
      return moves
    }

    /* filter out illegal moves */
    var legal_moves = []
    for (var i = 0, len = moves.length; i < len; i++) {
      make_move(moves[i])
      if (!king_attacked(us)) {
        legal_moves.push(moves[i])
      }
      undo_move()
    }

    return legal_moves
  }

  /* convert a move from 0x88 coordinates to Standard Algebraic Notation
   * (SAN)
   *
   * @param {boolean} sloppy Use the sloppy SAN generator to work around over
   * disambiguation bugs in Fritz and Chessbase.  See below:
   *
   * r1bqkbnr/ppp2ppp/2n5/1B1pP3/4P3/8/PPPP2PP/RNBQK1NR b KQkq - 2 4
   * 4. ... Nge7 is overly disambiguated because the knight on c6 is pinned
   * 4. ... Ne7 is technically the valid SAN
   */
  function move_to_san(move, sloppy) {
    var output = ''

    if (move.flags & BITS.KSIDE_CASTLE) {
      output = 'O-O'
    } else if (move.flags & BITS.QSIDE_CASTLE) {
      output = 'O-O-O'
    } else {
      var disambiguator = get_disambiguator(move, sloppy)

      if (move.piece !== PAWN) {
        output += move.piece.toUpperCase() + disambiguator
      }

      if (move.flags & (BITS.CAPTURE | BITS.EP_CAPTURE)) {
        if (move.piece === PAWN) {
          output += algebraic(move.from)[0]
        }
        output += 'x'
      }

      output += algebraic(move.to)

      if (move.flags & BITS.PROMOTION) {
        output += '=' + move.promotion.toUpperCase()
      }
    }

    make_move(move)
    if (in_check()) {
      if (in_checkmate()) {
        output += '#'
      } else {
        output += '+'
      }
    }
    undo_move()

    return output
  }

  // parses all of the decorators out of a SAN string
  function stripped_san(move) {
    return move.replace(/=/, '').replace(/[+#]?[?!]*$/, '')
  }

  function attacked(color, square) {
    for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
      /* did we run off the end of the board */
      if (i & 0x88) {
        i += 7
        continue
      }

      /* if empty square or wrong color */
      if (board[i] == null || board[i].color !== color) continue

      var piece = board[i]
      var difference = i - square
      var index = difference + 119

      if (ATTACKS[index] & (1 << SHIFTS[piece.type])) {
        if (piece.type === PAWN) {
          if (difference > 0) {
            if (piece.color === WHITE) return true
          } else {
            if (piece.color === BLACK) return true
          }
          continue
        }

        /* if the piece is a knight or a king */
        if (piece.type === 'n' || piece.type === 'k') return true

        var offset = RAYS[index]
        var j = i + offset

        var blocked = false
        while (j !== square) {
          if (board[j] != null) {
            blocked = true
            break
          }
          j += offset
        }

        if (!blocked) return true
      }
    }

    return false
  }

  function king_attacked(color) {
    return attacked(swap_color(color), kings[color])
  }

  function in_check() {
    return king_attacked(turn)
  }

  function in_checkmate() {
    return in_check() && generate_moves().length === 0
  }

  function in_stalemate() {
    return !in_check() && generate_moves().length === 0
  }

  function insufficient_material() {
    var pieces = {}
    var bishops = []
    var num_pieces = 0
    var sq_color = 0

    for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
      sq_color = (sq_color + 1) % 2
      if (i & 0x88) {
        i += 7
        continue
      }

      var piece = board[i]
      if (piece) {
        pieces[piece.type] = piece.type in pieces ? pieces[piece.type] + 1 : 1
        if (piece.type === BISHOP) {
          bishops.push(sq_color)
        }
        num_pieces++
      }
    }

    /* k vs. k */
    if (num_pieces === 2) {
      return true
    } else if (
      /* k vs. kn .... or .... k vs. kb */
      num_pieces === 3 &&
      (pieces[BISHOP] === 1 || pieces[KNIGHT] === 1)
    ) {
      return true
    } else if (num_pieces === pieces[BISHOP] + 2) {
      /* kb vs. kb where any number of bishops are all on the same color */
      var sum = 0
      var len = bishops.length
      for (var i = 0; i < len; i++) {
        sum += bishops[i]
      }
      if (sum === 0 || sum === len) {
        return true
      }
    }

    return false
  }

  function in_threefold_repetition() {
    /* TODO: while this function is fine for casual use, a better
     * implementation would use a Zobrist key (instead of FEN). the
     * Zobrist key would be maintained in the make_move/undo_move functions,
     * avoiding the costly that we do below.
     */
    var moves = []
    var positions = {}
    var repetition = false

    while (true) {
      var move = undo_move()
      if (!move) break
      moves.push(move)
    }

    while (true) {
      /* remove the last two fields in the FEN string, they're not needed
       * when checking for draw by rep */
      var fen = generate_fen()
        .split(' ')
        .slice(0, 4)
        .join(' ')

      /* has the position occurred three or move times */
      positions[fen] = fen in positions ? positions[fen] + 1 : 1
      if (positions[fen] >= 3) {
        repetition = true
      }

      if (!moves.length) {
        break
      }
      make_move(moves.pop())
    }

    return repetition
  }

  function push(move) {
    history.push({
      move: move,
      kings: { b: kings.b, w: kings.w },
      turn: turn,
      castling: { b: castling.b, w: castling.w },
      ep_square: ep_square,
      half_moves: half_moves,
      move_number: move_number
    })
  }

  function make_move(move) {
    var us = turn
    var them = swap_color(us)
    push(move)

    board[move.to] = board[move.from]
    board[move.from] = null

    /* if ep capture, remove the captured pawn */
    if (move.flags & BITS.EP_CAPTURE) {
      if (turn === BLACK) {
        board[move.to - 16] = null
      } else {
        board[move.to + 16] = null
      }
    }

    /* if pawn promotion, replace with new piece */
    if (move.flags & BITS.PROMOTION) {
      board[move.to] = { type: move.promotion, color: us }
    }

    /* if we moved the king */
    if (board[move.to].type === KING) {
      kings[board[move.to].color] = move.to

      /* if we castled, move the rook next to the king */
      if (move.flags & BITS.KSIDE_CASTLE) {
        var castling_to = move.to - 1
        var castling_from = move.to + 1
        board[castling_to] = board[castling_from]
        board[castling_from] = null
      } else if (move.flags & BITS.QSIDE_CASTLE) {
        var castling_to = move.to + 1
        var castling_from = move.to - 2
        board[castling_to] = board[castling_from]
        board[castling_from] = null
      }

      /* turn off castling */
      castling[us] = ''
    }

    /* turn off castling if we move a rook */
    if (castling[us]) {
      for (var i = 0, len = ROOKS[us].length; i < len; i++) {
        if (
          move.from === ROOKS[us][i].square &&
          castling[us] & ROOKS[us][i].flag
        ) {
          castling[us] ^= ROOKS[us][i].flag
          break
        }
      }
    }

    /* turn off castling if we capture a rook */
    if (castling[them]) {
      for (var i = 0, len = ROOKS[them].length; i < len; i++) {
        if (
          move.to === ROOKS[them][i].square &&
          castling[them] & ROOKS[them][i].flag
        ) {
          castling[them] ^= ROOKS[them][i].flag
          break
        }
      }
    }

    /* if big pawn move, update the en passant square */
    if (move.flags & BITS.BIG_PAWN) {
      if (turn === 'b') {
        ep_square = move.to - 16
      } else {
        ep_square = move.to + 16
      }
    } else {
      ep_square = EMPTY
    }

    /* reset the 50 move counter if a pawn is moved or a piece is captured */
    if (move.piece === PAWN) {
      half_moves = 0
    } else if (move.flags & (BITS.CAPTURE | BITS.EP_CAPTURE)) {
      half_moves = 0
    } else {
      half_moves++
    }

    if (turn === BLACK) {
      move_number++
    }
    turn = swap_color(turn)
  }

  function undo_move() {
    var old = history.pop()
    if (old == null) {
      return null
    }

    var move = old.move
    kings = old.kings
    turn = old.turn
    castling = old.castling
    ep_square = old.ep_square
    half_moves = old.half_moves
    move_number = old.move_number

    var us = turn
    var them = swap_color(turn)

    board[move.from] = board[move.to]
    board[move.from].type = move.piece // to undo any promotions
    board[move.to] = null

    if (move.flags & BITS.CAPTURE) {
      board[move.to] = { type: move.captured, color: them }
    } else if (move.flags & BITS.EP_CAPTURE) {
      var index
      if (us === BLACK) {
        index = move.to - 16
      } else {
        index = move.to + 16
      }
      board[index] = { type: PAWN, color: them }
    }

    if (move.flags & (BITS.KSIDE_CASTLE | BITS.QSIDE_CASTLE)) {
      var castling_to, castling_from
      if (move.flags & BITS.KSIDE_CASTLE) {
        castling_to = move.to + 1
        castling_from = move.to - 1
      } else if (move.flags & BITS.QSIDE_CASTLE) {
        castling_to = move.to - 2
        castling_from = move.to + 1
      }

      board[castling_to] = board[castling_from]
      board[castling_from] = null
    }

    return move
  }

  /* this function is used to uniquely identify ambiguous moves */
  function get_disambiguator(move, sloppy) {
    var moves = generate_moves({ legal: !sloppy })

    var from = move.from
    var to = move.to
    var piece = move.piece

    var ambiguities = 0
    var same_rank = 0
    var same_file = 0

    for (var i = 0, len = moves.length; i < len; i++) {
      var ambig_from = moves[i].from
      var ambig_to = moves[i].to
      var ambig_piece = moves[i].piece

      /* if a move of the same piece type ends on the same to square, we'll
       * need to add a disambiguator to the algebraic notation
       */
      if (piece === ambig_piece && from !== ambig_from && to === ambig_to) {
        ambiguities++

        if (rank(from) === rank(ambig_from)) {
          same_rank++
        }

        if (file(from) === file(ambig_from)) {
          same_file++
        }
      }
    }

    if (ambiguities > 0) {
      /* if there exists a similar moving piece on the same rank and file as
       * the move in question, use the square as the disambiguator
       */
      if (same_rank > 0 && same_file > 0) {
        return algebraic(from)
      } else if (same_file > 0) {
        /* if the moving piece rests on the same file, use the rank symbol as the
         * disambiguator
         */
        return algebraic(from).charAt(1)
      } else {
        /* else use the file symbol */
        return algebraic(from).charAt(0)
      }
    }

    return ''
  }

  function ascii() {
    var s = '   +------------------------+\n'
    for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
      /* display the rank */
      if (file(i) === 0) {
        s += ' ' + '87654321'[rank(i)] + ' |'
      }

      /* empty piece */
      if (board[i] == null) {
        s += ' . '
      } else {
        var piece = board[i].type
        var color = board[i].color
        var symbol = color === WHITE ? piece.toUpperCase() : piece.toLowerCase()
        s += ' ' + symbol + ' '
      }

      if ((i + 1) & 0x88) {
        s += '|\n'
        i += 8
      }
    }
    s += '   +------------------------+\n'
    s += '     a  b  c  d  e  f  g  h\n'

    return s
  }

  // convert a move from Standard Algebraic Notation (SAN) to 0x88 coordinates
  function move_from_san(move, sloppy) {
    // strip off any move decorations: e.g Nf3+?!
    var clean_move = stripped_san(move)

    // if we're using the sloppy parser run a regex to grab piece, to, and from
    // this should parse invalid SAN like: Pe2-e4, Rc1c4, Qf3xf7
    if (sloppy) {
      var matches = clean_move.match(
        /([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/
      )
      if (matches) {
        var piece = matches[1]
        var from = matches[2]
        var to = matches[3]
        var promotion = matches[4]
      }
    }

    var moves = generate_moves()
    for (var i = 0, len = moves.length; i < len; i++) {
      // try the strict parser first, then the sloppy parser if requested
      // by the user
      if (
        clean_move === stripped_san(move_to_san(moves[i])) ||
        (sloppy && clean_move === stripped_san(move_to_san(moves[i], true)))
      ) {
        return moves[i]
      } else {
        if (
          matches &&
          (!piece || piece.toLowerCase() == moves[i].piece) &&
          SQUARES[from] == moves[i].from &&
          SQUARES[to] == moves[i].to &&
          (!promotion || promotion.toLowerCase() == moves[i].promotion)
        ) {
          return moves[i]
        }
      }
    }

    return null
  }

  /*****************************************************************************
   * UTILITY FUNCTIONS
   ****************************************************************************/
  function rank(i) {
    return i >> 4
  }

  function file(i) {
    return i & 15
  }

  function algebraic(i) {
    var f = file(i),
      r = rank(i)
    return 'abcdefgh'.substring(f, f + 1) + '87654321'.substring(r, r + 1)
  }

  function swap_color(c) {
    return c === WHITE ? BLACK : WHITE
  }

  function is_digit(c) {
    return '0123456789'.indexOf(c) !== -1
  }

  /* pretty = external move object */
  function make_pretty(ugly_move) {
    var move = clone(ugly_move)
    move.san = move_to_san(move, false)
    move.to = algebraic(move.to)
    move.from = algebraic(move.from)

    var flags = ''

    for (var flag in BITS) {
      if (BITS[flag] & move.flags) {
        flags += FLAGS[flag]
      }
    }
    move.flags = flags

    return move
  }

  function clone(obj) {
    var dupe = obj instanceof Array ? [] : {}

    for (var property in obj) {
      if (typeof property === 'object') {
        dupe[property] = clone(obj[property])
      } else {
        dupe[property] = obj[property]
      }
    }

    return dupe
  }

  function trim(str) {
    return str.replace(/^\s+|\s+$/g, '')
  }

  /*****************************************************************************
   * DEBUGGING UTILITIES
   ****************************************************************************/
  function perft(depth) {
    var moves = generate_moves({ legal: false })
    var nodes = 0
    var color = turn

    for (var i = 0, len = moves.length; i < len; i++) {
      make_move(moves[i])
      if (!king_attacked(color)) {
        if (depth - 1 > 0) {
          var child_nodes = perft(depth - 1)
          nodes += child_nodes
        } else {
          nodes++
        }
      }
      undo_move()
    }

    return nodes
  }

  return {
    /***************************************************************************
     * PUBLIC CONSTANTS (is there a better way to do this?)
     **************************************************************************/
    WHITE: WHITE,
    BLACK: BLACK,
    PAWN: PAWN,
    KNIGHT: KNIGHT,
    BISHOP: BISHOP,
    ROOK: ROOK,
    QUEEN: QUEEN,
    KING: KING,
    SQUARES: (function() {
      /* from the ECMA-262 spec (section 12.6.4):
       * "The mechanics of enumerating the properties ... is
       * implementation dependent"
       * so: for (var sq in SQUARES) { keys.push(sq); } might not be
       * ordered correctly
       */
      var keys = []
      for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
        if (i & 0x88) {
          i += 7
          continue
        }
        keys.push(algebraic(i))
      }
      return keys
    })(),
    FLAGS: FLAGS,

    /***************************************************************************
     * PUBLIC API
     **************************************************************************/
    load: function(fen) {
      return load(fen)
    },

    reset: function() {
      return reset()
    },

    moves: function(options) {
      /* The internal representation of a chess move is in 0x88 format, and
       * not meant to be human-readable.  The code below converts the 0x88
       * square coordinates to algebraic coordinates.  It also prunes an
       * unnecessary move keys resulting from a verbose call.
       */

      var ugly_moves = generate_moves(options)
      var moves = []

      for (var i = 0, len = ugly_moves.length; i < len; i++) {
        /* does the user want a full move object (most likely not), or just
         * SAN
         */
        if (
          typeof options !== 'undefined' &&
          'verbose' in options &&
          options.verbose
        ) {
          moves.push(make_pretty(ugly_moves[i]))
        } else {
          moves.push(move_to_san(ugly_moves[i], false))
        }
      }

      return moves
    },

    in_check: function() {
      return in_check()
    },

    in_checkmate: function() {
      return in_checkmate()
    },

    in_stalemate: function() {
      return in_stalemate()
    },

    in_draw: function() {
      return (
        half_moves >= 100 ||
        in_stalemate() ||
        insufficient_material() ||
        in_threefold_repetition()
      )
    },

    insufficient_material: function() {
      return insufficient_material()
    },

    in_threefold_repetition: function() {
      return in_threefold_repetition()
    },

    game_over: function() {
      return (
        half_moves >= 100 ||
        in_checkmate() ||
        in_stalemate() ||
        insufficient_material() ||
        in_threefold_repetition()
      )
    },

    validate_fen: function(fen) {
      return validate_fen(fen)
    },

    fen: function() {
      return generate_fen()
    },

    board: function() {
      var output = [],
        row = []

      for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
        if (board[i] == null) {
          row.push(null)
        } else {
          row.push({ type: board[i].type, color: board[i].color })
        }
        if ((i + 1) & 0x88) {
          output.push(row)
          row = []
          i += 8
        }
      }

      return output
    },

    pgn: function(options) {
      /* using the specification from http://www.chessclub.com/help/PGN-spec
       * example for html usage: .pgn({ max_width: 72, newline_char: "<br />" })
       */
      var newline =
        typeof options === 'object' && typeof options.newline_char === 'string'
          ? options.newline_char
          : '\n'
      var max_width =
        typeof options === 'object' && typeof options.max_width === 'number'
          ? options.max_width
          : 0
      var result = []
      var header_exists = false

      /* add the PGN header headerrmation */
      for (var i in header) {
        /* TODO: order of enumerated properties in header object is not
         * guaranteed, see ECMA-262 spec (section 12.6.4)
         */
        result.push('[' + i + ' "' + header[i] + '"]' + newline)
        header_exists = true
      }

      if (header_exists && history.length) {
        result.push(newline)
      }

      /* pop all of history onto reversed_history */
      var reversed_history = []
      while (history.length > 0) {
        reversed_history.push(undo_move())
      }

      var moves = []
      var move_string = ''

      /* build the list of moves.  a move_string looks like: "3. e3 e6" */
      while (reversed_history.length > 0) {
        var move = reversed_history.pop()

        /* if the position started with black to move, start PGN with 1. ... */
        if (!history.length && move.color === 'b') {
          move_string = move_number + '. ...'
        } else if (move.color === 'w') {
          /* store the previous generated move_string if we have one */
          if (move_string.length) {
            moves.push(move_string)
          }
          move_string = move_number + '.'
        }

        move_string = move_string + ' ' + move_to_san(move, false)
        make_move(move)
      }

      /* are there any other leftover moves? */
      if (move_string.length) {
        moves.push(move_string)
      }

      /* is there a result? */
      if (typeof header.Result !== 'undefined') {
        moves.push(header.Result)
      }

      /* history should be back to what is was before we started generating PGN,
       * so join together moves
       */
      if (max_width === 0) {
        return result.join('') + moves.join(' ')
      }

      /* wrap the PGN output at max_width */
      var current_width = 0
      for (var i = 0; i < moves.length; i++) {
        /* if the current move will push past max_width */
        if (current_width + moves[i].length > max_width && i !== 0) {
          /* don't end the line with whitespace */
          if (result[result.length - 1] === ' ') {
            result.pop()
          }

          result.push(newline)
          current_width = 0
        } else if (i !== 0) {
          result.push(' ')
          current_width++
        }
        result.push(moves[i])
        current_width += moves[i].length
      }

      return result.join('')
    },

    load_pgn: function(pgn, options) {
      // allow the user to specify the sloppy move parser to work around over
      // disambiguation bugs in Fritz and Chessbase
      var sloppy =
        typeof options !== 'undefined' && 'sloppy' in options
          ? options.sloppy
          : false

      function mask(str) {
        return str.replace(/\\/g, '\\')
      }

      function has_keys(object) {
        for (var key in object) {
          return true
        }
        return false
      }

      function parse_pgn_header(header, options) {
        var newline_char =
          typeof options === 'object' &&
          typeof options.newline_char === 'string'
            ? options.newline_char
            : '\r?\n'
        var header_obj = {}
        var headers = header.split(new RegExp(mask(newline_char)))
        var key = ''
        var value = ''

        for (var i = 0; i < headers.length; i++) {
          key = headers[i].replace(/^\[([A-Z][A-Za-z]*)\s.*\]$/, '$1')
          value = headers[i].replace(/^\[[A-Za-z]+\s"(.*)"\]$/, '$1')
          if (trim(key).length > 0) {
            header_obj[key] = value
          }
        }

        return header_obj
      }

      var newline_char =
        typeof options === 'object' && typeof options.newline_char === 'string'
          ? options.newline_char
          : '\r?\n'

      // RegExp to split header. Takes advantage of the fact that header and movetext
      // will always have a blank line between them (ie, two newline_char's).
      // With default newline_char, will equal: /^(\[((?:\r?\n)|.)*\])(?:\r?\n){2}/
      var header_regex = new RegExp(
        '^(\\[((?:' +
          mask(newline_char) +
          ')|.)*\\])' +
          '(?:' +
          mask(newline_char) +
          '){2}'
      )

      // If no header given, begin with moves.
      var header_string = header_regex.test(pgn)
        ? header_regex.exec(pgn)[1]
        : ''

      // Put the board in the starting position
      reset()

      /* parse PGN header */
      var headers = parse_pgn_header(header_string, options)
      for (var key in headers) {
        set_header([key, headers[key]])
      }

      /* load the starting position indicated by [Setup '1'] and
       * [FEN position] */
      if (headers['SetUp'] === '1') {
        if (!('FEN' in headers && load(headers['FEN'], true))) {
          // second argument to load: don't clear the headers
          return false
        }
      }

      /* delete header to get the moves */
      var ms = pgn
        .replace(header_string, '')
        .replace(new RegExp(mask(newline_char), 'g'), ' ')

      /* delete comments */
      ms = ms.replace(/(\{[^}]+\})+?/g, '')

      /* delete recursive annotation variations */
      var rav_regex = /(\([^\(\)]+\))+?/g
      while (rav_regex.test(ms)) {
        ms = ms.replace(rav_regex, '')
      }

      /* delete move numbers */
      ms = ms.replace(/\d+\.(\.\.)?/g, '')

      /* delete ... indicating black to move */
      ms = ms.replace(/\.\.\./g, '')

      /* delete numeric annotation glyphs */
      ms = ms.replace(/\$\d+/g, '')

      /* trim and get array of moves */
      var moves = trim(ms).split(new RegExp(/\s+/))

      /* delete empty entries */
      moves = moves
        .join(',')
        .replace(/,,+/g, ',')
        .split(',')
      var move = ''

      for (var half_move = 0; half_move < moves.length - 1; half_move++) {
        move = move_from_san(moves[half_move], sloppy)

        /* move not possible! (don't clear the board to examine to show the
         * latest valid position)
         */
        if (move == null) {
          return false
        } else {
          make_move(move)
        }
      }

      /* examine last move */
      move = moves[moves.length - 1]
      if (POSSIBLE_RESULTS.indexOf(move) > -1) {
        if (has_keys(header) && typeof header.Result === 'undefined') {
          set_header(['Result', move])
        }
      } else {
        move = move_from_san(move, sloppy)
        if (move == null) {
          return false
        } else {
          make_move(move)
        }
      }
      return true
    },

    header: function() {
      return set_header(arguments)
    },

    ascii: function() {
      return ascii()
    },

    turn: function() {
      return turn
    },

    move: function(move, options) {
      /* The move function can be called with in the following parameters:
       *
       * .move('Nxb7')      <- where 'move' is a case-sensitive SAN string
       *
       * .move({ from: 'h7', <- where the 'move' is a move object (additional
       *         to :'h8',      fields are ignored)
       *         promotion: 'q',
       *      })
       */

      // allow the user to specify the sloppy move parser to work around over
      // disambiguation bugs in Fritz and Chessbase
      var sloppy =
        typeof options !== 'undefined' && 'sloppy' in options
          ? options.sloppy
          : false

      var move_obj = null

      if (typeof move === 'string') {
        move_obj = move_from_san(move, sloppy)
      } else if (typeof move === 'object') {
        var moves = generate_moves()

        /* convert the pretty move object to an ugly move object */
        for (var i = 0, len = moves.length; i < len; i++) {
          if (
            move.from === algebraic(moves[i].from) &&
            move.to === algebraic(moves[i].to) &&
            (!('promotion' in moves[i]) ||
              move.promotion === moves[i].promotion)
          ) {
            move_obj = moves[i]
            break
          }
        }
      }

      /* failed to find move */
      if (!move_obj) {
        return null
      }

      /* need to make a copy of move because we can't generate SAN after the
       * move is made
       */
      var pretty_move = make_pretty(move_obj)

      make_move(move_obj)

      return pretty_move
    },

    undo: function() {
      var move = undo_move()
      return move ? make_pretty(move) : null
    },

    clear: function() {
      return clear()
    },

    put: function(piece, square) {
      return put(piece, square)
    },

    get: function(square) {
      return get(square)
    },

    remove: function(square) {
      return remove(square)
    },

    perft: function(depth) {
      return perft(depth)
    },

    square_color: function(square) {
      if (square in SQUARES) {
        var sq_0x88 = SQUARES[square]
        return (rank(sq_0x88) + file(sq_0x88)) % 2 === 0 ? 'light' : 'dark'
      }

      return null
    },

    history: function(options) {
      var reversed_history = []
      var move_history = []
      var verbose =
        typeof options !== 'undefined' &&
        'verbose' in options &&
        options.verbose

      while (history.length > 0) {
        reversed_history.push(undo_move())
      }

      while (reversed_history.length > 0) {
        var move = reversed_history.pop()
        if (verbose) {
          move_history.push(make_pretty(move))
        } else {
          move_history.push(move_to_san(move))
        }
        make_move(move)
      }

      return move_history
    }
  }
}

/* export Chess object if using node or any other CommonJS compatible
 * environment */
if (typeof exports !== 'undefined') exports.Chess = Chess
/* export Chess object for any RequireJS compatible environment */
if (typeof define !== 'undefined')
  define(function() {
    return Chess
  })

      return Chess;
    } catch (e) {
      try {
        return (typeof unsafeWindow !== 'undefined' && unsafeWindow.Chess) ||
               (typeof window !== 'undefined' && window.Chess) || null;
      } catch (e2) { return null; }
    }
  })(undefined, undefined, undefined);

  if (!ChessCtor) return;

  const win = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  const START_PLACEMENT = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
  const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

  // Review-style badge: glyph, colour, dark glyph flag.
  // Badge artwork is hosted in the Ojtek1/chess GitHub repo (icon-<key>.png/svg)
  // and loaded from raw.githubusercontent.com with a jsDelivr mirror. Inline SVG
  // glyphs are only an offline fallback, so a badge is never left gray/blank.
  const ICON_BASE = 'https://raw.githubusercontent.com/Ojtek1/chess/main/';
  const ICON_FALLBACK_BASE = 'https://cdn.jsdelivr.net/gh/Ojtek1/chess@main/';
  const ICON_FILES = {
    brilliant:   'icon-brilliant.svg',
    great:       'icon-great.svg',
    tricky:      'icon-tricky.png',
    best:        'icon-best.png',
    excellent:   'icon-excellent.svg',
    good:        'icon-good.png',
    book:        'icon-book.png',
    forced:      'icon-forced.png',
    inaccuracy:  'icon-inaccuracy.svg',
    mistake:     'icon-mistake.png',
    miss:        'icon-miss.png',
    blunder:     'icon-blunder.png',
    checkmate:   'icon-checkmate.png',
    draw:        'icon-draw.png',
    resignLight: 'icon-resign-light.png',
    resignDark:  'icon-resign-dark.png'
  };
  const CATEGORY_META = {
    Brilliant:  { key: 'brilliant',  color: '#26c2a3', dark: false },
    Great:      { key: 'great',      color: '#749bbf', dark: false },
    Tricky:     { key: 'tricky',     color: '#1bada6', dark: false },
    Best:       { key: 'best',       color: '#96bc4b', dark: false },
    Excellent:  { key: 'excellent',  color: '#81b64c', dark: false },
    Good:       { key: 'good',       color: '#96af8b', dark: false },
    Book:       { key: 'book',       color: '#a88865', dark: false },
    Forced:     { key: 'forced',     color: '#96af8b', dark: false },
    Inaccuracy: { key: 'inaccuracy', color: '#f7c631', dark: true  },
    Mistake:    { key: 'mistake',    color: '#e58f2a', dark: true  },
    Miss:       { key: 'miss',       color: '#ca3431', dark: false },
    Blunder:    { key: 'blunder',    color: '#ca3431', dark: false },
    Checkmate:  { key: 'checkmate',  color: '#ec6250', dark: false },
    Draw:       { key: 'draw',       color: '#4a4642', dark: false }
  };

  // Inline SVG fallback glyphs (24x24 viewBox, inner markup only).
  const CATEGORY_ICONS = {
    brilliant: '<rect x="6.4" y="3" width="4.2" height="11" rx="1.6" fill="currentColor"/><rect x="6.4" y="16.4" width="4.2" height="4.4" rx="1.4" fill="currentColor"/><rect x="13.4" y="3" width="4.2" height="11" rx="1.6" fill="currentColor"/><rect x="13.4" y="16.4" width="4.2" height="4.4" rx="1.4" fill="currentColor"/>',
    great:     '<rect x="9.6" y="3" width="4.8" height="11.6" rx="1.8" fill="currentColor"/><rect x="9.6" y="16.6" width="4.8" height="4.4" rx="1.6" fill="currentColor"/>',
    tricky:    '<rect x="9.6" y="3" width="4.8" height="11.6" rx="1.8" fill="currentColor"/><rect x="9.6" y="16.6" width="4.8" height="4.4" rx="1.6" fill="currentColor"/>',
    best:      '<path d="M12 2.4l2.7 6.1 6.6.6-5 4.4 1.5 6.5L12 16.5l-5.8 3.5 1.5-6.5-5-4.4 6.6-.6z" fill="currentColor"/>',
    excellent: '<g transform="translate(1.2 1.2) scale(0.9)"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" fill="currentColor"/></g>',
    good:      '<path d="M4.5 12.5l4.7 4.7L19.5 6.8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    book:      '<path d="M4 5.2c2.7 0 5 .5 7 1.6v12c-2-1.1-4.3-1.6-7-1.6V5.2zm16 0c-2.7 0-5 .5-7 1.6v12c2-1.1 4.3-1.6 7-1.6V5.2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    forced:    '<path d="M4 12h12M11 6.5L17.5 12 11 17.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    inaccuracy:'<text x="12" y="16.5" text-anchor="middle" font-size="13" font-weight="800" font-family="Arial, sans-serif" fill="currentColor">?!</text>',
    mistake:   '<text x="12" y="17" text-anchor="middle" font-size="15" font-weight="800" font-family="Arial, sans-serif" fill="currentColor">?</text>',
    miss:      '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    blunder:   '<text x="12" y="17" text-anchor="middle" font-size="15" font-weight="800" font-family="Arial, sans-serif" fill="currentColor">??</text>',
    checkmate: '<text x="12" y="17" text-anchor="middle" font-size="15" font-weight="800" font-family="Arial, sans-serif" fill="currentColor">#</text>',
    draw:      '<text x="12" y="16" text-anchor="middle" font-size="11" font-weight="800" font-family="Arial, sans-serif" fill="currentColor">1/2</text>'
  };

  function iconSrc(stage, key) {
    const file = ICON_FILES[key];
    if (!file) return null;
    return (stage === 1 ? ICON_FALLBACK_BASE : ICON_BASE) + file;
  }

  function svgGlyphMarkup(key) {
    const inner = CATEGORY_ICONS[key] || '';
    return inner ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">' + inner + '</svg>' : '';
  }

  // Small pill icon (<img>): raw.githubusercontent.com -> jsDelivr -> gone
  // (caller keeps its coloured text pill, so nothing ever renders gray).
  function makeIconImg(key, cls) {
    const img = document.createElement('img');
    img.className = cls || '';
    img.alt = '';
    img.draggable = false;
    img.style.visibility = 'hidden';
    let stage = 0;
    img.addEventListener('load', () => { img.style.visibility = 'visible'; });
    img.addEventListener('error', () => {
      stage++;
      const next = iconSrc(stage, key);
      if (next) img.src = next;
      else img.remove();
    });
    const first = iconSrc(0, key);
    if (first) img.src = first; else img.remove();
    return img;
  }

  // ---------------------------------------------------------------- helpers

  function addCss(css) {
    if (typeof GM_addStyle === 'function') { GM_addStyle(css); return; }
    const st = document.createElement('style');
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  function el(tag, props, children) {
    const e = document.createElement(tag);
    if (props) {
      for (const k in props) {
        if (!Object.prototype.hasOwnProperty.call(props, k)) continue;
        const v = props[k];
        if (k === 'textContent') e.textContent = v;
        else if (k === 'className') e.className = v;
        else if (k === 'style' && v && typeof v === 'object') Object.assign(e.style, v);
        else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
        else if (v !== undefined && v !== null) e.setAttribute(k, String(v));
      }
    }
    if (children) {
      for (const c of children) if (c !== null && c !== undefined) e.appendChild(c);
    }
    return e;
  }

  function placementOf(chess) { return chess.fen().split(' ')[0]; }
  function uciOfMove(m) { return m.from + m.to + (m.promotion ? m.promotion : ''); }

  function materialFor(chess, color) {
    let sum = 0;
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const sq = board[r][f];
        if (sq && sq.color === color) sum += (PIECE_VALUES[sq.type] || 0);
      }
    }
    return sum;
  }

  function chessFromFen(fen) {
    try { const c = new ChessCtor(); c.load(fen); return c; } catch (e) { return null; }
  }

  function uciToSan(fen, uci) {
    if (!uci || uci.length < 4) return uci || '';
    try {
      const c = new ChessCtor();
      c.load(fen);
      const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.length > 4 ? uci[4] : undefined });
      return m ? m.san : uci;
    } catch (e) { return uci; }
  }

  // ------------------------------------------------------------ engine paths

  function getEnginePaths() {
    const out = [];
    const push = (p) => { if (typeof p === 'string' && p && !out.includes(p)) out.push(p); };

    try {
      const cc = win.chesscom;
      const fc = cc && cc.featuresConfig;
      if (fc) {
        for (const key of ['stockfish_release_a', 'stockfish_release_b', 'torch_release_a', 'torch_release_b']) {
          const rel = fc[key];
          const lite = rel && rel.lite && rel.lite.paths && rel.lite.paths.singleThreaded && rel.lite.paths.singleThreaded.loader;
          push(lite);
        }
      }
    } catch (e) { /* fall through to known paths */ }

    push('/r2/assets-chess-engine/Stockfish/stockfish-19-lite-single-d82b9d9.js');
    push('/r2/assets-chess-engine/Stockfish/stockfish-18-lite-single-a7c6773.js');
    return out;
  }

  // ---------------------------------------------------------------- engine

  class Engine {
    constructor() {
      this.worker = null;
      this.ready = false;
      this.activeMultiPV = 2;
      this.search = null;
      this.queue = Promise.resolve();
      this.onStatus = null;
    }

    emitStatus(text, cls) {
      if (typeof this.onStatus === 'function') {
        try { this.onStatus(text, cls); } catch (e) { /* ignore */ }
      }
    }

    async init() {
      this.emitStatus('starting engine...', '');
      const paths = getEnginePaths();
      for (const path of paths) {
        let url;
        try { url = new URL(path, location.origin).href; } catch (e) { continue; }
        let w = null;
        try { w = new Worker(url); } catch (e1) {
          try { w = new win.Worker(url); } catch (e2) { w = null; }
        }
        if (!w) continue;

        const ok = await this.handshake(w);
        if (ok) {
          this.worker = w;
          this.ready = true;
          this.activeMultiPV = 2;
          this.bind();
          this.emitStatus('Stockfish 19 Lite | depth ' + state.depth, 'ready');
          return true;
        }
        try { w.terminate(); } catch (e) { /* ignore */ }
      }
      this.emitStatus('engine unavailable', 'error');
      return false;
    }

    handshake(w) {
      return new Promise((resolve) => {
        let done = false;
        const timer = setTimeout(() => finish(false), 22000);
        const onMsg = (e) => {
          const text = String(e.data);
          for (const raw of text.split('\n')) {
            const line = raw.trim();
            if (!line) continue;
            if (line === 'uciok') {
              try { w.postMessage('setoption name MultiPV value 2'); w.postMessage('isready'); } catch (err) { /* ignore */ }
            } else if (line === 'readyok') { finish(true); return; }
          }
        };
        const onErr = () => finish(false);
        const finish = (ok) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          w.removeEventListener('message', onMsg);
          w.removeEventListener('error', onErr);
          resolve(ok);
        };
        w.addEventListener('message', onMsg);
        w.addEventListener('error', onErr);
        try { w.postMessage('uci'); } catch (e) { finish(false); }
      });
    }

    bind() {
      const w = this.worker;
      w.addEventListener('message', (e) => {
        const text = String(e.data);
        for (const raw of text.split('\n')) {
          const line = raw.trim();
          if (!line) continue;
          if (line.startsWith('info ') && this.search) this.handleInfo(line);
          else if (line.startsWith('bestmove') && this.search) {
            const s = this.search;
            const parts = line.split(/\s+/);
            const bm = parts[1] && parts[1] !== '(none)' ? parts[1] : null;
            s.finish({ lines: collectLines(s.lines, s.multi), bestMove: bm });
          }
        }
      });
      w.addEventListener('error', () => { this.emitStatus('engine error', 'error'); });
    }

    handleInfo(line) {
      const s = this.search;
      if (!s) return;
      if (/\b(lowerbound|upperbound)\b/.test(line)) return;
      const sm = /\bscore (cp|mate) (-?\d+)\b/.exec(line);
      if (!sm) return;
      const pm = /\bpv ([a-h][1-8][a-h][1-8][qrbn]?(?: [a-h][1-8][a-h][1-8][qrbn]?)*)/.exec(line);
      if (!pm) return;
      const dm = /\bdepth (\d+)\b/.exec(line);
      const mm = /\bmultipv (\d+)\b/.exec(line);
      const idx = mm ? parseInt(mm[1], 10) : 1;
      const depth = dm ? parseInt(dm[1], 10) : 0;
      const prev = s.lines[idx];
      if (prev && prev.depth > depth) return;
      s.lines[idx] = {
        depth,
        score: sm[1] === 'cp' ? { cp: parseInt(sm[2], 10) } : { mate: parseInt(sm[2], 10) },
        pv: pm[1].split(' ')
      };
    }

    waitForReady(timeoutMs) {
      return new Promise((resolve) => {
        const w = this.worker;
        let done = false;
        const timer = setTimeout(() => finish(false), timeoutMs || 4000);
        const onMsg = (e) => {
          const text = String(e.data);
          for (const raw of text.split('\n')) {
            if (raw.trim() === 'readyok') { finish(true); return; }
          }
        };
        const finish = (ok) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          w.removeEventListener('message', onMsg);
          resolve(ok);
        };
        w.addEventListener('message', onMsg);
        try { w.postMessage('isready'); } catch (e) { finish(false); }
      });
    }

    evaluate(fen, multipv, depth) {
      const run = () => this.runSearch(fen, multipv, depth);
      const p = this.queue.then(run, run);
      this.queue = p.catch(() => {});
      return p;
    }

    async runSearch(fen, multipv, depth) {
      if (!this.ready || !this.worker) throw new Error('engine not ready');
      const multi = Math.max(1, multipv | 0);
      if (this.activeMultiPV !== multi) {
        this.worker.postMessage('setoption name MultiPV value ' + multi);
        await this.waitForReady(4000);
        this.activeMultiPV = multi;
      }
      return this.runGo(fen, multi, depth);
    }

    runGo(fen, multi, depth) {
      const w = this.worker;
      return new Promise((resolve) => {
        const s = { lines: {}, multi, done: false };
        let stopTimer = null;
        let hardTimer = null;

        s.finish = (result) => {
          if (s.done) return;
          s.done = true;
          clearTimeout(stopTimer);
          clearTimeout(hardTimer);
          if (this.search === s) this.search = null;
          resolve(result);
        };
        this.search = s;

        const budget = 30000;
        stopTimer = setTimeout(() => { try { w.postMessage('stop'); } catch (e) { /* ignore */ } }, budget);
        hardTimer = setTimeout(() => {
          s.finish({ lines: collectLines(s.lines, multi), bestMove: firstPv(s.lines, multi), timedOut: true });
          try { w.postMessage('stop'); } catch (e) { /* ignore */ }
        }, budget + 2500);

        try {
          w.postMessage('position fen ' + fen);
          w.postMessage('go depth ' + depth);
        } catch (e) { s.finish({ lines: [], bestMove: null }); }
      });
    }
  }

  function collectLines(lines, multi) {
    const arr = [];
    for (let i = 1; i <= multi; i++) if (lines[i]) arr.push(lines[i]);
    return arr;
  }
  function firstPv(lines, multi) {
    const arr = collectLines(lines, multi);
    return (arr[0] && arr[0].pv && arr[0].pv[0]) || null;
  }

  const engine = new Engine();

  // -------------------------------------------------- engine score/classify

  function scoreToCp(sc) {
    if (!sc) return 0;
    if (sc.mate !== undefined && sc.mate !== null) {
      const n = Math.min(Math.abs(sc.mate), 90);
      const base = 100000 - n * 100;
      return sc.mate > 0 ? base : -base;
    }
    return sc.cp || 0;
  }

  function winPercent(cp) { return 100 / (1 + Math.exp(-0.00368208 * cp)); }

  function formatEvalText(job, afterScore, moverAfterCp) {
    if (afterScore && afterScore.mate !== undefined && afterScore.mate !== null) {
      const m = afterScore.mate;
      const whiteMates = m > 0 ? (job.color === 'b') : (job.color === 'w');
      return (whiteMates ? '+' : '-') + 'M' + Math.abs(m);
    }
    const whiteCp = job.color === 'w' ? moverAfterCp : -moverAfterCp;
    const pawns = whiteCp / 100;
    return (pawns >= 0 ? '+' : '') + pawns.toFixed(1);
  }

  function classifyMove(job, beforeEval, afterEval) {
    const before0 = beforeEval.lines[0];
    const before1 = beforeEval.lines[1];
    const after0 = afterEval.lines[0];
    if (!before0 || !after0) throw new Error('engine returned no lines');

    const playedUci = (job.moveUci || '').toLowerCase();
    const bestUci = String(beforeEval.bestMove || (before0.pv && before0.pv[0]) || '').toLowerCase();
    const pvUci = String((before0.pv && before0.pv[0]) || '').toLowerCase();
    const isBest = playedUci === bestUci || (pvUci !== '' && playedUci === pvUci);

    const bestCp = scoreToCp(before0.score);
    const secondCp = before1 ? scoreToCp(before1.score) : null;
    const afterSideCp = scoreToCp(after0.score);
    const moverAfterCp = -afterSideCp;

    const bestW = winPercent(bestCp);
    const afterW = winPercent(moverAfterCp);
    const secondW = secondCp === null ? null : winPercent(secondCp);
    const lossWp = Math.max(0, bestW - afterW);

    const materialDrop = (job.materialBefore || 0) - (job.materialAfter || 0);
    const sacrifice = materialDrop >= 150;

    const beforeMateForMover = before0.score.mate !== undefined && before0.score.mate !== null && before0.score.mate > 0;
    const afterMateForMover = after0.score.mate !== undefined && after0.score.mate !== null && after0.score.mate < 0;

    let category;
    if (isBest) {
      if (sacrifice && afterW >= 55 && bestW < 99.5) category = 'Brilliant';
      else if (!afterMateForMover && (
        (secondW !== null && (bestW - secondW) >= 10) ||
        (sacrifice && afterW >= 50)
      )) category = 'Great';
      else category = 'Best';
    } else if (beforeMateForMover && !afterMateForMover && lossWp >= 4) category = 'Miss';
    else if (lossWp >= 20) category = 'Blunder';
    else if (lossWp >= 10) category = 'Mistake';
    else if (lossWp >= 4) category = 'Inaccuracy';
    else if (lossWp >= 1.2) category = 'Good';
    else category = 'Excellent';

    // Review labels that outrank the normal quality grade.
    if (job.checkmate) category = 'Checkmate';
    else if (job.onlyMove) category = 'Forced';
    else if ((category === 'Good' || category === 'Inaccuracy') && sacrifice && afterW >= 45) {
      // Chess.com "Tricky": a good/inaccurate move that is a real sacrifice
      // and still leaves the mover in a playable position.
      category = 'Tricky';
    }

    let bestSan = '';
    if (!isBest && bestUci) bestSan = uciToSan(job.beforeFen, bestUci);

    // Best move for the side to move in the position AFTER the played move
    // (i.e. what the next player should play). Used for the board arrow.
    const nextBestUci = String(afterEval.bestMove || (after0.pv && after0.pv[0]) || '').toLowerCase();

    return {
      category,
      isBest,
      isDraw: !!job.draw,
      evalText: formatEvalText(job, after0.score, moverAfterCp),
      bestSan,
      // Engine's best move for this position (UCI). When the played move was
      // best, point the arrow at the played move itself.
      bestUci: (isBest && playedUci.length >= 4) ? playedUci : bestUci,
      nextBestUci,
      lossWp,
      bestCp,
      moverAfterCp,
      sacrifice
    };
  }

  // --------------------------------------------------------------- UI state

  const state = { depth: 14, enabled: true, showBest: true };

  let els = null;
  let toastTimer = null;
  let labelTimer = null;
  let badgeHoldEntry = null;
  let badgeHoldTimer = null;
  const BADGE_HOLD_MS = 500;
  let engineInitPromise = null;
  let gradeChain = Promise.resolve();
  const evalCache = new Map();

  function setStatus(text, cls) {
    if (!els) return;
    els.status.textContent = text;
    els.status.className = 'cmg-status' + (cls ? ' cmg-' + cls : '');
  }

  function updateStatusIdle() {
    if (!engine.ready) return;
    setStatus('Stockfish 19 Lite | depth ' + state.depth, 'ready');
  }

  function ensureEngine() {
    if (engine.ready) return Promise.resolve(true);
    if (!engineInitPromise) {
      engineInitPromise = engine.init().then((ok) => {
        if (!ok) engineInitPromise = null;
        return ok;
      });
    }
    return engineInitPromise;
  }

  async function getEval(fen, multipv, depth) {
    const key = multipv + '|' + depth + '|' + fen;
    if (evalCache.has(key)) return evalCache.get(key);
    const res = await engine.evaluate(fen, multipv, depth);
    evalCache.set(key, res);
    if (evalCache.size > 500) {
      const first = evalCache.keys().next().value;
      evalCache.delete(first);
    }
    return res;
  }

  // -------------------------------------------------------- badge rendering

  function squareClassOf(algebraic) {
    if (!algebraic || algebraic.length < 2) return null;
    const file = algebraic.charCodeAt(0) - 96;
    const rank = parseInt(algebraic[1], 10);
    if (file < 1 || file > 8 || rank < 1 || rank > 8) return null;
    return String(file) + String(rank);
  }

  function pickBoard() {
    const boards = Array.from(document.querySelectorAll('wc-chess-board'));
    let best = null, bestArea = 0;
    for (const b of boards) {
      const r = b.getBoundingClientRect();
      const area = r.width * r.height;
      if (r.width > 120 && r.height > 120 && area > bestArea) { best = b; bestArea = area; }
    }
    if (best) return best;
    return document.querySelector('#board-analysis-board, #board, .board');
  }

  function rectForSquare(sqClass) {
    const board = pickBoard();
    if (!board) return null;

    // Prefer the actual piece node (works whether or not orientation is flipped).
    let piece = null;
    try { piece = board.querySelector('.piece.square-' + sqClass); } catch (e) { piece = null; }
    if (piece) {
      const r = piece.getBoundingClientRect();
      if (r.width > 4 && r.height > 4) return r;
    }

    // Fallback: geometry from the board rectangle.
    const br = board.getBoundingClientRect();
    if (br.width <= 0 || br.height <= 0) return null;
    const file = parseInt(sqClass[0], 10) - 1;
    const rank = parseInt(sqClass[1], 10) - 1;

    // Orientation: chess.com sets .flipped on the board for black's view; if
    // not present, vote using several pieces (never trust a single piece on
    // the d/e file, which looks identical either way).
    let flipped = false;
    try {
      if (board.classList && board.classList.contains('flipped')) {
        flipped = true;
      } else {
        let devW = 0, devB = 0, n = 0;
        const pieces = board.querySelectorAll('.piece[class*="square-"]');
        for (const p of pieces) {
          const m = /(?:^|\s)square-(\d)(\d)(?:\s|$)/.exec(p.className || '');
          if (!m) continue;
          const r = p.getBoundingClientRect();
          if (r.width <= 0) continue;
          const f = parseInt(m[1], 10) - 1;
          const cx = (r.left + r.width / 2 - br.left) / br.width;
          devW += Math.abs(cx - (f + 0.5) / 8);
          devB += Math.abs(cx - (7 - f + 0.5) / 8);
          if (++n >= 10) break;
        }
        if (n > 0) flipped = devB < devW;
      }
    } catch (e) { /* default white orientation */ }

    const col = flipped ? 7 - file : file;
    const row = flipped ? rank : 7 - rank;
    const sq = br.width / 8;
    const left = br.left + col * sq;
    const top = br.top + row * sq;
    return { left, top, width: sq, height: sq, right: left + sq, bottom: top + sq };
  }

  // ------------------------------------------------------ best-move arrow

  function hideBestArrow() {
    if (!els || !els.arrow) return;
    els.arrow.classList.remove('cmg-arrow-visible');
  }

  // Builds a chess.com-style arrow polygon: quiet shaft, wide head, in the
  // same colour as chess.com's analysis arrows.
  function arrowPath(x1, y1, x2, y2, sq) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return '';
    const ux = dx / len, uy = dy / len;
    const px = -uy, py = ux;
    const shaft = Math.max(5, sq * 0.16);
    const h = shaft / 2;
    const sx = x1 + ux * sq * 0.30, sy = y1 + uy * sq * 0.30;
    const tipX = x2 - ux * sq * 0.14, tipY = y2 - uy * sq * 0.14;
    const avail = Math.hypot(tipX - sx, tipY - sy);
    if (avail < 4) return '';
    const headLen = Math.min(avail * 0.55, sq * 0.42);
    const headHalf = Math.max(shaft * 1.05, sq * 0.18);
    const baseX = tipX - ux * headLen, baseY = tipY - uy * headLen;
    const pts = [
      [sx + px * h, sy + py * h],
      [baseX + px * h, baseY + py * h],
      [baseX + px * headHalf, baseY + py * headHalf],
      [tipX, tipY],
      [baseX - px * headHalf, baseY - py * headHalf],
      [baseX - px * h, baseY - py * h],
      [sx - px * h, sy - py * h]
    ];
    return 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z';
  }

  // Draws the best move for the CURRENT position (the side that is to move
  // right now) as an arrow. After a move is graded this is the engine's
  // best reply for the opponent; for the starting position it comes from a
  // hint search on the initial FEN (see requestBestForEntry).
  function refreshBestArrow() {
    if (!els || !els.arrow) return;
    const latest = lineStates.length ? lineStates[lineStates.length - 1] : null;
    let uci = '';
    if (latest && !latest.pending) {
      if (latest.bestNextUci) uci = String(latest.bestNextUci);
      else if (latest.grade && latest.grade.nextBestUci) uci = String(latest.grade.nextBestUci);
      if (latest.grade && (latest.grade.isDraw || latest.grade.category === 'Checkmate')) uci = '';
    }
    if (!state.showBest || uci.length < 4) { hideBestArrow(); return; }
    const fromRect = rectForSquare(squareClassOf(uci.slice(0, 2)));
    const toRect = rectForSquare(squareClassOf(uci.slice(2, 4)));
    if (!fromRect || !toRect || fromRect.width <= 0 || toRect.width <= 0) { hideBestArrow(); return; }
    const sq = Math.max(12, fromRect.width, toRect.width);
    const d = arrowPath(
      fromRect.left + fromRect.width / 2, fromRect.top + fromRect.height / 2,
      toRect.left + toRect.width / 2, toRect.top + toRect.height / 2,
      sq
    );
    if (!d) { hideBestArrow(); return; }
    els.arrowPath.setAttribute('d', d);
    els.arrow.classList.add('cmg-arrow-visible');
  }

  // Searches a state entry's position (used for the starting position, which
  // has no played move / grade job of its own) and stores the best move for
  // the side to move so the arrow can show it.
  function requestBestForEntry(entry) {
    if (!entry || entry.bestNextUci || entry.bestPending || entry.pending) return;
    entry.bestPending = true;
    const token = gameToken;
    const fen = entry.fen;
    const depth = state.depth;
    gradeChain = gradeChain
      .then(async () => {
        try {
          if (token !== gameToken) return;
          const ok = await ensureEngine();
          if (!ok || token !== gameToken) return;
          const res = await getEval(fen, 1, depth);
          const bm = String(res && (res.bestMove || (res.lines && res.lines[0] && res.lines[0].pv && res.lines[0].pv[0])) || '').toLowerCase();
          if (bm.length >= 4) entry.bestNextUci = bm;
        } catch (e) { /* hint is optional */ }
      })
      .catch(() => {})
      .then(() => { entry.bestPending = false; });
  }

  function cancelBadgeHold() {
    if (badgeHoldTimer) { clearTimeout(badgeHoldTimer); badgeHoldTimer = null; }
    badgeHoldEntry = null;
  }

  function hideBadge() {
    if (!els || !els.badge) return;
    els.badge.classList.remove('cmg-badge-visible', 'cmg-badge-pop');
    if (els.badgeLabel) els.badgeLabel.classList.remove('cmg-label-show');
    if (labelTimer) { clearTimeout(labelTimer); labelTimer = null; }
    cancelBadgeHold();
    hideBestArrow();
  }

  // Paints the circular board badge: coloured disc shows at once (so it is
  // never gray), then the GitHub-hosted icon image fades in over it. If both
  // CDNs fail, the coloured disc + inline SVG glyph stay as fallback.
  function setBadgeIcon(meta) {
    if (!els || !els.badgeIcon) return;
    els.badgeIcon.textContent = '';
    els.badgeIcon.style.background = meta.color;
    els.badgeIcon.style.color = meta.dark ? '#1f1e1c' : '#ffffff';
    const first = iconSrc(0, meta.key);
    if (!first) {
      els.badgeIcon.innerHTML = svgGlyphMarkup(meta.key);
      return;
    }
    const img = document.createElement('img');
    img.className = 'cmg-badge-img';
    img.alt = '';
    img.draggable = false;
    img.style.visibility = 'hidden';
    let stage = 0;
    img.addEventListener('load', () => { img.style.visibility = 'visible'; });
    img.addEventListener('error', () => {
      stage++;
      const next = iconSrc(stage, meta.key);
      if (next) { img.src = next; return; }
      els.badgeIcon.style.background = meta.color;
      els.badgeIcon.innerHTML = svgGlyphMarkup(meta.key);
    });
    img.src = first;
    els.badgeIcon.appendChild(img);
  }

  // Draws a graded entry's badge on its destination square.
  // Entries without a grade are never drawn - there is no "..." scanning
  // placeholder on the board.
  function drawBadgeForEntry(entry, fresh) {
    if (!els || !els.badge) return;
    if (!entry || !entry.moveTo || !entry.grade) { hideBadge(); return; }
    const sqClass = squareClassOf(entry.moveTo);
    const rect = sqClass ? rectForSquare(sqClass) : null;
    if (!rect) { hideBadge(); return; }

    const category = entry.grade.category;
    const meta = CATEGORY_META[category] || CATEGORY_META.Best;
    const d = Math.max(20, Math.min(44, Math.round(rect.width * 0.36)));

    els.badge.style.left = Math.round(rect.right - d * 0.72) + 'px';
    els.badge.style.top = Math.round(rect.top - d * 0.28) + 'px';
    els.badge.style.width = d + 'px';
    els.badge.style.height = d + 'px';
    els.badge.style.background = 'transparent';
    if (els.badgeIcon.dataset.iconKey !== meta.key) {
      els.badgeIcon.dataset.iconKey = meta.key;
      setBadgeIcon(meta);
    }
    els.badgeLabel.textContent = category;
    els.badgeLabel.style.background = meta.color;
    els.badgeLabel.style.color = meta.dark ? '#1f1e1c' : '#ffffff';
    els.badge.classList.add('cmg-badge-visible');
    refreshBestArrow();

    if (fresh) {
      els.badge.classList.remove('cmg-badge-pop');
      void els.badge.offsetWidth;
      els.badge.classList.add('cmg-badge-pop');
      els.badgeLabel.classList.add('cmg-label-show');
      if (labelTimer) clearTimeout(labelTimer);
      labelTimer = setTimeout(() => {
        if (els && els.badgeLabel) els.badgeLabel.classList.remove('cmg-label-show');
        labelTimer = null;
      }, 4500);
    }
  }

  // Shows a graded badge temporarily (at most BADGE_HOLD_MS) while the current
  // move is still being graded, then re-evaluates what the board should show.
  function showGradedBadgeTemporarily(entry, fresh) {
    if (!entry || !entry.grade) { updateBoardBadge(false); return; }
    if (badgeHoldTimer) clearTimeout(badgeHoldTimer);
    badgeHoldEntry = entry;
    drawBadgeForEntry(entry, fresh);
    badgeHoldTimer = setTimeout(() => {
      badgeHoldTimer = null;
      badgeHoldEntry = null;
      updateBoardBadge(false);
    }, BADGE_HOLD_MS);
  }

  // Draws the badge for the current tracked position:
  // - latest move graded     -> its badge (fresh = pop + name pill)
  // - latest still computing -> previous graded badge held for 500 ms, else none
  function updateBoardBadge(fresh) {
    if (!els || !els.badge) return;
    const latest = lineStates.length ? lineStates[lineStates.length - 1] : null;
    if (!latest) { hideBadge(); return; }
    if (latest.grade) {
      cancelBadgeHold();
      drawBadgeForEntry(latest, fresh);
      return;
    }
    if (badgeHoldEntry && badgeHoldEntry.grade) {
      drawBadgeForEntry(badgeHoldEntry, false);
      return;
    }
    hideBadge();
  }

  // ----------------------------------------------------------- panel log

  function ensureEmpty() {
    if (!els) return;
    if (!els.list.querySelector('.cmg-item')) {
      let empty = els.list.querySelector('#cmg-empty');
      if (!empty) {
        empty = el('div', { id: 'cmg-empty', textContent: 'Play or step through moves - grades appear here.' });
        els.list.appendChild(empty);
      }
    } else {
      const empty = els.list.querySelector('#cmg-empty');
      if (empty) empty.remove();
    }
  }

  function clearGrades() {
    if (!els) return;
    els.list.textContent = '';
    ensureEmpty();
    if (els.toast) els.toast.classList.remove('cmg-show');
    clearTimeout(toastTimer);
    hideBadge();
  }

  function addItem(job) {
    if (!els) return null;
    const empty = els.list.querySelector('#cmg-empty');
    if (empty) empty.remove();

    const item = el('div', { className: 'cmg-item cmg-pending' });
    const no = el('span', { className: 'cmg-moveno', textContent: job.moveNoText });
    const san = el('span', { className: 'cmg-san', textContent: job.san });
    const badge = el('span', { className: 'cmg-badge', textContent: '...' });
    const ev = el('span', { className: 'cmg-eval', textContent: '' });
    const best = el('span', { className: 'cmg-best', textContent: '' });
    item.append(no, san, badge, ev, best);
    els.list.appendChild(item);
    while (els.list.children.length > 400) els.list.firstElementChild.remove();
    els.list.scrollTop = els.list.scrollHeight;
    return { item, no, san, badge, ev, best };
  }

  // Coloured pill with the category's GitHub icon + name.
  function setPillBadge(badgeEl, category, baseClass) {
    const catLower = category.toLowerCase();
    const meta = CATEGORY_META[category] || null;
    badgeEl.className = (baseClass || 'cmg-badge') + ' cmg-badge-' + catLower;
    badgeEl.textContent = '';
    if (meta && ICON_FILES[meta.key]) badgeEl.appendChild(makeIconImg(meta.key, 'cmg-pill-icon'));
    badgeEl.appendChild(document.createTextNode(category));
  }

  function updateItem(job, result) {
    if (!job.ui || !job.ui.item || !job.ui.item.isConnected) return;
    const catLower = result.category.toLowerCase();
    job.ui.item.className = 'cmg-item cmg-' + catLower;
    setPillBadge(job.ui.badge, result.category);
    job.ui.ev.textContent = result.evalText;
    job.ui.best.textContent = (!result.isBest && result.bestSan) ? 'best ' + result.bestSan : '';
    if (els) els.list.scrollTop = els.list.scrollHeight;
    showToast(job, result);
  }

  function failItem(job, reason) {
    if (job.stateEntry) job.stateEntry.pending = false;
    if (job.ui && job.ui.item && job.ui.item.isConnected) {
      job.ui.item.className = 'cmg-item cmg-failed';
      job.ui.badge.className = 'cmg-badge';
      job.ui.badge.textContent = reason || 'n/a';
    }
    if (job.token === gameToken && lineStates.length && lineStates[lineStates.length - 1] === job.stateEntry) {
      updateBoardBadge(false);
    }
  }

  function showToast(job, result) {
    if (!els || !els.toast) return;
    const catPill = el('span', { className: 'cmg-toast-cat' });
    setPillBadge(catPill, result.category, 'cmg-toast-cat');
    els.toast.textContent = '';
    els.toast.append(
      catPill,
      el('span', { className: 'cmg-toast-move', textContent: job.moveNoText + ' ' + job.san }),
      el('span', { className: 'cmg-toast-eval', textContent: result.evalText })
    );
    if (!result.isBest && result.bestSan) {
      els.toast.append(el('span', { className: 'cmg-toast-best', textContent: 'best ' + result.bestSan }));
    }
    if (result.isDraw) {
      const chip = el('span', { className: 'cmg-toast-result' });
      chip.appendChild(makeIconImg('draw', 'cmg-pill-icon'));
      chip.appendChild(document.createTextNode('Draw'));
      els.toast.append(chip);
    }
    els.toast.classList.add('cmg-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { if (els && els.toast) els.toast.classList.remove('cmg-show'); }, 4200);
  }

  async function gradeJob(job) {
    if (job.token !== gameToken) return;
    if (!state.enabled) { failItem(job, 'off'); return; }
    const ok = await ensureEngine();
    if (!ok) { failItem(job, 'no engine'); return; }
    if (job.token !== gameToken) return;

    setStatus('thinking...', 'thinking');
    try {
      const beforeEval = await getEval(job.beforeFen, 2, job.depth);
      const afterEval = await getEval(job.afterFen, 1, job.depth);
      const result = classifyMove(job, beforeEval, afterEval);
      if (job.stateEntry) { job.stateEntry.grade = result; job.stateEntry.pending = false; }
      if (job.token === gameToken) {
        updateItem(job, result);
        const latest = lineStates.length ? lineStates[lineStates.length - 1] : null;
        if (latest === job.stateEntry) {
          updateBoardBadge(true);
        } else if (latest && latest.grade) {
          updateBoardBadge(false);
        } else if (job.stateEntry && job.stateEntry.grade) {
          // This move finished after a newer move arrived (fast premove): show
          // its grade briefly so it is still visible, then let the newer one take over.
          showGradedBadgeTemporarily(job.stateEntry, true);
        } else {
          updateBoardBadge(false);
        }
      }
    } catch (err) {
      if (job.stateEntry) job.stateEntry.pending = false;
      failItem(job, 'eval failed');
    } finally {
      updateStatusIdle();
    }
  }

  function queueGrade(job) {
    if (!els) return;
    if (!state.enabled) return;
    job.ui = addItem(job);
    gradeChain = gradeChain
      .then(() => gradeJob(job))
      .catch((err) => {
        try { console.error('[MoveGrader]', err); } catch (e) { /* ignore */ }
        failItem(job, 'error');
      });
  }

  function makeDraggable(panel, handle) {
    let drag = null;
    handle.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest && e.target.closest('button, select, input, a')) return;
      const r = panel.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      panel.style.left = r.left + 'px';
      panel.style.top = r.top + 'px';
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      try { handle.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    handle.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const x = Math.min(Math.max(0, e.clientX - drag.dx), Math.max(0, window.innerWidth - 90));
      const y = Math.min(Math.max(0, e.clientY - drag.dy), Math.max(0, window.innerHeight - 40));
      panel.style.left = x + 'px';
      panel.style.top = y + 'px';
    });
    const end = () => { drag = null; };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }

  const CSS = `
#cmg-panel { position: fixed; right: 18px; bottom: 18px; width: 340px; max-width: calc(100vw - 24px); background: #262421; color: #e8e6e3; border: 1px solid #3d3a36; border-radius: 12px; box-shadow: 0 12px 32px rgba(0,0,0,.45); z-index: 2147483000; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; font-size: 13px; overflow: hidden; text-align: left; }
#cmg-header { display: flex; align-items: center; gap: 8px; padding: 10px 12px; background: #312e2b; cursor: move; user-select: none; border-bottom: 1px solid #3d3a36; }
#cmg-title { font-weight: 700; letter-spacing: .2px; color: #f3f1ee; }
#cmg-status { margin-left: auto; font-size: 11px; color: #9b9893; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 170px; }
#cmg-status.cmg-ready { color: #81b64c; }
#cmg-status.cmg-thinking { color: #f7c631; }
#cmg-status.cmg-error { color: #fa412d; }
#cmg-collapse { background: none; border: none; color: #bab6b0; font-size: 16px; line-height: 1; cursor: pointer; padding: 2px 7px; border-radius: 4px; }
#cmg-collapse:hover { background: #3d3a36; color: #fff; }
#cmg-body { display: flex; flex-direction: column; max-height: 46vh; }
#cmg-panel.cmg-collapsed #cmg-body { display: none; }
#cmg-controls { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-bottom: 1px solid #35322f; font-size: 12px; color: #c9c6c1; flex-wrap: wrap; }
#cmg-controls label { display: flex; align-items: center; gap: 5px; cursor: pointer; }
#cmg-controls select { background: #1f1e1c; color: #e8e6e3; border: 1px solid #45423e; border-radius: 6px; padding: 2px 6px; font-size: 12px; }
#cmg-controls input[type=checkbox] { accent-color: #81b64c; }
#cmg-clear { margin-left: auto; background: #35322f; color: #d7d4cf; border: 1px solid #45423e; border-radius: 6px; padding: 3px 9px; font-size: 11px; cursor: pointer; }
#cmg-clear:hover { background: #45423e; }
#cmg-list { overflow-y: auto; padding: 6px 8px; display: flex; flex-direction: column; gap: 4px; min-height: 52px; }
#cmg-empty { color: #8b8781; font-size: 12px; padding: 10px 6px; text-align: center; }
.cmg-item { display: flex; align-items: center; gap: 7px; padding: 5px 8px; background: #2c2a27; border-radius: 7px; border-left: 3px solid #555; font-size: 12.5px; }
.cmg-item.cmg-pending { opacity: .65; }
.cmg-moveno { color: #96928c; min-width: 34px; font-variant-numeric: tabular-nums; }
.cmg-san { font-weight: 700; color: #f1efec; min-width: 46px; }
.cmg-badge { display: inline-flex; align-items: center; gap: 4px; font-weight: 700; font-size: 11px; padding: 1px 7px 1px 4px; border-radius: 999px; color: #fff; background: #555; white-space: nowrap; }
.cmg-pill-icon { width: 15px; height: 15px; border-radius: 50%; display: block; flex: 0 0 auto; }
.cmg-eval { margin-left: auto; font-variant-numeric: tabular-nums; color: #c9c6c1; font-size: 11.5px; }
.cmg-best { color: #8fb4d8; font-size: 11px; white-space: nowrap; }
.cmg-item.cmg-brilliant { border-left-color: #26c2a3; }
.cmg-item.cmg-great { border-left-color: #749bbf; }
.cmg-item.cmg-tricky { border-left-color: #1bada6; }
.cmg-item.cmg-best { border-left-color: #96bc4b; }
.cmg-item.cmg-excellent { border-left-color: #81b64c; }
.cmg-item.cmg-good { border-left-color: #96af8b; }
.cmg-item.cmg-book { border-left-color: #a88865; }
.cmg-item.cmg-forced { border-left-color: #96af8b; }
.cmg-item.cmg-inaccuracy { border-left-color: #f7c631; }
.cmg-item.cmg-mistake { border-left-color: #e58f2a; }
.cmg-item.cmg-miss { border-left-color: #ca3431; }
.cmg-item.cmg-blunder { border-left-color: #ca3431; }
.cmg-item.cmg-checkmate { border-left-color: #ec6250; }
.cmg-item.cmg-draw { border-left-color: #4a4642; }
.cmg-item.cmg-failed { border-left-color: #777; }
.cmg-badge-brilliant { background: #26c2a3; }
.cmg-badge-great { background: #749bbf; }
.cmg-badge-tricky { background: #1bada6; }
.cmg-badge-best { background: #96bc4b; }
.cmg-badge-excellent { background: #81b64c; }
.cmg-badge-good { background: #96af8b; }
.cmg-badge-book { background: #a88865; }
.cmg-badge-forced { background: #96af8b; }
.cmg-badge-inaccuracy { background: #f7c631; color: #1f1e1c; }
.cmg-badge-mistake { background: #e58f2a; }
.cmg-badge-miss { background: #ca3431; }
.cmg-badge-blunder { background: #ca3431; }
.cmg-badge-checkmate { background: #ec6250; }
.cmg-badge-draw { background: #4a4642; }

/* Best-move arrow (shown while a graded badge is on screen). */
#cmg-best-arrow { position: fixed; left: 0; top: 0; width: 100vw; height: 100vh; z-index: 2147482985; pointer-events: none; overflow: visible; display: none; }
#cmg-best-arrow.cmg-arrow-visible { display: block; }
#cmg-best-arrow path { fill: #15781b; fill-opacity: .84; stroke: #15781b; stroke-opacity: .84; stroke-width: 4; stroke-linejoin: round; }

/* Review-style board badge: circle icon + optional name pill. No square fills. */
#cmg-badge { position: fixed; left: 0; top: 0; display: none; z-index: 2147482990; pointer-events: none; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; }
#cmg-badge.cmg-badge-visible { display: block; }
#cmg-badge-icon { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; border-radius: 50%; overflow: hidden; background: #6f9f45; color: #fff; box-shadow: 0 2px 6px rgba(0,0,0,.55), 0 0 0 2px rgba(255,255,255,.92); box-sizing: border-box; }
#cmg-badge-icon img.cmg-badge-img { width: 100%; height: 100%; display: block; object-fit: contain; pointer-events: none; }
#cmg-badge-icon svg { width: 74%; height: 74%; display: block; }
#cmg-badge.cmg-badge-pop #cmg-badge-icon { animation: cmg-pop .38s cubic-bezier(.2, 1.6, .4, 1); }
@keyframes cmg-pop { 0% { transform: scale(.2); opacity: 0; } 65% { transform: scale(1.18); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
#cmg-badge-label { position: absolute; left: 50%; top: 100%; margin-top: 5px; transform: translateX(-50%); padding: 2px 8px; border-radius: 999px; background: #555; color: #fff; font-size: 11px; font-weight: 700; white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,.5); opacity: 0; transition: opacity .25s ease; }
#cmg-badge-label.cmg-label-show { opacity: 1; }

#cmg-toast { position: fixed; top: 84px; left: 50%; transform: translate(-50%, -14px); display: flex; align-items: center; gap: 10px; padding: 10px 16px; border-radius: 12px; background: rgba(38,36,33,.95); border: 1px solid #3d3a36; box-shadow: 0 10px 28px rgba(0,0,0,.5); z-index: 2147483001; opacity: 0; pointer-events: none; transition: opacity .18s ease, transform .18s ease; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #f3f1ee; white-space: nowrap; }
#cmg-toast.cmg-show { opacity: 1; transform: translate(-50%, 0); }
#cmg-toast .cmg-toast-cat { display: inline-flex; align-items: center; gap: 5px; font-weight: 800; font-size: 15px; padding: 3px 10px 3px 5px; border-radius: 999px; color: #fff; background: #555; }
#cmg-toast .cmg-toast-cat .cmg-pill-icon { width: 18px; height: 18px; }
#cmg-toast .cmg-toast-move { font-weight: 700; font-size: 14px; }
#cmg-toast .cmg-toast-eval { color: #c9c6c1; font-size: 12px; }
#cmg-toast .cmg-toast-best { color: #8fb4d8; font-size: 12px; }
#cmg-toast .cmg-toast-result { display: inline-flex; align-items: center; gap: 4px; font-weight: 700; font-size: 12px; color: #f3f1ee; }
`;

  function createUI() {
    const status = el('span', { id: 'cmg-status', className: 'cmg-status', textContent: 'starting...' });
    const collapse = el('button', { id: 'cmg-collapse', type: 'button', title: 'Collapse', textContent: '-' });
    const header = el('div', { id: 'cmg-header' }, [
      el('span', { id: 'cmg-title', title: 'Chess.com Move Grader', textContent: 'Move Grader v1.4.3' }),
      status,
      collapse
    ]);

    const depthSel = el('select', { id: 'cmg-depth', title: 'Stockfish search depth' });
    for (const d of [10, 12, 14, 16, 18]) {
      const o = el('option', { value: String(d), textContent: String(d) });
      if (d === 14) o.selected = true;
      depthSel.appendChild(o);
    }
    const enabledCb = el('input', { type: 'checkbox', id: 'cmg-enabled' });
    enabledCb.checked = true;
    const showBestCb = el('input', { type: 'checkbox', id: 'cmg-showbest' });
    showBestCb.checked = true;
    const clearBtn = el('button', { id: 'cmg-clear', type: 'button', textContent: 'Clear' });
    const controls = el('div', { id: 'cmg-controls' }, [
      el('label', null, [document.createTextNode('Depth '), depthSel]),
      el('label', null, [enabledCb, document.createTextNode('Grade moves')]),
      el('label', { title: 'Draw an arrow showing the best move for the player to move' }, [showBestCb, document.createTextNode('Show best')]),
      clearBtn
    ]);
    const list = el('div', { id: 'cmg-list' });
    const body = el('div', { id: 'cmg-body' }, [controls, list]);
    const panel = el('div', { id: 'cmg-panel' }, [header, body]);
    const toast = el('div', { id: 'cmg-toast' });

    const badgeIcon = el('div', { id: 'cmg-badge-icon' });
    const badgeLabel = el('div', { id: 'cmg-badge-label' });
    const badge = el('div', { id: 'cmg-badge' }, [badgeIcon, badgeLabel]);

    const arrowPathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    arrow.setAttribute('id', 'cmg-best-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.appendChild(arrowPathEl);

    document.body.append(panel, toast, badge, arrow);

    collapse.addEventListener('click', () => {
      panel.classList.toggle('cmg-collapsed');
      collapse.textContent = panel.classList.contains('cmg-collapsed') ? '+' : '-';
    });
    depthSel.addEventListener('change', () => {
      state.depth = parseInt(depthSel.value, 10) || 14;
      updateStatusIdle();
    });
    enabledCb.addEventListener('change', () => { state.enabled = enabledCb.checked; });
    showBestCb.addEventListener('change', () => { state.showBest = showBestCb.checked; refreshBestArrow(); });
    clearBtn.addEventListener('click', clearGrades);
    panel.addEventListener('keydown', (e) => e.stopPropagation());
    panel.addEventListener('keyup', (e) => e.stopPropagation());
    panel.addEventListener('keypress', (e) => e.stopPropagation());
    makeDraggable(panel, header);

    els = {
      panel, header, status, collapse, depthSel, enabledCb, showBestCb, clearBtn, list, toast,
      badge, badgeIcon, badgeLabel, arrow, arrowPath: arrowPathEl
    };
    ensureEmpty();
  }

  // ---------------------------------------------------------- board tracker

  // observed squares use chess.com's square-<file><rank>, 1=a .. 8=h, rank 1..8.
  function readPlacement() {
    const board = pickBoard();
    if (!board) return null;

    let pieceEls;
    try { pieceEls = board.querySelectorAll('.piece'); } catch (e) { return null; }
    if (!pieceEls || pieceEls.length === 0) return null;

    const grid = [];
    for (let r = 0; r < 8; r++) grid.push(['', '', '', '', '', '', '', '']);

    let count = 0;
    for (const elp of pieceEls) {
      const cls = typeof elp.className === 'string' ? elp.className : '';
      const sqMatch = /(?:^|\s)square-(\d)(\d)(?:\s|$)/.exec(cls);
      if (!sqMatch) continue;
      const file = parseInt(sqMatch[1], 10) - 1;
      const rank = parseInt(sqMatch[2], 10) - 1;
      if (file < 0 || file > 7 || rank < 0 || rank > 7) continue;

      let code = '';
      for (const part of cls.split(/\s+/)) {
        const pm = /^([wb])([pnbrqk])$/.exec(part);
        if (pm) { code = pm[1] === 'w' ? pm[2].toUpperCase() : pm[2]; break; }
      }
      if (!code) continue;
      grid[rank][file] = code;
      count++;
    }
    if (count === 0) return null;

    let out = '';
    for (let r = 7; r >= 0; r--) {
      let empty = 0;
      for (let f = 0; f < 8; f++) {
        const c = grid[r][f];
        if (!c) { empty++; continue; }
        if (empty > 0) { out += empty; empty = 0; }
        out += c;
      }
      if (empty > 0) out += empty;
      if (r > 0) out += '/';
    }
    return out;
  }

  function castlingFromPlacement(pl) {
    const rows = pl.split('/');
    if (rows.length !== 8) return '-';
    const grid = rows.map((row) => {
      const arr = [];
      for (const ch of row) {
        if (ch >= '1' && ch <= '8') { for (let i = 0; i < parseInt(ch, 10); i++) arr.push(''); }
        else arr.push(ch);
      }
      return arr;
    });
    const at = (rank, file) => {
      const row = grid[8 - rank];
      return row && row[file] ? row[file] : '';
    };
    let rights = '';
    if (at(1, 4) === 'K') {
      if (at(1, 7) === 'R') rights += 'K';
      if (at(1, 0) === 'R') rights += 'Q';
    }
    if (at(8, 4) === 'k') {
      if (at(8, 7) === 'r') rights += 'k';
      if (at(8, 0) === 'r') rights += 'q';
    }
    return rights || '-';
  }

  function findStep(chess, targetPlacement) {
    const baseFen = chess.fen();
    const basePlacement = placementOf(chess);
    let moves;
    try { moves = chess.moves({ verbose: true }); } catch (e) { return null; }
    for (const m of moves) {
      const nxt = new ChessCtor();
      try {
        nxt.load(baseFen);
        const applied = nxt.move({ from: m.from, to: m.to, promotion: m.promotion });
        if (applied && placementOf(nxt) === targetPlacement) {
          return { beforeFen: baseFen, beforePlacement: basePlacement, move: applied, afterChess: nxt };
        }
      } catch (e) { /* skip broken line */ }
    }
    return null;
  }

  function findPath2(startChess, targetPlacement) {
    const startFen = startChess.fen();
    const startPlacement = placementOf(startChess);
    let firstMoves;
    try { firstMoves = startChess.moves({ verbose: true }); } catch (e) { return null; }

    for (const m1 of firstMoves) {
      const c1 = new ChessCtor();
      try { c1.load(startFen); } catch (e) { continue; }
      const r1 = c1.move({ from: m1.from, to: m1.to, promotion: m1.promotion });
      if (!r1) continue;
      const p1 = placementOf(c1);
      if (p1 === targetPlacement) {
        return [{ beforeFen: startFen, beforePlacement: startPlacement, move: r1, afterChess: c1 }];
      }

      const fen1 = c1.fen();
      let secondMoves;
      try { secondMoves = c1.moves({ verbose: true }); } catch (e) { continue; }
      for (const m2 of secondMoves) {
        const c2 = new ChessCtor();
        try { c2.load(fen1); } catch (e) { continue; }
        const r2 = c2.move({ from: m2.from, to: m2.to, promotion: m2.promotion });
        if (r2 && placementOf(c2) === targetPlacement) {
          return [
            { beforeFen: startFen, beforePlacement: startPlacement, move: r1, afterChess: c1 },
            { beforeFen: fen1, beforePlacement: p1, move: r2, afterChess: c2 }
          ];
        }
      }
    }
    return null;
  }

  function inferStep(fromPlacement, toPlacement) {
    const castle = castlingFromPlacement(fromPlacement);
    const epCandidates = ['-'];
    for (const f of 'abcdefgh') { epCandidates.push(f + '6'); epCandidates.push(f + '3'); }

    for (const turn of ['w', 'b']) {
      for (const ep of epCandidates) {
        const fen = fromPlacement + ' ' + turn + ' ' + castle + ' ' + ep + ' 0 1';
        const c = chessFromFen(fen);
        if (!c) continue;
        const step = findStep(c, toPlacement);
        if (step) { step.beforeChess = c; return step; }
      }
    }
    return null;
  }

  let gameToken = 0;
  let pos = null;
  let lineStates = [];
  let baselinePlacement = null;
  let appliedPlacement = null;

  let lastRead = null;
  let lastChangeAt = 0;
  let pending = null;
  let pendingSince = 0;

  function resetBaseline(pl) {
    gameToken++;
    pos = null;
    lineStates = [];
    baselinePlacement = pl;
    appliedPlacement = pl;

    if (pl === START_PLACEMENT) {
      try {
        const c = new ChessCtor();
        pos = c;
        baselinePlacement = null;
        lineStates = [{ fen: c.fen(), placement: START_PLACEMENT }];
      } catch (e) { /* ignore */ }
    }
    clearGrades();
    // Show the best move for the side to move (White) from the start.
    if (lineStates.length) requestBestForEntry(lineStates[0]);
  }

  function formatMoveNoText(ply, color) {
    const num = Math.max(1, Math.ceil(ply / 2));
    return num + (color === 'b' ? '...' : '.');
  }

  function applyStep(step) {
    const afterFen = step.afterChess.fen();
    const afterPlacement = placementOf(step.afterChess);

    pos = step.afterChess;
    appliedPlacement = afterPlacement;
    const stateEntry = {
      fen: afterFen,
      placement: afterPlacement,
      moveTo: step.move.to,
      pending: !!state.enabled,
      grade: null
    };
    const prevEntry = lineStates.length ? lineStates[lineStates.length - 1] : null;
    lineStates.push(stateEntry);
    // No scanning badge: keep the previous graded badge for 500 ms so an
    // opponent's instant reply/premove does not wipe it before it is seen.
    if (prevEntry && prevEntry.grade) showGradedBadgeTemporarily(prevEntry, false);
    else hideBadge();
    // With grading disabled the entry has no grade job, so ask the engine for
    // the best move of this new position directly (the arrow).
    if (!state.enabled) requestBestForEntry(stateEntry);

    let materialBefore = 0, materialAfter = 0, legalCount = 0;
    try {
      const b = chessFromFen(step.beforeFen);
      if (b) {
        materialBefore = materialFor(b, step.move.color);
        legalCount = b.moves().length;
      }
      materialAfter = materialFor(step.afterChess, step.move.color);
    } catch (e) { /* material is optional */ }

    let checkmate = false, isDraw = false;
    try {
      checkmate = step.afterChess.in_checkmate();
      isDraw = !checkmate && step.afterChess.in_draw();
    } catch (e) { /* flags are optional */ }

    const ply = Math.max(1, lineStates.length - 1);
    const job = {
      token: gameToken,
      beforeFen: step.beforeFen,
      afterFen,
      san: step.move.san,
      color: step.move.color,
      moveUci: uciOfMove(step.move),
      materialBefore,
      materialAfter,
      onlyMove: legalCount === 1,
      checkmate,
      draw: isDraw,
      depth: state.depth,
      moveNoText: formatMoveNoText(ply, step.move.color),
      stateEntry
    };
    queueGrade(job);
  }

  function tryQuick(target) {
    if (lineStates.length) {
      const idx = lineStates.findIndex((s) => s.placement === target);
      if (idx >= 0) {
        lineStates = lineStates.slice(0, idx + 1);
        pos = chessFromFen(lineStates[idx].fen);
        appliedPlacement = target;
        cancelBadgeHold();
        updateBoardBadge(false);
        return true;
      }
    }
    if (pos) {
      const step = findStep(pos, target);
      if (step) { applyStep(step); return true; }
    }
    return false;
  }

  function trySlow(target) {
    if (pos) {
      const path = findPath2(pos, target);
      if (path) { for (const step of path) applyStep(step); return true; }
    } else if (baselinePlacement && baselinePlacement !== target) {
      const step = inferStep(baselinePlacement, target);
      if (step) {
        gameToken++;
        clearGrades();
        lineStates = [{ fen: step.beforeFen, placement: baselinePlacement }];
        baselinePlacement = null;
        applyStep(step);
        return true;
      }
    }
    return false;
  }

  function boardTick() {
    const p = readPlacement();
    if (!p) return;
    updateBoardBadge(false);
    refreshBestArrow();
    const now = performance.now();

    if (p !== lastRead) {
      lastRead = p;
      lastChangeAt = now;
      pending = p;
      pendingSince = now;
    }
    if (!pending) return;

    if (appliedPlacement === null) {
      resetBaseline(pending);
      pending = null;
      return;
    }
    if (pending === appliedPlacement) { pending = null; return; }

    if (tryQuick(pending)) { pending = null; return; }

    if (now - lastChangeAt < 200) return;
    if (trySlow(pending)) { pending = null; return; }
    if (now - pendingSince >= 900) { resetBaseline(pending); pending = null; }
  }

  // ------------------------------------------------------------------- boot

  function boot() {
    if (els) return;
    addCss(CSS);
    createUI();

    engine.onStatus = (text, cls) => setStatus(text, cls);
    updateStatusIdle();

    setInterval(boardTick, 80);
    ensureEngine();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
