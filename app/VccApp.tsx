"use client";

import {
  useEffect, useMemo, useRef, useState,
  type FormEvent, type KeyboardEvent, type ReactNode,
} from "react";
import Image from "next/image";
import { CardComparison, type CompareItem } from "./CardComparison";
import { useCardShelf } from "./useCardShelf";
import { profileNotice, profileSummary } from "../lib/profile-summary";
import { feeLabels, feePlaceholder, crossBorderNote } from "../lib/card-fees";
import { cardLink, compareLimit, linkedCard, matchesShortcut, shortcuts, toggleCompared, type Shortcut } from "../lib/desk-tools";
import { compareCardProfiles, compareScenarioCardCodes } from "../lib/card-sort";
import {
  cardCountryGroup, matchesDeskQuery, countryGroupDefinitions, researchCountry,
  type SearchableCard, type SearchableResearch,
} from "../lib/card-search";
import { deriveCardUsageTags, usageCategory, usageCategoryOrder, usageTagOrder } from "../lib/usage-category";

type Card = SearchableCard & {
  id: string;
  internal_card_code: string;
  internal_prefix: string | null;
  status: string;
};
type Linked = { card_profile_id: string };
type Facts = Linked & SearchableResearch & { source_name: string };
type Research = Facts & { commercial_or_consumer?: string | null; retrieved_at: string };
type Internal = Facts & {
  availability_scope: string | null;
  card_mode: string | null;
  currencies: string | null;
  three_ds_status: string | null;
  cross_border_fee: string | null;
  provided_at: string;
};
type Usage = Linked & {
  id: string;
  platform_or_merchant: string | null;
  country_or_region: string | null;
  limitations: string | null;
};
type Knowledge = Usage & {
  version: number;
  category: string;
  statement: string;
  use_case: string | null;
  status: string;
  provided_at: string;
  provided_by: string;
};
type Finding = Usage & {
  conclusion_status: string;
  usage_category: string;
  evidence_level: string;
  confidence_score: number;
  description: string;
  last_verified_at: string;
};
type Data = {
  session: { email: string; role: string };
  cards: Card[];
  research: Research[];
  internalAttributes: Internal[];
  knowledge: Knowledge[];
  findings: Finding[];
  evidence: unknown[];
  history: { created_at: string }[];
};
type View = "cards" | "scenarios";
type Editor = "card" | "knowledge";
type SelectValue = (value: string) => void;

const dateFormat = new Intl.DateTimeFormat("zh-CN", {
  month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
});
const fmt = (value?: string) => value ? dateFormat.format(new Date(value)) : "—";
const statusMap: Record<string, string> = {
  active: "使用中", manual_review: "待人工确认", likely: "可能正确", verified: "已验证",
  unverified: "未验证", conflicting: "存在冲突", duplicate: "重复", outdated: "可能过期",
};
const contact = "qiutianchuhai";
const version = "版本号 34";
const regionCodes = { us: "US", uk: "UK", hk: "HK", sg: "SG", other: "GL" };
const networkOptions = [
  { id: "visa", name: "VISA", label: "VISA/维萨", logo: "/visa-logo.svg" },
  { id: "mastercard", name: "Mastercard", label: "MASTERCARD/万事达", logo: "/mastercard-logo.svg" },
] as const;
type Network = typeof networkOptions[number];

function getNetwork(value?: string | null) {
  return networkOptions.find(item => value?.toUpperCase().includes(item.name.toUpperCase()));
}

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "操作失败");
  return result;
}

const paths = {
  star: "m12 2.5 2.93 5.94 6.56.95-4.75 4.63 1.12 6.53L12 17.47l-5.86 3.08 1.12-6.53-4.75-4.63 6.56-.95Z",
  recent: "M3 4v5h5M3.6 8.5a9 9 0 1 1-.35 6M12 7v5l3 2",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  compass: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-5.5-4.5-3 6-6 3 3-6Z",
  search: "M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5",
  down: "m6 9 6 6 6-6",
  copy: "M9 9h11v12H9zM5 15H3V3h11v2",
  check: "m4 12 5 5L20 6",
  shield: "M12 2 3.5 5v6q0 7 8.5 11 8.5-4 8.5-11V5L12 2Zm-4 9.5 3 3 5-5",
  arrow: "M3.5 12h17m-6-6 6 6-6 6",
  close: "M5 5l14 14M5 19 19 5",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.3",
  warning: "M12 3 1.5 21h21L12 3Zm0 6v5m0 3v.1",
  card: "M2 6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Zm0 3h20M6 15h4",
  layers: "m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5",
  plus: "M4 12h16M12 4v16",
  compare: "M3 5h7v14H3zM14 5h7v14h-7z",
  link: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
  filters: "M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zm6 10h4v4h-4z",
  wechat: "M11 15c-1 .3-2.1.3-3 .1L4 17l.9-3.1A6 6 0 0 1 2 9c0-3.4 3.4-6 7.6-6s7.6 2.6 7.6 6M7 8h.2M12 8h.2M22 14.5c0-3-2.7-5.2-6.1-5.2s-6.2 2.2-6.2 5.2 2.8 5.2 6.2 5.2l1.9-.2 3.2 1.4-.7-2.7a5 5 0 0 0 1.7-3.7ZM14 14h.1m3.6 0h.1",
  download: "M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5",
};

function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"
      stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

function Logo({ network }: { network: Network }) {
  return (
    <Image className={"network-logo " + network.id} unoptimized src={network.logo}
      width={network.id === "visa" ? 37 : 20} height={12} alt={network.name} />
  );
}

function Highlight({ value, query }: { value: string; query: string }) {
  const needle = query.trim().toLowerCase();
  const index = value.toLowerCase().indexOf(needle);
  if (!needle || index < 0) return value;
  const end = index + needle.length;
  return <>{value.slice(0, index)}<mark>{value.slice(index, end)}</mark>{value.slice(end)}</>;
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const previous = document.activeElement;
    const field = document.createElement("textarea");
    field.className = "copy-buffer";
    field.value = text;
    field.readOnly = true;
    document.body.append(field);
    try {
      field.select();
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      field.remove();
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    }
  }
}

function CopyButton({ value, label, className, children, link }: {
  value: string; label: string; className: string; children: ReactNode; link?: boolean;
}) {
  const [feedback, setFeedback] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mountedRef = useRef(false);
  const requestSeqRef = useRef(0);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    const seq = ++requestSeqRef.current;
    const copied = await copyText(link ? cardLink(window.location.href, value) : value);
    if (!mountedRef.current || seq !== requestSeqRef.current) return;
    clearTimeout(timer.current);
    setFeedback(copied ? (link ? "链接已复制" : "已复制") : "复制失败");
    if (copied) timer.current = setTimeout(() => setFeedback(""), 1800);
  }
  return (
    <button className={"copy-button " + className} type="button" aria-label={label} title={label} onClick={copy}>
      {children}
      <Icon name={feedback === "复制失败" ? "warning" : feedback ? "check" : link ? "link" : "copy"} />
      <span className="copy-result" role="status">{feedback}</span>
    </button>
  );
}

