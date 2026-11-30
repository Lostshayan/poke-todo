import React, { useState } from 'react';
import {
  MapPin,
  RefreshCw,
  CheckCircle2,
  Circle,
  Sparkles,
  Droplets,
  Wind,
  Sun,
  Search,
  Briefcase,
  Plus,
  Trash2,
} from 'lucide-react';
import { PokemonSpecies, PrepItem, WeatherCondition, WeatherData } from '../types';
import { TYPE_COLORS } from '../data/pokemonCatalog';
import { PokemonSprite } from './PokemonSprite';
import { WeatherCanvas } from './WeatherCanvas';

interface WeatherEncounterTabProps {
  weather: WeatherData;
  wildPokemon: PokemonSpecies;
  prepItems: PrepItem[];
  alreadyCaughtToday: boolean;
  onTogglePrep: (id: string) => void;
  onAddPrepItem: (label: string, icon: string) => void;
  onDeletePrepItem: (id: string) => void;
  onCatchSuccess: () => void;
  onRerollSpawn: () => void;
  onSimulateWeather: (condition: WeatherCondition) => void;
  onSearchCity: (city: string) => Promise<void>;
  onUseCurrentLocation: () => void;
}

const WEATHER_ARENA_BG: Record<WeatherCondition, string> = {
  sunny: 'from-sky-700/60 via-amber-700/35 to-emerald-950/90',
  rain: 'from-slate-900 via-sky-950/85 to-slate-950',
  thunderstorm: 'from-slate-950 via-indigo-950/90 to-purple-950/80',
  snow: 'from-sky-900/60 via-cyan-950/70 to-slate-950',
  fog: 'from-slate-700/60 via-slate-800/80 to-slate-950',
  windy: 'from-teal-900/70 via-emerald-950/70 to-slate-950',
  cloudy: 'from-slate-800/80 via-slate-900 to-slate-950',
};

const WEATHER_PLATFORM: Record<WeatherCondition, string> = {
  sunny: 'from-emerald-500/40 to-emerald-900/70 border-emerald-400/40',
  rain: 'from-sky-500/35 to-blue-900/70 border-sky-400/40',
  thunderstorm: 'from-indigo-500/35 to-purple-950/70 border-indigo-400/40',
  snow: 'from-cyan-200/35 to-sky-900/70 border-cyan-200/40',
  fog: 'from-slate-400/30 to-slate-800/70 border-slate-400/30',
  windy: 'from-teal-400/35 to-emerald-900/70 border-teal-300/40',
  cloudy: 'from-emerald-600/30 to-slate-800/70 border-emerald-500/30',
};

