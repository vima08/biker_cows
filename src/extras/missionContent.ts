import type { MapLocation } from './WorldMapView';

/** One line of in-world radio chatter shown under a briefing. */
export interface RadioLine { who: string; line: string }

export interface Mission {
  title: string;
  /** Short mood line under the title. */
  subtitle: string;
  /** One sentence the player can act on. Stays in-world, no UI vocabulary. */
  objective: string;
  /** Scene-setting prose: what the heroines see, smell and hear right now. */
  briefing: string;
  /** Two or three lines of team radio; reveals character, not mechanics. */
  radio: readonly RadioLine[];
  /** The only place for control advice, phrased as a road tip. */
  hint: string;
  /** Shown on the victory card; bridges into the next mission. */
  outcome: string;
  /** Normalised polyline on the world map, used by the "you are here" marker. */
  path: readonly (readonly [number, number])[];
}

/*
 * Writing guide for these texts (see docs/mission-journal.md):
 * - Briefings are short scenes, not design notes. Show the city, keep the
 *   heroines' voices distinct (Cassia leads, Bruna is dry and practical, Nova
 *   is reckless and warm), never mention buttons outside `hint`.
 * - Do not assume which heroine P1 picked; lines are team radio.
 * - Canon lives in docs/story.md, docs/narrative.md and docs/heroines.md.
 */
export const MISSIONS: readonly Mission[] = [
  {
    title: 'Venus Highway',
    subtitle: 'Выходной отменяется',
    objective: 'Прорваться по эстакаде к городу. Где-то впереди дорогу держит Magma Mauler.',
    briefing: 'Дым над Venus City встаёт ровным столбом — так горят не мусорные баки, а подстанции. Городская волна шипит пустотой, резервные линии молчат. На въезде на эстакаду мигают чужие маячки: «дорожный патруль», которого вчера здесь не было, бьёт по всему, что движется. Песок ещё не высох на шерсти, а магистраль уже стала линией фронта.',
    radio: [
      { who: 'Nova', line: 'Они палят по водовозам. По водовозам, Кэсс!' },
      { who: 'Bruna', line: 'Маркировка Директората. Бронеплиты свежие. Это готовили не вчера.' },
      { who: 'Cassia', line: 'Значит, проедем раньше, чем они закончат. Держим строй.' },
    ],
    hint: 'Совет с дороги: держите огонь и меняйте полосу. Прыжок уводит от мин и таранов.',
    outcome: 'Mauler дымится у отбойника. Дальше эстакада обрушена, и Nova уже машет в сторону старого съезда на Sulfur Run.',
    path: [[.18,.46],[.30,.30],[.43,.27]],
  },
  {
    title: 'Sulfur Run',
    subtitle: 'Обход через серные пустоши',
    objective: 'Пройти обход и выбить из седла Road King.',
    briefing: 'Sulfur Run — старая грунтовка сквозь жёлтый туман, где пахнет горелым тормозным маслом и серой. Здесь хозяйничают Шакалы: берут плату за проезд, а кто не платит — уезжает в кювет. Команда разделяется — двое уходят сервисной веткой открывать въезд в район, прорыв по трассе остаётся за одной. В потоке грузовиков и гражданских машин пушки молчат: всё решают руль, газ и кулак.',
    radio: [
      { who: 'Bruna', line: 'Шакалы держат обход по контракту. Им платят за каждую сорванную колонну.' },
      { who: 'Nova', line: 'Тогда мы — колонна, которую сорвать не выйдет.' },
      { who: 'Road King, перехват', line: 'Победишь — проедешь. Только здесь ещё никто не побеждал.' },
    ],
    hint: 'Совет с дороги: газ и тормоз задают дистанцию. Подъезжайте к сопернику сбоку и бейте. Масляные пятна лучше объехать.',
    outcome: 'Road King кувыркается по обочине, а Шакалы разъезжаются, не дожидаясь приказа. Служебный въезд открыт — встречаемся у Motor Works.',
    path: [[.47,.30],[.51,.37],[.60,.42],[.61,.50],[.72,.50]],
  },
  {
    title: 'Furnace District',
    subtitle: 'Вернуть свет городу',
    objective: 'Пройти заводской район пешком и сбросить The Forge Overseer с распределителя.',
    briefing: 'Байки остаются у Motor Works: дальше ворота заварены, а переулки слишком узки для мотора. Furnace District сидит без света — витрины Cinder Avenue закрыты ставнями, на перекрёстках курят громилы в заводских робах. Над крышами гудит The Furnace. Там Overseer держит резервную сеть и раздаёт электричество тем, кто согласен молчать.',
    radio: [
      { who: 'Механик Motor Works', line: 'Нижние проходы перекрыты, но Ash Lane ещё дышит. Мы подсветим вам дорогу.' },
      { who: 'Bruna', line: 'Этот гудок столько лет звал меня на смену. Сегодня пусть позовёт домой.' },
      { who: 'Cassia', line: 'Держимся вместе. Каждый освобождённый цех — ещё одна рука за город.' },
    ],
    hint: 'Совет с улицы: соединяйте удары в серии и бейте в прыжке. Спецприём раскидывает толпу, но тратит запас.',
    outcome: 'Overseer повержен, рубильник снова у кооперативов. Над районом один за другим загораются фонари — и в ту же секунду радар ловит взлетающий Dreadnought.',
    path: [[.42,.79],[.49,.82],[.57,.87],[.65,.82],[.74,.86],[.83,.90],[.94,.89]],
  },
  {
    title: 'Venus Highway · Финал',
    subtitle: 'Последний рывок',
    objective: 'Догнать Sulfur Dreadnought и сбить его до удара по городу.',
    briefing: 'За спиной загораются окна — город снова свой. Но над эстакадой ползёт тень размером с квартал: Dreadnought питается от собственного реактора и уже разворачивает орудия к освобождённым улицам. Серный Тиран вещает на всех частотах: без него Венера погибнет. Ответ будет коротким и очень громким.',
    radio: [
      { who: 'Bruna', line: 'Сеть снова городская. Но у него свой реактор.' },
      { who: 'Nova', line: 'Значит, догоняем.' },
      { who: 'Cassia', line: 'На байки. Город держит район — мы держим небо над дорогой.' },
    ],
    hint: 'Совет с дороги: вспышка перед залпом — это окно для манёвра. Сбивайте капсулы, пока они не взяли вас в клещи.',
    outcome: 'Dreadnought рушится в серный туман. В эфире вместо приказов — голоса районов: дорога открыта, заводы работают. Пора домой.',
    path: [[.80,.32],[.84,.27],[.84,.18]],
  },
];

export function missionLocation(segment: number, progress: number): MapLocation {
  const mission = MISSIONS[segment], path = mission.path;
  const position = Math.max(0, Math.min(1, progress)) * (path.length - 1);
  const index = Math.min(path.length - 2, Math.floor(position)), t = position - index;
  return { x: path[index][0] + (path[index+1][0] - path[index][0]) * t,
    y: path[index][1] + (path[index+1][1] - path[index][1]) * t, label: mission.title };
}
