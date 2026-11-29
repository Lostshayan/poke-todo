import React, { useRef, useState } from 'react';
import { Trophy, Plus, Crown, CheckCircle2, Trash2, Sparkles, Shield } from 'lucide-react';
import { MilestoneGoal, PokemonSpecies } from '../types';
import { POKEMON_CATALOG, TYPE_COLORS } from '../data/pokemonCatalog';
import { PokemonSprite } from './PokemonSprite';

interface PlannerTabProps {
  milestones: MilestoneGoal[];
  onAddMilestone: (title: string, period: 'weekly' | 'monthly', targetCount: number) => void;
  onIncrementMilestone: (id: string) => PokemonSpecies | null;
  onDeleteMilestone: (id: string) => void;
}

export const PlannerTab: React.FC<PlannerTabProps> = ({
  milestones,
  onAddMilestone,
  onIncrementMilestone,
  onDeleteMilestone,
}) => {
  const [title, setTitle] = useState('');
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [targetCount, setTargetCount] = useState(5);
  const [unlockedLegendary, setUnlockedLegendary] = useState<{
    pokemon: PokemonSpecies;
    milestoneTitle: string;
  } | null>(null);

  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddMilestone(trimmed, period, Math.max(1, targetCount));
    setTitle('');
    setTargetCount(5);
  };

  const handleStep = (goal: MilestoneGoal) => {
    const reward = onIncrementMilestone(goal.id);
    if (reward) {
      setUnlockedLegendary({ pokemon: reward, milestoneTitle: goal.title });
      dialogRef.current?.showModal();
    }
  };

  const weekly = milestones.filter((m) => m.period === 'weekly');
  const monthly = milestones.filter((m) => m.period === 'monthly');

  const renderSection = (heading: string, badge: string, items: MilestoneGoal[]) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between border-b-2 border-slate-800 pb-2">
        <h3 className="font-pixel text-xs sm:text-sm text-white flex items-center gap-2">
          <Shield className="w-4 h-4 text-amber-400" />
          {heading}
        </h3>
        <span className="font-pixel text-[9px] text-slate-400">{badge}</span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-800 p-8 text-center text-sm text-slate-500">
          No {heading.toLowerCase()} yet. Create one above to summon a Legendary Raid!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((goal) => {
            const pct = Math.min(100, Math.round((goal.currentCount / goal.targetCount) * 100));
            const rewardSpecies = goal.rewardedPokemonId
              ? POKEMON_CATALOG[goal.rewardedPokemonId]
              : null;

            return (
              <div
                key={goal.id}
                className={`rounded-2xl border-[3px] p-5 transition shadow-dex-sm ${
                  goal.completed
                    ? 'bg-gradient-to-br from-amber-950/45 via-slate-900 to-slate-950 border-amber-400/70'
                    : 'bg-slate-900 border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span
                      className={`inline-block font-pixel text-[9px] uppercase px-2 py-0.5 rounded border mb-1.5 ${
                        goal.period === 'monthly'
                          ? 'bg-purple-500/20 text-purple-200 border-purple-400/50'
                          : 'bg-sky-500/20 text-sky-200 border-sky-400/50'
                      }`}
                    >
                      {goal.period} RAID
                    </span>
                    <h4 className="text-base font-bold text-white">{goal.title}</h4>
                  </div>
                  <button
                    onClick={() => onDeleteMilestone(goal.id)}
                    aria-label="Delete milestone"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Raid Shield Progress Bar */}
                <div className="space-y-1.5 mb-4">
                  <div className="flex justify-between text-xs">
                    <span className="font-pixel text-[9px] text-slate-400">RAID PROGRESS</span>
                    <span className="font-mono font-bold text-slate-200">
                      {goal.currentCount} / {goal.targetCount}
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-950 border border-slate-700 overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        goal.completed
                          ? 'bg-gradient-to-r from-amber-400 to-yellow-300'
                          : 'bg-gradient-to-r from-purple-500 to-pink-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {goal.completed && rewardSpecies ? (
                  <div className="flex items-center justify-between rounded-xl bg-amber-400/15 border-2 border-amber-400/40 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                      <span className="font-pixel text-[10px] text-amber-200">
                        CAUGHT {rewardSpecies.name.toUpperCase()}!
                      </span>
                    </div>
                    <PokemonSprite id={rewardSpecies.id} name={rewardSpecies.name} size="sm" floating={false} />
                  </div>
                ) : (
                  <button
                    onClick={() => handleStep(goal)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-slate-900 shadow-dex-sm text-slate-950 font-pixel text-[10px] py-2.5 transition active:translate-y-0.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> LOG PROGRESS (+1)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header + Create Milestone Form */}
      <section className="rounded-3xl border-[3px] border-slate-700 bg-slate-900 shadow-dex overflow-hidden">
        <div className="bg-gradient-to-r from-purple-900/80 to-indigo-900/80 border-b-2 border-slate-700 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-300" />
            <span className="font-pixel text-xs text-white">LEGENDARY RAID PLANNER</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950/70 border border-amber-400/40 px-3 py-1 font-pixel text-[10px] text-amber-300">
            <Trophy className="w-3.5 h-3.5" />
            {milestones.filter((m) => m.completed).length} LEGENDARIES
          </div>
        </div>

        <div className="p-6">
          <p className="text-xs text-slate-400 mb-4">
            Set Weekly or Monthly goals. Reaching 100% triggers a Master Ball Legendary Raid encounter!
          </p>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Raid goal (e.g., 4 Gym Workouts, Ship Portfolio v2)..."
              className="md:col-span-6 rounded-xl bg-slate-950 border-2 border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as 'weekly' | 'monthly')}
              className="md:col-span-2 rounded-xl bg-slate-950 border-2 border-slate-700 px-3 py-2.5 text-sm font-semibold text-slate-200 focus:outline-none focus:border-amber-400"
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
            <div className="md:col-span-2 flex items-center gap-2 rounded-xl bg-slate-950 border-2 border-slate-700 px-3">
              <span className="font-pixel text-[9px] text-slate-400 shrink-0">GOAL:</span>
              <input
                type="number"
                min={1}
                max={100}
                value={targetCount}
                onChange={(e) => setTargetCount(Number(e.target.value))}
                className="w-full bg-transparent py-2.5 text-sm font-mono text-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="md:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 border-2 border-slate-900 shadow-dex-sm text-slate-950 font-pixel text-[10px] px-4 py-2.5 transition active:translate-y-0.5"
            >
              <Plus className="w-4 h-4" /> CREATE
            </button>
          </form>
        </div>
      </section>

      {renderSection('WEEKLY RAIDS', 'SHORT-TERM SPRINTS', weekly)}
      {renderSection('MONTHLY BOSS RAIDS', 'LONG-TERM MASTERY', monthly)}

      {/* Legendary Unlock Modal */}
      <dialog
        ref={dialogRef}
        className="rounded-3xl border-[4px] border-amber-400 bg-slate-900 p-0 text-slate-100 shadow-2xl max-w-md w-[92vw]"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        {unlockedLegendary && (
          <div className="p-6 text-center bg-gradient-to-b from-amber-950/70 via-slate-900 to-slate-950 pokenav-scanlines">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 text-slate-950 px-3 py-1 font-pixel text-[10px] mb-3">
              <Sparkles className="w-3.5 h-3.5" /> LEGENDARY CAPTURED!
            </div>
            <h3 className="font-pixel text-xl text-white">{unlockedLegendary.pokemon.name}</h3>
            <p className="text-xs text-slate-300 mt-1.5">
              Raid Cleared: <strong className="text-amber-300">{unlockedLegendary.milestoneTitle}</strong>
            </p>

            <div className="my-5 flex justify-center">
              <PokemonSprite
                id={unlockedLegendary.pokemon.id}
                name={unlockedLegendary.pokemon.name}
                size="xl"
              />
            </div>

            <div className="flex justify-center gap-1.5 mb-3">
              {unlockedLegendary.pokemon.types.map((t) => (
                <span
                  key={t}
                  className={`font-pixel text-[9px] uppercase px-2.5 py-0.5 rounded border ${
                    TYPE_COLORS[t] || 'bg-slate-800 text-slate-200 border-slate-700'
                  }`}
                >
                  {t}
                </span>
              ))}
            </div>

            <p className="text-xs text-slate-300 mb-6">{unlockedLegendary.pokemon.flavor}</p>

            <button
              onClick={() => dialogRef.current?.close()}
              className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-slate-900 shadow-dex-sm text-slate-950 font-pixel text-xs py-3 transition"
            >
              REGISTER IN POKéDEX
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
};