function Status({ status, fallback }: { status: string; fallback?: string }) {
  return <span className={"pill " + status}>{statusMap[status] || fallback || status}</span>;
}

function NetworkFilterSelect({ value, onChange }: { value: string; onChange: SelectValue }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = networkOptions.find(item => item.label === value);
  const options = [undefined, ...networkOptions];

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    function close(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", close);
    root.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (!open) return setOpen(true);
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]'));
    const index = buttons.findIndex(button => button === document.activeElement);
    const step = event.key === "ArrowUp" ? -1 : 1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
      : (index + step + buttons.length) % buttons.length;
    buttons[next]?.focus();
  }

  function option(item?: Network) {
    return <>
      <span className="logo-slot">{item ? <Logo network={item} /> : "ALL"}</span>
      <span>{item?.label ?? "全部卡组织"}</span>
    </>;
  }

  return (
    <div className="brand-select" ref={root} onKeyDown={navigate}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <button type="button" className="brand-select-trigger" ref={trigger} aria-haspopup="listbox"
        aria-expanded={open} aria-label={"卡组织 " + (value || "全部卡组织")}
        onClick={() => setOpen(current => !current)}>
        {option(selected)}<Icon name="down" />
      </button>
      {open && <div className="brand-select-menu" role="listbox" aria-label="卡组织">
        {options.map(item => (
          <button key={item?.id ?? "all"} type="button" role="option" tabIndex={-1}
            aria-selected={item === selected} aria-label={item?.label ?? "全部卡组织"}
            onClick={() => {
              onChange(item?.label ?? "");
              setOpen(false);
              trigger.current?.focus();
            }}>
            {option(item)}
            {item === selected && <Icon name="check" />}
          </button>
        ))}
      </div>}
    </div>
  );
}

function Select({ label, value, onChange, children }: {
  label: string; value: string; onChange: SelectValue; children: ReactNode;
}) {
  return (
    <span className="select-wrap">
      <select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
        {children}
      </select>
      <Icon name="down" />
    </span>
  );
}

// Build the lookup tables once per snapshot. The first research record is the most recent.
function indexCards(data: Data) {
  const researchByCard = new Map<string, Research>();
  for (const item of data.research) {
    if (!researchByCard.has(item.card_profile_id)) researchByCard.set(item.card_profile_id, item);
  }
  const internalByCard = new Map(data.internalAttributes.map(item => [item.card_profile_id, item]));
  const factsByCard = new Map(data.cards.map(card =>
    [card.id, researchByCard.get(card.id) || internalByCard.get(card.id)] as const));
  const cardById = new Map(data.cards.map(card => [card.id, card]));
  const knowledgeByCard = new Map<string, Knowledge[]>();
  for (const item of data.knowledge) {
    const notes = knowledgeByCard.get(item.card_profile_id) ?? [];
    notes.push(item);
    knowledgeByCard.set(item.card_profile_id, notes);
  }
  const usageTagsByCard = new Map(data.cards.map(card =>
    [card.id, deriveCardUsageTags(card.internal_card_code, knowledgeByCard.get(card.id) ?? [])] as const));
  const notices = new Map<string, NonNullable<Notice>>();
  for (const card of data.cards) {
    const notice = profileNotice(card, knowledgeByCard.get(card.id) ?? []);
    if (notice) notices.set(card.id, notice);
  }
  const countries = [
    { value: "", code: "ALL", label: "全部卡片", count: data.cards.length },
    ...countryGroupDefinitions.map(({ key, label }) => ({
      value: key, code: regionCodes[key], label,
      count: data.cards.filter(card => cardCountryGroup(factsByCard.get(card.id)) === key).length,
    })),
  ];
  const tags = [...usageTagsByCard.values()];
  const usages = usageTagOrder.map(tag => ({
    tag, count: tags.filter(items => items.includes(tag)).length,
  })).filter(item => item.count);
  return { researchByCard, internalByCard, factsByCard, cardById, knowledgeByCard, usageTagsByCard, countries, usages, notices };
}
type Catalog = ReturnType<typeof indexCards>;

function comparisonItem(card: Card, catalog: Catalog): CompareItem {
  const facts = catalog.factsByCard.get(card.id);
  const terms = catalog.internalByCard.get(card.id);
  const uses = catalog.knowledgeByCard.get(card.id) ?? [];
  return {
    id: card.id, code: card.internal_card_code, header: card.raw_card_header || "",
    country: facts?.issuer_country || "", network: facts?.payment_network || "",
    type: facts?.card_type || "", issuer: facts?.issuer_name || "",
    currencies: terms?.currencies || "", threeDS: terms?.three_ds_status || "",
    fee: terms?.cross_border_fee || "",
    status: catalog.notices.get(card.id)?.label ?? statusMap[card.status] ?? card.status,
    restrictions: terms?.availability_scope ?? undefined,
    scenarios: [...new Set(uses.map(item => item.platform_or_merchant || usageCategory(item)))],
  };
}

type ComparisonControls = { compared: string[]; onCompare: SelectValue };
function CompareButton({ card, compared, onCompare, compact }: ComparisonControls & {card: Card; compact?: boolean}) {
  const checked = compared.includes(card.id);
  const full = !checked && compared.length >= compareLimit;
  const action = checked ? "移出对比" : "加入对比";
  return (
    <button type="button" className={compact ? "compare-toggle compact" : "compare-toggle"}
      onClick={() => onCompare(card.id)} aria-pressed={checked} disabled={full}
      aria-label={`${action} ${card.internal_card_code} ${card.raw_card_header || ""}`}
      title={full ? "最多对比 3 张，请先移除一张" : action}>
      <Icon name={checked ? "check" : compact ? "plus" : "compare"} />
      {compact ? (checked ? "已选" : "对比") : checked ? "已加入对比" : "加入对比"}
    </button>
  );
}

