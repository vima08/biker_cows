import type { InputController } from '../core/InputController';
import { ARCHIVE } from './content';
import { archivePortrait } from './ArchivePortrait';
import { article } from './ExtrasView';
import { MISSIONS, missionLocation } from './missionContent';
import { WorldMapView } from './WorldMapView';
import './mission.css';

type HeroSelection = { names: string[]; selected: () => number[]; choose: (player: number, hero: number) => void; available: () => boolean };

function node(tag: string, className: string, text = '') {
  const element = document.createElement(tag); element.className = className; element.textContent = text; return element;
}
export class MissionJournal {
  private readonly root = node('section', 'extras mission-journal');
  private readonly card = node('div', 'mission-card');
  private readonly read = new Set<number>();
  private readonly briefed = new Set<number>();
  private readonly defeated = new Set<number>();
  private map?: WorldMapView;
  private segment = 0;
  private progress = 0;
  private hero = 0;
  private kind = '';
  private resume?: () => void;
  private previousFocus: HTMLElement | null = null;
  private readyAt = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly resetControls: () => void, private readonly selection: HeroSelection) {
    this.root.hidden = true; this.root.lang = 'ru'; this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-modal', 'true'); this.root.setAttribute('aria-labelledby', 'mission-heading');
    this.root.append(this.card); document.body.append(this.root);
    this.root.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const controls = [...this.root.querySelectorAll<HTMLElement>('button, [tabindex="0"]')];
      const first = controls[0], last = controls[controls.length-1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    });
  }
  get active() { return !this.root.hidden; }
  get snapshot() { return { open: this.active, view: this.kind, segment: this.segment, briefed: [...this.briefed], defeated: [...this.defeated], read: [...this.read] }; }
  reset() { if (this.active) this.close(); this.resume = undefined; this.dossierBack = undefined; this.briefed.clear(); this.defeated.clear(); this.read.clear(); }
  context(segment: number, progress: number, hero: number, automatic: boolean) {
    this.segment = segment; this.progress = progress; this.hero = hero;
    if (automatic && !this.active && !this.briefed.has(segment)) this.briefing();
  }
  private button(text: string, action: () => void) {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = text; button.onclick = action; return button;
  }
  private show(kind: string, title: string, subtitle: string) {
    if (!this.active) this.previousFocus = document.activeElement as HTMLElement;
    this.resetControls(); this.map?.destroy(); this.map = undefined;
    this.root.hidden = false; this.kind = kind; this.root.dataset.view = kind;
    this.readyAt = performance.now() + 250;
    this.canvas.setAttribute('aria-hidden', 'true'); this.card.replaceChildren();
    const heading = node('h1', '', title); heading.id = 'mission-heading';
    this.card.append(node('div', 'extras-kicker', subtitle), heading);
  }
  private focus() {
    const heroSwitch = this.kind === 'briefing' && this.selection.available() ? ' · ◀▶ героиня' : '';
    const hint = this.kind === 'dossier' ? 'Геймпад: ▲▼ листать · Ⓐ / Ⓑ — назад' : `Геймпад: Ⓐ выбрать · ▲▼ кнопки · Start — дальше · Ⓑ — назад${heroSwitch}`;
    this.card.append(node('p', 'mission-pad-hint', hint));
    this.focusFirst();
  }
  private focusFirst() { (this.card.querySelector<HTMLButtonElement>('.mission-actions button') ?? this.card.querySelector<HTMLButtonElement>('button'))?.focus({ preventScroll: true }); this.card.scrollTop = 0; }
  private close() {
    this.map?.destroy(); this.map = undefined; this.root.hidden = true; this.canvas.removeAttribute('aria-hidden');
    this.resetControls(); (this.previousFocus?.isConnected ? this.previousFocus : this.canvas)?.focus();
  }
  briefing() {
    this.briefed.add(this.segment);
    const mission = MISSIONS[this.segment];
    this.show('briefing', mission.title, `Брифинг ${this.segment + 1} / 4 · ${mission.subtitle}`);
    const body = node('div', 'mission-body'), text = node('div', 'mission-text');
    const radio = node('blockquote', 'mission-radio');
    for (const { who, line } of mission.radio) {
      const row = node('p', 'mission-radio-line');
      row.append(node('span', 'mission-radio-who', `${who}: `), `«${line}»`);
      radio.append(row);
    }
    text.append(node('p', 'mission-objective', mission.objective), node('p', 'mission-copy', mission.briefing),
      radio, node('p', 'mission-hint', mission.hint));
    this.map = new WorldMapView(missionLocation(this.segment, this.progress)); body.append(text, this.map.root); this.card.append(body);
    if (this.selection.available()) {
      const roster = node('div', 'mission-roster');
      roster.append(node('p', 'mission-hint', 'Выберите героиню перед выездом. Оружие и прогресс сохраняются.'));
      this.selection.selected().forEach((selected, player) => {
        const group = node('div', 'mission-hero-options');
        group.setAttribute('role', 'group'); group.setAttribute('aria-label', `Героиня P${player + 1}`);
        group.append(node('span', 'mission-hint', `P${player + 1}`));
        this.selection.names.forEach((name, hero) => {
          const button = this.button(name, () => {
            this.selection.choose(player, hero);
            if (player === 0) this.hero = hero;
            group.querySelectorAll('button').forEach((option, index) => option.setAttribute('aria-pressed', String(index === hero)));
          });
          button.setAttribute('aria-pressed', String(selected === hero)); group.append(button);
        });
        roster.append(group);
      });
      this.card.append(roster);
    }
    const actions = node('div', 'mission-actions'); actions.append(
      this.button('Начать миссию', () => this.close()),
      this.button('О героине', () => this.dossier(0, this.hero, () => this.briefing())));
    this.card.append(actions); this.focus();
  }
  debrief(segment: number, next: () => void): boolean {
    if (this.defeated.has(segment)) return false;
    this.defeated.add(segment); this.segment = segment; this.progress = 1; this.resume = next;
    this.victory(); return true;
  }
  private victory() {
    const mission = MISSIONS[this.segment], boss = ARCHIVE[1].entries[this.segment];
    this.show('victory', 'Путь открыт', `Победа · ${boss.title.replace(/`/g, '')}`);
    this.card.append(node('p', 'mission-objective', mission.outcome));
    this.map = new WorldMapView(missionLocation(this.segment, 1)); this.card.append(this.map.root);
    const actions = node('div', 'mission-actions'); actions.append(
      this.button(this.segment === 3 ? 'К эпилогу' : 'Продолжить маршрут', () => this.continue()),
      this.button('Прочитать биографию босса', () => this.dossier(1, this.segment, () => this.victory())));
    this.card.append(actions); this.focus();
  }
  private continue() { const next = this.resume; this.resume = undefined; this.close(); next?.(); }
  private dossier(section: number, index: number, back: () => void) {
    const entry = ARCHIVE[section].entries[index];
    if (section === 1) this.read.add(index);
    this.show('dossier', entry.title.replace(/`/g, ''), section === 1 ? 'Архив Венеры · Досье противника' : 'Архив Венеры · Личное дело');
    const reader = node('article', 'mission-dossier'); reader.tabIndex = 0;
    if (entry.portrait) reader.append(archivePortrait(entry));
    reader.append(article(entry.body));
    this.card.append(reader, this.button('Назад', back)); this.dossierBack = back; this.focus();
  }
  private dossierBack?: () => void;
  openMap() {
    this.show('map', 'Маршрут команды', 'Карта Венеры · M / Esc — вернуться');
    this.card.append(node('p', 'mission-objective', `${MISSIONS[this.segment].title} · ${Math.round(this.progress * 100)}% маршрута`));
    this.map = new WorldMapView(missionLocation(this.segment, this.progress)); this.card.append(this.map.root);
    const actions = node('div', 'mission-actions'); actions.append(this.button('Вернуться в игру', () => this.close()),
      this.button('Задача миссии', () => this.briefing()));
    if (this.defeated.size) for (const index of this.defeated)
      actions.append(this.button(`Досье: ${ARCHIVE[1].entries[index].title.split(' — ')[0]}`, () => this.dossier(1, index, () => this.openMap())));
    this.card.append(actions); this.focus();
  }
  /** Buttons a gamepad can cycle through: the view's main actions, or the dossier's Back. */
  private padTargets(): HTMLButtonElement[] {
    const actions = [...this.card.querySelectorAll<HTMLButtonElement>('.mission-actions button')];
    return actions.length ? actions : [...this.card.querySelectorAll<HTMLButtonElement>(':scope > button')];
  }

  /** The action a gamepad confirm should trigger. DOM focus is only a hint. */
  private padCurrent(): HTMLButtonElement | undefined {
    const targets = this.padTargets(), active = document.activeElement;
    return targets.find(target => target === active) ?? targets[0];
  }

  /**
   * Gamepad handling must not depend on DOM focus: a stray mouse click, a
   * loading map image or a pad sitting in slot 2 previously left the briefing
   * deaf to A/Start. Both pads are accepted; A activates the highlighted
   * button (primary by default), Start always takes the primary action.
   */
  update(input: InputController, dt: number) {
    const pad = (button: string) => input.tap(`P1Pad${button}`, `P2Pad${button}`);
    if (this.map?.expanded && (input.tap('Escape') || pad('Jump'))) { this.map.setFullscreen(false); return; }
    this.map?.update(input, dt);
    if (performance.now() < this.readyAt) return;
    if (this.kind === 'briefing' && this.selection.available()) {
      for (let player = 0; player < this.selection.selected().length; player++) {
        const direction = input.tap(`P${player + 1}PadRight`) ? 1 : input.tap(`P${player + 1}PadLeft`) ? -1 : 0;
        if (direction) {
          const selected = this.selection.selected()[player];
          const next = (selected + direction + this.selection.names.length) % this.selection.names.length;
          this.card.querySelectorAll('.mission-hero-options')[player]?.querySelectorAll('button')[next]?.click();
        }
      }
    }
    if (input.tap('Escape','KeyM') || pad('Jump')) {
      if (this.kind === 'dossier') this.dossierBack?.();
      else if (this.kind === 'victory') this.continue();
      else this.close();
      return;
    }
    if (this.kind !== 'dossier' && !this.map?.focused) {
      const step = pad('Down') ? 1 : pad('Up') ? -1 : 0;
      const targets = this.padTargets();
      if (step && targets.length) {
        const index = Math.max(0, targets.indexOf(this.padCurrent()!));
        targets[(index + step + targets.length) % targets.length].focus({ preventScroll: true });
      }
    }
    if (pad('Fire')) { this.padCurrent()?.click(); return; }
    if (pad('Start')) {
      if (this.kind === 'dossier') this.dossierBack?.();
      else this.padTargets()[0]?.click();
      return;
    }
    if (input.tap('Enter') && !(document.activeElement instanceof HTMLButtonElement)) {
      if (this.kind === 'victory') this.continue(); else if (this.kind !== 'dossier') this.close();
    }
    if (this.kind === 'dossier') {
      const reader = this.card.querySelector('.mission-dossier');
      if (reader) reader.scrollTop += ((input.down('PageDown','ArrowDown','P1PadDown','P2PadDown') ? 1 : 0) - (input.down('PageUp','ArrowUp','P1PadUp','P2PadUp') ? 1 : 0)) * dt * 380;
    }
  }
}
