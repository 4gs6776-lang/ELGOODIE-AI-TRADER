"""strategies — Strategy definitions and parameter management.

Composable, parameterized rules that consume analysis output and emit signal
intent. Strategies are backtestable and never execute orders directly — intent
flows through risk_management and execution.
"""