function Header({ view, query, setQuery, onAdd, modalOpen }: {
  view: View; query: string; setQuery: SelectValue; onAdd?: () => void; modalOpen: boolean;
}) {
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (modalOpen) return;
    function shortcut(event: globalThis.KeyboardEvent) {
      if (event.isComposing || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k" || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      search.current?.focus();
      search.current?.select();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [modalOpen]);
  const cardsView = view === "cards";
  return (
    <>
      <div className="mobile-brand-bar">
        <div className="brand-mark">秋</div>
        <div><b>秋天出海</b><small>qiutianchuhai</small></div>
        <span><Icon name="shield" />{version}</span>
      </div>
      <header>
        <div>
          <h1>{cardsView ? "卡片情报工作台" : "使用场景"}</h1>
        </div>
        <div className="header-actions">
          <CopyButton className="header-contact" label="复制合规开卡联系" value={contact}>
            <Icon name="wechat" />合规开卡联系<b>微信：{contact}</b>
          </CopyButton>
          <div className="search">
            <Icon name="search" />
            <input ref={search} aria-label="全局搜索" aria-keyshortcuts="Control+k Meta+k"
              value={query} onChange={event => setQuery(event.target.value)}
              onKeyDown={event => {
                if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
                if (query) setQuery("");
                else event.currentTarget.blur();
              }}
              placeholder={cardsView ? "搜索卡头、地区或场景，如 美国 Claude" : "搜索场景，如 香港 广告"} />
            {query && <button aria-label="清空搜索" onClick={() => { setQuery(""); search.current?.focus(); }}>
              <Icon name="close" />
            </button>}
            {!query && <kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl+K"}</kbd>}
          </div>
          {onAdd && cardsView && <button className="primary" onClick={onAdd}><Icon name="plus" />新增卡片</button>}
        </div>
      </header>
    </>
  );
}

type Shelf = "all" | "saved" | "recent";
type ShelfData = ReturnType<typeof useCardShelf>;
type Notice = ReturnType<typeof profileNotice>;

function CardState({ card, notice }: { card: Card; notice: Notice }) {
  return notice ? <span className="pill manual_review" title={notice.reason}>{notice.label}</span>
    : <Status status={card.status} />;
}

function Star({ card, shelf, compact = false }: { card: Card; shelf: ShelfData; compact?: boolean }) {
  const saved = shelf.favorites.includes(card.id);
  const action = saved ? "取消收藏" : "收藏";
  return (
    <button type="button" className={compact ? "save-card mini" : "save-card"}
      aria-pressed={saved} aria-label={`${action} ${card.internal_card_code} ${card.raw_card_header || ""}`}
      title={action} onClick={() => shelf.toggleFavorite(card.id)}>
      <Icon name="star" />{!compact && (saved ? "已收藏" : "收藏")}
    </button>
  );
}

function CardList({ cards, selectedId, catalog, query, onSelect, mode, switchShelf, shelf, ...comparison }: ComparisonControls & {
  cards: Card[]; selectedId?: string; catalog: Catalog; query: string; onSelect: SelectValue;
  mode: Shelf; switchShelf: (mode: Shelf) => void; shelf: ShelfData;
}) {
  const [confirmClear, setConfirmClear] = useState(false);
  const rows = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = rows.current;
    if (!list) return;
    list.scrollTop = 0;
    // A scenario can open a card far down the region's list. Scroll only this pane.
    const current = list.querySelector(".selected");
    if (current && window.matchMedia("(min-width: 901px)").matches) {
      const offset = current.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom;
      if (offset > 0) list.scrollTop = Math.ceil(offset);
    }
  }, [cards]);
  return (
    <section className="card-list panel">
      <div className="panel-head">
        <div className="shelf-switch" role="group" aria-label="卡片列表">
          <button aria-pressed={mode === "all"} onClick={() => switchShelf("all")}>卡片档案</button>
          <button aria-pressed={mode === "saved"} onClick={() => switchShelf("saved")}><Icon name="star" />收藏</button>
          <button aria-pressed={mode === "recent"} onClick={() => { setConfirmClear(false); switchShelf("recent"); }}>
            <Icon name="recent" />最近
          </button>
        </div>
        <span role="status">{cards.length} 张</span>
      </div>
      {(mode !== "all" || shelf.temporary) && <div className="shelf-note">
        <span>{shelf.temporary ? "存储受限，仅本次浏览有效" : mode === "recent" ? "本机最近浏览 · 最多 12 张" : "我的收藏 · 仅保存在此浏览器"}</span>
        {mode === "recent" && shelf.recent.length > 0 && (confirmClear ? <>
          <button onClick={() => { shelf.clearRecent(); setConfirmClear(false); }}>确认清空</button>
          <button onClick={() => setConfirmClear(false)}>取消</button>
        </> : <button onClick={() => setConfirmClear(true)}>清空记录</button>)}
      </div>}
      <div className="rows" ref={rows}>
        {cards.map(card => {
          const code = card.internal_card_code;
          const facts = catalog.factsByCard.get(card.id);
          const network = getNetwork(facts?.payment_network);
          const region = facts?.issuer_country?.split("/").at(-1) || "地区未提供";
          const selected = card.id === selectedId;
          const raw = card.iin_8 || card.bin_6 || card.raw_card_header || "未提供";
          return (
            <div key={card.id} className="list-entry">
            <button data-card-id={card.id} aria-pressed={selected}
              className={selected ? "card-row selected" : "card-row"} onClick={() => onSelect(card.id)}>
              <span className="card-name">
                <span className="row-heading">
                  <b><Highlight value={card.display_name || code} query={query} /></b>
                  {network && <Logo network={network} />}
                </span>
                <span className="row-prefix">
                  <b><Highlight value={raw} query={query} /></b>
                  <span>·</span><small title={region}><Highlight value={region} query={query} /></small>
                  {catalog.notices.has(card.id) && <CardState card={card} notice={catalog.notices.get(card.id)} />}
                </span>
                <span className="row-usage">
                  {catalog.usageTagsByCard.get(card.id)?.map(tag => <span key={tag}>{tag}</span>)}
                </span>
              </span>
            </button>
            <Star card={card} shelf={shelf} compact />
            <CompareButton card={card} compact {...comparison} />
            </div>
          );
        })}
      </div>
    </section>
  );
}

// Only public prefixes qualify for the specimen. Do not pad short or missing data with digits.
function specimenNumber(card: Card) {
  const iin = card.iin_8;
  const bin = card.bin_6;
  const raw = card.raw_card_header;
  if (iin && /^\d{8}$/.test(iin)) {
    return { text: iin.slice(0, 4) + " " + iin.slice(4) + " •••• ••••", value: iin };
  }
  if (bin && /^\d{6}$/.test(bin)) {
    return { text: bin.slice(0, 4) + " " + bin.slice(4) + "•• •••• ••••", value: bin };
  }
  if (raw && /^\d{4}$/.test(raw)) return { text: "PREFIX " + raw, value: raw };
  return { text: "未提供", value: "" };
}

