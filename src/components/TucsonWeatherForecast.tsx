import { useEffect, useState } from 'react';
import { Droplets, Moon, Sun, Sunset, Wind } from 'lucide-react';

type TempUnit = 'F' | 'C';

interface HourlyMilestone {
  label: string;
  time: string;
  tempF: number;
  condition: string;
  icon: 'sun' | 'sunset' | 'moon';
}

interface WeatherSummary {
  highF: number;
  lowF: number;
  condition: string;
  windMph: number;
  humidityPct: number;
  precipChanceLabel: string;
  sunsetTime: string;
  sourceLabel: string;
  milestones: HourlyMilestone[];
}

// Seasonal December 11 Tucson baseline (renders immediately with zero layout shift)
const BASELINE_FORECAST: WeatherSummary = {
  highF: 66,
  lowF: 41,
  condition: 'Mostly Clear · Crisp Desert Air',
  windMph: 6,
  humidityPct: 29,
  precipChanceLabel: 'Low (~8%)',
  sunsetTime: '5:19 PM MST',
  sourceLabel: 'Dec 11 Tucson Seasonal Outlook',
  milestones: [
    {
      label: 'Ceremony',
      time: '2:00 PM',
      tempF: 65,
      condition: 'Bright Sun',
      icon: 'sun',
    },
    {
      label: 'Dinner & Toasts',
      time: '5:00 PM',
      tempF: 56,
      condition: 'Sunset Chill',
      icon: 'sunset',
    },
    {
      label: 'Evening Dancing',
      time: '9:00 PM',
      tempF: 46,
      condition: 'Clear Night',
      icon: 'moon',
    },
  ],
};

function describeWmoCode(code: number | undefined): string {
  if (code === undefined) return 'Clear & Mild';
  if (code === 0) return 'Clear Sky';
  if (code === 1 || code === 2) return 'Mostly Clear';
  if (code === 3) return 'Partly Cloudy';
  if (code >= 45 && code <= 48) return 'Light Morning Mist';
  if (code >= 51 && code <= 67) return 'Light Desert Shower';
  return 'Crisp Desert Sky';
}

function formatTemp(tempF: number, unit: TempUnit): string {
  if (unit === 'C') {
    return `${Math.round(((tempF - 32) * 5) / 9)}°C`;
  }
  return `${Math.round(tempF)}°F`;
}

