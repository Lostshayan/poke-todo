import React, { useRef, useState } from 'react';
import { BookOpen, Star, Crown, CloudSun, CheckSquare, Search, X } from 'lucide-react';
import { CaughtPokemon } from '../types';
import { TYPE_COLORS } from '../data/pokemonCatalog';
import { PokemonSprite } from './PokemonSprite';

interface PokedexTabProps {
  caughtList: CaughtPokemon[];
  activeBuddyUid: string | null;
  onToggleFavorite: (uid: string) => void;
  onSetBuddy: (uid: string) => void;
}

const BallBadge: React.FC<{ isLegendary: boolean }> = ({ isLegendary }) => (
  <div
    title={isLegendary ? 'Master Ball (Legendary Raid)' : 'Poké Ball (Weather Prep)'}
    className={`w-5 h-5 rounded-full border-2 border-slate-900 relative shrink-0 ${
      isLegendary
        ? 'bg-gradient-to-b from-purple-600 via-purple-600 to-white'
        : 'bg-gradient-to-b from-rose-500 via-rose-500 to-white'
    }`}
  >
    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 bg-slate-900" />
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white border border-slate-900" />
  </div>
);

export const PokedexTab: React.FC<PokedexTabProps> = ({
  caughtList,
  activeBuddyUid,
  onToggleFavorite,
  onSetBuddy,
}) => {
  const [filter, setFilter] = useState<'all' | 'weather' | 'legendary' | 'favorites'>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<CaughtPokemon | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const filtered = caughtList.filter((item) => {
    if (filter === 'legendary' && !item.isLegendary) return false;
    if (filter === 'weather' && item.isLegendary) return false;
    if (filter === 'favorites' && !item.isFavorite) return false;

    if (query.trim()) {
      const q = query.toLowerCase();
      const matchesName = item.name.toLowerCase().includes(q);
      const matchesPrep = item.prepCompleted.some((p) => p.toLowerCase().includes(q));
      const matchesMilestone = item.milestoneTitle?.toLowerCase().includes(q);
      return matchesName || matchesPrep || matchesMilestone;
    }
    return true;
  });

  const openDetail = (entry: CaughtPokemon) => {
    setSelected(entry);
    dialogRef.current?.showModal();
  };

  return (
    <div className="space-y-6">
      {/* Pokédex Scanner Header & Filters */}
      <section className="rounded-3xl border-[3px] border-slate-700 bg-slate-900 shadow-dex overflow-hidden">
        <div className="bg-rose-800/80 border-b-2 border-slate-700 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-300" />
            <span className="font-pixel text-xs text-white">
              DIGITAL POKéDEX · {caughtList.length} REGISTERED
            </span>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Pokémon or work..."
              className="w-full rounded-xl bg-slate-950 border-2 border-slate-700 pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <div className="p-4 flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'ALL ENTRIES' },
              { id: 'weather', label: 'WEATHER PREP' },
              { id: 'legendary', label: 'LEGENDARIES' },
              { id: 'favorites', label: 'PARTY FAVORITES' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-3.5 py-2 font-pixel text-[9px] border-2 transition ${
                filter === tab.id
                  ? 'bg-amber-400 text-slate-950 border-slate-900 shadow-dex-sm'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-slate-800 p-12 text-center text-slate-500 text-sm">
          No Pokédex entries match this filter yet. Complete Morning Weather Prep or a Raid Milestone!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((entry) => {
            const isBuddy = entry.uid === activeBuddyUid;
            return (
              <div
                key={entry.uid}
                className={`group relative rounded-2xl border-[3px] p-4 transition cursor-pointer shadow-dex-sm ${
                  entry.isLegendary
                    ? 'bg-gradient-to-br from-amber-950/35 via-slate-900 to-slate-950 border-amber-400/60 hover:border-amber-300'
                    : 'bg-slate-900 border-slate-700 hover:border-sky-400/70'
                }`}
                onClick={() => openDetail(entry)}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <BallBadge isLegendary={entry.isLegendary} />
                    <span className="font-pixel text-[10px] text-slate-400">
                      #{String(entry.pokemonId).padStart(3, '0')}
                    </span>
                    <span className="font-mono text-[10px] rounded bg-slate-950 border border-slate-700 px-1.5 py-0.5 text-emerald-300">
                      Lv.{entry.level}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Toggle favorite"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(entry.uid);
                    }}
                    className="p-1 rounded-lg hover:bg-slate-800 transition"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        entry.isFavorite ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center gap-4 my-2">
                  <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-1.5">
                    <PokemonSprite id={entry.pokemonId} name={entry.name} size="md" floating={false} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-pixel text-xs text-white truncate">{entry.name}</h3>
                      {entry.isLegendary && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {entry.types.map((t) => (
                        <span
                          key={t}
                          className={`font-pixel text-[8px] uppercase px-2 py-0.5 rounded border ${
                            TYPE_COLORS[t] || 'bg-slate-800 text-slate-300 border-slate-700'
                          }`}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-2 truncate">
                      {new Date(entry.caughtAt).toLocaleDateString()} · {entry.weatherCondition} (
                      {entry.tempC}°C)
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="truncate">
                    {entry.milestoneTitle
                      ? `🏆 ${entry.milestoneTitle}`
                      : `✅ ${entry.prepCompleted.length} prep · ${entry.tasksDoneThatDay} tasks`}
                  </span>
                  {isBuddy && (
                    <span className="font-pixel text-[9px] text-amber-300 shrink-0 ml-2">PARTNER</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pokédex Entry Scanner Modal */}
      <dialog
        ref={dialogRef}
        className="rounded-3xl border-[4px] border-rose-600 bg-slate-900 p-0 text-slate-100 shadow-2xl max-w-md w-[92vw]"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        {selected && (
          <div className="pokenav-scanlines">
            <div className="bg-rose-800 border-b-2 border-slate-800 px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BallBadge isLegendary={selected.isLegendary} />
                <span className="font-pixel text-xs text-white">
                  #{String(selected.pokemonId).padStart(3, '0')} {selected.name.toUpperCase()}
                </span>
              </div>
              <button
                onClick={() => dialogRef.current?.close()}
                className="p-1 rounded-lg bg-rose-950/60 text-rose-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex justify-center my-3">
                <PokemonSprite id={selected.pokemonId} name={selected.name} size="xl" />
              </div>

              <div className="space-y-3 rounded-2xl bg-slate-950 border-2 border-slate-800 p-4 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <CloudSun className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>
                    Caught on <strong>{new Date(selected.caughtAt).toLocaleDateString()}</strong> in{' '}
                    <strong>{selected.locationName}</strong> ({selected.weatherCondition},{' '}
                    {selected.tempC}°C)
                  </span>
                </div>

                {selected.milestoneTitle ? (
                  <div className="flex items-center gap-2 text-amber-300">
                    <Crown className="w-4 h-4 shrink-0" />
                    <span>Unlocked by Raid: {selected.milestoneTitle}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 text-emerald-300">
                      <CheckSquare className="w-4 h-4 shrink-0" />
                      <span>Tasks completed that day: {selected.tasksDoneThatDay}</span>
                    </div>
                    {selected.prepCompleted.length > 0 && (
                      <div className="pt-2 border-t border-slate-800">
                        <div className="font-pixel text-[9px] text-slate-300 mb-1.5">
                          MORNING PREP LOG:
                        </div>
                        <ul className="list-disc list-inside text-slate-400 space-y-0.5">
                          {selected.prepCompleted.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  onClick={() => {
                    onSetBuddy(selected.uid);
                    dialogRef.current?.close();
                  }}
                  className="flex-1 rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-slate-900 shadow-dex-sm text-slate-950 font-pixel text-[10px] py-2.5 transition"
                >
                  SET PARTNER
                </button>
                <button
                  onClick={() => {
                    onToggleFavorite(selected.uid);
                    setSelected({ ...selected, isFavorite: !selected.isFavorite });
                  }}
                  className="rounded-xl bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 text-slate-200 font-pixel text-[10px] px-4 py-2.5 transition"
                >
                  {selected.isFavorite ? 'UNSTAR' : 'STAR ★'}
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
};
