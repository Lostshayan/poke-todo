import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Flame,
  Droplets,
  Zap,
  Leaf,
  Sparkles,
  Plus,
  Trash2,
  CloudSun,
  ArrowRight,
  Award,
} from 'lucide-react';
import { CaughtPokemon, TaskElementType, TodoItem, WeatherData } from '../types';
import { POKEMON_CATALOG, TYPE_COLORS } from '../data/pokemonCatalog';
import { PokemonSprite } from './PokemonSprite';

interface HomeTabProps {
  weather: WeatherData | null;
  buddy: CaughtPokemon | null;
  favorites: CaughtPokemon[];
  todos: TodoItem[];
  todayCaught: boolean;
  totalCaught: number;
  onAddTodo: (title: string, type: TaskElementType) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onSelectBuddy: (uid: string) => void;
  onNavigateWeather: () => void;
}

const ELEMENT_META: Record<
  TaskElementType,
  { label: string; xp: number; icon: React.ReactNode; badge: string }
> = {
  fire: {
    label: 'FIRE · Urgent',
    xp: 35,
    icon: <Flame className="w-3.5 h-3.5 text-orange-400" />,
    badge: 'bg-orange-500/20 text-orange-200 border-orange-500/50',
  },
  water: {
    label: 'WATER · Focus',
    xp: 30,
    icon: <Droplets className="w-3.5 h-3.5 text-sky-400" />,
    badge: 'bg-sky-500/20 text-sky-200 border-sky-500/50',
  },
  electric: {
    label: 'ELEC · Quick',
    xp: 15,
    icon: <Zap className="w-3.5 h-3.5 text-amber-400" />,
    badge: 'bg-amber-500/20 text-amber-200 border-amber-500/50',
  },
  grass: {
    label: 'GRASS · Habit',
    xp: 20,
    icon: <Leaf className="w-3.5 h-3.5 text-emerald-400" />,
    badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/50',
  },
  psychic: {
    label: 'PSY · Plan',
    xp: 25,
    icon: <Sparkles className="w-3.5 h-3.5 text-pink-400" />,
    badge: 'bg-pink-500/20 text-pink-200 border-pink-500/50',
  },
};

