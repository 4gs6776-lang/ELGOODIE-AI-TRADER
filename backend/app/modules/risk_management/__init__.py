"""risk_management — Pre-trade and portfolio risk controls.

Position sizing, exposure limits, max-drawdown gates, and per-strategy risk
budgets. Every signal intent passes a risk gate before reaching execution.
Risk limits are enforced even in demo mode so behavior is consistent with live.
"""
