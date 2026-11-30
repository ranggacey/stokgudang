'use client';

import { useState, useEffect, useRef } from 'react';
import { BoxIcon, SearchIcon } from '@/components/icons';
import { stockStatus, STATUS_LABEL } from '@/components/badges';

const SORTS = [
  { v: 'name_asc', label: 'Nama A–Z' },
  { v: 'name_desc', label: 'Nama Z–A' },
  { v: 'stock_desc', label: 'Stok terbanyak' },
  { v: 'stock_asc', label: 'Stok tersedikit' },
];

const STATUS_FILTERS = [
  { v: '', label: 'Semua' },
  { v: 'available', label: 'Tersedia' },
  { v: 'low', label: 'Menipis' },
  { v: 'empty', label: 'Habis' },
];

const STATUS_DOT = {
  ok: '#15803d',
  low: '#b45309',
  empty: '#b91c1c',
};

const STATUS_TEXT = {
  ok: 'text-[#15803d]',
  low: 'text-[#b45309]',
  empty: 'text-[#b91c1c]',
};

export default function PublicCatalog() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('name_asc');
  const [status, setStatus] = useState('');
  const abortRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(fetchItems, 120);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, category, sort, status]);

  async function fetchItems() {
    abortRef.current?.abort();
    const ctl = new AbortController();
    abortRef.current = ctl;
    try {
      const p = new URLSearchParams({ q, category, sort, status });
      const r = await fetch(`/api/items?${p}`, { signal: ctl.signal });
      const d = await r.json();
      setItems(d.items || []);
      setCategories(d.categories || []);
    } catch (e) {
      if (e.name !== 'AbortError') console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const counts = {
    total: items.length,
    ok: items.filter((i) => stockStatus(i) === 'ok').length,
    low: items.filter((i) => stockStatus(i) === 'low').length,
    empty: items.filter((i) => stockStatus(i) === 'empty').length,
  };

  const stats = [
    { label: 'Jenis barang', value: counts.total, tone: '' },
    { label: 'Tersedia', value: counts.ok, tone: 'text-[#15803d]' },
    { label: 'Menipis', value: counts.low, tone: 'text-[#b45309]' },
    { label: 'Habis', value: counts.empty, tone: 'text-[#b91c1c]' },
  ];

  return (
    <div className="min-h-screen bg-[#fafaf9] text-stone-900">
      {/* ===== HEADER RAMPING ===== */}
      <header className="border-b border-stone-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <BoxIcon className="w-5 h-5 text-stone-900 flex-shrink-0" />
            <p className="font-extrabold tracking-[0.18em] text-sm whitespace-nowrap">STOK GUDANG</p>
            <span className="hidden sm:inline text-xs text-stone-400 font-semibold">Gudang &middot; Real-time</span>
          </div>
          <a href="/admin" className="text-sm font-semibold text-stone-500 hover:text-stone-900 underline underline-offset-4 whitespace-nowrap">
            Masuk admin
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pb-10">
        {/* ===== JUDUL ===== */}
        <div className="pt-8 pb-6">
          <h1 className="text-2xl font-extrabold tracking-tight">Daftar stok</h1>
          <p className="text-sm text-stone-500 mt-1">
            Ketersediaan barang di gudang, diperbarui setiap ada barang masuk atau keluar.
          </p>
        </div>

        {/* ===== STATISTIK: STRIP TIPIS ===== */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-stone-200 border-y border-stone-200">
          {stats.map((s) => (
            <div key={s.label} className="bg-white px-5 py-4">
              <dd className={`text-3xl font-bold tabular-nums leading-none ${s.tone}`}>{s.value}</dd>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mt-2">{s.label}</dt>
            </div>
          ))}
        </dl>

        {/* ===== TOOLBAR ===== */}
        <div className="mt-6 flex flex-col gap-3">
          <div className="relative">
            <SearchIcon className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nama barang atau kode..."
              className="sg-input w-full py-3 pr-4 text-[15px] font-semibold placeholder:text-stone-400 placeholder:font-normal"
              style={{ paddingLeft: '2.75rem' }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="sg-select px-3.5 py-2.5 text-sm font-semibold cursor-pointer"
              aria-label="Filter kategori"
            >
              <option value="">Semua kategori</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="sg-select px-3.5 py-2.5 text-sm font-semibold cursor-pointer"
              aria-label="Urutkan"
            >
              {SORTS.map((s) => (
                <option key={s.v} value={s.v}>{s.label}</option>
              ))}
            </select>
            <div className="flex rounded-lg border border-stone-300 bg-white overflow-hidden ml-auto max-w-full overflow-x-auto" role="group" aria-label="Filter status">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.v}
                  onClick={() => setStatus(f.v)}
                  aria-pressed={status === f.v}
                  className="sg-seg-btn"
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ===== DAFTAR: KOTAK (GRID) ===== */}
        {loading && items.length === 0 ? (
          <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" aria-label="Memuat daftar barang">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <li key={i} className="bg-white border border-stone-200 rounded-xl p-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 rounded-lg bg-stone-200 flex-shrink-0" />
                  <span className="flex-1 min-w-0">
                    <span className="block h-4 bg-stone-200 rounded w-2/3" />
                    <span className="block h-3 bg-stone-100 rounded w-1/2 mt-2" />
                  </span>
                </div>
                <span className="block h-6 bg-stone-200 rounded w-1/3 mt-3" />
              </li>
            ))}
          </ul>
        ) : items.length === 0 ? (
          <div className="mt-5 border border-stone-200 rounded-xl bg-white px-6 py-16 text-center">
            <p className="font-bold">Tidak ada barang yang cocok</p>
            <p className="text-sm text-stone-500 mt-1">Coba ubah kata kunci atau filter</p>
          </div>
        ) : (
          <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {items.map((item) => {
              const st = stockStatus(item);
              const isEmpty = st === 'empty';
              return (
                <li key={item._id} className="bg-white border border-stone-200 rounded-xl px-4 py-3.5 flex items-center gap-3">
                  <span className="relative w-12 h-12 rounded-lg border border-stone-200 bg-stone-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    <BoxIcon className="w-5 h-5 text-stone-400" />
                    {item.image ? (
                      <img src={item.image} alt={item.name}
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        className="absolute inset-0 w-full h-full object-cover" />
                    ) : null}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-bold truncate text-[15px] ${isEmpty ? 'text-stone-400' : ''}`}>{item.name}</h3>
                    <p className="font-mono text-xs text-stone-400 mt-0.5 truncate">{item.sku} &middot; {item.category}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xl font-bold tabular-nums leading-none">
                      {item.stock} <span className="text-sm font-semibold text-stone-400">{item.unit}</span>
                    </p>
                    <p className={`mt-1 flex items-center justify-end gap-1.5 text-xs font-semibold ${STATUS_TEXT[st]}`}>
                      <span className="w-2 h-2 rounded-full inline-block" style={{ background: STATUS_DOT[st] }} />
                      {STATUS_LABEL[st]}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <footer className="mt-10 border-t border-stone-200 pt-6 text-center">
          <p className="text-xs text-stone-400">Data stok diperbarui otomatis oleh admin gudang</p>
        </footer>
      </main>
    </div>
  );
}
