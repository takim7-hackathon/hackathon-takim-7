import * as sim from '../sim/index.js';
import { GAME } from '../sim/balance.js';
import { GameScene } from '../scene/gameScene.js';
import { renderMenu, infoModalHtml } from './menu.js';
import { renderHud, renderEventBar, renderBottom } from './hud.js';
import { renderPalette, renderInspector } from './panels.js';
import {
  daySummaryHtml, endingHtml, settingsHtml, breakdownHtml,
} from './modals.js';
import {
  ENTRIES, structureName, limitInfo, startCost, num,
} from './format.js';

import { loadSettings, saveSettings } from './settings.js';
import { icon } from './icons.js';
import {
  initSound, playMusic, playSound, prepareSound, setSound, soundReady,
} from './sound.js';
import { CAPTIONS, openingGateHtml, openingHtml } from './opening.js';
import { coachHtml, introHtml, placedNotice, stepInfo } from './guide.js';
import { goodCells, suggestCell } from '../sim/guide.js';

// Kendi sesi olan ya da sessiz kalması gereken düğmeler
const QUIET_ACTIONS = new Set(['end-day', 'mission', 'sound', 'toggle-sound', 'skip-opening', 'start-opening']);
const SAVE_KEY = 'takim7-habitat-save-v1';

function freshView() {
  return {
    screen: 'menu',
    draftRegion: 'slater-plain',
    saved: null,
    selectedType: null,
    selectedUid: null,
    moveUid: null,
    hover: null,
    preview: null,
    moveCheck: null,
    modal: null,
  };
}