function Specimen({ card, facts, network }: { card: Card; facts?: Facts; network?: Network }) {
  const number = specimenNumber(card);
  const group = cardCountryGroup(facts);
  const country = facts?.issuer_country_code || (group === "other" ? facts?.issuer_country?.split("/")[0] : regionCodes[group]);
  return (
    <div className={"vcc-specimen " + (network?.id ?? "steel")} data-series={card.internal_card_code[0]?.toUpperCase()}>
      <div className="specimen-top">
        <span>秋天出海 · qiutianchuhai</span><b>{card.internal_card_code}</b>
      </div>
      <svg className="chip" aria-hidden="true" width="33" height="25" viewBox="0 0 33 25"
        fill="none" stroke="currentColor" strokeWidth=".9">
        <rect x=".5" y=".5" width="32" height="24" rx="5" />
        <path d="M10 9 4 1m19 8 6-8M10 16l-6 8m19-8 6 8M0 9h10v7H0m33 0H23V9h10M13 1v4a3 3 0 0 0 3 3h1a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3h-1a3 3 0 0 0-3 3v4" />
      </svg>
      {number.value ? (
        <CopyButton className="specimen-number" label="复制卡头数字" value={number.value}>
          {number.text}
        </CopyButton>
      ) : <span className="specimen-number">{number.text}</span>}
      <div className="specimen-bottom">
        <span>{country ? country + " · " : ""}{facts?.card_type?.split("/")[0] || "VIRTUAL"}</span>
        {network && <Logo network={network} />}
      </div>
    </div>
  );
}

type Profile = { card: Card; latest?: Research; internal?: Internal };
const emptyValues = new Set(["未提供", "尚未确认", "未知", "未查询到"]);

function CardFees({ card, internal }: Pick<Profile, "card" | "internal">) {
  const note = crossBorderNote(internal?.cross_border_fee);
  return (
    <section className="fee-section" aria-label="卡片费用">
      <details id="fees" open>
        <summary>
          <span className="fee-title">费用明细 <span>{card.internal_card_code} · {feeLabels.length} 项</span></span>
          <span className="fee-status">{feePlaceholder}</span>
          <span className="fee-action">
            <span className="fee-open">展开</span><span className="fee-close">收起</span><Icon name="down" />
          </span>
        </summary>
        <dl className="fee-list">
          {feeLabels.map(label => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{feePlaceholder}</dd>
            </div>
          ))}
        </dl>
      </details>
      {note && <p className="fee-condition"><Icon name="info" /><span>跨境手续费说明：{note}</span></p>}
    </section>
  );
}

function CardFacts({ card, latest, internal }: Profile) {
  const [expanded, setExpanded] = useState(false);
  const facts = latest || internal;
  const network = getNetwork(facts?.payment_network);
  const country = (facts?.issuer_country || "未知") + (latest?.issuer_country_code ? " · " + latest.issuer_country_code : "");
  const time = latest?.retrieved_at || internal?.provided_at;
  const number = card.iin_8 || card.bin_6;
  const fields: [string, ReactNode, string?][] = [
    ["国家 / 地区", country],
    ["卡组织", network ? <><Logo network={network} />{facts?.payment_network}</> : facts?.payment_network || "未知"],
    ["卡片类型", latest?.card_type],
    ["账单币种", internal?.currencies],
    ["3DS", internal?.three_ds_status],
    ["发卡机构 / 银行", latest?.issuer_name || "尚未确认", "bilingual"],
    ["8 位 IIN", card.iin_8, "mono"],
    ["6 位 BIN", card.bin_6, "mono"],
    ["卡片形式", "VCC/虚拟卡"],
    ["卡等级 / 产品", latest?.product_name, "bilingual"],
    ["消费 / 商业属性", latest?.commercial_or_consumer],
    ["内部资料国家 / 地区", internal?.issuer_country],
    ["开放主体", internal?.availability_scope],
    ["卡模式", internal?.card_mode],
    ["数据来源", facts?.source_name || "未查询到"],
    ["查询时间 / 录入时间", time ? fmt(time) : "未查询到"],
    ["合规开卡联系", <CopyButton key="wechat" className="fact-contact" value={contact} label="复制联系方式">微信：{contact}</CopyButton>],
    ["内部用途", card.description, "fact-note"],
  ];
  const important = new Set(["国家 / 地区", "卡组织", "卡片类型", "账单币种", "3DS", "开放主体", "发卡机构 / 银行"]);
  const visibleFields = fields.filter(([label, value]) =>
    important.has(label) || (value && !(typeof value === "string" && emptyValues.has(value))));
  const hiddenCount = fields.length - visibleFields.length;
  return (
    <>
      <div className="card-info-title">
        <h3>卡片基础资料</h3>
        {number && <CopyButton className="ghost" value={number} label="复制 BIN/IIN">复制 BIN/IIN</CopyButton>}
      </div>
      <div className="info-grid card-facts" id="card-facts">
        {(expanded ? fields : visibleFields).map(([label, value, style]) => {
          const empty = !value || (typeof value === "string" && emptyValues.has(value));
          return (
            <div className={style} key={label}>
              <span>{label}</span>
              <b className={empty ? "fact-empty" : undefined}>{value || "未提供"}</b>
            </div>
          );
        })}
      </div>
      {hiddenCount > 0 && <button type="button" className="more-facts" aria-expanded={expanded}
        aria-controls="card-facts" onClick={() => setExpanded(!expanded)}>
        {expanded ? "收起空白字段" : `查看其他 ${hiddenCount} 个未提供字段`} <Icon name="down" />
      </button>}
    </>
  );
}

function ProfileHeader({ card, latest, internal, tags, shelf, notice, summary, onExport, ...comparison }: Profile & ComparisonControls & {
  tags: string[]; shelf: ShelfData; notice: Notice; summary: string; onExport?: () => void;
}) {
  const facts = latest || internal;
  const network = getNetwork(facts?.payment_network);
  const header = card.raw_card_header;
  return (
    <div className="detail-head">
      <div className="identity">
        <div className="eyebrow">
          <CardState card={card} notice={notice} />
          <Star card={card} shelf={shelf} />
          {onExport && <button className="ghost" onClick={onExport}><Icon name="download" />导出报告</button>}
        </div>
        <h2>{card.display_name || card.internal_card_code}</h2>
        <div className="card-header-line">
          原始卡头：
          {header && !emptyValues.has(header) ?
            <CopyButton className="header-copy" label="复制原始卡头" value={header}><b>{header}</b></CopyButton>
            : <span>未提供</span>}
        </div>
        <div className="tags">
          {tags.map(tag => <span className="usage-tag" key={tag}>{tag}</span>)}
          {facts?.payment_network && <span>{network && <Logo network={network} />}{facts.payment_network}</span>}
          {facts?.issuer_country && <span>{facts.issuer_country}</span>}
        </div>
        <div className="profile-actions">
          <CopyButton value={summary} label="复制卡片资料" className="copy-summary">复制资料</CopyButton>
          <CompareButton card={card} {...comparison} />
          <CopyButton value={card.id} link label="复制卡片链接" className="share-card">分享链接</CopyButton>
        </div>
      </div>
      <Specimen card={card} facts={facts} network={network} />
    </div>
  );
}

