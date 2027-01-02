"use client";

import { RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import { cx } from "@/lib/format";
import { resetStoreTheme, saveStoreTheme, useStoreTheme } from "@/lib/store-theme/client";
import { pickBrandColors } from "@/lib/store-theme/extract";
import { logoFileError, LOGO_TYPES } from "@/lib/store-theme/logo-rules";
import { PRESETS } from "@/lib/store-theme/presets";
import { DEFAULT_THEME, MAX_NAME_LENGTH, type Mode, type StoreTheme } from "@/lib/store-theme/theme";
import { colorsOf, readLogo } from "./logo-image";
import { PreviewSample } from "./preview-sample";

const NO_COLOR = "Логоноос тод өнгө олдсонгүй. Доорхоос сонгоно уу";

export function ThemeEditor() {
  const { theme, ready } = useStoreTheme();
  if (!ready) return <div className="skeleton h-[32rem] rounded-[20px]" role="status" aria-label="Ачаалж байна" />;
  return <Editor saved={theme} />;
}

/** Choices stay in `draft`, and only the sample shows them, until saved. */
function Editor({ saved }: { saved: StoreTheme }) {
  const [draft, setDraft] = useState(saved);
  const [colors, setColors] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const change = (changes: Partial<StoreTheme>) => {
    setStatus(null);
    setDraft((d) => ({ ...d, ...changes }));
  };

  // Colours of the logo that was already saved. A logo on another host may refuse to be read.
  useEffect(() => {
    if (!saved.logoUrl) return;
    let current = true;
    colorsOf(saved.logoUrl).then(
      (found) => current && setColors((c) => c ?? found),
      () => {},
    );
    return () => {
      current = false;
    };
    // Only for the logo the page opened with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    input.value = ""; // so the same file can be chosen again
    if (!file) return;
    const problem = logoFileError(file);
    setError(problem);
    if (problem) return;
    setBusy(true);
    try {
      const { logoUrl, colors: found } = await readLogo(file);
      const picked = pickBrandColors(found);
      setColors(found);
      change({ logoUrl, ...(picked ? { ...picked, source: "logo", presetId: null } : {}) });
    } catch {
      setError("Зургийг уншиж чадсангүй. Өөр файл сонгоно уу.");
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    const storeName = draft.storeName.trim();
    if (!storeName) {
      setStatus("Дэлгүүрийн нэрээ оруулна уу.");
      return;
    }
    const kept = await saveStoreTheme({ ...draft, storeName });
    setDraft((d) => ({ ...d, storeName }));
    setStatus(kept ? "Хадгаллаа." : "Энэ браузерт хадгалах боломжгүй байна. Өөрчлөлт хуудсыг дахин ачаалах хүртэл үйлчилнэ.");
  }

  async function reset() {
    const done = await resetStoreTheme();
    setDraft({ ...DEFAULT_THEME });
    setError(null);
    setColors(null);
    setStatus(done ? "Анхны байдалд буцаалаа." : "Хадгалсан тохиргоог устгаж чадсангүй.");
  }

  const fromLogo = (key: "primary" | "accent", color: string) => change({ [key]: color, source: "logo", presetId: null });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
      <form
        className="min-w-0 space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <Section>
          <label htmlFor="store-name" className="label">
            Дэлгүүрийн нэр
          </label>
          <input
            id="store-name"
            className="field"
            value={draft.storeName}
            maxLength={MAX_NAME_LENGTH}
            onChange={(e) => change({ storeName: e.target.value })}
            autoComplete="organization"
          />
        </Section>

        <Section title="Лого">
          <div className="flex flex-wrap items-center gap-3">
            {draft.logoUrl ? (
              <span className="block h-20 w-32 shrink-0 rounded-[12px] border border-line bg-surface-2 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- a data URL */}
                <img src={draft.logoUrl} alt={draft.storeName} className="size-full object-contain" />
              </span>
            ) : null}
            <label className="btn btn-secondary btn-sm cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring">
              <Upload size={18} aria-hidden />
              {busy ? "Уншиж байна…" : draft.logoUrl ? "Лого солих" : "Лого хуулах"}
              <input type="file" accept={LOGO_TYPES.join(",")} onChange={onFile} disabled={busy} className="sr-only" />
            </label>
            {draft.logoUrl ? (
              <button
                type="button"
                className="btn btn-ghost btn-sm border border-line"
                onClick={() => {
                  setColors(null);
                  setError(null);
                  change({ logoUrl: null });
                }}
              >
                <Trash2 size={18} aria-hidden />
                Устгах
              </button>
            ) : null}
          </div>
          <p className="hint">PNG, JPG, WebP. 5 MB хүртэл.</p>
          {error ? (
            <p role="alert" className="error-text">
              {error}
            </p>
          ) : null}
        </Section>

        {colors ? (
          <Section title="Логоноос олдсон өнгө">
            {colors.length === 0 ? (
              <p role="status" className="text-muted">
                {NO_COLOR}
              </p>
            ) : (
              <div className="space-y-4">
                <Swatches legend="Үндсэн өнгө" name="logo-primary" colors={colors} value={draft.primary} onPick={(c) => fromLogo("primary", c)} />
                <Swatches legend="Туслах өнгө" name="logo-accent" colors={colors} value={draft.accent} onPick={(c) => fromLogo("accent", c)} />
              </div>
            )}
          </Section>
        ) : null}

        <Section title="Бэлэн өнгө">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PRESETS.map((p) => (
              <Choice
                key={p.id}
                name="preset"
                label={`${p.name}: үндсэн ${p.primary}, туслах ${p.accent}`}
                checked={draft.source === "preset" && draft.presetId === p.id}
                onSelect={() => change({ primary: p.primary, accent: p.accent, source: "preset", presetId: p.id })}
              >
                <span className="flex shrink-0 -space-x-2" aria-hidden>
                  <span className="size-6 rounded-full border border-line-strong" style={{ background: p.primary }} />
                  <span className="size-6 rounded-full border border-line-strong" style={{ background: p.accent }} />
                </span>
                {p.name}
              </Choice>
            ))}
          </div>
        </Section>

        <Section title="Анхны горим">
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["light", "Цайвар"],
                ["dark", "Бараан"],
              ] as const satisfies ReadonlyArray<readonly [Mode, string]>
            ).map(([mode, label]) => (
              <Choice
                key={mode}
                name="mode"
                label={`${label} горим`}
                checked={draft.defaultMode === mode}
                onSelect={() => change({ defaultMode: mode })}
              >
                {label}
              </Choice>
            ))}
          </div>
          <p className="hint">Зочин өөрөө горим сонгосон бол түүний сонголт үйлчилнэ.</p>
        </Section>

        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            <Save size={18} aria-hidden />
            Хадгалах
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => void reset()} disabled={busy}>
            <RotateCcw size={18} aria-hidden />
            Анхны байдалд буцаах
          </button>
        </div>
        <p role="status" className="min-h-6 text-muted">
          {status}
        </p>
      </form>

      <div className="min-w-0 lg:sticky lg:top-24">
        <h2 className="mb-3 font-display text-lg font-medium">Жишээ</h2>
        <PreviewSample theme={draft} />
      </div>
    </div>
  );
}

