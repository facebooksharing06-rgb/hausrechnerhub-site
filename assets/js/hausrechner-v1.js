/* HausRechner Hub v1 - 16 Deutsche Haus-, Energie- und Baurechner (2027) */
(function () {
  function $(id) { return document.getElementById(id); }
  function num(id, def) { var el = $(id); if (!el) return def || 0; var v = parseFloat(el.value); return isNaN(v) ? (def || 0) : v; }
  function val(id, def) { var el = $(id); return el ? el.value : (def || ""); }
  function set(id, txt) { var el = $(id); if (el) el.textContent = txt; }
  function eur(v) { return (v < 0 ? "-" : "") + Math.abs(v).toFixed(2).replace(".", ",") + " €"; }
  function deNum(v, d) { return v.toFixed(d === undefined ? 1 : d).replace(".", ","); }
  function track(tool) { if (typeof window.gtag === "function") { window.gtag("event", "calculator_used", { tool_name: tool }); } }

  document.querySelectorAll(".filter-bar").forEach(function (bar) {
    bar.addEventListener("click", function (e) {
      var btn = e.target.closest(".pill");
      if (!btn) return;
      bar.querySelectorAll(".pill").forEach(function (p) { p.classList.remove("active"); });
      btn.classList.add("active");
      var cat = btn.getAttribute("data-filter");
      document.querySelectorAll("[data-cat]").forEach(function (card) {
        card.style.display = (cat === "all" || card.getAttribute("data-cat") === cat) ? "" : "none";
      });
    });
  });

  var calculators = {
    "stromkosten-rechner": function () {
      var watt = num("sk_watt", 150);
      var hrs = num("sk_hrs", 6);
      var days = num("sk_days", 365);
      var ct = num("sk_ct", 38);
      var kwhYear = (watt / 1000) * hrs * days;
      var costYear = kwhYear * (ct / 100);
      set("res_main", eur(costYear) + " / Jahr");
      set("res_mon", eur(costYear / 12));
      set("res_day", eur((watt / 1000) * hrs * (ct / 100)));
      set("res_kwh", Math.round(kwhYear) + " kWh / Jahr");
      set("res_note", "Bei " + deNum(ct, 1) + " Cent/kWh (DE-Durchschnitt ~38 ct/kWh) verbraucht das Gerät " + Math.round(kwhYear) + " kWh pro Jahr.");
    },
    "balkonkraftwerk-rechner": function () {
      var wp = num("bk_wp", 800);
      var cost = num("bk_cost", 450);
      var eigen = num("bk_eigen", 70) / 100;
      var ct = num("bk_ct", 38);
      var yieldKwh = wp * 0.92;
      var usedKwh = yieldKwh * eigen;
      var saveYr = usedKwh * (ct / 100);
      var payback = saveYr > 0 ? cost / saveYr : 0;
      set("res_main", eur(saveYr) + " / Jahr Ersparnis");
      set("res_kwh", Math.round(yieldKwh) + " kWh / Jahr");
      set("res_used", Math.round(usedKwh) + " kWh selbst genutzt");
      set("res_payback", deNum(payback, 1) + " Jahre");
      set("res_note", "Mit 800-Watt-Wechselrichter (Solarpaket I) amortisiert sich die Anlage bei " + Math.round(eigen * 100) + "% Eigenverbrauch in ca. " + deNum(payback, 1) + " Jahren.");
    },
    "wallbox-ladezeit-rechner": function () {
      var kwh = num("wb_kwh", 60);
      var pct = num("wb_pct", 60) / 100;
      var kw = num("wb_kw", 11);
      var ct = num("wb_ct", 36);
      var need = kwh * pct * 1.10;
      var hours = kw > 0 ? need / kw : 0;
      var cost = need * (ct / 100);
      set("res_main", deNum(hours, 1) + " Stunden");
      set("res_kwh", deNum(need, 1) + " kWh (inkl. 10% Verlust)");
      set("res_cost", eur(cost) + " pro Ladung");
      set("res_100", eur(18 * 1.10 * (ct / 100)) + " / 100 km (bei 18 kWh)");
      set("res_note", "Inklusive ca. 10% Ladeverlust zwischen Wallbox und Batterie. 11 kW Wallboxen sind in Deutschland nur meldepflichtig.");
    },
    "photovoltaik-speicher-rechner": function () {
      var verbrauch = num("pv_kwh", 4500);
      var kwp = num("pv_kwp", 10);
      var ertrag = kwp * 950;
      var speicher = Math.max(3, Math.round((verbrauch / 1000) * 1.2));
      var autarkie = Math.min(82, Math.round(35 + (speicher / Math.max(1, verbrauch / 1000)) * 28));
      var eigenKwh = verbrauch * (autarkie / 100);
      set("res_main", speicher + " kWh Speicher empfohlen");
      set("res_ertrag", Math.round(ertrag) + " kWh / Jahr PV-Ertrag");
      set("res_autark", autarkie + "% geschätzte Autarkie");
      set("res_save", eur(eigenKwh * 0.38) + " / Jahr Stromersparnis");
      set("res_note", "Faustregel: ca. 1 bis 1,5 kWh nutzbare Speicherkapazität pro 1.000 kWh Jahresstromverbrauch.");
    },
    "waermepumpe-stromkosten-rechner": function () {
      var waerme = num("wp_waerme", 16000);
      var jaz = Math.max(1.5, num("wp_jaz", 3.8));
      var ct = num("wp_ct", 30);
      var strom = waerme / jaz;
      var cost = strom * (ct / 100);
      set("res_main", eur(cost) + " / Jahr");
      set("res_strom", Math.round(strom) + " kWh Strom / Jahr");
      set("res_mon", eur(cost / 12) + " / Monat");
      set("res_ctw", deNum(ct / jaz, 1) + " ct / kWh Wärme");
      set("res_note", "Mit einem speziellen Wärmepumpentarif (oft 26-31 ct/kWh) und JAZ " + deNum(jaz, 1) + " kostet 1 kWh Wärme nur " + deNum(ct / jaz, 1) + " Cent.");
    },
    "heizkosten-gas-vs-waermepumpe": function () {
      var waerme = num("hg_waerme", 18000);
      var gasCt = num("hg_gas", 11.6);
      var wpCt = num("hg_wp", 30);
      var jaz = Math.max(1.5, num("hg_jaz", 3.8));
      var gasCost = (waerme / 0.90) * (gasCt / 100);
      var wpCost = (waerme / jaz) * (wpCt / 100);
      var diff = gasCost - wpCost;
      set("res_main", eur(Math.abs(diff)) + " / Jahr " + (diff >= 0 ? "WP günstiger" : "Gas günstiger"));
      set("res_gas", eur(gasCost) + " / Jahr (90% Wirkungsgrad)");
      set("res_wp", eur(wpCost) + " / Jahr (JAZ " + deNum(jaz, 1) + ")");
      set("res_10", eur(diff * 10) + " Differenz in 10 Jahren");
      set("res_note", "Vergleich reiner Verbrauchskosten (Gas ~11,6 ct/kWh Destatis 2026 vs. Wärmepumpenstrom).");
    },
    "heizkoerper-leistung-rechner": function () {
      var qm = num("hk_qm", 22);
      var bau = val("hk_bau", "alt_san");
      var wQm = bau === "alt" ? 120 : (bau === "alt_san" ? 80 : (bau === "neu" ? 55 : 40));
      var raum = val("hk_raum", "wohn");
      if (raum === "bad") wQm = Math.round(wQm * 1.15);
      if (raum === "schlaf") wQm = Math.round(wQm * 0.85);
      var totalW = qm * wQm;
      set("res_main", Math.round(totalW) + " Watt Heizleistung");
      set("res_wqm", wQm + " W / m² Richtwert");
      set("res_kw", deNum(totalW / 1000, 2) + " kW");
      set("res_note", "Für Niedertemperatur-Heizungen (z.B. Wärmepumpe mit 55°C Vorlauf) Heizkörper-Typ 22 oder Typ 33 wählen.");
    },
    "warmwasser-durchlauferhitzer-rechner": function () {
      var min = num("ww_min", 8);
      var lpm = num("ww_lpm", 10);
      var pers = num("ww_pers", 2);
      var ct = num("ww_ct", 38);
      var liter = min * lpm;
      var kwhPerShower = liter * 1.163 * (38 - 10) / 1000;
      var costOne = kwhPerShower * (ct / 100);
      var costYear = costOne * pers * 365;
      set("res_main", eur(costYear) + " / Jahr");
      set("res_one", eur(costOne) + " pro Dusche");
      set("res_kwh", deNum(kwhPerShower, 2) + " kWh / Dusche");
      set("res_water", Math.round(liter) + " Liter Warmwasser");
      set("res_note", "Ein Sparduschkopf (6-7 l/min statt 12 l/min) senkt die jährlichen Dusch-Stromkosten sofort um 35% bis 45%.");
    },
    "wandfarbe-verbrauch-rechner": function () {
      var qm = num("wf_qm", 65);
      var coats = num("wf_coats", 2);
      var erg = Math.max(2, num("wf_erg", 7));
      var liter = (qm * coats) / erg;
      var eimer10 = Math.ceil(liter / 10);
      set("res_main", deNum(liter, 1) + " Liter Wandfarbe");
      set("res_eimer", eimer10 + " x 10-Liter-Eimer");
      set("res_area", Math.round(qm * coats) + " m² Streichfläche gesamt");
      set("res_note", "Hochwertige Deckklasse-1-Farbe reicht für ca. 6 bis 8 m² pro Liter. Bei dunklem Untergrund immer 2 Anstriche planen.");
    },
    "laminat-parkett-rechner": function () {
      var qm = num("lp_qm", 32);
      var waste = num("lp_waste", 10) / 100;
      var packQm = Math.max(0.5, num("lp_pack", 2.22));
      var preis = num("lp_preis", 19.90);
      var totalQm = qm * (1 + waste);
      var packs = Math.ceil(totalQm / packQm);
      var buyQm = packs * packQm;
      set("res_main", packs + " Pakete (" + deNum(buyQm, 2) + " m²)");
      set("res_cost", eur(buyQm * preis));
      set("res_waste", deNum(totalQm - qm, 1) + " m² Verschnitt-Reserve");
      set("res_note", "Standard-Verschnitt bei gerader Verlegung: 7-10%. Bei verwinkelten Räumen oder Fischgrätmuster 12-15% planen.");
    },
    "fliesen-bedarf-rechner": function () {
      var qm = num("fl_qm", 18);
      var waste = num("fl_waste", 12) / 100;
      var packQm = Math.max(0.3, num("fl_pack", 1.44));
      var totalQm = qm * (1 + waste);
      var packs = Math.ceil(totalQm / packQm);
      var kleberKg = totalQm * 4.2;
      var kleberSack = Math.ceil(kleberKg / 25);
      set("res_main", packs + " Pakete Fliesen");
      set("res_qm", deNum(packs * packQm, 2) + " m² Bestellmenge");
      set("res_kleber", kleberSack + " Säcke Flexkleber (25 kg)");
      set("res_note", "Immer 1-2 Ersatzfliesen derselben Brandcharge aufheben, falls später eine Fliese beschädigt wird.");
    },
    "estrich-beton-rechner": function () {
      var qm = num("eb_qm", 20);
      var cm = num("eb_cm", 5);
      var m3 = qm * (cm / 100);
      var kg = m3 * 2000;
      var saecke40 = Math.ceil(kg / 40);
      set("res_main", deNum(m3, 2) + " m³ (" + saecke40 + " Säcke à 40 kg)");
      set("res_kg", Math.round(kg).toLocaleString("de-DE") + " kg Trockenmörtel");
      set("res_m2", Math.round(cm * 20) + " kg pro m²");
      set("res_note", "Richtwert Zementestrich/Fertigbeton: ca. 20 kg Trockenmasse pro m² und Zentimeter Schichtdicke.");
    },
    "wohnflaeche-rechner": function () {
      var full = num("wo_full", 68);
      var slope = num("wo_slope", 14);
      var balk = num("wo_balk", 8);
      var balkFaktor = num("wo_bfak", 25) / 100;
      var total = full + (slope * 0.5) + (balk * balkFaktor);
      set("res_main", deNum(total, 2) + " m² Wohnfläche");
      set("res_slope", deNum(slope * 0.5, 2) + " m² aus Dachschräge (50%)");
      set("res_balk", deNum(balk * balkFaktor, 2) + " m² aus Balkon/Terrasse");
      set("res_note", "Nach Wohnflächenverordnung (WoFlV): Raumhöhe unter 1 m = 0%, 1 bis 2 m = 50%, über 2 m = 100%, Balkon meist 25%.");
    },
    "nebenkosten-rechner": function () {
      var qm = num("nk_qm", 75);
      var satz = num("nk_satz", 3.10);
      var monat = qm * satz;
      set("res_main", eur(monat) + " / Monat");
      set("res_jahr", eur(monat * 12) + " / Jahr");
      set("res_warm", eur(monat) + " geschätzte Vorauszahlung");
      set("res_note", "Deutscher Richtwert für warme Betriebskosten (inkl. Heizung & Warmwasser): ca. 2,80 bis 3,80 € pro m² monatlich.");
    },
    "mietrendite-rechner": function () {
      var kauf = num("mr_kauf", 280000);
      var nkPct = num("mr_nk", 10) / 100;
      var kaltMon = num("mr_kalt", 1150);
      var nichtUml = num("mr_kosten", 1800);
      var gesamt = kauf * (1 + nkPct);
      var jahresMiete = kaltMon * 12;
      var brutto = kauf > 0 ? (jahresMiete / kauf) * 100 : 0;
      var netto = gesamt > 0 ? ((jahresMiete - nichtUml) / gesamt) * 100 : 0;
      var faktor = jahresMiete > 0 ? kauf / jahresMiete : 0;
      set("res_main", deNum(netto, 2) + "% Netto-Rendite");
      set("res_brutto", deNum(brutto, 2) + "% Brutto-Mietrendite");
      set("res_faktor", deNum(faktor, 1) + "x Kaufpreisfaktor");
      set("res_gesamt", eur(gesamt) + " Gesamtinvestition");
      set("res_note", "Ab ca. 4% Netto-Mietrendite trägt sich eine solide Bestandsimmobilie langfristig deutlich entspannter.");
    },
    "hauskredit-tilgungsrechner": function () {
      var kredit = num("hk_sum", 300000);
      var zins = num("hk_zins", 3.6) / 100;
      var tilg = num("hk_tilg", 2.0) / 100;
      var jahre = num("hk_jahre", 10);
      var monRate = kredit * (zins + tilg) / 12;
      var rest = kredit;
      var zinsSum = 0;
      for (var m = 0; m < jahre * 12; m++) {
        var z = rest * (zins / 12);
        var t = monRate - z;
        zinsSum += z;
        rest = Math.max(0, rest - t);
      }
      set("res_main", eur(monRate) + " / Monat Rate");
      set("res_rest", eur(rest) + " Restschuld nach " + jahre + " J.");
      set("res_zins", eur(zinsSum) + " Zinsen gezahlt");
      set("res_note", "Eine höhere Anfangstilgung (2,5% bis 3% statt 1,5%) senkt die Restschuld nach Zinsbindung massiv.");
    }
  };

  var activeTool = document.body.getAttribute("data-tool");
  if (activeTool && calculators[activeTool]) {
    var fn = calculators[activeTool];
    fn();
    var fired = false;
    document.querySelectorAll(".calc-panel input, .calc-panel select").forEach(function (el) {
      el.addEventListener("input", function () { fn(); if (!fired) { track(activeTool); fired = true; } });
      el.addEventListener("change", function () { fn(); if (!fired) { track(activeTool); fired = true; } });
    });
    var resetBtn = $("btn_reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        document.querySelectorAll(".calc-panel input, .calc-panel select").forEach(function (el) {
          if (el.defaultValue !== undefined && el.tagName === "INPUT") el.value = el.defaultValue;
          if (el.tagName === "SELECT") { Array.from(el.options).forEach(function (o) { if (o.defaultSelected) el.value = o.value; }); }
        });
        fn();
      });
    }
  }
})();