function UsageEntry({ item, notice }: { item: Knowledge | Finding; notice: Notice }) {
  const internal = "statement" in item;
  const status = internal ? (notice && item.status === "active" ? "manual_review" : item.status) : item.conclusion_status;
  const icon = status === "conflicting" ? "warning" : ["active", "verified"].includes(status) ? "check" : "info";
  return (
    <article>
      <div className={"signal " + icon}><Icon name={icon} /></div>
      <div>
        <div className="knowledge-top">
          <b>{item.platform_or_merchant || (internal ? item.category : item.usage_category)}</b>
          <Status status={status} fallback={internal ? "内部资料" : item.evidence_level} />
          <small>{internal ? "v" + item.version : item.confidence_score + "%"}</small>
        </div>
        <p>{internal ? item.statement : item.description}</p>
        <div className="meta">
          <span>区域：{item.country_or_region || "未限定"}</span>
          <span>限制：{item.limitations || "未记录"}</span>
          <span>{internal ? fmt(item.provided_at) + " · " + item.provided_by : "验证时间：" + fmt(item.last_verified_at)}</span>
        </div>
      </div>
    </article>
  );
}

function CardScenarios({ knowledge, findings, notice, onAdd }: {
  knowledge: Knowledge[]; findings: Finding[]; notice: Notice; onAdd?: () => void;
}) {
  const items = [...knowledge, ...findings];
  return (
    <>
      <section className="scenario-content">
        <div className="section-title">
          <h3>使用场景 · {items.length}</h3>
          {onAdd && <button className="ghost" onClick={onAdd}><Icon name="plus" />补充场景</button>}
        </div>
        {items.length ? (
          <div className="knowledge-list">{items.map(item => <UsageEntry key={item.id} item={item} notice={notice} />)}</div>
        ) : (
          <div className="empty"><b>尚无使用场景</b><span>补充一条合法使用场景，系统会自动检查重复与冲突。</span></div>
        )}
      </section>
    </>
  );
}

