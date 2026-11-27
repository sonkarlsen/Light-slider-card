/* Light Slider Card
 * A compact Home Assistant card for one light: tap the icon to switch it on
 * or off, drag the bar to dim, tap the name for details.
 * Colours, card surface and fonts come from the active Home Assistant theme.
 * Language follows the user's Home Assistant profile (English or Norwegian).
 *
 *   type: custom:light-slider-card
 *   entity: light.living_room
 *   name: Living room        # optional
 *   icon: mdi:ceiling-light  # optional, defaults to the entity's own icon
 *   show_percentage: true    # optional
 *   color: "#ffb74d"         # optional, overrides the theme's light colour
 */
(() => {
  "use strict";
  const TAG = "light-slider-card";
  const VERSION = "1.0.1";
  if (customElements.get(TAG)) return;

  /* ---------- language ---------- */
  const TEXT = {
    en: {
      on: "On", off: "Off", unavailable: "Unavailable", unknown: "Unknown", notFound: "Not found", error: "Error",
      turnOn: "Turn on {name}", turnOff: "Turn off {name}", details: "Show details for {name}",
      brightness: "Brightness for {name}", isState: "{name}: {state}",
      needEntity: "Light Slider Card needs a light entity, for example entity: light.living_room",
      cfgEntity: "Light", cfgName: "Name (optional)", cfgIcon: "Icon (optional)", cfgPct: "Show percentage", cfgColor: "Colour (optional)",
      cardDesc: "Compact light row: tap the icon to switch, drag to dim. Uses your theme's colours.",
    },
    nb: {
      on: "På", off: "Av", unavailable: "Utilgjengelig", unknown: "Ukjent", notFound: "Ikke funnet", error: "Feil",
      turnOn: "Slå på {name}", turnOff: "Slå av {name}", details: "Vis detaljer for {name}",
      brightness: "Lysstyrke for {name}", isState: "{name}: {state}",
      needEntity: "Light Slider Card trenger en lys-entitet, for eksempel entity: light.stue",
      cfgEntity: "Lys", cfgName: "Navn (valgfritt)", cfgIcon: "Ikon (valgfritt)", cfgPct: "Vis prosent", cfgColor: "Farge (valgfritt)",
      cardDesc: "Kompakt lysrad: trykk på ikonet for av/på, dra for å dimme. Bruker fargene i temaet ditt.",
    },
  };
  let LANG = "en";
  const pickLang = (hass) => {
    const l = String(hass?.locale?.language || hass?.language || document.documentElement.lang || navigator.language || "en").toLowerCase();
    LANG = /^(nb|no|nn)\b/.test(l) ? "nb" : "en";
  };
  const t = (key, vars = {}) => String(TEXT[LANG][key] ?? TEXT.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

  /* ---------- light helpers ---------- */
  const DIMMABLE = new Set(["brightness", "color_temp", "hs", "xy", "rgb", "rgbw", "rgbww", "white"]);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const brightnessPct = (state) => {
    const raw = Number(state?.attributes?.brightness);
    if (state?.attributes?.brightness == null || !Number.isFinite(raw)) return null;
    return clamp(Math.round((raw / 255) * 100), 1, 100);
  };
  const canDim = (state) => {
    if (!state) return false;
    const modes = state.attributes?.supported_color_modes;
    if (Array.isArray(modes) && modes.length) return modes.some((m) => DIMMABLE.has(String(m).toLowerCase()));
    return state.attributes?.brightness != null; // older integrations
  };

  /* ---------- styles ---------- */
  const CSS = `
  :host{display:block;min-width:0;
    /* Everything follows the active Home Assistant theme. */
    --lsc-on:var(--light-slider-card-color,var(--state-light-active-color,var(--amber-color,#ffc107)));
    --lsc-ink:var(--primary-text-color,#212121);
    --lsc-muted:var(--secondary-text-color,#727272);
    --lsc-card:var(--ha-card-background,var(--card-background-color,#fff));
    --lsc-track:color-mix(in srgb,var(--lsc-ink) 8%,var(--lsc-card));
    --lsc-icon-bg:color-mix(in srgb,var(--lsc-ink) 6%,var(--lsc-card));
    --lsc-icon:var(--lsc-muted);
    --lsc-fill:0%;
    font-variant-numeric:tabular-nums}
  :host([data-state="on"]){
    --lsc-icon-bg:color-mix(in srgb,var(--lsc-on) 22%,var(--lsc-card));
    --lsc-icon:color-mix(in srgb,var(--lsc-on) 70%,var(--lsc-ink))}
  ha-card{overflow:hidden;transition:border-color .2s ease}
  :host([data-error]) ha-card{border-color:var(--error-color,#db4437)}
  .row{height:44px;box-sizing:border-box;padding:4px 12px 4px 4px;display:flex;align-items:center;gap:10px;min-width:0}
  :host([data-state="unavailable"]) .row,:host([data-state="unknown"]) .row,:host([data-state="missing"]) .row{opacity:.5}
  button{font:inherit;color:inherit;margin:0;-webkit-tap-highlight-color:transparent}
  button:focus-visible,input:focus-visible+.track{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}
  .icon{flex:0 0 36px;width:36px;height:36px;padding:0;border:0;border-radius:50%;display:grid;place-items:center;
    background:var(--lsc-icon-bg);color:var(--lsc-icon);cursor:pointer;
    transition:background-color .2s ease,color .2s ease,transform .12s ease}
  .icon:not(:disabled):active{transform:scale(.94)}
  .icon:disabled{cursor:default}
  .icon ha-state-icon,.icon ha-icon{--mdc-icon-size:20px;--state-icon-color:var(--lsc-icon);--state-icon-active-color:var(--lsc-icon);color:var(--lsc-icon);width:20px;height:20px;display:flex}
  [hidden]{display:none!important}
  .text{flex:0 1 128px;min-width:64px;padding:0;border:0;background:none;text-align:left;display:flex;flex-direction:column;cursor:pointer}
  .name{font-size:14px;line-height:18px;font-weight:500;color:var(--lsc-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .status{font-size:12px;line-height:15px;color:var(--lsc-muted);white-space:nowrap}
  :host([data-error]) .status{color:var(--error-color,#db4437);font-weight:600}
  .dim{flex:1 1 40px;min-width:40px;position:relative;height:20px}
  .dim input{position:absolute;inset:-12px 0;width:100%;height:calc(100% + 24px);margin:0;opacity:0;cursor:pointer;z-index:1}
  .dim input:disabled{cursor:default}
  .track{position:absolute;inset:0;border-radius:7px;background:var(--lsc-track);overflow:hidden;pointer-events:none}
  .fill{position:absolute;left:0;top:0;bottom:0;width:var(--lsc-fill);border-radius:7px;background:var(--lsc-on);transition:width .12s ease-out}
  .mark{position:absolute;top:5px;bottom:5px;left:var(--lsc-fill);width:3px;margin-left:-7px;border-radius:2px;background:var(--lsc-card);transition:left .12s ease-out}
  :host(:not([data-state="on"])) .mark{display:none}
  .dragging .fill,.dragging .mark{transition:none}
  .spacer{flex:1}
  @media (prefers-reduced-motion:reduce){*{transition:none!important}}
  `;

  class LightSliderCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._config = null;
      this._hass = null;
      this._lang = "";
      this._editing = false;
      this._preview = null;
      this._pendingPct = null;
      this._pendingToggle = null;
      this._timers = {};

      // Static markup only: names and states are always set with textContent.
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
        <ha-card><div class="row">
          <button class="icon" type="button" aria-pressed="false">
            <ha-state-icon></ha-state-icon><ha-icon hidden></ha-icon>
          </button>
          <button class="text" type="button"><span class="name"></span><span class="status"></span></button>
          <div class="dim"><input type="range" min="1" max="100" step="1" value="1"><div class="track"><div class="fill"></div><div class="mark"></div></div></div>
          <span class="spacer" hidden></span>
        </div></ha-card>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._ui = { icon: $(".icon"), stateIcon: $("ha-state-icon"), customIcon: $("ha-icon"), text: $(".text"), name: $(".name"),
        status: $(".status"), dim: $(".dim"), range: $("input"), spacer: $(".spacer") };

      this._ui.icon.addEventListener("click", () => this._toggle());
      this._ui.text.addEventListener("click", () => this._moreInfo());
      this._ui.range.addEventListener("input", () => {
        this._editing = true;
        this._ui.dim.classList.add("dragging");
        this._preview = clamp(Number(this._ui.range.value) || 1, 1, 100);
        this.style.setProperty("--lsc-fill", `${this._preview}%`);
        this.dataset.state = "on"; // dragging a light that is off turns it on
        this._ui.status.textContent = this._showPct() ? `${this._preview} %` : t("on");
      });
      this._ui.range.addEventListener("change", () => this._commit());
      this._ui.range.addEventListener("pointercancel", () => { this._editing = false; this._preview = null; this._render(); });
    }

    static getStubConfig(hass) {
      const light = Object.keys(hass?.states || {}).find((id) => id.startsWith("light."));
      return { entity: light || "light.example" };
    }
    static getConfigForm() {
      return {
        schema: [
          { name: "entity", required: true, selector: { entity: { domain: "light" } } },
          { name: "name", selector: { text: {} } },
          { name: "icon", selector: { icon: {} } },
          { name: "show_percentage", selector: { boolean: {} } },
          { name: "color", selector: { text: {} } },
        ],
        computeLabel: (s) => ({ entity: t("cfgEntity"), name: t("cfgName"), icon: t("cfgIcon"), show_percentage: t("cfgPct"), color: t("cfgColor") })[s.name],
      };
    }
    getCardSize() { return 1; }
    getGridOptions() { return { columns: 12, rows: "auto", min_columns: 4 }; }

    setConfig(config) {
      if (!config || typeof config.entity !== "string" || !/^light\.[a-z0-9_]+$/.test(config.entity)) throw new Error(t("needEntity"));
      for (const k of ["name", "icon", "color"]) if (config[k] != null && typeof config[k] !== "string") throw new Error(`${k} must be text`);
      this._config = { show_percentage: true, ...config };
      this._pendingPct = null;
      this._pendingToggle = null;
      if (this._config.color) this.style.setProperty("--light-slider-card-color", this._config.color);
      else this.style.removeProperty("--light-slider-card-color");
      this._render();
    }

    set hass(h) {
      this._hass = h;
      const lang = String(h?.locale?.language || h?.language || "");
      if (lang !== this._lang) { this._lang = lang; pickLang(h); }
      this._render();
    }
    get hass() { return this._hass; }

    disconnectedCallback() {
      Object.values(this._timers).forEach(clearTimeout);
      this._timers = {};
      this._pendingPct = null;
      this._pendingToggle = null;
      this._editing = false;
    }

    _state() { return this._config && this._hass?.states?.[this._config.entity]; }
    _showPct() { return this._config?.show_percentage !== false; }
    _timer(key, ms, fn) { clearTimeout(this._timers[key]); this._timers[key] = setTimeout(fn, ms); }

    _render() {
      if (!this._config) return;
      if (this._editing) return; // never jump under the user's finger
      const state = this._state();
      const actual = state?.state || "missing";
      const available = actual === "on" || actual === "off";

      if (this._pendingToggle && actual === this._pendingToggle) { this._pendingToggle = null; clearTimeout(this._timers.toggle); }
      const reported = brightnessPct(state);
      if (this._pendingPct != null && actual === "on" && reported != null && Math.abs(reported - this._pendingPct) <= 1) {
        this._pendingPct = null; clearTimeout(this._timers.pct);
      }
      const on = this._pendingToggle ? this._pendingToggle === "on" : actual === "on";
      this.dataset.state = available ? (on ? "on" : "off") : actual === "missing" ? "missing" : actual;
      this.toggleAttribute("data-error", !!this._error);

      let name = this._config.name;
      if (!name && state) {
        try { name = this._hass.formatEntityName?.(state); } catch (_) { /* older HA */ }
        name = name || state.attributes?.friendly_name;
      }
      name = name || this._config.entity.split(".")[1].replace(/_/g, " ");
      this._ui.name.textContent = name;
      this._ui.text.setAttribute("aria-label", t("details", { name }));

      if (this._config.icon) {
        this._ui.stateIcon.hidden = true;
        this._ui.customIcon.hidden = false;
        this._ui.customIcon.setAttribute("icon", this._config.icon);
      } else {
        this._ui.customIcon.hidden = true;
        this._ui.stateIcon.hidden = false;
        this._ui.stateIcon.hass = this._hass;
        this._ui.stateIcon.stateObj = state;
      }

      const dimmable = available && canDim(state);
      this._ui.dim.hidden = !dimmable;
      this._ui.spacer.hidden = dimmable;
      this._ui.range.disabled = !available;
      this._ui.icon.disabled = !available || !!this._pendingToggle;
      this._ui.icon.setAttribute("aria-pressed", String(on && available));
      const stateWord = actual === "unavailable" ? t("unavailable") : actual === "missing" ? t("notFound") : t("unknown");
      this._ui.icon.setAttribute("aria-label", available ? t(on ? "turnOff" : "turnOn", { name }) : t("isState", { name, state: stateWord }));
      this._ui.range.setAttribute("aria-label", t("brightness", { name }));

      const pct = this._pendingPct ?? reported;
      this._ui.range.value = String(pct ?? (on ? 100 : 1));
      this.style.setProperty("--lsc-fill", on && pct != null ? `${pct}%` : on ? "100%" : "0%");

      let status;
      if (this._error) status = t("error");
      else if (!available) status = stateWord;
      else if (!on) status = t("off");
      else if (dimmable && this._showPct() && pct != null) status = `${pct} %`;
      else status = t("on");
      this._ui.status.textContent = status;
    }

    _fail(context, err) {
      console.error(`[Light Slider Card] ${context}:`, err);
      this._error = true;
      this._render();
      this._timer("error", 3200, () => { this._error = false; this._render(); });
    }

    async _commit() {
      this._editing = false;
      this._ui.dim.classList.remove("dragging");
      const state = this._state();
      if (!this._hass || !state || !["on", "off"].includes(state.state) || !canDim(state)) { this._preview = null; this._render(); return; }
      const pct = clamp(Math.round(Number(this._ui.range.value) || 1), 1, 100);
      this._preview = null;
      this._pendingPct = pct;
      if (state.state === "off") this._pendingToggle = "on";
      this._timer("pct", 3000, () => { this._pendingPct = null; this._pendingToggle = null; this._render(); });
      this._render();
      try {
        await this._hass.callService("light", "turn_on", { brightness_pct: pct }, { entity_id: this._config.entity });
      } catch (err) {
        this._pendingPct = null; this._pendingToggle = null;
        this._fail("brightness", err);
      }
    }

    async _toggle() {
      const state = this._state();
      if (!this._hass || this._pendingToggle || !state || !["on", "off"].includes(state.state)) return;
      const desired = state.state === "on" ? "off" : "on";
      this._pendingToggle = desired;
      this._timer("toggle", 3000, () => { this._pendingToggle = null; this._render(); });
      this._render();
      try {
        await this._hass.callService("light", desired === "on" ? "turn_on" : "turn_off", {}, { entity_id: this._config.entity });
      } catch (err) {
        this._pendingToggle = null;
        this._fail("toggle", err);
      }
    }

    _moreInfo() {
      if (!this._config) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: this._config.entity } }));
    }
  }

  customElements.define(TAG, LightSliderCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === TAG)) {
    pickLang({ language: document.documentElement.lang });
    window.customCards.push({ type: TAG, name: "Light Slider Card", description: t("cardDesc"), preview: true, documentationURL: "https://github.com/sonkarlsen/light-slider-card" });
  }
  console.info(`%c LIGHT SLIDER CARD %c ${VERSION} `, "background:#555;color:#fff;font-weight:bold", "background:#ffc107;color:#222");
})();