export const HomeTab: React.FC<HomeTabProps> = ({
  weather,
  buddy,
  favorites,
  todos,
  todayCaught,
  totalCaught,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onSelectBuddy,
  onNavigateWeather,
}) => {
  const [newTask, setNewTask] = useState('');
  const [selectedType, setSelectedType] = useState<TaskElementType>('water');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTask.trim();
    if (!trimmed) return;
    onAddTodo(trimmed, selectedType);
    setNewTask('');
  };

  const completedCount = todos.filter((t) => t.completed).length;
  const buddySpecies = buddy ? POKEMON_CATALOG[buddy.pokemonId] : null;
  const xpIntoLevel = buddy ? buddy.xp % 100 : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Column: Trainer Summary Screen + Party Belt + Dialogue Alert */}
      <div className="lg:col-span-5 space-y-5">
        {/* Partner Summary Screen */}
        <section className="relative overflow-hidden rounded-3xl border-[3px] border-slate-700 bg-slate-900 shadow-dex">
          {/* Top Metallic Bezel */}
          <div className="bg-slate-800/90 border-b-2 border-slate-700 px-5 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span className="font-pixel text-[10px] text-amber-300 tracking-wider">
                TRAINER CARD · DEX {totalCaught}
              </span>
            </div>
            {buddy && (
              <span className="font-pixel text-[10px] rounded-md bg-slate-950 border border-slate-700 px-2.5 py-1 text-emerald-300">
                Lv.{buddy.level}
              </span>
            )}
          </div>

          {/* LCD Screen Area */}
          <div className="relative p-5 bg-gradient-to-b from-emerald-950/50 via-slate-900 to-slate-950 pokenav-scanlines">
            {buddy ? (
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="font-pixel text-lg text-white tracking-wide">{buddy.name}</h2>
                </div>
                <div className="flex flex-wrap justify-center gap-1.5 mb-3">
                  {buddy.types.map((t) => (
                    <span
                      key={t}
                      className={`font-pixel text-[9px] uppercase px-2.5 py-0.5 rounded-md border ${
                        TYPE_COLORS[t] || 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {/* Battle Ground Platform */}
                <div className="relative flex items-center justify-center w-48 h-40 my-1">
                  <div className="absolute bottom-2 w-40 h-10 rounded-[100%] bg-gradient-to-b from-emerald-600/35 to-emerald-900/60 border-2 border-emerald-400/30 shadow-inner" />
                  <PokemonSprite id={buddy.pokemonId} name={buddy.name} size="xl" />
                </div>

                {/* Classic EXP Bar */}
                <div className="w-full mt-3 rounded-xl bg-slate-950/90 border-2 border-slate-700 p-3">
                  <div className="flex justify-between items-center text-[11px] mb-1.5">
                    <span className="font-pixel text-[10px] text-cyan-300">EXP</span>
                    <span className="font-mono text-xs text-slate-300">{xpIntoLevel} / 100</span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-800 border border-slate-700 overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 transition-all duration-500"
                      style={{ width: `${xpIntoLevel}%` }}
                    />
                  </div>
                  {buddySpecies?.evolutionId && buddySpecies.evolutionLevel && (
                    <p className="text-[11px] text-amber-300/90 text-right mt-1.5 font-medium">
                      Evolves → {POKEMON_CATALOG[buddySpecies.evolutionId]?.name} at Lv.{' '}
                      {buddySpecies.evolutionLevel}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400 py-8 text-center">
                Catch a Pokémon or favorite one in your Pokédex to set your partner!
              </p>
            )}

            {/* 6-Slot Party Belt */}
            <div className="mt-4 pt-3 border-t border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="font-pixel text-[9px] text-slate-400">PARTY BELT (FAVORITES)</span>
                <span className="font-mono text-[10px] text-slate-500">{favorites.length}/6</span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {Array.from({ length: 6 }).map((_, idx) => {
                  const fav = favorites[idx];
                  if (!fav) {
                    return (
                      <div
                        key={`empty-${idx}`}
                        className="h-12 rounded-xl border-2 border-dashed border-slate-800 bg-slate-950/40 flex items-center justify-center"
                        title="Favorite a Pokémon in Pokédex to add to Party"
                      >
                        <div className="w-4 h-4 rounded-full border border-slate-700 opacity-40" />
                      </div>
                    );
                  }
                  const isActive = buddy?.uid === fav.uid;
                  return (
                    <button
                      key={fav.uid}
                      onClick={() => onSelectBuddy(fav.uid)}
                      title={`${fav.name} (Lv.${fav.level})`}
                      className={`h-12 rounded-xl border-2 flex items-center justify-center transition ${
                        isActive
                          ? 'bg-amber-400/20 border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                          : 'bg-slate-800/80 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      <PokemonSprite
                        id={fav.pokemonId}
                        name={fav.name}
                        size="sm"
                        floating={false}
                        className="scale-75"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Classic Pokémon Dialogue Alert for Morning Weather */}
        <section className="poke-dialog-box rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border-2 border-sky-400/50 flex items-center justify-center text-sky-300 shrink-0">
              <CloudSun className="w-5 h-5" />
            </div>
            <div>
              <div className="font-pixel text-[10px] text-amber-300">
                {weather ? `${weather.tempC}°C · ${weather.description.toUpperCase()}` : 'SCANNING...'}
              </div>
              <p className="text-xs text-slate-200 mt-1 leading-snug">
                {todayCaught
                  ? 'Morning prep complete! Today’s wild Pokémon is in your Pokédex.'
                  : 'A wild weather Pokémon appeared! Complete prep to catch it!'}
              </p>
            </div>
          </div>
          <button
            onClick={onNavigateWeather}
            className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-slate-900 shadow-dex-sm text-slate-950 font-pixel text-[10px] px-3 py-2.5 transition active:translate-y-0.5"
          >
            {todayCaught ? 'VIEW' : 'BATTLE'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </section>
      </div>

      {/* Right Column: Quest Log / Move-Style To-Do List */}
      <section className="lg:col-span-7 rounded-3xl border-[3px] border-slate-700 bg-slate-900 shadow-dex flex flex-col overflow-hidden">
        <div className="bg-slate-800/90 border-b-2 border-slate-700 px-6 py-3 flex items-center justify-between">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-white">TRAINER QUEST LOG</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Clear daily tasks to train {buddy?.name || 'your partner'}
            </p>
          </div>
          <div className="rounded-lg bg-slate-950 border-2 border-slate-700 px-3 py-1 font-pixel text-[10px] text-emerald-300">
            {completedCount}/{todos.length} CLEAR
          </div>
        </div>

        <div className="p-5 sm:p-6 flex-1 flex flex-col">
          {/* Add Task Form */}
          <form onSubmit={handleSubmit} className="space-y-3 mb-5">
            <div className="flex gap-2">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="New quest (e.g., Ship landing page, Study 45 mins)..."
                className="flex-1 rounded-xl bg-slate-950 border-2 border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 border-2 border-slate-900 shadow-dex-sm text-slate-950 font-pixel text-[11px] px-4 py-2.5 transition active:translate-y-0.5"
              >
                <Plus className="w-4 h-4" /> ADD
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(ELEMENT_META) as TaskElementType[]).map((type) => {
                const meta = ELEMENT_META[type];
                const active = selectedType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedType(type)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-1 text-[11px] font-bold transition ${
                      active
                        ? `${meta.badge} shadow-sm scale-[1.02]`
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {meta.icon}
                    {meta.label}
                    <span className="font-mono text-[10px] opacity-80">+{meta.xp}</span>
                  </button>
                );
              })}
            </div>
          </form>

          {/* Move-style Task Cards */}
          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[460px] pr-1">
            {todos.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-800 p-10 text-center text-slate-500 text-sm">
                Quest log empty! Add a task above to start earning EXP.
              </div>
            ) : (
              todos.map((todo) => {
                const meta = ELEMENT_META[todo.elementType];
                return (
                  <div
                    key={todo.id}
                    className={`group flex items-center justify-between gap-3 rounded-2xl border-2 p-3.5 transition ${
                      todo.completed
                        ? 'bg-slate-950/40 border-slate-800/70 opacity-60'
                        : 'bg-slate-950/90 border-slate-700/80 hover:border-amber-400/60 shadow-dex-sm'
                    }`}
                  >
                    <button
                      onClick={() => onToggleTodo(todo.id)}
                      className="flex items-center gap-3 flex-1 text-left"
                    >
                      {todo.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-500 group-hover:text-amber-400 shrink-0 transition" />
                      )}
                      <span
                        className={`text-sm font-semibold ${
                          todo.completed ? 'line-through text-slate-500' : 'text-slate-100'
                        }`}
                      >
                        {todo.title}
                      </span>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold ${meta.badge}`}
                      >
                        {meta.icon}
                        +{todo.xp} EXP
                      </span>
                      <button
                        onClick={() => onDeleteTodo(todo.id)}
                        aria-label="Delete task"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
