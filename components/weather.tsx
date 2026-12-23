"use client";

import { useEffect, useState } from "react";

// 지금 위치의 날씨: "서울 ☀️ -3°" (홈 날짜 옆).
// - 홈을 열면 바로 불러와요. 처음 한 번은 브라우저가 위치 허용을 물어봐요.
// - 허용하지 않으면 날씨만 안 보여요. 다른 지역 날씨를 대신 보여 주지 않아요.
// - 위치를 소수점 둘째 자리(약 1km)로 줄여서 두 곳에 보내요: Open-Meteo(날씨), BigDataCloud(지역 이름).
//   둘 다 무료이고 키가 없어요. BigDataCloud는 이 기기의 지금 위치를 브라우저에서 바로 보낼 때만 쓸 수 있어요.
// - 위치는 우리 서버·DB에 보내거나 저장하지 않아요. 결과만 이 기기에 30분 남겨요.

const CACHE_KEY = "weather:v3";
const MAX_AGE_MS = 30 * 60 * 1000;

type WeatherNow = { region: string; icon: string; label: string; temp: number };

type State =
  | { step: "hidden" } // 불러오는 중이거나 위치를 허용하지 않음
  | { step: "done"; weather: WeatherNow }
  | { step: "failed" };

// 날씨 번호(WMO 코드) → 이모티콘 + 화면 읽기 프로그램이 읽을 말
function describe(code: number, isDay: boolean): [icon: string, label: string] {
  if (code <= 1) return isDay ? ["☀️", "맑음"] : ["🌙", "맑음"];
  if (code === 2) return isDay ? ["⛅", "구름 조금"] : ["☁️", "구름 조금"];
  if (code === 45 || code === 48) return ["🌫️", "안개"];
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return ["❄️", "눈"];
  }
  if (code >= 51 && code <= 82) return ["🌧️", "비"];
  if (code >= 95) return ["⛈️", "뇌우"];
  return ["☁️", "흐림"];
}

function readCache(): WeatherNow | null {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
    return saved && Date.now() - saved.at < MAX_AGE_MS ? saved.weather : null;
  } catch {
    return null;
  }
}

function writeCache(weather: WeatherNow) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ weather, at: Date.now() }));
  } catch {
    // 저장하지 못해도 날씨는 보여요
  }
}

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      timeout: 10_000,
      maximumAge: MAX_AGE_MS,
    }),
  );
}

// 지역 이름을 짧게: 서울특별시 → 서울, 대구광역시 → 대구, 경기도 성남시 → 성남
function shortRegion(province = "", city = ""): string {
  const big = province.match(/^(.+?)(특별시|광역시|특별자치시)$/);
  if (big) return big[1];
  return city.replace(/(시|군)$/, "") || province;
}

// 지역 이름. 못 불러오면 빈칸 (날씨는 그대로 보여요)
async function loadRegion(place: Record<string, string>): Promise<string> {
  try {
    const query = new URLSearchParams({ ...place, localityLanguage: "ko" });
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?${query}`,
      { signal: AbortSignal.timeout(5_000) },
    );
    if (!res.ok) return "";
    const { principalSubdivision, city } = await res.json();
    return shortRegion(principalSubdivision, city);
  } catch {
    return "";
  }
}

async function loadWeather(): Promise<State> {
  let position: GeolocationPosition;
  try {
    position = await getPosition();
  } catch (error) {
    // 1 = 허용하지 않음
    const denied = (error as GeolocationPositionError)?.code === 1;
    return { step: denied ? "hidden" : "failed" };
  }

  try {
    const place = {
      latitude: position.coords.latitude.toFixed(2),
      longitude: position.coords.longitude.toFixed(2),
    };
    const regionLoading = loadRegion(place); // 날씨와 동시에 불러와요
    const query = new URLSearchParams({
      ...place,
      current: "temperature_2m,weather_code,is_day",
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(String(res.status));
    const { current } = await res.json();
    // + 0: -0.4를 반올림하면 "-0"이 되는 걸 막아요
    const temp = Math.round(current.temperature_2m) + 0;
    if (!Number.isFinite(temp)) throw new Error("no temperature");
    const [icon, label] = describe(current.weather_code, current.is_day === 1);
    const weather = { region: await regionLoading, icon, label, temp };
    writeCache(weather);
    return { step: "done", weather };
  } catch {
    return { step: "failed" };
  }
}

export function Weather() {
  const [state, setState] = useState<State>({ step: "hidden" });

  useEffect(() => {
    let alive = true;
    async function start() {
      const cached = readCache();
      const next: State = cached
        ? { step: "done", weather: cached }
        : await loadWeather();
      if (alive) setState(next);
    }
    void start();
    return () => {
      alive = false;
    };
  }, []);

  if (state.step === "hidden") return null;
  if (state.step === "done") {
    const { region, icon, label, temp } = state.weather;
    return (
      <span>
        {region && ` ${region}`}{" "}
        <span role="img" aria-label={label}>
          {icon}
        </span>{" "}
        {temp}°
      </span>
    );
  }

  return (
    <>
      {" · "}
      {/* before: 글자는 작아도 누르는 영역은 48px (docs/design.md 2-3) */}
      <button
        type="button"
        onClick={async () => {
          setState({ step: "hidden" });
          setState(await loadWeather());
        }}
        className="relative underline underline-offset-4 before:absolute before:-inset-x-2 before:-inset-y-3.5"
      >
        날씨 다시 불러오기
      </button>
    </>
  );
}