function ScenarioLibrary({ data, catalog, query, country, shortcut, filter: scenarioFilter, setFilter, openCardDetails, reset }: {
  data: Data; catalog: Catalog; query: string; country: string;
  shortcut: Shortcut | "";
  filter: string; setFilter: SelectValue; openCardDetails: (cardId: string, sceneId: string) => void; reset: () => void;
}) {
  const scenarioItems = useMemo(() => {
    return data.knowledge.flatMap(item => {
      if (shortcut && !matchesShortcut(item, shortcut)) return [];
      const card = catalog.cardById.get(item.card_profile_id);
      const facts = catalog.factsByCard.get(item.card_profile_id);
      if (!card || (country && cardCountryGroup(facts) !== country)) return [];
      if (!matchesDeskQuery(card, facts, query, [item], [])) return [];
      return [{ ...item, card, country: researchCountry(facts), display_category: usageCategory(item) }];
    }).sort((left, right) => compareScenarioCardCodes(
      left.card.internal_card_code, right.card.internal_card_code,
    ));
  }, [data, catalog, country, query, shortcut]);

  const scenarioCategories = usageCategoryOrder.map(name => ({
    name, count: scenarioItems.filter(item => item.display_category === name).length,
  })).filter(item => item.count);
  const effectiveScenarioFilter = scenarioCategories.some(item => item.name === scenarioFilter) ? scenarioFilter : "";
  const visible = effectiveScenarioFilter
    ? scenarioItems.filter(item => item.display_category === effectiveScenarioFilter)
    : scenarioItems;

  return (
    <section className="scenario-library">
      <div className="panel">
        <div className="scenario-library-head">
          <h2>{shortcut || effectiveScenarioFilter || "全部场景"}</h2>
          <p role="status">{visible.length} 条场景 · {new Set(visible.map(item => item.card.id)).size} 张卡片</p>
        </div>
        {scenarioCategories.length > 1 && <div className="scenario-category-bar">
          {[{ name: "", count: scenarioItems.length }, ...scenarioCategories].map(({ name, count }) => (
            <button key={name} className={effectiveScenarioFilter === name ? "active" : ""}
              aria-pressed={effectiveScenarioFilter === name}
              onClick={() => setFilter(name)}>
              {name || "全部"} <i>{count}</i>
            </button>
          ))}
        </div>}
      </div>
      {visible.length ? (
        <div className="scenario-grid">
          {visible.map(item => (
            <article key={item.id}>
              <div className="scenario-card-top">
                <span className="scenario-kind" data-kind={item.display_category}>{item.display_category}</span>
                <button type="button" className="scenario-card-link" data-scenario-id={item.id} onClick={() => openCardDetails(item.card.id, item.id)}
                  aria-label={`查看 ${item.card.internal_card_code} 卡片详情`}>
                  {item.card.internal_card_code}<span>查看详情</span>
                </button>
              </div>
              <h3>{item.platform_or_merchant || "未命名平台"}</h3>
              {catalog.notices.has(item.card.id) && <span className="scene-warning">{catalog.notices.get(item.card.id)?.label}</span>}
              <p>{item.statement}</p>
              {item.display_category === "Tkone" && (
                <div className="tkone-card">
                  <span>卡片信息：<b>{item.card.internal_card_code}</b></span>{" · "}
                  <span>卡头：<b>{item.card.raw_card_header || "未提供"}</b></span>{" · "}
                  <span>BIN/IIN：<b>{item.card.iin_8 || item.card.bin_6 || "未提供"}</b></span>
                </div>
              )}
              <div className="scenario-meta">
                <span>国家/地区：{item.country}</span>
                <span>业务区域：{item.country_or_region || "未限定"}</span>
                <span>限制：{item.limitations || "未记录"}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty panel"><b>没有匹配的使用场景</b><span>试试减少关键词，或切换国家 / 地区。</span>
          <button className="ghost" onClick={reset}>清除条件，查看全部场景</button>
        </div>
      )}
    </section>
  );
}

function EditorDialog({ kind, busy, close, submit, error }: {
  error: string;
  kind: Editor; busy: boolean; close: () => void; submit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    node.querySelector<HTMLElement>("input, textarea")?.focus();
    return () => node.close();
  }, []);
  const card = kind === "card";
  return (
    <dialog className="modal" ref={dialog} aria-labelledby="modal-title" onCancel={close}
      onMouseDown={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="modal-head">
        <div><span>{card ? "新建档案" : "增量更新"}</span><h2 id="modal-title">{card ? "录入卡片" : "补充使用场景"}</h2></div>
        <button aria-label="关闭" onClick={close}><Icon name="close" /></button>
      </div>
      <form onSubmit={submit}>
        {card ? (
          <>
            <label>快捷录入<span>支持“卡名 - 原始卡头”格式</span>
              <input name="raw_input" required placeholder="23501901（也支持多行：卡名 / 原始卡头 / BIN）" />
            </label>
            <label>显示名称<input name="display_name" placeholder="例如：英国商业虚拟卡" /></label>
            <label>描述<textarea name="description" placeholder="只记录合法业务背景；不要输入卡号或安全码" /></label>
            <div className="secure-note"><Icon name="shield" />敏感数据检测已开启：13–19 位疑似卡号和 CVV/CVC 会被服务端拒绝。</div>
          </>
        ) : (
          <>
            <div className="form-row">
              <label>平台 / 商户<input name="platform" placeholder="平台名称" /></label>
              <label>国家 / 地区<input name="region" placeholder="地区" /></label>
            </div>
            <label>场景说明<textarea name="statement" required placeholder="记录原始说法，例如：曾在平台 A 的授权业务中使用成功。" /></label>
            <label>合法使用场景<input name="use_case" placeholder="业务用途" /></label>
            <label>限制条件<input name="limitations" placeholder="账户、地区、政策等已知限制" /></label>
            <label>变更原因<input name="change_reason" required placeholder="为什么添加或修订这条资料" /></label>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="form-actions">
          <button className="ghost" type="button" onClick={close}>取消</button>
          <button className="primary" disabled={busy}>{busy ? "保存中…" : card ? "解析并保存" : "追加新版本"}</button>
        </div>
      </form>
    </dialog>
  );
}

export default function VccApp() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState("");

  function load(signal?: AbortSignal) {
    return call<Data>("/bootstrap.json", { signal }).then(result => {
      if (signal?.aborted) return;
      setData(result);
      const requested = new URL(location.href).searchParams.get("card");
      const linked = result.cards.find(item => item.id === requested);
      setSelected(current => current || linked?.id || "");
      setError(requested && !linked ? "分享的卡片不存在，已返回卡片目录。" : "");
    }).catch((err: unknown) => {
      if (!signal?.aborted) setError(err instanceof Error ? err.message : "加载失败");
    });
  }
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, []);

  if (data) return <Desk data={data} load={load} selected={selected} setSelected={setSelected}
    error={error} setError={setError} />;
  return (
    <div className="loading" role="status">
      <div className="brand-mark">秋</div>
      {error ? <>
        <h2>无法进入工作台</h2><p>{error}</p>
        <button className="primary" onClick={() => { setError(""); void load(); }}>重新载入</button>
      </> : <p>正在载入安全知识库…</p>}
    </div>
  );
}

type SceneLocation = {
  query: string; country: string; category: string; shortcut: Shortcut | "";
  top: number; trigger?: string;
};

function Desk({ data, load, selected, setSelected, error, setError }: {
  data: Data; load: () => Promise<void>; selected: string; setSelected: SelectValue;
  error: string; setError: SelectValue;
}) {
  const catalog = useMemo(() => indexCards(data), [data]);
  const { countries, usages, factsByCard, usageTagsByCard, knowledgeByCard } = catalog;
  const [incoming] = useState(() => linkedCard(location.href, catalog.cardById));
  const [activeView, setActiveView] = useState<View>("cards");
  const shelf = useCardShelf(catalog.cardById);
  const { remember } = shelf;
  const [mode, setMode] = useState<Shelf>("all");
  const shelfIds = mode === "saved" ? shelf.favorites : mode === "recent" ? shelf.recent : null;
  const [query, setQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState(() => incoming ? cardCountryGroup(factsByCard.get(incoming)) : "");
  const [shortcut, setShortcut] = useState<Shortcut | "">("");
  const [advanced, setAdvanced] = useState(false);
  const [source, setSource] = useState<SceneLocation | null>(null);
  const [compared, setCompared] = useState<string[]>([]);
  const compareItems = compared.flatMap(id => {
    const entry = catalog.cardById.get(id);
    return entry ? [comparisonItem(entry, catalog)] : [];
  });
  function onCompare(id: string) {
    setCompared(ids => toggleCompared(ids, id));
  }
  const [usageFilter, setUsageFilter] = useState("");
  const [scenarioFilter, setScenarioFilter] = useState("");
  const [networkFilter, setNetworkFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [modal, setModal] = useState<Editor | null>(null);
  const [busy, setBusy] = useState(false);
  const detail = useRef<HTMLDivElement>(null);

  const cards = useMemo(() => {
    const pool = shelfIds ? shelfIds.flatMap(id => catalog.cardById.get(id) ?? []) : data.cards;
    const matches = pool.filter(item => {
      const facts = factsByCard.get(item.id);
      const tags = usageTagsByCard.get(item.id) ?? ["未分类"];
      if (countryFilter && cardCountryGroup(facts) !== countryFilter) return false;
      if (shortcut && !knowledgeByCard.get(item.id)?.some(note => matchesShortcut(note, shortcut))) return false;
      if (usageFilter && !tags.includes(usageFilter)) return false;
      if (networkFilter && getNetwork(facts?.payment_network)?.label !== networkFilter) return false;
      if (typeFilter && !facts?.card_type?.toUpperCase().includes("CREDIT")) return false;
      return matchesDeskQuery(item, facts, query, knowledgeByCard.get(item.id) ?? [], tags);
    });
    return shelfIds ? matches : matches.sort(compareCardProfiles);
  }, [data, catalog, shelfIds, query, countryFilter, usageFilter, networkFilter, typeFilter, factsByCard, usageTagsByCard, knowledgeByCard, shortcut]);

  const card = cards.find(item => item.id === selected) ?? cards[0];
  const notice = card && catalog.notices.get(card.id);
  const notes = card ? knowledgeByCard.get(card.id) ?? [] : [];
  const scenario = notes.find(note => note.id === source?.trigger) ??
    (shortcut ? notes.find(note => matchesShortcut(note, shortcut)) :
      query && card && !matchesDeskQuery(card, factsByCard.get(card.id), query, [], [])
        ? notes.find(note => matchesDeskQuery(card, factsByCard.get(card.id), query, [note], [])) : undefined);
  const editable = data.session.role !== "viewer";
  const cardsView = activeView === "cards";
  const advancedCount = [usageFilter, networkFilter, typeFilter].filter(Boolean).length;
  const filtered = Boolean(countryFilter || query || advancedCount || shortcut);

  function clearFilters() {
    setQuery("");
    setShortcut("");
    setUsageFilter("");
    setScenarioFilter("");
    setNetworkFilter("");
    setTypeFilter("");
  }

  function showAllCards() {
    setActiveView("cards");
    setMode("all");
    setSource(null);
    history.replaceState(null, "", location.pathname);
    setCountryFilter("");
    clearFilters();
  }

  function switchShelf(next: Shelf) {
    if (next === mode) return;
    setMode(next);
    setSource(null);
    setCountryFilter("");
    clearFilters();
    setSelected("");
    history.replaceState(null, "", location.pathname);
  }

  function activateCards() {
    if (activeView === "scenarios") {
      setActiveView("cards");
      history.replaceState(null, "", location.pathname);
    } else if (mode !== "all") switchShelf("all");
    window.scrollTo({ top: 0 });
  }

  function toggleScenarioView() {
    if (activeView === "scenarios") showAllCards();
    else if (source) { history.back(); return; }
    else {
      setMode("all");
      setUsageFilter("");
      setNetworkFilter("");
      setTypeFilter("");
      setActiveView("scenarios");
    }
    window.scrollTo({ top: 0 });
  }

  function scrollToDetail() {
    window.requestAnimationFrame(() => {
      detail.current?.focus({preventScroll: true});
      detail.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block: "start",
      });
    });
  }

  function openCardDetails(cardId: string, sceneId: string) {
    const origin: SceneLocation = {
      country: countryFilter, category: scenarioFilter, query, shortcut, top: window.scrollY,
      trigger: sceneId,
    };
    // Keep user searches out of shared links. Only the public card id belongs in the URL.
    history.replaceState({...history.state, scene: origin}, "", location.pathname);
    history.pushState({fromScene: origin}, "", cardLink(location.href, cardId));
    setSource(origin);
    remember(cardId);
    setMode("all");
    setSelected(cardId);
    setActiveView("cards");
    setCountryFilter(cardCountryGroup(factsByCard.get(cardId)));
    clearFilters();
    scrollToDetail();
  }

  function chooseCard(id: string) {
    remember(id);
    history.replaceState(source ? {fromScene: source} : null, "", cardLink(location.href, id));
    setSelected(id);
    if (window.matchMedia("(max-width: 900px)").matches) scrollToDetail();
  }

  useEffect(() => {
    const oldRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    let frame = 0;
    function restore() {
      const id = linkedCard(location.href, catalog.cardById);
      const scene: SceneLocation | undefined = id ? undefined : history.state?.scene;
      setMode("all");
      setSource(history.state?.fromScene ?? null);
      setActiveView(scene ? "scenarios" : "cards");
      setCountryFilter(scene?.country ?? (id ? cardCountryGroup(factsByCard.get(id)) : ""));
      setQuery(scene?.query ?? "");
      setShortcut(scene?.shortcut ?? "");
      setScenarioFilter(scene?.category ?? "");
      setUsageFilter("");
      setTypeFilter("");
      setNetworkFilter("");
      if (id) {
        setSelected(id);
        remember(id);
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (scene) {
          if (scene.trigger) document.querySelector<HTMLElement>(`[data-scenario-id="${CSS.escape(scene.trigger)}"]`)?.focus({preventScroll: true});
          window.scrollTo({top: scene.top, behavior: "instant"});
        } else if (id) {
          const fees = location.hash === "#fees" ? detail.current?.querySelector<HTMLDetailsElement>("#fees") : null;
          if (fees) fees.open = true;
          (fees?.querySelector("summary") ?? detail.current)?.focus({preventScroll: true});
          (fees ?? detail.current)?.scrollIntoView({block: "start", behavior: "instant"});
        }
      });
    }
    if (incoming || history.state?.scene) frame = requestAnimationFrame(restore);
    window.addEventListener("popstate", restore);
    return () => {
      history.scrollRestoration = oldRestoration;
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", restore);
    };
  }, [catalog.cardById, factsByCard, incoming, remember, setSelected]);

  useEffect(() => {
    const url = new URL(location.href);
    if (!url.searchParams.has("card")) return;
    if (!cardsView || !card || !catalog.cardById.has(url.searchParams.get("card") ?? "")) {
      url.searchParams.delete("card");
    } else url.searchParams.set("card", card.id);
    history.replaceState(history.state, "", url);
  }, [cardsView, card, catalog.cardById]);

  function changeEditor(kind: Editor | null) {
    setError("");
    setModal(kind);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editable || busy || !modal || (modal === "knowledge" && !card)) return;
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const url = modal === "card" ? "/api/cards" : `/api/cards/${card.id}/knowledge`;
    try {
      setError("");
      setBusy(true);
      const response = await call<{ classification?: { kind: string } }>(url, {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form),
      });
      setModal(null);
      await load();
      const kind = response.classification?.kind;
      if (modal === "knowledge" && kind && kind !== "new") {
        setError(kind === "duplicate" ? "已识别为重复资料，保留为新版本并建立关联。" : "已识别到潜在冲突，双方资料均已保留。");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : modal === "card" ? "录入失败" : "保存失败");
    } finally {
      setBusy(false);
    }
  }

  async function exportReport() {
    if (!editable || !card) return;
    try {
      const report = await call<unknown>(`/api/cards/${card.id}/report`);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
      link.download = card.internal_card_code + "-research-report.json";
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (err) {
      setError(err instanceof Error ? err.message : "导出失败");
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">秋</div>
          <div><b>秋天出海</b><span>qiutianchuhai</span></div>
        </div>
        <nav>
          <button className={cardsView ? "nav-active" : ""} aria-pressed={cardsView}
            onClick={activateCards}>
            <Icon name="grid" />卡片档案<i>{data.cards.length}</i>
          </button>
          <button className={!cardsView ? "nav-active" : ""} aria-pressed={!cardsView} onClick={toggleScenarioView}>
            <Icon name="compass" />使用场景<i>{data.knowledge.length + data.findings.length}</i>
          </button>
          <div className="nav-label">国家 / 地区分类</div>
          <div className="country-list">
            {countries.map(item => (
              <button key={item.code} aria-pressed={countryFilter === item.value}
                className={countryFilter === item.value ? "country-active" : ""}
                onClick={() => { setCountryFilter(item.value); window.scrollTo({ top: 0 }); }}>
                <small>{item.code}</small>{item.label}<i>{item.count}</i>
              </button>
            ))}
          </div>
        </nav>
        <div className="compliance">
          <b><Icon name="shield" />合规模式已开启 · <span>{version}</span></b>
          <p>自动拦截 PAN、CVV 与敏感认证数据</p>
        </div>
        <div className="user">
          <div className="avatar">秋</div>
          <div><b>{data.session.email.split("@")[0]}</b>
            <p>{editable ? data.session.role : "秋天出海"}</p>
          </div>
          <span className="dot" />
        </div>
      </aside>
      <main className={compareItems.length ? "with-comparison" : ""}>
        <Header view={activeView} query={query} setQuery={setQuery} modalOpen={!!modal}
          onAdd={editable ? () => changeEditor("card") : undefined} />
        <div className="mobile-controls">
          <div className="mobile-view-switch">
            <button aria-pressed={cardsView} onClick={activateCards}>卡片档案</button>
            <button aria-pressed={!cardsView} onClick={toggleScenarioView}>使用场景</button>
          </div>
          <Select label="手机端国家分类" value={countryFilter} onChange={setCountryFilter}>
            {countries.map(item => <option key={item.code} value={item.value}>{item.label}（{item.count}）</option>)}
          </Select>
          {cardsView && <button type="button" className="filter-disclosure" aria-expanded={advanced}
            aria-controls="more-filters" onClick={() => setAdvanced(!advanced)}>
            <Icon name="filters" />{advanced ? "收起" : "筛选"}{advancedCount > 0 && <i>{advancedCount}</i>}
          </button>}
        </div>
        <div className="quick-uses" role="group" aria-label="场景快捷入口">
          <span><Icon name="compass" />常用场景</span>
          {shortcuts.map(name => (
            <button key={name} aria-pressed={shortcut === name}
              onClick={() => { setShortcut(shortcut === name ? "" : name); setScenarioFilter(""); }}>
              {name}{shortcut === name && <Icon name="close" />}
            </button>
          ))}
        </div>
        {!modal && error && <div className="toast" role="alert">
          {error}<button aria-label="关闭" onClick={() => setError("")}><Icon name="close" /></button>
        </div>}
        {cardsView ? (
          <>
            <section id="more-filters" className={advanced ? "control-bar expanded" : "control-bar"}>
              <div className="filter-toolbar">
                <label>用途
                  <Select label="用途" value={usageFilter} onChange={setUsageFilter}>
                    <option value="">全部用途</option>
                    {usages.map(({ tag, count }) => <option key={tag} value={tag}>{tag}（{count}）</option>)}
                  </Select>
                </label>
                <div className="filter-field">卡组织
                  <NetworkFilterSelect value={networkFilter} onChange={setNetworkFilter} />
                </div>
                <button role="switch" className="credit-switch" aria-checked={!!typeFilter}
                  onClick={() => setTypeFilter(typeFilter ? "" : "CREDIT/信用卡")}>
                  <span aria-hidden="true" />仅看信用卡
                </button>
                {filtered && <button className="clear-filters" onClick={showAllCards}><Icon name="close" />清除筛选</button>}
              </div>
            </section>
            <section className="workspace">
              <CardList cards={cards} catalog={catalog} selectedId={card?.id} query={query} onSelect={chooseCard}
                shelf={shelf} mode={mode} switchShelf={switchShelf} compared={compared} onCompare={onCompare} />
              <div className="detail panel" tabIndex={-1} ref={detail}>
                {source && <button className="back-scene" onClick={() => history.back()}>
                  <Icon name="compass" />返回使用场景{(source.shortcut || source.category) && ` · ${source.shortcut || source.category}`}
                </button>}
                <button className="back-list" onClick={() => {
                  const current = document.querySelector<HTMLElement>(".card-row.selected");
                  current?.focus({preventScroll:true});
                  current?.scrollIntoView({block:"center"});
                }}><Icon name="grid" />返回卡片列表</button>
                {card ? (
                  <div key={card.id}>
                    <ProfileHeader card={card} latest={catalog.researchByCard.get(card.id)}
                      notice={notice} shelf={shelf} summary={profileSummary(comparisonItem(card, catalog), contact, scenario?.platform_or_merchant ?? undefined)}
                      compared={compared} onCompare={onCompare}
                      internal={catalog.internalByCard.get(card.id)} tags={usageTagsByCard.get(card.id) ?? []}
                      onExport={editable ? exportReport : undefined} />
                    {notice && <div className="profile-alert"><Icon name="warning" /><span>{notice.reason}</span></div>}
                    {scenario && <section className="scene-focus" aria-label="当前场景">
                      <h3><Icon name="compass" />{scenario.platform_or_merchant || usageCategory(scenario)}</h3>
                      <p>{scenario.statement}</p>
                      <div>限制：{scenario.limitations || "未记录，请先确认适用条件。"}</div>
                    </section>}
                    <CardFees card={card} internal={catalog.internalByCard.get(card.id)} />
                    <CardFacts card={card} latest={catalog.researchByCard.get(card.id)} internal={catalog.internalByCard.get(card.id)} />
                    <CardScenarios knowledge={notes} notice={notice}
                      findings={data.findings.filter(item => item.card_profile_id === card.id)}
                      onAdd={editable ? () => changeEditor("knowledge") : undefined} />
                  </div>
                ) : (
                  <div className="empty">
                    {shelfIds?.length === 0 ? <>
                      <b>{mode === "recent" ? "还没有浏览记录" : "还没有收藏的卡片"}</b>
                      <span>{mode === "recent" ? "打开卡片详情后，就能在这里快速找回。" : "点卡片旁的星标，即可在这里找回。"}</span>
                      <button className="ghost" onClick={showAllCards}>浏览全部卡片</button>
                    </> : <>
                      <b>没有匹配的卡片</b><span>减少一个条件试试，或搜索「美国 Claude」。</span>
                      <button className="ghost" onClick={() => { setCountryFilter(""); clearFilters(); }}>清除筛选</button>
                    </>}
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          <ScenarioLibrary data={data} catalog={catalog} query={query} country={countryFilter} shortcut={shortcut}
            filter={scenarioFilter} setFilter={setScenarioFilter} openCardDetails={openCardDetails}
            reset={() => { setCountryFilter(""); clearFilters(); }} />
        )}
        <footer>
          <span>数据更新时间 {fmt(data.history[0]?.created_at)}</span>
          <span>场景资料仅供参考，实际使用以发卡方和平台规则为准。</span>
        </footer>
      </main>
      <CardComparison items={compareItems} activeShortcut={shortcut || source?.shortcut} onRemove={onCompare} onClear={() => setCompared([])} />
      {editable && modal && <EditorDialog kind={modal} busy={busy} error={error} close={() => changeEditor(null)} submit={submit} />}
    </div>
  );
}
