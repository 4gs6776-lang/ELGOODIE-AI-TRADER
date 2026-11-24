"""portfolio — Holdings, cash, PnL, and exposure aggregation.

Tracks demo/paper positions and cash across instruments. All monetary values use
decimal-safe representations (never binary floats for money). No balances are
fabricated; empty state is reported as empty.
"""
