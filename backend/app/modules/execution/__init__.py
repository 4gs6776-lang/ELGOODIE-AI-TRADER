"""execution — Order routing and the demo/paper execution engine.

Translates approved signal intent into orders. Live execution is gated behind
the hard `ENABLE_LIVE_EXECUTION` safeguard, which is False in Phase 1: only
paper/demo fills are produced, and even those require a later-phase engine that
is not implemented here. No orders are routed to any broker or exchange.
"""
