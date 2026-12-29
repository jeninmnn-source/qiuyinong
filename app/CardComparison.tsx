"use client";

import { useRef, useState } from "react";
import { comparisonRows, comparisonScenarios, type CompareItem } from "../lib/comparison";
import { crossBorderNote, feePlaceholder } from "../lib/card-fees";

export type { CompareItem };

type Props = {
  items: CompareItem[];
  activeShortcut?: string;
  onRemove: (id: string) => void;
  onClear: () => void;
};

function CloseIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M5 5l14 14M5 19 19 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function CardHeader({ value }: { value: string }) {
  const parts = /^([a-z]+)(\d+)$/i.exec(value);
  return parts ? <>{parts[1]}<wbr />{parts[2]}</> : value || "未提供";
}

function ScenarioValues({ names, card, shortcut }: { names: string[]; card: CompareItem; shortcut?: string }) {
  const [expanded, setExpanded] = useState(false);
  const entries = comparisonScenarios(names, shortcut);
  if (!entries.length) return <span className="cmp-missing">暂未收录</span>;
  const limit = 3;
  const label = expanded ? "收起" : `另 ${entries.length - limit} 项`;
  return <>
    <ul className="cmp-scenarios">
      {(expanded ? entries : entries.slice(0, limit)).map(name => <li key={name}>{name}</li>)}
    </ul>
    {entries.length > limit && <button type="button" className="cmp-expand" aria-expanded={expanded}
      aria-label={`${label} · ${card.code} ${card.header} 的收录场景`} onClick={() => setExpanded(!expanded)}>
      {label}
    </button>}
  </>;
}

function ComparisonValue({ card, field, shortcut }: {
  card: CompareItem; field: Exclude<keyof CompareItem, "id" | "code" | "header">; shortcut?: string;
}) {
  const value = card[field] ?? "";
  if (Array.isArray(value)) {
    return <ScenarioValues names={value} card={card} shortcut={shortcut} />;
  }
  if (field === "fee") return crossBorderNote(value) || <span className="cmp-missing">{feePlaceholder}</span>;
  const compact = field === "country" || field === "network" || field === "type";
  if (compact && /^[a-z ]+\/[\u4e00-\u9fff]+$/i.test(value)) {
    const [english, chinese] = value.split("/");
    return <><span className="cmp-english">{english}/</span>{chinese}</>;
  }
  return value.trim() || <span className="cmp-missing">未提供</span>;
}

export function CardComparison({ items, onRemove, onClear, activeShortcut }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const scrollArea = useRef<HTMLDivElement>(null);
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const count = items.length;
  if (!count) return null;
  const { visible, missing } = comparisonRows(items, differencesOnly);
  const renderRow = ([key, label]: typeof visible[number]) => (
    <tr key={key}>
      <th scope="row">{label}</th>
      {items.map(item => (
        <td key={item.id}><ComparisonValue card={item} field={key} shortcut={activeShortcut} /></td>
      ))}
    </tr>
  );

  return (
    <>
      <section className="cmp-tray" aria-label="已选对比卡片">
        <div className="cmp-count" role="status" aria-atomic="true">
          <b>卡片对比</b>
          <span>已选 {count} / 3 张</span>
        </div>
        <div className="cmp-selection">
          {items.map(item => (
            <button type="button" key={item.id} className="cmp-chip"
              aria-label={`移除 ${item.code}，卡头 ${item.header || "未提供"}`}
              onClick={event => {
                const chip = event.currentTarget;
                const neighbor = chip.nextElementSibling ?? chip.previousElementSibling;
                if (neighbor instanceof HTMLElement) neighbor.focus({ preventScroll: true });
                onRemove(item.id);
              }}>
              <b>{item.code}</b>
              <span><CardHeader value={item.header} /></span>
              <CloseIcon />
            </button>
          ))}
        </div>
        <button type="button" className="cmp-clear" onClick={onClear}>清空</button>
        {count < 2 ? <span className="cmp-hint">再选 1 张即可对比</span> : (
          <button type="button" className="cmp-start" ref={trigger} aria-haspopup="dialog"
            onClick={() => {
              setDifferencesOnly(false);
              setShowMissing(false);
              dialog.current?.showModal();
              scrollArea.current?.scrollTo(0, 0);
            }}>
            开始对比
          </button>
        )}
      </section>

      {count >= 2 && (
        <dialog className="cmp-dialog" ref={dialog} aria-labelledby="cmp-title" aria-describedby="cmp-note"
          onClose={() => trigger.current?.focus({ preventScroll: true })}>
          <div className="cmp-head">
            <h2 id="cmp-title">卡片对比 <span>{count} 张</span></h2>
            <button type="button" role="switch" className="credit-switch cmp-switch" aria-checked={differencesOnly}
              onClick={() => {
                setDifferencesOnly(!differencesOnly);
                setShowMissing(false);
                scrollArea.current?.scrollTo(0, 0);
              }}>
              <span aria-hidden="true" />只看差异
            </button>
            <button type="button" className="cmp-close" aria-label="关闭卡片对比"
              onClick={() => dialog.current?.close()}><CloseIcon /></button>
          </div>
          <div className="cmp-scroll" ref={scrollArea} tabIndex={0} role="region" aria-label="卡片对比明细">
            <table className="cmp-table" aria-labelledby="cmp-title">
              <thead>
                <tr>
                  <th scope="col">卡片 / 原始卡头</th>
                  {items.map(item => (
                    <th scope="col" key={item.id}>
                      <b>{item.code}</b>
                      <span><CardHeader value={item.header} /></span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map(renderRow)}
                {differencesOnly && !visible.length && <tr><td className="cmp-none" colSpan={count + 1}>
                  已收录的对比项没有差异
                </td></tr>}
                {!differencesOnly && missing.length > 0 && <tr>
                  <td colSpan={count + 1} className="cmp-group">
                    <button type="button" aria-expanded={showMissing} onClick={() => setShowMissing(!showMissing)}>
                      <span>均待确认：{missing.map(([, label]) => label).join("、")}</span>
                      <b>{showMissing ? "收起" : "展开"}</b>
                    </button>
                  </td>
                </tr>}
                {!differencesOnly && showMissing && missing.map(renderRow)}
              </tbody>
            </table>
          </div>
          <p id="cmp-note">场景收录不代表交易保证。费用未提供不等于免费，请以发卡方实际规则为准。</p>
        </dialog>
      )}
    </>
  );
}