export const WeatherEncounterTab: React.FC<WeatherEncounterTabProps> = ({
  weather,
  wildPokemon,
  prepItems,
  alreadyCaughtToday,
  onTogglePrep,
  onAddPrepItem,
  onDeletePrepItem,
  onCatchSuccess,
  onRerollSpawn,
  onSimulateWeather,
  onSearchCity,
  onUseCurrentLocation,
}) => {
  const [cityInput, setCityInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [customPrepLabel, setCustomPrepLabel] = useState('');
  const [customPrepIcon, setCustomPrepIcon] = useState('🎒');
  const [catchPhase, setCatchPhase] = useState<'idle' | 'throwing' | 'wobbling' | 'caught'>('idle');

  const PREP_ICONS = ['🎒', '💊', '🎧', '💻', '💧', '🔑'];

  const handleAddCustomPrep = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customPrepLabel.trim();
    if (!trimmed) return;
    onAddPrepItem(trimmed, customPrepIcon);
    setCustomPrepLabel('');
  };

  const completedPrep = prepItems.filter((p) => p.completed).length;
  const allPrepDone = prepItems.length > 0 && completedPrep === prepItems.length;
  const readinessPct = prepItems.length > 0 ? Math.round((completedPrep / prepItems.length) * 100) : 0;

  const handleThrowPokeball = () => {
    if (!allPrepDone || catchPhase !== 'idle') return;
    setCatchPhase('throwing');
    setTimeout(() => setCatchPhase('wobbling'), 650);
    setTimeout(() => {
      setCatchPhase('caught');
      onCatchSuccess();
    }, 2400);
  };

  const handleCitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityInput.trim()) return;
    setSearching(true);
    await onSearchCity(cityInput.trim());
    setSearching(false);
    setCityInput('');
  };

  return (
    <div className="space-y-5">
      {/* Location & Weather Simulator Bar */}
      <div className="rounded-2xl border-2 border-slate-700 bg-slate-900/90 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-dex-sm">
        <form onSubmit={handleCitySubmit} className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="City (e.g., Tokyo, London)..."
              className="w-full rounded-xl bg-slate-950 border-2 border-slate-700 pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="rounded-xl bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 text-xs font-bold px-3 py-1.5 text-slate-200 transition"
          >
            {searching ? '...' : 'Set'}
          </button>
          <button
            type="button"
            onClick={onUseCurrentLocation}
            title="Use GPS Location"
            className="inline-flex items-center gap-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border-2 border-sky-400/40 text-sky-200 text-xs font-bold px-3 py-1.5 transition"
          >
            <MapPin className="w-3.5 h-3.5" /> GPS
          </button>
        </form>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-pixel text-[9px] text-slate-400 mr-1">SIMULATE:</span>
          {(['sunny', 'rain', 'thunderstorm', 'snow', 'fog', 'windy'] as WeatherCondition[]).map(
            (cond) => (
              <button
                key={cond}
                onClick={() => {
                  setCatchPhase('idle');
                  onSimulateWeather(cond);
                }}
                className={`rounded-lg px-2.5 py-1 font-pixel text-[9px] uppercase border-2 transition ${
                  weather.condition === cond
                    ? 'bg-amber-400 text-slate-950 border-slate-900'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cond}
              </button>
            )
          )}
        </div>
      </div>

      {/* Battle Arena + Field Bag Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Authentic Wild Battle Screen */}
        <section
          className={`lg:col-span-7 relative overflow-hidden rounded-3xl border-[4px] border-slate-700 bg-gradient-to-b ${WEATHER_ARENA_BG[weather.condition]} p-5 min-h-[460px] flex flex-col justify-between shadow-dex`}
        >
          <WeatherCanvas condition={weather.condition} />

          {/* Top Row: Wild Pokémon HUD Box (Gen 4/5 Style) + Weather Telemetry */}
          <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
            {/* Wild Nameplate HUD */}
            <div className="rounded-2xl rounded-tl-none border-[3px] border-slate-300 bg-slate-900/90 px-4 py-2.5 shadow-lg min-w-[230px]">
              <div className="flex items-center justify-between gap-3">
                <span className="font-pixel text-xs text-white">{wildPokemon.name}</span>
                <span className="font-pixel text-[9px] rounded bg-rose-500 text-white px-1.5 py-0.5">
                  WILD
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-1.5">
                {wildPokemon.types.map((t) => (
                  <span
                    key={t}
                    className={`font-pixel text-[8px] uppercase px-2 py-0.5 rounded border ${
                      TYPE_COLORS[t] || 'bg-slate-800 text-slate-200 border-slate-700'
                    }`}
                  >
                    {t}
                  </span>
                ))}
              </div>
              {/* Catch Readiness HP-style Bar */}
              <div className="mt-2 flex items-center gap-2">
                <span className="font-pixel text-[9px] text-amber-300">PREP</span>
                <div className="flex-1 h-2.5 rounded-full bg-slate-800 border border-slate-600 overflow-hidden p-0.5">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      readinessPct === 100
                        ? 'bg-emerald-400'
                        : readinessPct >= 50
                          ? 'bg-amber-400'
                          : 'bg-rose-500'
                    }`}
                    style={{ width: `${readinessPct}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] text-slate-300">{readinessPct}%</span>
              </div>
            </div>

            {/* Weather Telemetry */}
            <div className="rounded-2xl border-2 border-white/15 bg-black/45 backdrop-blur-md px-3.5 py-2 text-right">
              <div className="flex items-center justify-end gap-1.5 text-[11px] font-bold text-sky-300">
                <MapPin className="w-3 h-3" /> {weather.locationName}
              </div>
              <div className="font-pixel text-base text-white mt-0.5">{weather.tempC}°C</div>
              <div className="flex items-center justify-end gap-2.5 text-[10px] text-slate-300 mt-1">
                <span className="inline-flex items-center gap-0.5">
                  <Sun className="w-3 h-3 text-amber-300" /> {weather.uvIndex}
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <Droplets className="w-3 h-3 text-sky-300" /> {weather.humidity}%
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <Wind className="w-3 h-3 text-emerald-300" /> {weather.windKmh}
                </span>
              </div>
            </div>
          </div>

          {/* Center Stage: Animated Pokémon on Terrain Platform */}
          <div className="relative z-10 flex flex-col items-center justify-center my-4">
            {catchPhase === 'idle' && (
              <div className="relative flex flex-col items-center">
                <div
                  className={`absolute -bottom-2 w-44 h-12 rounded-[100%] bg-gradient-to-b border-2 ${WEATHER_PLATFORM[weather.condition]}`}
                />
                <PokemonSprite id={wildPokemon.id} name={wildPokemon.name} size="xl" />
              </div>
            )}

            {catchPhase === 'throwing' && (
              <div className="flex flex-col items-center py-6">
                <PokemonSprite id={wildPokemon.id} name={wildPokemon.name} size="xl" capturing />
                <div className="w-12 h-12 rounded-full border-4 border-slate-900 bg-gradient-to-b from-rose-500 via-rose-500 to-white animate-pokeball-throw shadow-xl relative">
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 bg-slate-900" />
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-slate-900" />
                </div>
              </div>
            )}

            {catchPhase === 'wobbling' && (
              <div className="flex flex-col items-center py-10">
                <div className="w-14 h-14 rounded-full border-4 border-slate-900 bg-gradient-to-b from-rose-500 via-rose-500 to-white animate-pokeball-wobble shadow-2xl relative">
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 bg-slate-900" />
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-slate-900" />
                </div>
              </div>
            )}

            {catchPhase === 'caught' && (
              <div className="flex flex-col items-center py-4">
                <div className="relative">
                  <Sparkles className="w-10 h-10 text-amber-300 absolute -top-3 -right-4 animate-sparkle-burst" />
                  <PokemonSprite id={wildPokemon.id} name={wildPokemon.name} size="xl" />
                </div>
              </div>
            )}
          </div>

          {/* Bottom Classic Battle Dialogue & Action Bar */}
          <div className="relative z-10 poke-dialog-box rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-100 leading-relaxed flex-1">
              {catchPhase === 'wobbling' ? (
                <span className="font-pixel text-[11px] text-amber-300 animate-pulse">
                  Shake... Shake... Catching {wildPokemon.name}...
                </span>
              ) : catchPhase === 'caught' || alreadyCaughtToday ? (
                <span className="font-pixel text-[11px] text-emerald-300">
                  Gotcha! {wildPokemon.name} was added to your Pokédex!
                </span>
              ) : (
                <>
                  <span className="font-pixel text-[10px] text-amber-300 block mb-1">
                    A wild {wildPokemon.name} appeared in {weather.description}!
                  </span>
                  <span className="text-slate-300">{wildPokemon.flavor}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
              <button
                onClick={() => {
                  setCatchPhase('idle');
                  onRerollSpawn();
                }}
                title="Find another wild Pokémon"
                className="rounded-xl bg-slate-800 hover:bg-slate-700 border-2 border-slate-600 p-2.5 text-slate-200 transition"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                onClick={handleThrowPokeball}
                disabled={!allPrepDone || catchPhase !== 'idle' || alreadyCaughtToday}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 font-pixel text-[10px] transition ${
                  alreadyCaughtToday
                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300 cursor-default'
                    : allPrepDone && catchPhase === 'idle'
                      ? 'bg-rose-500 hover:bg-rose-400 border-slate-900 shadow-dex-red text-white cursor-pointer active:translate-y-0.5'
                      : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                }`}
              >
                {alreadyCaughtToday
                  ? 'CAUGHT ✓'
                  : allPrepDone
                    ? 'THROW BALL!'
                    : `PREP ${completedPrep}/${prepItems.length}`}
              </button>
            </div>
          </div>
        </section>

        {/* Field Bag / Morning Prep Checklist */}
        <section className="lg:col-span-5 rounded-3xl border-[3px] border-slate-700 bg-slate-900 shadow-dex overflow-hidden flex flex-col justify-between">
          <div>
            <div className="bg-slate-800/90 border-b-2 border-slate-700 px-5 py-3 flex items-center justify-between">
              <span className="font-pixel text-[11px] text-sky-300 flex items-center gap-2">
                <Briefcase className="w-4 h-4" /> TRAINER BAG · PREP
              </span>
              <span className="font-pixel text-[10px] text-emerald-300">{readinessPct}%</span>
            </div>

            <div className="p-5">
              <p className="text-xs text-slate-400 mb-4">
                Pack these weather essentials before leaving home, or add your own daily items.
              </p>

              {/* Add Custom Daily Prep Form */}
              <form onSubmit={handleAddCustomPrep} className="mb-4 space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customPrepLabel}
                    onChange={(e) => setCustomPrepLabel(e.target.value)}
                    placeholder="Add custom item (e.g., Gym bag, Laptop)..."
                    className="flex-1 rounded-xl bg-slate-950 border-2 border-slate-700 px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-sky-400 hover:bg-sky-300 border-2 border-slate-900 shadow-dex-sm text-slate-950 font-pixel text-[9px] px-3 py-2 transition active:translate-y-0.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> ADD
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-pixel text-[8px] text-slate-400 mr-1">ICON:</span>
                  {PREP_ICONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setCustomPrepIcon(icon)}
                      className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center border transition ${
                        customPrepIcon === icon
                          ? 'bg-sky-500/25 border-sky-400 scale-105'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </form>

              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {prepItems.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
                    No items in your bag. Add a custom daily item above!
                  </div>
                ) : (
                  prepItems.map((item) => (
                    <div
                      key={item.id}
                      className={`group flex items-start gap-2 rounded-2xl border-2 p-3 transition ${
                        item.completed
                          ? 'bg-emerald-500/15 border-emerald-400/50'
                          : 'bg-slate-950/80 border-slate-700 hover:border-amber-400/60 shadow-dex-sm'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onTogglePrep(item.id)}
                        className="flex items-start gap-3 flex-1 text-left"
                      >
                        <div className="mt-0.5 shrink-0">
                          {item.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-500 group-hover:text-amber-400 transition" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div
                            className={`text-sm font-bold ${
                              item.completed ? 'text-emerald-200 line-through' : 'text-white'
                            }`}
                          >
                            <span className="mr-1.5">{item.icon}</span>
                            {item.label}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">{item.reason}</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeletePrepItem(item.id)}
                        aria-label="Remove prep item"
                        title="Remove item"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="mx-5 mb-5 rounded-2xl bg-slate-950 border-2 border-slate-800 p-3.5 text-xs text-slate-400">
            <span className="font-pixel text-[9px] text-amber-300 block mb-1">POKéDEX LOGGING</span>
            Catching {wildPokemon.name} records today’s weather ({weather.tempC}°C) and your packed
            checklist into your permanent archive.
          </div>
        </section>
      </div>
    </div>
  );
};