function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="panel p-5">
      {title ? <h2 className="mb-3 font-display text-lg font-medium">{title}</h2> : null}
      {children}
    </div>
  );
}

const ring = "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring";

function Choice({
  name,
  label,
  checked,
  onSelect,
  children,
}: {
  name: string;
  label: string;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <label
      className={cx(
        "flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border bg-surface-2 px-3 py-2 text-sm font-medium",
        checked ? "border-primary ring-1 ring-ring" : "border-line hover:border-line-strong",
        ring,
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onSelect} aria-label={label} className="sr-only" />
      {children}
    </label>
  );
}

function Swatches({
  legend,
  name,
  colors,
  value,
  onPick,
}: {
  legend: string;
  name: string;
  colors: string[];
  value: string;
  onPick: (color: string) => void;
}) {
  return (
    <fieldset>
      <legend className="label">{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {colors.map((c) => (
          <label
            key={c}
            className={cx(
              "grid size-12 cursor-pointer place-items-center rounded-full border-2",
              value === c ? "border-text" : "border-transparent",
              ring,
            )}
          >
            <input type="radio" name={name} checked={value === c} onChange={() => onPick(c)} aria-label={`${legend} ${c}`} className="sr-only" />
            <span className="size-9 rounded-full border border-line-strong" style={{ background: c }} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
