import { useState } from "react";
import { Input } from "./Input";
import styles from "./EmojiPicker.module.css";

const presets = [
  "🏠", "🛏️", "🛁", "🧹", "🧽", "🧺", "🍱", "🍽️", "🛒", "💪", "🏃", "🧘", "💧", "🥗", "😴", "💊",
  "🧴", "📚", "✏️", "💼", "📈", "💰", "🧾", "📞", "📧", "🗓️", "🎯", "⭐", "❤️", "🌱", "🐶", "🚗",
  "✈️", "🎨", "🎵", "🪥", "🚿", "🧼", "🪴", "🗑️",
];

type Props = { value: string | null | undefined; onChange: (v: string | null) => void };

export function EmojiPicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div className={styles.wrap}>
      <button type="button" className={styles.trigger} onClick={() => setOpen((v) => !v)} aria-label="Escolher emoji">
        {value || "＋"}
      </button>
      {open && (
        <div className={styles.panel}>
          <div className={styles.grid}>
            {presets.map((e) => (
              <button
                key={e}
                type="button"
                className={`${styles.emoji} ${value === e ? styles.sel : ""}`}
                onClick={() => { onChange(e); setOpen(false); }}
              >
                {e}
              </button>
            ))}
          </div>
          <div className={styles.custom}>
            <Input
              placeholder="Ou digite o seu emoji"
              maxLength={4}
              onChange={(e) => { const v = e.target.value.trim(); if (v) onChange(v); }}
            />
            <button type="button" className={styles.clear} onClick={() => { onChange(null); setOpen(false); }}>
              Sem emoji
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
