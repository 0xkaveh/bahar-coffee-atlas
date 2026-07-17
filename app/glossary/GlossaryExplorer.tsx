"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { GlossaryTerm } from "../domain/content/schema";
import { searchGlossary } from "../lib/glossary-search";
import { getReviewStatusLabel } from "./glossary-data";
import styles from "./glossary.module.css";

type Topic = {
  id: string;
  label: string;
  termIds: string[];
};

type Props = {
  terms: GlossaryTerm[];
  topics: Topic[];
  categories: Record<string, string>;
};

export default function GlossaryExplorer({ terms, topics, categories }: Props) {
  const [query, setQuery] = useState("");
  const [activeTopicIds, setActiveTopicIds] = useState<string[]>([]);

  const results = useMemo(() => {
    const searched = searchGlossary(terms, query);
    if (activeTopicIds.length === 0) return searched;
    const allowedIds = new Set(
      topics
        .filter((topic) => activeTopicIds.includes(topic.id))
        .flatMap((topic) => topic.termIds),
    );
    return searched.filter(({ term }) => allowedIds.has(term.id));
  }, [activeTopicIds, query, terms, topics]);

  const filtersAreActive = query.trim().length > 0 || activeTopicIds.length > 0;
  const resultLabel = `${results.length.toLocaleString("fa-IR")} اصطلاح پیدا شد`;

  useEffect(() => {
    function restoreFromUrl() {
      const params = new URLSearchParams(window.location.search);
      setQuery(params.get("q") ?? "");
      const validTopicIds = new Set(topics.map((topic) => topic.id));
      setActiveTopicIds(params.getAll("topic").filter((id) => validTopicIds.has(id)));
    }
    restoreFromUrl();
    window.addEventListener("popstate", restoreFromUrl);
    return () => window.removeEventListener("popstate", restoreFromUrl);
  }, [topics]);

  function syncUrl(nextQuery: string, nextTopicIds: string[]) {
    const url = new URL(window.location.href);
    url.searchParams.delete("q");
    url.searchParams.delete("topic");
    if (nextQuery.trim()) url.searchParams.set("q", nextQuery);
    nextTopicIds.forEach((id) => url.searchParams.append("topic", id));
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
  }

  function toggleTopic(id: string) {
    setActiveTopicIds((current) => {
      const next = current.includes(id) ? current.filter((topicId) => topicId !== id) : [...current, id];
      syncUrl(query, next);
      return next;
    });
  }

  function clearAll() {
    setQuery("");
    setActiveTopicIds([]);
    syncUrl("", []);
  }

  return (
    <section className={styles.explorer} aria-labelledby="glossary-results-title">
      <form className={styles.searchPanel} role="search" onSubmit={(event) => event.preventDefault()}>
        <div className={styles.searchField}>
          <label htmlFor="glossary-search">جست‌وجوی اصطلاح</label>
          <div className={styles.searchInputShell}>
            <input
              id="glossary-search"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                syncUrl(event.target.value, activeTopicIds);
              }}
              placeholder="مثلاً نسبت دم‌آوری یا TDS"
              autoComplete="off"
              aria-controls="glossary-results"
            />
            {query && <button type="button" onClick={() => { setQuery(""); syncUrl("", activeTopicIds); }}>پاک‌کردن عبارت جست‌وجو</button>}
          </div>
          <small>فارسی، انگلیسی و اعداد فارسی یا لاتین قابل جست‌وجو هستند.</small>
        </div>

        <fieldset className={styles.filters}>
          <legend>فیلتر بر اساس موضوع</legend>
          <div className={styles.filterOptions}>
            {topics.map((topic) => (
              <label key={topic.id}>
                <input
                  type="checkbox"
                  checked={activeTopicIds.includes(topic.id)}
                  onChange={() => toggleTopic(topic.id)}
                />
                <span>{topic.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {filtersAreActive && <button type="button" className={styles.clearAll} onClick={clearAll}>پاک‌کردن همه</button>}
      </form>

      <div className={styles.resultsHeading}>
        <div>
          <span className={styles.kicker}>نتیجه‌ها</span>
          <h2 id="glossary-results-title">{query ? "نتیجه‌های جست‌وجو" : "اصطلاح‌های Foundation"}</h2>
        </div>
        <p role="status" aria-live="polite" aria-atomic="true">{resultLabel}</p>
      </div>

      {results.length > 0 ? (
        <ul className={styles.cardGrid} id="glossary-results">
          {results.map(({ term }) => (
            <li key={term.id}>
              <article className={styles.termCard}>
                <div className={styles.cardMeta}>
                  <span>{categories[term.id]}</span>
                  <span aria-label={`وضعیت محتوا: ${getReviewStatusLabel(term)}`}>{getReviewStatusLabel(term)}</span>
                </div>
                <h3>{term.title["fa-IR"]}</h3>
                <p className={styles.englishName} lang="en" dir="ltr">{term.termNameEn}</p>
                <p>{term.oneLineDefinition["fa-IR"]}</p>
                <div className={styles.cardFooter}>
                  <span>{term.citations.length.toLocaleString("fa-IR")} منبع</span>
                  <Link href={`/glossary/${term.slug.canonical}`}>خواندن دربارهٔ {term.title["fa-IR"]}</Link>
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.emptyState} id="glossary-results">
          <h2>چیزی با این جست‌وجو پیدا نشد</h2>
          <p>عبارت کوتاه‌تری امتحان کن یا فیلترهای موضوعی را پاک کن.</p>
          <button type="button" onClick={clearAll}>پاک‌کردن جست‌وجو و فیلترها</button>
        </div>
      )}
    </section>
  );
}
