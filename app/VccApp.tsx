"use client";

import {
  useEffect, useMemo, useRef, useState,
  type FormEvent, type KeyboardEvent, type ReactNode,
} from "react";
import Image from "next/image";
import { compareCardProfiles, compareScenarioCardCodes } from "../lib/card-sort";
import {
  cardCountryGroup, cardMatchesQuery, countryGroupDefinitions, researchCountry,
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
const version = "版本号 31";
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

function CopyButton({ value, label, className, children }: {
  value: string; label: string; className: string; children: ReactNode;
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
    const copied = await copyText(value);
    if (!mountedRef.current || seq !== requestSeqRef.current) return;
    clearTimeout(timer.current);
    setFeedback(copied ? "已复制" : "复制失败");
    timer.current = setTimeout(() => setFeedback(""), 1800);
  }
  return (
    <button className={"copy-button " + className} type="button" aria-label={label} title={label} onClick={copy}>
      {children}
      <Icon name={feedback === "已复制" ? "check" : "copy"} />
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
  const coverage = networkOptions.map(network => ({
    network, count: data.cards.filter(card => getNetwork(factsByCard.get(card.id)?.payment_network) === network).length,
  }));
  return { researchByCard, internalByCard, factsByCard, cardById, knowledgeByCard, usageTagsByCard, countries, usages, coverage };
}
type Catalog = ReturnType<typeof indexCards>;

function Header({ view, query, setQuery, onAdd, modalOpen }: {
  view: View; query: string; setQuery: SelectValue; onAdd?: () => void; modalOpen: boolean;
}) {
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (modalOpen) return;
    function shortcut(event: globalThis.KeyboardEvent) {
      if (event.isComposing || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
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
          <div className="crumb">秋天出海 / {cardsView ? "卡片档案" : "使用场景"}</div>
          <h1>{cardsView ? "卡片情报工作台" : "使用场景分类"}</h1>
        </div>
        <div className="header-actions">
          <CopyButton className="header-contact" label="复制合规开卡联系" value={contact}>
            <span className="dot" />合规开卡联系<b>微信：{contact}</b>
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
              placeholder={cardsView ? "搜索美国卡、中国香港卡、BIN、机构…" : "搜索平台、场景、卡片、国家…"} />
            {query && <button aria-label="清空搜索" onClick={() => { setQuery(""); search.current?.focus(); }}>
              <Icon name="close" />
            </button>}
            <kbd>⌘K</kbd>
          </div>
          {onAdd && cardsView && <button className="primary" onClick={onAdd}><Icon name="plus" />新增卡片</button>}
        </div>
      </header>
    </>
  );
}

function Telemetry({ data, count, coverage }: { data: Data; count: number; coverage: Catalog["coverage"] }) {
  return (
    <div className="telemetry-strip">
      <div><Icon name="card" />收录卡片<strong>{data.cards.length}</strong>
        {count !== data.cards.length && <small>当前匹配 {count}</small>}
      </div>
      <div><Icon name="compass" />使用场景<strong>{data.knowledge.length + data.findings.length}</strong></div>
      <div><Icon name="layers" />证据与属性<strong>{data.evidence.length + data.research.length + data.internalAttributes.length}</strong></div>
      <div className="coverage">卡组织覆盖
        <span>{coverage.map(({ network, count }) =>
          <strong key={network.id}><Logo network={network} />{count}</strong>)}</span>
      </div>
    </div>
  );
}

function CardList({ cards, selectedId, catalog, query, onSelect }: {
  cards: Card[]; selectedId?: string; catalog: Catalog; query: string; onSelect: SelectValue;
}) {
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
      <div className="panel-head"><h3>卡片档案</h3><span>{cards.length} 个结果</span></div>
      <div className="rows" ref={rows}>
        {cards.map(card => {
          const code = card.internal_card_code;
          const network = getNetwork(catalog.factsByCard.get(card.id)?.payment_network);
          const selected = card.id === selectedId;
          const raw = card.raw_card_header || (card.internal_prefix ? "前缀 " + card.internal_prefix : "未提供");
          return (
            <button key={card.id} data-card-id={card.id} aria-pressed={selected}
              className={selected ? "card-row selected" : "card-row"} onClick={() => onSelect(card.id)}>
              <span aria-hidden="true" className={code.length > 4 ? "code-badge long" : "code-badge"}>
                {code.slice(0, 4)}
              </span>
              <span className="card-name">
                <span className="row-heading">
                  <b><Highlight value={card.display_name || code} query={query} /></b>
                  {network && <Logo network={network} />}
                  <Status status={card.status} />
                </span>
                <span className="row-prefix">
                  <b><Highlight value={card.iin_8 || card.bin_6 || "BIN/IIN 未提供"} query={query} /></b>
                  <span>·</span><small title={raw}><Highlight value={raw} query={query} /></small>
                </span>
                <span className="row-usage">
                  {catalog.usageTagsByCard.get(card.id)?.map(tag => <span key={tag}>{tag}</span>)}
                </span>
              </span>
            </button>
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
    <div className={"vcc-specimen " + (network?.id ?? "steel")}>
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

function CardFacts({ card, latest, internal }: Profile) {
  const facts = latest || internal;
  const network = getNetwork(facts?.payment_network);
  const country = (facts?.issuer_country || "未知") + (latest?.issuer_country_code ? " · " + latest.issuer_country_code : "");
  const time = latest?.retrieved_at || internal?.provided_at;
  const number = card.iin_8 || card.bin_6;
  const fields: [string, ReactNode, string?][] = [
    ["内部卡名", card.internal_card_code, "mono"],
    ["卡片形式", "VCC/虚拟卡"],
    ["原始卡头", card.raw_card_header, "mono"],
    ["8 位 IIN", card.iin_8, "mono"],
    ["6 位 BIN", card.bin_6, "mono"],
    ["卡组织", network ? <><Logo network={network} />{facts?.payment_network}</> : facts?.payment_network || "未知"],
    ["发卡机构 / 银行", latest?.issuer_name || "尚未确认", "bilingual"],
    ["国家 / 地区", country],
    ["卡片类型", latest?.card_type],
    ["卡等级 / 产品", latest?.product_name, "bilingual"],
    ["消费 / 商业属性", latest?.commercial_or_consumer],
    ["内部资料国家 / 地区", internal?.issuer_country],
    ["开放主体", internal?.availability_scope],
    ["卡模式", internal?.card_mode],
    ["账单币种", internal?.currencies],
    ["3DS", internal?.three_ds_status],
    ["跨境交易费", internal?.cross_border_fee],
    ["数据来源", facts?.source_name || "未查询到"],
    ["查询时间 / 录入时间", time ? fmt(time) : "未查询到"],
    ["合规开卡联系", <CopyButton key="wechat" className="fact-contact" value={contact} label="复制联系方式">微信：{contact}</CopyButton>],
    ["内部用途", card.description, "fact-note"],
  ];
  return (
    <>
      <div className="card-info-title">
        <div><h3>卡片基础资料</h3><p>选择左侧卡片即可查看全部已收录信息</p></div>
        {number && <CopyButton className="ghost" value={number} label="复制 BIN/IIN">复制 BIN/IIN</CopyButton>}
      </div>
      <div className="info-grid card-facts">
        {fields.map(([label, value, style]) => {
          const empty = !value || (typeof value === "string" && emptyValues.has(value));
          return (
            <div className={style} key={label}>
              <span>{label}</span>
              <b className={empty ? "fact-empty" : undefined}>{value || "未提供"}</b>
            </div>
          );
        })}
      </div>
    </>
  );
}

function ProfileHeader({ card, latest, internal, tags, onExport }: Profile & {
  tags: string[]; onExport?: () => void;
}) {
  const facts = latest || internal;
  const network = getNetwork(facts?.payment_network);
  const header = card.raw_card_header;
  return (
    <div className="detail-head">
      <div className="identity">
        <div className="eyebrow">
          <span>卡片档案 · {card.id.slice(0, 8)}</span>
          <Status status={card.status} />
          {onExport ? <button className="ghost" onClick={onExport}><Icon name="download" />导出报告</button>
            : <span className="pill">公开只读</span>}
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
      </div>
      <Specimen card={card} facts={facts} network={network} />
    </div>
  );
}

function UsageEntry({ item }: { item: Knowledge | Finding }) {
  const internal = "statement" in item;
  const status = internal ? item.status : item.conclusion_status;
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

function CardScenarios({ knowledge, findings, onAdd }: {
  knowledge: Knowledge[]; findings: Finding[]; onAdd?: () => void;
}) {
  const items = [...knowledge, ...findings];
  return (
    <>
      <div className="tabs"><span>使用场景 <i>{items.length}</i></span></div>
      <section className="scenario-content">
        <div className="section-title">
          <div><h3>使用场景</h3><p>团队内部资料与公开验证结论统一汇总，并保留适用区域和限制</p></div>
          {onAdd && <button className="ghost" onClick={onAdd}><Icon name="plus" />补充场景</button>}
        </div>
        {items.length ? (
          <div className="knowledge-list">{items.map(item => <UsageEntry key={item.id} item={item} />)}</div>
        ) : (
          <div className="empty"><b>尚无使用场景</b><span>补充一条合法使用场景，系统会自动检查重复与冲突。</span></div>
        )}
      </section>
    </>
  );
}

function ScenarioLibrary({ data, catalog, query, country, filter: scenarioFilter, setFilter, openCardDetails }: {
  data: Data; catalog: Catalog; query: string; country: string;
  filter: string; setFilter: SelectValue; openCardDetails: SelectValue;
}) {
  const scenarioItems = useMemo(() => {
    const lower = query.trim().toLowerCase();
    return data.knowledge.flatMap(item => {
      const card = catalog.cardById.get(item.card_profile_id);
      const facts = catalog.factsByCard.get(item.card_profile_id);
      if (!card || (country && cardCountryGroup(facts) !== country)) return [];
      const text = [item.platform_or_merchant, item.statement, item.country_or_region, item.use_case, item.limitations]
        .join(" ").toLowerCase();
      if (lower && !text.includes(lower) && !cardMatchesQuery(card, facts, query)) return [];
      return [{ ...item, card, country: researchCountry(facts), display_category: usageCategory(item) }];
    }).sort((left, right) => compareScenarioCardCodes(
      left.card.internal_card_code, right.card.internal_card_code,
    ));
  }, [data, catalog, country, query]);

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
          <span>SCENARIO DIRECTORY</span>
          <h2>按业务类型归类</h2>
          <p>共 {scenarioItems.length} 条场景，可结合左侧国家/地区与顶部搜索继续筛选</p>
        </div>
        <div className="scenario-category-bar">
          {[{ name: "", count: scenarioItems.length }, ...scenarioCategories].map(({ name, count }) => (
            <button key={name} className={effectiveScenarioFilter === name ? "active" : ""}
              aria-pressed={effectiveScenarioFilter === name}
              onClick={() => setFilter(name)}>
              {name || "全部"} <i>{count}</i>
            </button>
          ))}
        </div>
      </div>
      {visible.length ? (
        <div className="scenario-grid">
          {visible.map(item => (
            <article key={item.id}>
              <div className="scenario-card-top">
                <span className="scenario-kind" data-kind={item.display_category}>{item.display_category}</span>
                <button type="button" className="scenario-card-link" onClick={() => openCardDetails(item.card.id)}
                  aria-label={`查看 ${item.card.internal_card_code} 卡片详情`}>
                  {item.card.internal_card_code}<span>查看详情 <Icon name="arrow" /></span>
                </button>
              </div>
              <h3>{item.platform_or_merchant || "未命名平台"}</h3>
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
        <div className="empty panel"><b>没有匹配的使用场景</b><span>调整分类、国家/地区或搜索关键词。</span></div>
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
      setSelected(current => current || result.cards[0]?.id || "");
      setError("");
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

function Desk({ data, load, selected, setSelected, error, setError }: {
  data: Data; load: () => Promise<void>; selected: string; setSelected: SelectValue;
  error: string; setError: SelectValue;
}) {
  const [activeView, setActiveView] = useState<View>("cards");
  const [query, setQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [usageFilter, setUsageFilter] = useState("");
  const [scenarioFilter, setScenarioFilter] = useState("");
  const [networkFilter, setNetworkFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [modal, setModal] = useState<Editor | null>(null);
  const [busy, setBusy] = useState(false);
  const detail = useRef<HTMLDivElement>(null);

  const catalog = useMemo(() => indexCards(data), [data]);
  const { countries, usages, factsByCard, usageTagsByCard, knowledgeByCard } = catalog;
  const cards = useMemo(() => {
    const needle = query.trim();
    return data.cards.filter(item => {
      const facts = factsByCard.get(item.id);
      const tags = usageTagsByCard.get(item.id) ?? ["未分类"];
      if (countryFilter && cardCountryGroup(facts) !== countryFilter) return false;
      if (usageFilter && !tags.includes(usageFilter)) return false;
      if (networkFilter && getNetwork(facts?.payment_network)?.label !== networkFilter) return false;
      if (typeFilter && !facts?.card_type?.toUpperCase().includes("CREDIT")) return false;
      if (!needle || cardMatchesQuery(item, facts, needle) || tags.some(tag => tag.includes(needle))) return true;
      return (knowledgeByCard.get(item.id) ?? [])
        .map(note => [note.platform_or_merchant, note.statement, note.use_case, note.limitations].join(" "))
        .join(" ").toLowerCase().includes(needle.toLowerCase());
    }).sort(compareCardProfiles);
  }, [data, query, countryFilter, usageFilter, networkFilter, typeFilter, factsByCard, usageTagsByCard, knowledgeByCard]);

  const card = cards.find(item => item.id === selected) ?? cards[0];
  const editable = data.session.role !== "viewer";
  const cardsView = activeView === "cards";
  const filtered = Boolean(countryFilter || query || usageFilter || networkFilter || typeFilter);

  function clearFilters() {
    setQuery("");
    setUsageFilter("");
    setScenarioFilter("");
    setNetworkFilter("");
    setTypeFilter("");
  }

  function showAllCards() {
    setActiveView("cards");
    setCountryFilter("");
    clearFilters();
  }

  function toggleScenarioView() {
    if (activeView === "scenarios") showAllCards();
    else setActiveView("scenarios");
    window.scrollTo({ top: 0 });
  }

  function scrollToDetail() {
    window.requestAnimationFrame(() => {
      detail.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block: "start",
      });
    });
  }

  function openCardDetails(cardId: string) {
    setSelected(cardId);
    setActiveView("cards");
    setCountryFilter(cardCountryGroup(factsByCard.get(cardId)));
    clearFilters();
    scrollToDetail();
  }

  function chooseCard(id: string) {
    setSelected(id);
    if (window.matchMedia("(max-width: 900px)").matches) scrollToDetail();
  }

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
            onClick={() => { setActiveView("cards"); window.scrollTo({ top: 0 }); }}>
            <Icon name="grid" />知识库总览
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
            <p>{editable ? data.session.role : "公开只读"} · 内部知识库</p>
          </div>
          <span className="dot" />
        </div>
      </aside>
      <main>
        <Header view={activeView} query={query} setQuery={setQuery} modalOpen={!!modal}
          onAdd={editable ? () => changeEditor("card") : undefined} />
        <div className="mobile-controls">
          <div className="mobile-view-switch">
            <button aria-pressed={cardsView} onClick={() => setActiveView("cards")}>卡片档案</button>
            <button aria-pressed={!cardsView} onClick={toggleScenarioView}>使用场景</button>
          </div>
          <Select label="手机端国家分类" value={countryFilter} onChange={setCountryFilter}>
            {countries.map(item => <option key={item.code} value={item.value}>{item.label}（{item.count}）</option>)}
          </Select>
        </div>
        {!modal && error && <div className="toast" role="alert">
          {error}<button aria-label="关闭" onClick={() => setError("")}><Icon name="close" /></button>
        </div>}
        {cardsView ? (
          <>
            <section className="control-bar">
              <Telemetry data={data} count={cards.length} coverage={catalog.coverage} />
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
                <label>卡片类型
                  <Select label="卡片类型" value={typeFilter} onChange={setTypeFilter}>
                    <option value="">全部类型</option>
                    <option value="CREDIT/信用卡">CREDIT/信用卡</option>
                  </Select>
                </label>
                {filtered && <button className="clear-filters" onClick={showAllCards}><Icon name="close" />清除筛选</button>}
              </div>
            </section>
            <section className="workspace">
              <CardList cards={cards} catalog={catalog} selectedId={card?.id} query={query} onSelect={chooseCard} />
              <div className="detail panel" ref={detail}>
                {card ? (
                  <div key={card.id}>
                    <ProfileHeader card={card} latest={catalog.researchByCard.get(card.id)}
                      internal={catalog.internalByCard.get(card.id)} tags={usageTagsByCard.get(card.id) ?? []}
                      onExport={editable ? exportReport : undefined} />
                    <CardFacts card={card} latest={catalog.researchByCard.get(card.id)} internal={catalog.internalByCard.get(card.id)} />
                    <CardScenarios knowledge={knowledgeByCard.get(card.id) ?? []}
                      findings={data.findings.filter(item => item.card_profile_id === card.id)}
                      onAdd={editable ? () => changeEditor("knowledge") : undefined} />
                  </div>
                ) : (
                  <div className="empty"><b>没有匹配的卡片</b><span>调整搜索条件或新增一个档案。</span></div>
                )}
              </div>
            </section>
          </>
        ) : (
          <ScenarioLibrary data={data} catalog={catalog} query={query} country={countryFilter}
            filter={scenarioFilter} setFilter={setScenarioFilter} openCardDetails={openCardDetails} />
        )}
        <footer>
          <span>数据更新时间 {fmt(data.history[0]?.created_at)}</span>
          <span>所有写入均保留审计历史 · 外部内容仅作为不可信数据处理</span>
        </footer>
      </main>
      {editable && modal && <EditorDialog kind={modal} busy={busy} error={error} close={() => changeEditor(null)} submit={submit} />}
    </div>
  );
}
