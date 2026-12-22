/**
 * Trade Journal — user-created trade log with CRUD, filters and stats.
 *
 * Data is USER data (source:"user") stored locally in this build; the backend
 * will persist it per user with RLS isolation (app.journal_entries). Nothing
 * here is auto-filled with fabricated performance — every entry is authored
 * by the user. "Log from position" pre-fills from a closed paper position's
 * order record, clearly marked as paper.
 */

import { useMemo, useState } from "react";
import { Panel, PageHeader, StatCard } from "@/components/ui/Panel";
import { Badge, DirectionBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/States";
import DataTable, { type Column } from "@/components/ui/DataTable";
import Button from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import {
  Field,
  TextInput,
  NumberInput,
  Select,
  Textarea,
  StarRating,
} from "@/components/ui/Fields";
import { useToast } from "@/components/ui/Toasts";
import {
  useJournal,
  saveJournalEntry,
  deleteJournalEntry,
  newJournalId,
} from "@/stores";
import type { JournalEntry, JournalOutcome } from "@/types";
import { fmtMoney, toneClass, fmtDateTime, timeAgo } from "@/utils/format";

const EMPTY_FORM = {
  instrument: "",
  direction: "long" as "long" | "short",
  entryPrice: "" as number | "",
  exitPrice: "" as number | "",
  size: "" as number | "",
  openedAt: new Date().toISOString().slice(0, 10),
  closedAt: "",
  outcome: "open" as JournalOutcome,
  pnl: "" as number | "",
  rMultiple: "" as number | "",
  rating: 3,
  tags: "",
  setup: "",
  notes: "",
  mistakes: "",
};

export default function TradeJournal() {
  const { toast } = useToast();
  const entries = useJournal();
  const [editing, setEditing] = useState<JournalEntry | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<JournalEntry | null>(null);
  const [query, setQuery] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState<"all" | JournalOutcome>("all");

  const filtered = useMemo(() => {
    let list = entries;
    if (outcomeFilter !== "all") list = list.filter((e) => e.outcome === outcomeFilter);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (e) =>
          e.instrument.toLowerCase().includes(q) ||
          e.setup.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return list;
  }, [entries, query, outcomeFilter]);

  const stats = useMemo(() => {
    const closed = entries.filter((e) => e.outcome === "win" || e.outcome === "loss" || e.outcome === "breakeven");
    const wins = closed.filter((e) => e.outcome === "win");
    const pnlSum = closed.reduce((a, e) => a + (e.pnl ?? 0), 0);
    const rAvg = closed.length
      ? closed.filter((e) => e.rMultiple !== undefined).reduce((a, e) => a + (e.rMultiple ?? 0), 0) /
        Math.max(1, closed.filter((e) => e.rMultiple !== undefined).length)
      : null;
    return {
      total: entries.length,
      open: entries.filter((e) => e.outcome === "open").length,
      closed: closed.length,
      winRate: closed.length ? (wins.length / closed.length) * 100 : null,
      netPnl: pnlSum,
      avgRating: entries.length ? entries.reduce((a, e) => a + e.rating, 0) / entries.length : null,
      avgR: rAvg,
    };
  }, [entries]);

  function openNew() {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(e: JournalEntry) {
    setEditing(e);
    setForm({
      instrument: e.instrument,
      direction: e.direction,
      entryPrice: e.entryPrice,
      exitPrice: e.exitPrice ?? "",
      size: e.size,
      openedAt: e.openedAt.slice(0, 10),
      closedAt: e.closedAt?.slice(0, 10) ?? "",
      outcome: e.outcome,
      pnl: e.pnl ?? "",
      rMultiple: e.rMultiple ?? "",
      rating: e.rating,
      tags: e.tags.join(", "),
      setup: e.setup,
      notes: e.notes,
      mistakes: e.mistakes ?? "",
    });
    setFormError(null);
    setFormOpen(true);
  }

  function submit() {
    if (!form.instrument.trim()) {
      setFormError("Instrument is required (e.g. BTC/USD).");
      return;
    }
    if (form.entryPrice === "" || form.entryPrice <= 0) {
      setFormError("Entry price must be greater than zero.");
      return;
    }
    if (form.size === "" || form.size <= 0) {
      setFormError("Size must be greater than zero.");
      return;
    }
    const pnlNum = form.pnl === "" ? 0 : form.pnl;
    // Outcome is explicit; if left "open" but an exit price was entered, derive it.
    const outcome: JournalOutcome =
      form.outcome !== "open"
        ? form.outcome
        : form.exitPrice !== ""
          ? pnlNum > 0
            ? "win"
            : pnlNum < 0
              ? "loss"
              : "breakeven"
          : "open";
    const entry: JournalEntry = {
      id: editing?.id ?? newJournalId(),
      instrument: form.instrument.trim().toUpperCase(),
      direction: form.direction,
      entryPrice: form.entryPrice,
      exitPrice: form.exitPrice === "" ? undefined : form.exitPrice,
      size: form.size,
      openedAt: new Date(`${form.openedAt}T00:00:00Z`).toISOString(),
      closedAt: form.closedAt ? new Date(`${form.closedAt}T00:00:00Z`).toISOString() : undefined,
      outcome,
      pnl: form.pnl === "" ? undefined : form.pnl,
      rMultiple: form.rMultiple === "" ? undefined : form.rMultiple,
      rating: form.rating,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      setup: form.setup.trim(),
      notes: form.notes.trim(),
      mistakes: form.mistakes.trim() || undefined,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      source: "user",
    };
    saveJournalEntry(entry);
    setFormOpen(false);
    toast(editing ? "Journal entry updated." : "Journal entry saved.", "success");
  }

  const columns: Column<JournalEntry>[] = [
    {
      key: "inst",
      header: "Trade",
      sortable: true,
      sortValue: (e) => e.instrument,
      render: (e) => (
        <div className="toolbar" style={{ gap: 8 }}>
          <DirectionBadge direction={e.direction} />
          <span className="mono" style={{ fontWeight: 600 }}>{e.instrument}</span>
        </div>
      ),
    },
    {
      key: "outcome",
      header: "Outcome",
      sortable: true,
      sortValue: (e) => e.outcome,
      render: (e) => (
        <Badge tone={e.outcome === "win" ? "ok" : e.outcome === "loss" ? "danger" : e.outcome === "open" ? "info" : "muted"}>
          {e.outcome.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: "pnl",
      header: "P&L",
      align: "right",
      sortable: true,
      sortValue: (e) => e.pnl ?? 0,
      render: (e) =>
        e.pnl !== undefined ? (
          <span className={`mono ${toneClass(e.pnl)}`}>{fmtMoney(e.pnl)}</span>
        ) : (
          <span className="muted">—</span>
        ),
    },
    {
      key: "r",
      header: "R",
      align: "right",
      sortable: true,
      sortValue: (e) => e.rMultiple ?? 0,
      hideMobile: true,
      render: (e) =>
        e.rMultiple !== undefined ? (
          <span className={`mono ${toneClass(e.rMultiple)}`}>{e.rMultiple.toFixed(2)}R</span>
        ) : (
          <span className="muted">—</span>
        ),
    },
    {
      key: "rating",
      header: "Execution",
      align: "right",
      hideMobile: true,
      render: (e) => <StarRating value={e.rating} readOnly />,
    },
    {
      key: "setup",
      header: "Setup",
      hideMobile: true,
      render: (e) => <span className="muted">{e.setup || "—"}</span>,
    },
    {
      key: "opened",
      header: "Opened",
      align: "right",
      sortable: true,
      sortValue: (e) => e.openedAt,
      render: (e) => <span className="muted" title={fmtDateTime(e.openedAt)}>{timeAgo(e.openedAt)}</span>,
    },
    {
      key: "act",
      header: "",
      align: "right",
      render: (e) => (
        <div className="row-actions">
          <Button size="sm" variant="ghost" icon="edit" onClick={() => openEdit(e)}>Edit</Button>
          <Button size="sm" variant="ghost" icon="trash" onClick={() => setDeleting(e)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Trade Journal"
        subtitle="Your trade log — created by you, stored per user by the backend"
        actions={
          <Button variant="primary" icon="plus" onClick={openNew}>
            New entry
          </Button>
        }
      />

      <div className="grid-4 stat-grid">
        <StatCard label="Entries" value={stats.total} mono={false} deltaLabel={`${stats.open} open`} />
        <StatCard
          label="Win rate (closed)"
          value={stats.winRate !== null ? `${stats.winRate.toFixed(0)}%` : "—"}
          mono={false}
        />
        <StatCard
          label="Net P&L (logged)"
          value={fmtMoney(stats.netPnl)}
          delta={stats.netPnl}
          deltaLabel="user-entered values"
        />
        <StatCard
          label="Avg execution rating"
          value={stats.avgRating !== null ? `${stats.avgRating.toFixed(1)}/5` : "—"}
          mono={false}
        />
      </div>

      <Panel
        title="Journal entries"
        dense
        actions={
          <div className="toolbar">
            <TextInput value={query} onChange={setQuery} placeholder="Search instrument / setup / tag…" />
            <Select
              value={outcomeFilter}
              onChange={setOutcomeFilter}
              options={[
                { value: "all", label: "All outcomes" },
                { value: "open", label: "Open" },
                { value: "win", label: "Wins" },
                { value: "loss", label: "Losses" },
                { value: "breakeven", label: "Breakeven" },
              ]}
            />
          </div>
        }
      >
        {filtered.length === 0 ? (
          <EmptyState
            icon="journal"
            title={entries.length === 0 ? "No journal entries yet" : "No entries match"}
            body={
              entries.length === 0
                ? "Log your paper trades — setups, execution quality and lessons. This is user data, never auto-filled."
                : "Adjust the search or outcome filter."
            }
            action={
              entries.length === 0 ? (
                <Button variant="primary" icon="plus" onClick={openNew}>Log first trade</Button>
              ) : undefined
            }
          />
        ) : (
          <DataTable columns={columns} rows={filtered} rowKey={(e) => e.id} pageSize={10} initialSort={{ key: "opened", dir: "desc" }} />
        )}
      </Panel>

      <Panel title="How journaling maps to the backend" dense className="panel-info">
        <div className="kv-list">
          <div className="kv"><span>Storage (demo)</span><span>Browser localStorage — YOUR data, private to this device</span></div>
          <div className="kv"><span>Storage (backend)</span><span>app.journal_entries — per-user rows with RLS isolation</span></div>
          <div className="kv"><span>Endpoints</span><span>GET/POST/PUT/DELETE /api/v1/journal (owner-scoped)</span></div>
          <div className="kv"><span>Honesty rule</span><span>Entries are authored by the user; the app never fabricates performance.</span></div>
        </div>
      </Panel>

      {formOpen ? (
        <Modal
          title={editing ? `Edit entry — ${editing.instrument}` : "New journal entry"}
          onClose={() => setFormOpen(false)}
          width={640}
          footer={
            <>
              <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
              <Button variant="primary" onClick={submit}>{editing ? "Save changes" : "Save entry"}</Button>
            </>
          }
        >
          <div className="form-grid form-grid-2">
            <Field label="Instrument">
              <TextInput value={form.instrument} onChange={(v) => setForm((f) => ({ ...f, instrument: v }))} placeholder="BTC/USD" autoFocus />
            </Field>
            <Field label="Direction">
              <Select
                value={form.direction}
                onChange={(v) => setForm((f) => ({ ...f, direction: v }))}
                options={[
                  { value: "long", label: "Long" },
                  { value: "short", label: "Short" },
                ]}
              />
            </Field>
            <Field label="Entry price">
              <NumberInput value={form.entryPrice} onChange={(v) => setForm((f) => ({ ...f, entryPrice: v }))} min={0} step={0.00001} />
            </Field>
            <Field label="Exit price">
              <NumberInput value={form.exitPrice} onChange={(v) => setForm((f) => ({ ...f, exitPrice: v }))} min={0} step={0.00001} />
            </Field>
            <Field label="Size">
              <NumberInput value={form.size} onChange={(v) => setForm((f) => ({ ...f, size: v }))} min={0} step={0.01} />
            </Field>
            <Field label="Outcome">
              <Select
                value={form.outcome}
                onChange={(v) => setForm((f) => ({ ...f, outcome: v }))}
                options={[
                  { value: "open", label: "Open" },
                  { value: "win", label: "Win" },
                  { value: "loss", label: "Loss" },
                  { value: "breakeven", label: "Breakeven" },
                ]}
              />
            </Field>
            <Field label="P&L (account currency)">
              <NumberInput value={form.pnl} onChange={(v) => setForm((f) => ({ ...f, pnl: v }))} step={1} />
            </Field>
            <Field label="R multiple" hint="Reward relative to initial risk (2 = 2R winner).">
              <NumberInput value={form.rMultiple} onChange={(v) => setForm((f) => ({ ...f, rMultiple: v }))} step={0.1} />
            </Field>
            <Field label="Opened (UTC date)">
              <TextInput type="date" value={form.openedAt} onChange={(v) => setForm((f) => ({ ...f, openedAt: v }))} />
            </Field>
            <Field label="Closed (UTC date)">
              <TextInput type="date" value={form.closedAt} onChange={(v) => setForm((f) => ({ ...f, closedAt: v }))} />
            </Field>
          </div>
          <Field label={`Execution rating — ${form.rating}/5`} hint="How well did you follow your plan?">
            <StarRating value={form.rating} onChange={(v) => setForm((f) => ({ ...f, rating: v }))} />
          </Field>
          <Field label="Setup">
            <TextInput value={form.setup} onChange={(v) => setForm((f) => ({ ...f, setup: v }))} placeholder="e.g. 1h breakout, London session" />
          </Field>
          <Field label="Tags (comma-separated)">
            <TextInput value={form.tags} onChange={(v) => setForm((f) => ({ ...f, tags: v }))} placeholder="breakout, crypto, news" />
          </Field>
          <Field label="Notes">
            <Textarea value={form.notes} onChange={(v) => setForm((f) => ({ ...f, notes: v }))} rows={3} placeholder="What did you see? What did you do?" />
          </Field>
          <Field label="Mistakes / lessons">
            <Textarea value={form.mistakes} onChange={(v) => setForm((f) => ({ ...f, mistakes: v }))} rows={2} placeholder="Optional — be honest, this is for you" />
          </Field>
          {formError ? <div className="field-error" role="alert">{formError}</div> : null}
        </Modal>
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete journal entry?"
          body={`${deleting.instrument} — ${fmtDateTime(deleting.openedAt)} will be permanently removed.`}
          danger
          confirmLabel="Delete"
          onConfirm={() => {
            deleteJournalEntry(deleting.id);
            setDeleting(null);
            toast("Entry deleted.", "warn");
          }}
          onCancel={() => setDeleting(null)}
        />
      ) : null}
    </>
  );
}