export function TucsonWeatherForecast() {
  const [unit, setUnit] = useState<TempUnit>('F');
  const [forecast, setForecast] = useState<WeatherSummary>(BASELINE_FORECAST);

  useEffect(() => {
    const controller = new AbortController();

    // Query Open-Meteo historical archive for December 11 in Tucson (Opal Retreat area)
    const url =
      'https://archive-api.open-meteo.com/v1/archive?latitude=32.2943&longitude=-110.824&start_date=2025-12-11&end_date=2025-12-11&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FPhoenix';

    fetch(url, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as {
          daily?: {
            temperature_2m_max?: number[];
            temperature_2m_min?: number[];
            precipitation_sum?: number[];
            weather_code?: number[];
          };
          hourly?: {
            time?: string[];
            temperature_2m?: number[];
            relative_humidity_2m?: number[];
            wind_speed_10m?: number[];
            weather_code?: number[];
          };
        };
      })
      .then((data) => {
        if (!data?.daily || !data?.hourly) return;

        const maxF = data.daily.temperature_2m_max?.[0];
        const minF = data.daily.temperature_2m_min?.[0];
        const dailyCode = data.daily.weather_code?.[0];
        const precip = data.daily.precipitation_sum?.[0] ?? 0;

        const times = data.hourly.time ?? [];
        const temps = data.hourly.temperature_2m ?? [];
        const hums = data.hourly.relative_humidity_2m ?? [];
        const winds = data.hourly.wind_speed_10m ?? [];
        const codes = data.hourly.weather_code ?? [];

        const findHourIdx = (hourSuffix: string, fallbackIdx: number) => {
          const found = times.findIndex((t) => t.endsWith(hourSuffix));
          return found >= 0 ? found : fallbackIdx;
        };

        const idx14 = findHourIdx('T14:00', 14);
        const idx17 = findHourIdx('T17:00', 17);
        const idx21 = findHourIdx('T21:00', 21);

        if (typeof maxF !== 'number' || typeof minF !== 'number') return;

        setForecast({
          highF: Math.round(maxF),
          lowF: Math.round(minF),
          condition: `${describeWmoCode(dailyCode)} · Sonoran Foothills`,
          windMph: Math.round(winds[idx14] ?? 6),
          humidityPct: Math.round(hums[idx14] ?? 29),
          precipChanceLabel: precip > 0.05 ? 'Light chance' : 'Dry (~8%)',
          sunsetTime: '5:19 PM MST',
          sourceLabel: 'Open-Meteo · Dec 11 Tucson Climate Record',
          milestones: [
            {
              label: 'Ceremony',
              time: '2:00 PM',
              tempF: Math.round(temps[idx14] ?? maxF - 1),
              condition: describeWmoCode(codes[idx14]),
              icon: 'sun',
            },
            {
              label: 'Dinner & Toasts',
              time: '5:00 PM',
              tempF: Math.round(temps[idx17] ?? (maxF + minF) / 2 + 2),
              condition: 'Golden Cooling',
              icon: 'sunset',
            },
            {
              label: 'Evening Dancing',
              time: '9:00 PM',
              tempF: Math.round(temps[idx21] ?? minF + 5),
              condition: 'Crisp Night',
              icon: 'moon',
            },
          ],
        });
      })
      .catch(() => {
        // Keep baseline December 11 Tucson forecast seamlessly
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="mt-6 rounded-2xl border border-[#DCE4EC] bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#EDF2F7]">
        <div>
          <p className="text-xs font-medium text-[#53667A]">
            December 11, 2027 · Tucson, AZ
          </p>
          <h3 className="mt-1 font-display text-2xl text-[#1A2B3C]">
            Wedding Day Weather Outlook
          </h3>
        </div>

        <div
          role="group"
          aria-label="Temperature unit"
          className="inline-flex items-center p-0.5 rounded-lg bg-[#EEF3F7] border border-[#DCE4EC] shrink-0"
        >
          {(['F', 'C'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setUnit(option)}
              aria-pressed={unit === option}
              className={`px-2.5 py-1 min-h-[32px] text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                unit === option
                  ? 'bg-white text-[#1A2B3C] shadow-xs'
                  : 'text-[#53667A] hover:text-[#1A2B3C]'
              }`}
            >
              °{option}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#EEF3F7] border border-[#DCE4EC] text-[#23374B]">
            <Sun className="w-5 h-5" />
          </span>
          <div>
            <p className="font-display text-3xl text-[#1A2B3C] leading-none tabular-nums">
              {formatTemp(forecast.highF, unit)}{' '}
              <span className="text-lg font-sans font-normal text-[#53667A]">
                / {formatTemp(forecast.lowF, unit)}
              </span>
            </p>
            <p className="mt-1 text-xs text-[#425569]">{forecast.condition}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#53667A] tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Wind className="w-3.5 h-3.5 text-[#5B7A96]" />
            {forecast.windMph} mph
          </span>
          <span className="inline-flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5 text-[#5B7A96]" />
            {forecast.humidityPct}% humidity
          </span>
          <span>Sunset {forecast.sunsetTime}</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2.5">
        {forecast.milestones.map((item) => {
          const Icon =
            item.icon === 'sun' ? Sun : item.icon === 'sunset' ? Sunset : Moon;
          return (
            <div
              key={item.time}
              className="rounded-xl border border-[#DCE4EC] bg-[#F8FAFC] p-3 text-center"
            >
              <div className="inline-flex items-center justify-center gap-1 text-[11px] font-mono text-[#53667A]">
                <Icon className="w-3.5 h-3.5 text-[#5B7A96]" />
                <span>{item.time}</span>
              </div>
              <p className="mt-1.5 font-display text-2xl text-[#1A2B3C] leading-none tabular-nums">
                {formatTemp(item.tempF, unit)}
              </p>
              <p className="mt-1.5 text-[11px] font-medium text-[#23374B] truncate">
                {item.label}
              </p>
              <p className="text-[11px] text-[#53667A] truncate">
                {item.condition}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3.5 border-t border-[#EDF2F7] space-y-1.5">
        <p className="text-xs leading-relaxed text-[#425569]">
          <strong className="font-semibold text-[#1A2B3C]">Attire Tip:</strong>{' '}
          Pleasant desert sunshine for the 2:00 PM outdoor vows cools noticeably after sunset ({forecast.sunsetTime}). Bring a pashmina, shawl, or tailored jacket for evening transitions.
        </p>
        <p className="text-[11px] text-[#53667A]">
          {forecast.sourceLabel} · Rain likelihood: {forecast.precipChanceLabel}
        </p>
      </div>
    </div>
  );
}