export function createApp(root) {
  const app = {
    root,
    el: {},
    state: null,
    view: freshView(),
    scene: null,
    toastTimers: new Set(),

    init() {
      root.innerHTML = `
        <div id="screen-menu" class="screen-menu"></div>
        <div id="screen-game" class="screen-game">
          <header id="hud" class="hud" aria-label="Göstergeler"></header>
          <div id="event-bar" class="event-bar"></div>
          <div class="workspace">
            <aside class="panel panel-palette" id="panel-palette" aria-label="Yapı paleti">
              <div class="panel-head"><h2>Yapılar</h2><span>seç · yerleştir</span>
                <button class="icon-btn panel-toggle" data-action="toggle-panel" data-panel="panel-palette" title="Paneli daralt / genişlet" aria-label="Yapı panelini daralt">${icon('chevL', 15)}</button>
              </div>
              <div class="panel-scroll" id="palette"></div>
            </aside>
            <section class="viewport" aria-label="Üs sahası">
              <div id="scene"></div>
              <div id="mode-pill" class="mode-pill" hidden></div>
              <button class="btn btn-sm phone-palette" data-action="show-palette">${icon('build', 14)} Yapılar</button>
              <div class="viewport-hint">Sol tık: seç · Sürükle: döndür · Tekerlek: yakınlaştır · Sağ tık: vazgeç · Sağ tık sürükle: kaydır</div>
            </section>
            <aside class="panel panel-inspector" id="panel-inspector" aria-label="Seçili yapı ve önizleme">
              <div class="panel-head"><h2 id="insp-head">Görev</h2><span id="insp-sub"></span>
                <button class="icon-btn panel-toggle" data-action="toggle-panel" data-panel="panel-inspector" title="Paneli gizle / göster" aria-label="Bilgi panelini gizle">${icon('chevR', 15)}</button>
              </div>
              <div class="insp" id="inspector"></div>
            </aside>
          </div>
          <footer id="bottombar" class="bottombar"></footer>
        </div>
        <div id="opening" class="opening" hidden></div>
        <div id="modal-root" class="modal-backdrop"></div>
        <div id="toast-root"></div>`;

      this.el.menu = root.querySelector('#screen-menu');
      this.el.game = root.querySelector('#screen-game');
      this.el.hud = root.querySelector('#hud');
      this.el.eventBar = root.querySelector('#event-bar');
      this.el.palette = root.querySelector('#palette');
      this.el.inspector = root.querySelector('#inspector');
      this.el.bottom = root.querySelector('#bottombar');
      this.el.modalRoot = root.querySelector('#modal-root');
      this.el.toastRoot = root.querySelector('#toast-root');
      this.el.opening = root.querySelector('#opening');
      this.el.modePill = root.querySelector('#mode-pill');
      this.el.inspSub = root.querySelector('#insp-sub');
      this.el.inspHead = root.querySelector('#insp-head');
      this.el.scene = root.querySelector('#scene');

      this.scene = new GameScene(this.el.scene, {
        onHover: (cell) => this.handleHover(cell),
        onCellClick: (cell) => this.handleCellClick(cell),
        onCancel: () => this.cancelMode(),
      });
      this.settings = loadSettings();
      initSound(this.settings.sound);
      this.view.saved = this.loadSaved();
      // Yüzen paneller üst şerit ve alt barın gerçek yüksekliğine göre yerleşir (CSS değişkenleri)
      const syncSizes = () => {
        const g = this.el.game.style;
        g.setProperty('--hud-h', `${this.el.hud.offsetHeight}px`);
        g.setProperty('--ev-h', `${this.el.eventBar.offsetHeight}px`);
        g.setProperty('--bot-h', `${this.el.bottom.offsetHeight}px`);
      };
      this.sizeObserver = new ResizeObserver(syncSizes);
      [this.el.hud, this.el.eventBar, this.el.bottom].forEach((el) => this.sizeObserver.observe(el));
      this.bindEvents();
      this.renderAll();
      // İlk gelişte açılış sahnesi oynar; hareketi azaltmayı seçenlerde kendiliğinden başlamaz
      if (!this.settings.openingSeen && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.playOpening();
    },

    sound(name, delay) { playSound(name, delay); },

    playOpening() {
      this.view.screen = 'opening';
      this.view.modal = null;
      this.el.opening.innerHTML = openingHtml(this.settings.sound);
      const text = this.el.opening.querySelector('.op-text');
      this.renderAll();
      this.scene.resize();
      this.scene.playOpening({
        onProgress: (p) => { const b = text.querySelector('.op-load b'); if (b) b.textContent = `%${Math.round(p * 100)}`; },
        wait: prepareSound('music'),
        onReady: () => {
          if (!this.settings.sound || soundReady()) { this.startOpening(); return; }
          text.className = 'op-text gate';
          text.innerHTML = openingGateHtml();
          text.querySelector('button').focus({ preventScroll: true });
        },
        onShot: (i) => { text.className = `op-text shot-${i}`; text.innerHTML = CAPTIONS[i]; },
        onEnd: () => this.endOpening(),
      });
      this.el.opening.querySelector('.op-skip').focus({ preventScroll: true });
    },

    startOpening() {
      if (!this.scene.opening || this.scene.opening.running) return;
      this.music = playMusic();
      this.scene.opening.start(this.music.clock);
      this.el.opening.querySelector('.op-skip').focus({ preventScroll: true });
    },

    endOpening() {
      if (this.view.screen !== 'opening') return;
      this.music?.stop();
      this.music = null;
      this.scene.stopOpening();
      this.settings.openingSeen = true;
      saveSettings(this.settings);
      this.view.screen = 'menu';
      this.el.opening.innerHTML = '';
      this.renderAll();
    },

    bindEvents() {
      root.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        // Fareyle basınca ses basma anında çalındı; dokunma ve klavyede burada çalınır
        if (this.pressed !== btn && !QUIET_ACTIONS.has(btn.dataset.action)) this.sound('click');
        this.pressed = null;
        this.onAction(btn.dataset.action, btn);
      });
      root.addEventListener('pointerdown', (e) => {
        this.pressed = null;
        const btn = e.pointerType === 'mouse' && e.button === 0 && e.target.closest('[data-action]');
        if (!btn || btn.disabled || QUIET_ACTIONS.has(btn.dataset.action)) return;
        this.pressed = btn;
        this.sound('click');
      });
      this.el.modalRoot.addEventListener('click', (e) => {
        if (e.target === this.el.modalRoot && this.view.modal && this.view.modal.type !== 'ending') this.closeModal();
      });
      window.addEventListener('keydown', (e) => this.onKey(e));
    },

    onKey(e) {
      // Enter: günü bitir (düğmenin üstünde ⏎ yazar); açık pencere ya da odaklanmış düğme varsa karışmaz
      if (e.key === 'Enter' && !e.repeat && this.view.screen === 'game' && !this.view.modal
        && !['BUTTON', 'INPUT', 'A', 'SUMMARY'].includes(document.activeElement?.tagName)) {
        this.endDayAction();
        return;
      }
      if (e.key !== 'Escape') return;
      if (this.view.screen === 'opening') { this.endOpening(); return; }
      if (this.view.modal) {
        if (this.view.modal.type !== 'ending') this.closeModal();
        return;
      }
      this.cancelMode();
    },

    // Esc ya da sağ tık: yerleştirme/taşıma/seçimden vazgeç
    cancelMode() {
      if (this.view.screen !== 'game' || this.view.modal) return;
      if (this.view.moveUid || this.view.selectedType || this.view.selectedUid) {
        const wasPlacing = this.view.selectedType || this.view.moveUid;
        this.view.moveUid = null;
        this.view.selectedType = null;
        this.view.selectedUid = null;
        this.view.moveCheck = null;
        this.refreshPreview();
        this.renderAll();
        if (wasPlacing) this.toast('Vazgeçildi.');
      }
    },


    loadSaved() {
      try {
        const raw = window.localStorage.getItem(SAVE_KEY);
        if (!raw) return null;
        const s = sim.deserializeState(raw);
        if (!s || s.phase !== 'playing') return null;
        sim.orientDoors(s.structures); // eski kayıtlarda kapı yönü yoktu
        return s;
      } catch { return null; }
    },

    persist() {
      try {
        if (this.state && this.state.phase === 'playing') window.localStorage.setItem(SAVE_KEY, sim.serializeState(this.state));
        else window.localStorage.removeItem(SAVE_KEY);
      } catch { /* depolama kapalıysa oyun yine çalışır */ }
      this.view.saved = this.loadSaved();
    },

    resetSelection() {
      Object.assign(this.view, { selectedType: null, selectedUid: null, moveUid: null, hover: null, preview: null, moveCheck: null });
    },

    // ---- eylemler ----
    onAction(action, btn) {
      if (action === 'pick-region') {
        this.view.draftRegion = btn.dataset.region;
        this.renderMenu();
        return;
      }
      if (action === 'toggle-panel') {
        // Sol panel daralınca yalnız küçük resimler kalır; sağ panel küçük bir sekmeye iner
        const panel = root.querySelector(`#${btn.dataset.panel}`);
        const collapsed = panel.classList.toggle('collapsed');
        const left = btn.dataset.panel === 'panel-palette';
        btn.innerHTML = icon(left === collapsed ? 'chevR' : 'chevL', 15);
        btn.setAttribute('aria-expanded', String(!collapsed));
        return;
      }
      if (action === 'opening') { this.playOpening(); return; }
      if (action === 'start-opening') { this.startOpening(); return; }
      if (action === 'skip-opening') { this.endOpening(); return; }
      if (action === 'sound' || action === 'toggle-sound') {
        this.settings.sound = action === 'sound' ? !this.settings.sound : btn.checked;
        saveSettings(this.settings);
        setSound(this.settings.sound);
        if (this.view.screen === 'opening') { btn.innerHTML = icon(this.settings.sound ? 'soundOn' : 'soundOff', 16); return; }
        this.sound('good');
        if (action === 'sound') this.renderHud();
        return;
      }
      if (action === 'start') { this.startGame(this.view.draftRegion); return; }
      if (action === 'continue') { this.continueGame(); return; }
      if (action === 'info') { this.openModal({ type: 'info' }); return; }
      if (action === 'help') { this.openModal({ type: 'intro', inGame: false }); return; }
      if (action === 'guide-on' || action === 'guide-off' || action === 'guide-start' || action === 'guide-off-start') {
        this.setGuide(action === 'guide-on' || action === 'guide-start');
        return;
      }
      if (action === 'toggle-guide') { this.settings.guide = btn.checked; saveSettings(this.settings); return; }
      if (action === 'settings') { this.openModal({ type: 'settings' }); return; }
      if (action === 'toggle-pause') {
        this.settings.pauseAtDayEnd = btn.checked;
        saveSettings(this.settings);
        return;
      }
      if (action === 'delete-save') {
        // Geri alınamaz: tarayıcı onay kutusuyla sorulur
        if (!window.confirm('Kayıtlı oyun silinsin mi? Bu işlem geri alınamaz.')) return;
        try { window.localStorage.removeItem(SAVE_KEY); } catch { /* depolama kapalı */ }
        this.view.saved = null;
        this.renderAll();
        this.toast('Kayıt silindi.');
        return;
      }
      if (action === 'breakdown') { if (this.state) this.openModal({ type: 'breakdown', key: btn.dataset.key }); return; }
      if (action === 'close-modal') { this.closeModal(); return; }
      if (action === 'retry') { this.startGame(this.state ? this.state.regionId : this.view.draftRegion); return; }
      if (action === 'to-menu') { this.view.modal = null; this.view.screen = 'menu'; this.view.saved = this.loadSaved(); this.renderAll(); return; }

      if (this.view.screen !== 'game' || !this.state) return;
      if (action === 'save') { this.persist(); this.toast('Oyun bu tarayıcıya kaydedildi.', 'good'); return; }
      if (action === 'menu') {
        this.persist();
        this.view.screen = 'menu';
        this.view.modal = null;
        this.resetSelection();
        this.renderAll();
        return;
      }
      if (action === 'end-day') { this.endDayAction(); return; }
      if (action === 'pick-type') {
        const type = btn.dataset.type;
        if (btn.dataset.reason) { this.toast(btn.dataset.reason, 'bad'); return; }
        if (this.view.selectedType === type) {
          this.view.selectedType = null;
        } else {
          this.view.selectedType = type;
          this.view.selectedUid = null;
          this.view.moveUid = null;
          this.scrollOnPhone('.hud');
        }
        this.refreshPreview();
        this.renderAll();
        return;
      }
      // Telefon: yapı listesi sahanın altında; düğme listeye, yapı seçimi yeniden sahaya götürür
      if (action === 'show-palette') { this.scrollOnPhone('.panel-palette'); return; }
      if (action === 'deselect') { this.cancelMode(); return; }
      if (action === 'cancel-place') {
        this.view.selectedType = null;
        this.refreshPreview();
        this.renderAll();
        return;
      }
      if (action === 'move-start') {
        const s = this.state.structures.find((it) => it.uid === btn.dataset.uid);
        if (!s) return;
        const cost = startCost(s.type);
        if (this.state.hoursLeft < cost) { this.toast(`Bugün yeterli saat yok (${cost} saat).`, 'bad'); return; }
        this.view.moveUid = s.uid;
        this.view.selectedType = null;
        this.view.selectedUid = null;
        this.refreshPreview();
        this.renderAll();
        return;
      }
      if (action === 'move-cancel') {
        this.view.moveUid = null;
        this.refreshPreview();
        this.renderAll();
        return;
      }
      if (action === 'rotate') {
        const res = sim.rotate(this.state, btn.dataset.uid);
        if (!res.ok) { this.toast(res.error, 'bad'); return; }
        this.commit(res.state);
        this.toast('Yapı 90° döndürüldü (süre almaz).');
        return;
      }
      if (action === 'dismantle') {
        const res = sim.dismantle(this.state, btn.dataset.uid);
        if (!res.ok) { this.toast(res.error, 'bad'); return; }
        if (this.view.selectedUid === btn.dataset.uid) this.view.selectedUid = null;
        this.commit(res.state);
        this.toast(`Söküldü · ${res.cost} saat harcandı.`);
        return;
      }
      if (action === 'mission') {
        const res = sim.doMission(this.state, btn.dataset.uid, btn.dataset.mission);
        if (!res.ok) { this.toast(res.error, 'bad'); return; }
        const gains = Object.entries(res.gains).map(([k, v]) => `${k === 'science' ? 'bilim' : k === 'o2' ? 'oksijen' : k === 'food' ? 'yiyecek' : k} +${num(v)}`).join(', ');
        this.commit(res.state);
        this.sound('good');
        this.toast(`Görev tamam: ${gains}.`, 'good');
        return;
      }
    },

    scrollOnPhone(selector) {
      if (!window.matchMedia('(max-width: 920px)').matches) return;
      root.querySelector(selector)?.scrollIntoView({ block: 'start' });
    },

    setGuide(on) {
      this.settings.guide = on;
      saveSettings(this.settings);
      this.view.modal = null;
      this.renderAll();
      if (!on) this.toast('Rehber kapalı. Sağ panelden yeniden açabilirsin.');
    },

    startGame(regionId) {
      this.state = sim.createInitialState(regionId);
      this.view.screen = 'game';
      this.view.modal = { type: 'intro', inGame: true };
      this.resetSelection();
      this.persist();
      this.renderAll();
    },

    continueGame() {
      const saved = this.loadSaved();
      if (!saved) { this.toast('Kayıt bulunamadı.', 'bad'); this.view.saved = null; this.renderMenu(); return; }
      this.state = saved;
      this.view.screen = 'game';
      this.view.modal = null;
      this.resetSelection();
      this.renderAll();
      this.toast(`Devam ediliyor: Gün ${saved.day}/${GAME.totalDays}`, 'good');
    },

    regionName(id) {
      return sim.balance.REGIONS[id]?.name || id;
    },

    commit(newState) {
      this.state = newState;
      // seçili taşıma/sökme sonrası geçersiz referansları temizle
      if (this.view.selectedUid && !newState.structures.some((s) => s.uid === this.view.selectedUid)) this.view.selectedUid = null;
      if (this.view.moveUid && !newState.structures.some((s) => s.uid === this.view.moveUid)) this.view.moveUid = null;
      if (this.view.selectedType) {
        const { count, limit } = limitInfo(newState, this.view.selectedType);
        if (count >= limit || newState.hoursLeft < startCost(this.view.selectedType)) this.view.selectedType = null;
      }
      this.persist();
      this.refreshPreview();
      this.renderAll();
    },

    endDayAction() {
      if (!this.state || this.view.modal) return;
      const res = sim.endDay(this.state);
      if (!res.ok) { this.toast(res.error, 'bad'); return; }
      this.state = res.state;
      this.el.toastRoot.innerHTML = ''; // eski bildirimler gün özetinin üstüne binmesin
      this.persist();
      this.resetSelection();
      if (res.state.phase === 'ended') this.sound(res.state.ending?.win ? 'win' : 'lose');
      else {
        this.sound('day');
        const ev = renderEventBar(res.state);
        if (ev.show && ev.tone !== 'warn') this.sound('alarm', 0.9); // olay bugün başladı ya da sürüyor
      }
      if (res.state.phase === 'ended') this.view.modal = { type: 'ending' };
      else if (this.settings.pauseAtDayEnd) this.view.modal = { type: 'summary', report: res.report };
      else this.toast(`Gün ${res.report.day} bitti · Gün ${res.state.day}/${GAME.totalDays}`, 'good');
      this.renderAll();
    },

    openModal(modal) {
      this.view.modal = modal;
      this.renderModal();
    },

    closeModal() {
      if (!this.view.modal) return;
      if (this.view.modal.type === 'ending') return;
      this.view.modal = null;
      this.renderModal();
      this.refreshPreview();
      this.renderAll();
    },

    // ---- sahne olayları ----
    handleHover(cell) {
      if (this.view.screen !== 'game' || !this.state) return;
      const prev = this.view.hover;
      if ((!cell && !prev) || (cell && prev && cell.x === prev.x && cell.z === prev.z)) return;
      this.view.hover = cell;
      this.refreshPreview();
      this.renderInspector();
      this.updateGhost();
    },

    refreshPreview() {
      const { hover, selectedType, moveUid } = this.view;
      this.view.preview = null;
      this.view.moveCheck = null;
      if (!this.state || !hover) return;
      if (moveUid) this.view.moveCheck = sim.canMove(this.state, moveUid, hover.x, hover.z);
      else if (selectedType) this.view.preview = sim.previewPlacement(this.state, selectedType, hover.x, hover.z);
    },

    handleCellClick(cell) {
      if (this.view.screen !== 'game' || !this.state || this.view.modal) return;
      if (!cell) return;
      const occupied = this.state.structures.find((s) => s.x === cell.x && s.z === cell.z);

      if (this.view.moveUid) {
        const uid = this.view.moveUid;
        const res = sim.moveStructure(this.state, uid, cell.x, cell.z);
        if (!res.ok) { this.toast(res.error, 'bad'); return; }
        this.view.moveUid = null;
        this.view.moveCheck = null;
        this.view.selectedUid = uid;
        this.sound('place');
        this.commit(res.state);
        this.toast(`Taşındı · ${res.cost} saat harcandı.`, 'good');
        return;
      }

      if (this.view.selectedType) {
        const type = this.view.selectedType;
        const res = sim.place(this.state, type, cell.x, cell.z);
        if (!res.ok) { this.toast(res.error, 'bad'); return; }
        this.sound('place');
        if (this.settings.guide) {
          const note = placedNotice(res.state, type);
          // Sıradaki iş yine aynı yapıysa seçili kalır; değilse seçim bırakılır ve sıradaki öneri görünür
          const { step } = stepInfo(res.state);
          if (step.type !== type || step.kind === 'mission') this.view.selectedType = null;
          this.commit(res.state);
          this.notice(note);
          return;
        }
        this.commit(res.state);
        this.toast(`${structureName(type)} inşaat kuyruğuna girdi · ${res.cost} saat.`, 'good');
        return;
      }

      if (occupied) {
        this.view.selectedUid = occupied.uid;
        this.renderAll();
      } else if (this.view.selectedUid) {
        this.view.selectedUid = null;
        this.renderAll();
      }
    },

    // ---- çizim ----
    renderAll() {
      const inGame = this.view.screen === 'game' && this.state;
      const opening = this.view.screen === 'opening';
      this.el.menu.classList.toggle('active', !inGame && !opening);
      this.el.game.classList.toggle('active', !!inGame || opening);
      this.el.game.classList.toggle('cinema', opening);
      this.el.opening.hidden = !opening;
      if (inGame) {
        this.el.game.classList.toggle('has-sel', !!this.view.selectedUid); // telefonda bilgi kartı alttan açılır
        this.renderHud();
        this.renderEventBar();
        this.renderPalette();
        this.renderInspector();
        this.renderBottom();
        this.scene.resize();
        this.scene.update(this.state, this.view);
        this.renderHints();
        this.renderModePill();
        this.updateGhost();
      } else if (!opening) {
        this.renderMenu();
      }
      this.renderModal();
    },

    renderMenu() {
      this.el.menu.innerHTML = renderMenu({ draftRegion: this.view.draftRegion, saved: this.view.saved });
    },

    renderHud() {
      this.el.hud.innerHTML = renderHud(this.state, this.settings.sound);
    },

    renderEventBar() {
      const ev = renderEventBar(this.state);
      this.el.eventBar.className = `event-bar ${ev.show ? `show ${ev.tone}` : ''}`;
      // Olay sürerken ekran rengi hafifçe değişir (kit Faz 5)
      this.el.game.classList.toggle('tint-storm', ev.show && ev.tone === 'active');
      this.el.game.classList.toggle('tint-night', ev.show && ev.tone === 'night');
      this.el.eventBar.innerHTML = ev.html;
    },

    // Seçili yapı için sahnede uygun kareler (yeşil) ve önerilen kare (sarı halka)
    renderHints() {
      const type = this.view.selectedType;
      if (!type || this.view.moveUid) { this.scene.setHints([], null); return; }
      const { step } = stepInfo(this.state);
      const best = step.type === type && step.kind !== 'mission' ? step.cell : suggestCell(this.state, type);
      this.scene.setHints(goodCells(this.state, type), this.settings.guide ? best : null);
    },

    renderPalette() {
      this.el.palette.innerHTML = renderPalette(this.state, this.view, this.settings.guide);
      if (!this.settings.guide || this.view.selectedType || this.view.moveUid) return;
      const { step } = stepInfo(this.state);
      const next = step.kind !== 'mission' ? step.type : null;
      const btn = next && this.el.palette.querySelector(`[data-type="${next}"]`);
      if (btn) btn.classList.add('guide-next');
      if (btn && this.lastGuideType !== next) {
        // Sıradaki yapı listede görünür olsun
        const box = this.el.palette;
        const top = btn.offsetTop - box.offsetTop;
        if (top < box.scrollTop + 30 || top > box.scrollTop + box.clientHeight - 70) box.scrollTop = Math.max(0, top - box.clientHeight / 2);
      }
      this.lastGuideType = next;
    },

    renderInspector() {
      this.el.inspector.innerHTML = renderInspector(this.state, this.view, this.settings.guide);
      const [head, sub] = this.view.moveUid ? ['Taşıma', 'hedef seç']
        : this.view.selectedType ? ['Yeni yapı', 'yerleştirme']
          : this.view.selectedUid ? ['Yapı', 'seçili'] : ['Görev', `gün ${this.state.day}/${GAME.totalDays}`];
      this.el.inspHead.textContent = head;
      this.el.inspSub.textContent = sub;
    },

    renderBottom() {
      this.el.bottom.innerHTML = renderBottom(this.state);
    },

    renderModePill() {
      const pill = this.el.modePill;
      if (this.view.moveUid) {
        const s = this.state.structures.find((it) => it.uid === this.view.moveUid);
        if (s) {
          pill.hidden = false;
          pill.className = 'mode-pill move';
          pill.innerHTML = `<span>Taşıma: <strong>${structureName(s.type)}</strong> — hedef kareye tıkla</span><button class="btn btn-sm" data-action="move-cancel">İptal <span class="sub">Esc</span></button>`;
          return;
        }
      }
      if (this.view.selectedType) {
        pill.hidden = false;
        pill.className = 'mode-pill';
        pill.innerHTML = `<span><strong>${ENTRIES[this.view.selectedType].name}</strong>: ${this.scene.hasStar() ? `sarı halkalı kareye tıkla${this.scene.hintCount() > 1 ? ' (yeşiller de olur)' : ''}` : this.scene.hintCount() ? 'yeşil kareye tıkla' : 'boş bir kareye tıkla, sonra yol ya da koridorla bağla'}</span><button class="btn btn-sm" data-action="cancel-place">İptal <span class="sub">Esc</span></button>`;
        return;
      }
      if (this.settings.guide && !this.view.selectedUid) {
        pill.hidden = false;
        pill.className = 'mode-pill coach';
        pill.innerHTML = coachHtml(this.state);
        return;
      }
      pill.hidden = true;
      pill.innerHTML = '';
    },

    updateGhost() {
      if (!this.state || this.view.screen !== 'game') { this.scene.setGhost(null, null); return; }
      const { hover, moveUid, moveCheck, preview, selectedType } = this.view;
      if (!hover) { this.scene.setGhost(null, null); return; }
      if (moveUid) { this.scene.setGhost(hover, moveCheck?.ok ? 'ok' : 'bad'); return; }
      if (selectedType && preview) { this.scene.setGhost(hover, preview.can.ok ? 'ok' : 'bad'); return; }
      this.scene.setGhost(null, null);
    },

    renderModal() {
      const m = this.view.modal;
      if (!m) {
        this.el.modalRoot.classList.remove('show');
        this.el.modalRoot.innerHTML = '';
        return;
      }
      let html = '';
      if (m.type === 'info') html = infoModalHtml();
      else if (m.type === 'intro') html = introHtml(m.inGame);
      else if (m.type === 'settings') html = settingsHtml(this.settings, !!this.loadSaved());
      else if (m.type === 'breakdown') html = breakdownHtml(this.state, m.key);
      else if (m.type === 'summary') html = daySummaryHtml(m.report, this.state);
      else if (m.type === 'ending') html = endingHtml(this.state);
      this.el.modalRoot.innerHTML = html;
      this.el.modalRoot.classList.add('show');
    },

    // Rehber bildirimi: "yeterli" (yeşil tik) ya da "daha gerekli"; her yeni bildirim öncekinin yerine geçer
    notice({ enough, title, text }) {
      this.el.toastRoot.innerHTML = '';
      const el = document.createElement('div');
      el.className = `toast notice ${enough ? 'enough' : 'more'}`;
      el.setAttribute('role', 'status');
      el.innerHTML = `<i>${icon(enough ? 'check' : 'build', 18)}</i><span><b>${title}</b><small>${text}</small></span>`;
      this.showToast(el, 4500);
    },

    toast(message, tone = '') {
      if (tone === 'bad') this.sound('bad');
      const el = document.createElement('div');
      el.className = `toast ${tone}`;
      el.textContent = message;
      this.showToast(el, 2800);
    },

    showToast(el, ms) {
      this.el.toastRoot.appendChild(el);
      const timer = window.setTimeout(() => {
        el.remove();
        this.toastTimers.delete(timer);
      }, ms);
      this.toastTimers.add(timer);
      while (this.el.toastRoot.children.length > 3) this.el.toastRoot.firstChild.remove();
    },
  };

  app.init();
  window.__habitat = { app, get state() { return app.state; }, get view() { return app.view; } };
  return app;
}
