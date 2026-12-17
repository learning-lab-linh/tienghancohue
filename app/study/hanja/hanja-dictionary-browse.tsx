"use client";

import { useMemo, useState } from "react";
import { LibraryBig, Search } from "lucide-react";
import { filterHanjaDictionary, type HanjaDictionaryEntry } from "./hanja-data";

const dictionaryPageSize = 36;

export function HanjaDictionaryBrowse({ dictionary: verifiedHanjaDictionary }: { dictionary: HanjaDictionaryEntry[] }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const entries = useMemo(() => filterHanjaDictionary(verifiedHanjaDictionary, query), [query, verifiedHanjaDictionary]);
  const pages = Math.max(1, Math.ceil(entries.length / dictionaryPageSize));
  const visibleEntries = entries.slice((page - 1) * dictionaryPageSize, page * dictionaryPageSize);

  return (
    <section className="hanja-dictionary" aria-labelledby="hanja-dictionary-title">
      <header>
        <div>
          <span><LibraryBig aria-hidden="true" /></span>
          <div>
            <small>THƯ VIỆN ĐÃ XÁC MINH</small>
            <h2 id="hanja-dictionary-title">Tra cứu 2.236 từ Hán–Hàn</h2>
            <p>{verifiedHanjaDictionary.length.toLocaleString("vi-VN")} mục đã sẵn sàng để tìm theo tiếng Hàn hoặc âm Hán–Việt.</p>
          </div>
        </div>
        <label>
          <Search aria-hidden="true" />
          <input
            aria-label="Tìm trong thư viện Hán–Hàn"
            autoComplete="off"
            name="hanja-dictionary-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Tìm 가공 hoặc Gia công…"
          />
        </label>
      </header>
      <div className="hanja-dictionary-grid">
        {visibleEntries.map((entry) => (
          <article key={entry.index}>
            <span>{entry.index}</span>
            <strong>{entry.korean}</strong>
            <p>{entry.sinoVietnamese}</p>
          </article>
        ))}
      </div>
      {!entries.length && <div className="hanja-dictionary-empty">Không tìm thấy từ phù hợp.</div>}
      {pages > 1 && (
        <footer>
          <button type="button" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>← Trang trước</button>
          <span>Trang <b>{page}</b> / {pages}</span>
          <button type="button" disabled={page === pages} onClick={() => setPage((current) => current + 1)}>Trang sau →</button>
        </footer>
      )}
    </section>
  );
}
