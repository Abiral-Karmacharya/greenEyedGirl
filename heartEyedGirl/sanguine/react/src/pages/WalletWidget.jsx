import { useEffect, useState, useRef } from "react";
import { client } from "../api";

// Navbar wallet: a struck-coin balance; click to open the "Seal & Send" transfer popover.
// Matched to the real API:
//   GET  getCredit()               -> { success, credit: { money } }
//   POST transferCredit(user, amt) -> { success, message, balance: { money } }
// The api client already parses JSON and throws on error, so we await values directly.
export default function WalletWidget() {
  const [balance, setBalance] = useState(null);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const loadBalance = async () => {
    try {
      const data = await client.getCredit();
      setBalance(data?.credit?.money ?? 0); // <- credit.money
    } catch {
      setBalance(null);
    }
  };

  useEffect(() => {
    loadBalance();
  }, []);

  // close popover on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e) =>
      ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const fmt = (n) =>
    n === null
      ? "\u2014"
      : Number(n).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });

  return (
    <div className="wallet-widget" ref={ref}>
      <button
        className="coin"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Open wallet"
        title="Your treasury"
      >
        <span className="coin-mark" aria-hidden>
          &#10022;
        </span>
        <span className="coin-amt mono">{fmt(balance)}</span>
      </button>

      {open && (
        <TransferPopover onDone={loadBalance} onClose={() => setOpen(false)} />
      )}

      <style>{`
        .wallet-widget { position: relative; display: inline-flex; }
        .coin {
          display: inline-flex; align-items: center; gap: 0.5rem;
          padding: 0.35rem 0.8rem;
          background: linear-gradient(160deg, rgba(201,163,78,0.16), rgba(201,163,78,0.04));
          border: 1px solid var(--gilt, #c9a34e);
          border-radius: 999px;
          color: var(--gilt, #c9a34e);
          cursor: pointer;
          font: inherit;
          transition: box-shadow .25s ease, transform .12s ease, background .25s ease;
          box-shadow: inset 0 0 0 1px rgba(201,163,78,0.15);
        }
        .coin:hover {
          box-shadow: 0 0 18px -4px rgba(201,163,78,0.55), inset 0 0 0 1px rgba(201,163,78,0.3);
          background: linear-gradient(160deg, rgba(201,163,78,0.24), rgba(201,163,78,0.06));
        }
        .coin:active { transform: translateY(1px); }
        .coin:focus-visible { outline: 2px solid var(--gilt, #c9a34e); outline-offset: 2px; }
        .coin-mark { font-size: 0.9rem; line-height: 1; filter: drop-shadow(0 0 4px rgba(201,163,78,0.6)); }
        .coin-amt { font-size: 0.85rem; letter-spacing: 0.02em; }
      `}</style>
    </div>
  );
}

function TransferPopover({ onDone, onClose }) {
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState(null); // { kind: 'ok'|'err', text }
  const [sending, setSending] = useState(false);

  async function send() {
    setMsg(null);
    const amt = Number(amount);
    if (!to.trim()) return setMsg({ kind: "err", text: "Name a recipient." });
    if (!Number.isFinite(amt) || amt <= 0)
      return setMsg({ kind: "err", text: "Enter an amount above zero." });

    setSending(true);
    try {
      const data = await client.transferCredit(to.trim(), amt);
      const newBal = data?.balance?.money; // <- balance.money (nested)
      setMsg({
        kind: "ok",
        text: newBal != null ? `Sealed. Balance: ${newBal} \u2726` : "Sealed.",
      });
      setTo("");
      setAmount("");
      onDone?.();
    } catch (e) {
      setMsg({
        kind: "err",
        text: e.message || "The seal broke. Nothing was sent.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="xfer-pop" role="dialog" aria-label="Send credit">
      <div className="xfer-head">
        <span className="eyebrow mono">TREASURY &middot; SEAL &amp; SEND</span>
        <button className="xfer-x" onClick={onClose} aria-label="Close">
          &#10005;
        </button>
      </div>

      <label className="xfer-field">
        <span className="xfer-label mono">Recipient</span>
        <input
          className="xfer-input mono"
          placeholder="username"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
      </label>

      <label className="xfer-field">
        <span className="xfer-label mono">Amount &#10022;</span>
        <input
          className="xfer-input mono"
          placeholder="0.00"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
      </label>

      <button
        className="btn btn-gilt xfer-send"
        onClick={send}
        disabled={sending}
      >
        {sending ? "Sealing\u2026" : "Seal & Send"}
      </button>

      {msg && (
        <p
          className={`xfer-msg mono ${msg.kind === "ok" ? "is-ok" : "is-err"}`}
        >
          {msg.text}
        </p>
      )}

      <style>{`
        .xfer-pop {
          position: absolute; top: calc(100% + 0.6rem); right: 0;
          width: 280px; z-index: 60;
          background:
            radial-gradient(120% 80% at 50% 0%, rgba(201,163,78,0.08), transparent 60%),
            var(--ground-2, #171410);
          border: 1px solid var(--gilt, #c9a34e);
          border-radius: 10px;
          padding: 1rem;
          box-shadow: 0 18px 50px -12px rgba(0,0,0,0.7), 0 0 0 1px rgba(201,163,78,0.12);
          animation: xfer-in .18s ease-out;
        }
        @keyframes xfer-in {
          from { opacity: 0; transform: translateY(-6px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) { .xfer-pop { animation: none; } }

        .xfer-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.9rem; }
        .eyebrow { font-size: 0.62rem; letter-spacing: 0.22em; color: var(--gilt, #c9a34e); opacity: 0.85; }
        .xfer-x { background: none; border: none; color: var(--parch-dim, #8a8175); cursor: pointer; font-size: 0.8rem; padding: 2px 4px; }
        .xfer-x:hover { color: var(--gilt, #c9a34e); }

        .xfer-field { display: block; margin-bottom: 0.7rem; }
        .xfer-label { display: block; font-size: 0.62rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--parch-dim, #8a8175); margin-bottom: 0.3rem; }
        .xfer-input {
          width: 100%; box-sizing: border-box;
          background: rgba(0,0,0,0.3);
          border: 1px solid rgba(201,163,78,0.28);
          border-radius: 6px;
          padding: 0.5rem 0.6rem;
          color: var(--parch, #e8e2d4);
          font-size: 0.9rem;
          transition: border-color .2s ease, box-shadow .2s ease;
        }
        .xfer-input:focus {
          outline: none;
          border-color: var(--gilt, #c9a34e);
          box-shadow: 0 0 0 3px rgba(201,163,78,0.15);
        }
        .xfer-send { width: 100%; margin-top: 0.3rem; }
        .xfer-send:disabled { opacity: 0.6; cursor: wait; }

        .xfer-msg { margin: 0.7rem 0 0; font-size: 0.72rem; line-height: 1.4; }
        .xfer-msg.is-ok  { color: var(--gilt, #c9a34e); }
        .xfer-msg.is-err { color: #c96a5f; }
      `}</style>
    </div>
  );
}
