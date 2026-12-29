// ==UserScript==
// @name         Chess.com Move Grader (Stockfish)
// @namespace    chesscom-move-grader
// @version      1.4.4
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

  // Opening book positions (lichess-org/chess-openings, CC0): rows of
  // "placement side castling<TAB>uci moves". Gzipped + base64; decoded once
  // on demand with DecompressionStream. inBookMove() is the lookup.
  const BOOK_GZ_B64 =
    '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';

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

  // Lazily decodes BOOK_GZ_B64 into Map<positionKey, string[]> once.
  let bookMapPromise = null;
  function loadBook() {
    if (bookMapPromise) return bookMapPromise;
    bookMapPromise = (async () => {
      const map = new Map();
      try {
        if (typeof DecompressionStream === 'undefined' || typeof atob === 'undefined') return map;
        const bin = atob(BOOK_GZ_B64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
        const text = await new Response(stream).text();
        for (const row of text.split('\n')) {
          const tab = row.indexOf('\t');
          if (tab <= 0) continue;
          map.set(row.slice(0, tab), row.slice(tab + 1).split(' '));
        }
      } catch (e) { /* book is optional: fall back to normal grading */ }
      return map;
    })();
    return bookMapPromise;
  }

  // placement + side + castling only; ep square and clocks must not matter.
  function bookKeyOfFen(fen) {
    return String(fen || '').trim().split(/\s+/).slice(0, 3).join(' ');
  }

  function classifyMove(job, beforeEval, afterEval, book) {
    const before0 = beforeEval.lines[0];
    const before1 = beforeEval.lines[1];
    const after0 = afterEval.lines[0];
    if (!before0 || !after0) throw new Error('engine returned no lines');

    const playedUci = (job.moveUci || '').toLowerCase();
    const bookMoves = book ? book.get(bookKeyOfFen(job.beforeFen)) : null;
    const inBook = !!(bookMoves && playedUci && bookMoves.indexOf(playedUci) >= 0);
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
    else if (inBook) category = 'Book';
    else if (job.onlyMove) category = 'Forced';
    else if ((category === 'Good' || category === 'Inaccuracy') && sacrifice && afterW >= 45) {
      // Chess.com "Tricky": a good/inaccurate move that is a real sacrifice
      // and still leaves the mover in a playable position.
      category = 'Tricky';
    }

    let bestSan = '';
    if (!isBest && !inBook && bestUci) bestSan = uciToSan(job.beforeFen, bestUci);

    // Best move for the side to move in the position AFTER the played move
    // (i.e. what the next player should play). Used for the board arrow.
    const nextBestUci = String(afterEval.bestMove || (after0.pv && after0.pv[0]) || '').toLowerCase();

    return {
      category,
      isBook: inBook,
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
    if (!result.isBest && !result.isBook && result.bestSan) {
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
      const book = await loadBook();
      if (job.token !== gameToken) return;
      const beforeEval = await getEval(job.beforeFen, 2, job.depth);
      const afterEval = await getEval(job.afterFen, 1, job.depth);
      const result = classifyMove(job, beforeEval, afterEval, book);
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
      el('span', { id: 'cmg-title', title: 'Chess.com Move Grader', textContent: 'Move Grader v1.4.4' }),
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
