*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --g1: #17451f;
  --g2: #2f7d32;
  --g3: #eaf7ec;
  --g4: #b7dfb8;
  --g5: #f7faf6;
  --yr: #f5c542;
  --rd: #d32f2f;
  --rd-bg: #ffebee;
  --bl: #1565c0;
  --bl-bg: #e3f2fd;
  --tx: #333333;
  --tx2: #555;
  --tx3: #888;
  --wh: #ffffff;
  --shadow: 0 1px 4px rgba(0,0,0,.08);
  --shadow-md: 0 2px 8px rgba(0,0,0,.12);
  --radius: 6px;
  --radius-lg: 8px;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

body { background: var(--g5); color: var(--tx); font-size: 13px; line-height: 1.5; }

/* LAYOUT */
.app-layout { display: flex; height: 100vh; overflow: hidden; }
.main-content { flex: 1; overflow-y: auto; display: flex; flex-direction: column; }

/* SIDEBAR */
.sidebar {
  width: 220px; background: var(--g1); color: #fff;
  display: flex; flex-direction: column; flex-shrink: 0;
  overflow-y: auto;
}
.sidebar-logo { padding: 16px; border-bottom: 1px solid rgba(255,255,255,.12); }
.sidebar-logo .brand { font-size: 15px; font-weight: 700; letter-spacing: .3px; display: flex; align-items: center; gap: 8px; }
.sidebar-logo .sub { font-size: 10px; opacity: .55; margin-top: 2px; }
.sidebar-section { padding: 8px 0; }
.sidebar-section-title { font-size: 10px; font-weight: 600; letter-spacing: .8px; opacity: .45; padding: 6px 14px 3px; text-transform: uppercase; }
.nav-item {
  display: flex; align-items: center; gap: 8px; padding: 7px 14px;
  cursor: pointer; font-size: 12px; color: rgba(255,255,255,.72);
  border-left: 3px solid transparent; transition: all .15s; text-decoration: none;
}
.nav-item:hover { background: rgba(255,255,255,.08); color: #fff; }
.nav-item.active { background: rgba(255,255,255,.14); color: #fff; border-left-color: var(--yr); }
.nav-item.highlight { color: var(--yr); }
.nav-item svg { width: 15px; height: 15px; opacity: .8; flex-shrink: 0; }
.sidebar-user { margin-top: auto; padding: 12px 14px; border-top: 1px solid rgba(255,255,255,.1); }
.sidebar-user .name { font-size: 12px; font-weight: 600; color: #fff; }
.sidebar-user .role { font-size: 10px; opacity: .55; }

/* TOPBAR */
.topbar {
  background: var(--wh); padding: 10px 20px;
  display: flex; align-items: center; justify-content: space-between;
  border-bottom: 1px solid var(--g4); box-shadow: var(--shadow);
  flex-shrink: 0; gap: 12px; flex-wrap: wrap;
}
.topbar-info .title { font-size: 15px; font-weight: 600; color: var(--g1); }
.topbar-info .sub { font-size: 11px; color: var(--tx3); margin-top: 1px; }
.topbar-actions { display: flex; gap: 7px; flex-wrap: wrap; }

/* PAGE CONTENT */
.page-content { padding: 16px 20px; flex: 1; }

/* BUTTONS */
.btn {
  display: inline-flex; align-items: center; gap: 5px; padding: 6px 12px;
  border-radius: var(--radius); font-size: 12px; font-weight: 500;
  cursor: pointer; border: 1.5px solid transparent; transition: all .15s;
  white-space: nowrap; line-height: 1;
}
.btn:disabled { opacity: .5; cursor: not-allowed; }
.btn-green { background: var(--g1); color: #fff; border-color: var(--g1); }
.btn-green:hover:not(:disabled) { background: var(--g2); border-color: var(--g2); }
.btn-outline { background: var(--wh); color: var(--g2); border-color: var(--g2); }
.btn-outline:hover:not(:disabled) { background: var(--g3); }
.btn-red { background: var(--wh); color: var(--rd); border-color: #ffcdd2; }
.btn-red:hover:not(:disabled) { background: var(--rd-bg); }
.btn-yellow { background: var(--wh); color: #8a6200; border-color: #ffe082; }
.btn-yellow:hover:not(:disabled) { background: #fffde7; }
.btn-yellow.active { background: #fff3cd; border-color: var(--yr); }
.btn-sm { padding: 4px 9px; font-size: 11px; }
.btn-icon { padding: 6px; }

/* CARDS / SECTIONS */
.card {
  background: var(--wh); border: 1px solid var(--g4);
  border-radius: var(--radius-lg); padding: 14px 16px;
  box-shadow: var(--shadow); margin-bottom: 14px;
}
.card-title {
  font-size: 13px; font-weight: 600; color: var(--g1);
  margin-bottom: 12px; display: flex; align-items: center; gap: 7px;
}
.card-title svg { color: var(--g2); }

/* STATS */
.stats-grid { display: grid; grid-template-columns: repeat(6,1fr); gap: 10px; margin-bottom: 14px; }
.stat-card {
  background: var(--wh); border: 1px solid var(--g4);
  border-radius: var(--radius-lg); padding: 12px 14px; box-shadow: var(--shadow);
}
.stat-card .lbl { font-size: 10px; color: var(--tx3); text-transform: uppercase; letter-spacing: .4px; margin-bottom: 4px; }
.stat-card .val { font-size: 22px; font-weight: 700; color: var(--g1); }
.stat-card .ico { font-size: 18px; margin-bottom: 4px; color: var(--g2); }

/* TABLE */
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
thead th {
  background: var(--g1); color: #fff; padding: 7px 10px;
  font-size: 11px; font-weight: 500; text-align: left; white-space: nowrap;
}
tbody tr { border-bottom: 1px solid var(--g3); }
tbody tr:hover { background: var(--g3); }
tbody td { padding: 7px 10px; font-size: 12px; vertical-align: middle; }

/* BADGES */
.badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 10px; font-weight: 600; white-space: nowrap; }
.badge-green { background: #e8f5e9; color: #2e7d32; }
.badge-blue { background: var(--bl-bg); color: var(--bl); }
.badge-yellow { background: #fff9c4; color: #8a6200; }
.badge-red { background: var(--rd-bg); color: #c62828; }
.badge-gray { background: #f5f5f5; color: #666; }
.badge-purple { background: #ede7f6; color: #512da8; }

/* TABS */
.tabs { display: flex; border-bottom: 2px solid var(--g4); margin-bottom: 14px; gap: 0; }
.tab {
  padding: 8px 16px; cursor: pointer; font-size: 12px; font-weight: 500;
  color: var(--tx3); border-bottom: 2px solid transparent; margin-bottom: -2px;
  display: flex; align-items: center; gap: 5px; transition: all .15s;
}
.tab.active { color: var(--g1); border-bottom-color: var(--g1); }
.tab:hover { color: var(--g2); background: var(--g3); }

/* FORMS */
.form-grid { display: grid; gap: 10px; margin-bottom: 10px; }
.form-grid-4 { grid-template-columns: repeat(4,1fr); }
.form-grid-3 { grid-template-columns: repeat(3,1fr); }
.form-grid-2 { grid-template-columns: 1fr 1fr; }
.field { display: flex; flex-direction: column; gap: 3px; }
.field label { font-size: 11px; color: var(--tx2); font-weight: 500; }
.field input, .field select, .field textarea {
  border: 1.5px solid var(--g4); border-radius: var(--radius);
  padding: 6px 9px; font-size: 12px; color: var(--tx);
  background: var(--wh); outline: none; transition: border .15s;
  font-family: inherit;
}
.field input:focus, .field select:focus, .field textarea:focus { border-color: var(--g2); }
.field input[type="number"] { -moz-appearance: textfield; }
.field input[type="number"]::-webkit-outer-spin-button,
.field input[type="number"]::-webkit-inner-spin-button { -webkit-appearance: none; }

/* ALERT BOX */
.alert { border-radius: var(--radius); padding: 9px 12px; font-size: 12px; display: flex; align-items: flex-start; gap: 8px; margin-bottom: 10px; }
.alert-warn { background: #fff3e0; border: 1px solid #ffe082; color: #e65100; }
.alert-ok { background: #e8f5e9; border: 1px solid var(--g4); color: var(--g2); }
.alert-err { background: var(--rd-bg); border: 1px solid #ffcdd2; color: var(--rd); }
.alert-info { background: var(--bl-bg); border: 1px solid #bbdefb; color: var(--bl); }

/* RISK / CONFIDENCE */
.risk-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px; flex-shrink: 0; }
.risk-green { background: #4caf50; }
.risk-yellow { background: #ffc107; }
.risk-red { background: #f44336; }
.risk-gray { background: #bbb; }
.conf-bar { height: 5px; border-radius: 3px; background: #e0e0e0; overflow: hidden; }
.conf-fill { height: 100%; border-radius: 3px; background: var(--g2); }

/* INTERPRETATION BOX */
.interp-box {
  background: var(--g3); border-left: 4px solid var(--g2);
  padding: 10px 14px; border-radius: 0 var(--radius) var(--radius) 0;
  font-size: 12px; color: #1b5e20; line-height: 1.7; margin-bottom: 12px;
}

/* IMPORT ZONE */
.import-zone {
  border: 2px dashed var(--g4); border-radius: var(--radius-lg);
  padding: 40px; text-align: center; cursor: pointer;
  background: var(--g3); transition: all .2s;
}
.import-zone:hover, .import-zone.drag { border-color: var(--g2); background: #d0efd3; }
.import-zone svg { width: 48px; height: 48px; color: var(--g2); margin-bottom: 10px; }
.import-zone p { color: var(--g2); font-weight: 500; font-size: 14px; }
.import-zone small { color: var(--tx3); font-size: 11px; }

/* LAYER TABLE */
.layer-table thead th { background: var(--g1); }
.layer-table th.cap1 { background: #1b6622; }
.layer-table th.cap2 { background: #236e2a; }
.layer-table th.cap3 { background: #2a7a32; }
.layer-table th.cap4 { background: #32863a; }
.layer-table th.cap5 { background: #3a9243; }
.layer-table td input {
  width: 65px; border: 1px solid var(--g4); border-radius: 4px;
  padding: 3px 6px; font-size: 11px; text-align: center;
  background: var(--wh); outline: none; font-family: inherit;
}
.layer-table td input:focus { border-color: var(--g2); }
.layer-total { font-weight: 700; color: var(--g1); }
.layer-total.error { color: var(--rd); }

/* COMPARATOR */
.comp-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; }
.comp-card { background: var(--wh); border: 2px solid var(--g4); border-radius: var(--radius-lg); overflow: hidden; }
.comp-card.base { border-color: var(--g2); }
.comp-head { background: var(--g1); color: #fff; padding: 10px 14px; font-size: 12px; font-weight: 600; }
.comp-head.base { background: var(--g2); }
.comp-row { display: flex; justify-content: space-between; padding: 6px 14px; border-bottom: 1px solid var(--g3); font-size: 12px; }
.delta-pos { color: #2e7d32; font-weight: 600; }
.delta-neg { color: #c62828; font-weight: 600; }
.delta-neu { color: #8a6200; font-weight: 600; }

/* RESIN CARDS */
.resin-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 10px; }
.resin-card {
  background: var(--wh); border: 1px solid var(--g4);
  border-radius: var(--radius-lg); padding: 12px; cursor: pointer; transition: all .15s;
}
.resin-card:hover { border-color: var(--g2); box-shadow: var(--shadow-md); }
.resin-card .rname { font-size: 13px; font-weight: 700; color: var(--g1); margin-bottom: 2px; }
.resin-card .rmfg { font-size: 11px; color: var(--tx3); margin-bottom: 8px; }
.resin-tags { display: flex; gap: 5px; flex-wrap: wrap; }
.resin-tag { background: var(--g3); color: var(--g2); padding: 2px 7px; border-radius: 4px; font-size: 10px; font-weight: 600; }

/* MINI CHART BARS */
.bar-chart { display: flex; align-items: flex-end; gap: 6px; height: 80px; margin-top: 10px; }
.bar { flex: 1; border-radius: 3px 3px 0 0; background: var(--g2); position: relative; transition: height .4s; }
.bar .bar-val { position: absolute; top: -16px; left: 50%; transform: translateX(-50%); font-size: 9px; color: var(--g1); font-weight: 600; white-space: nowrap; }
.bar .bar-lbl { position: absolute; bottom: -16px; left: 50%; transform: translateX(-50%); font-size: 9px; color: var(--tx3); white-space: nowrap; }

/* SPINNER */
.spinner { display: inline-block; width: 16px; height: 16px; border: 2px solid var(--g4); border-top-color: var(--g2); border-radius: 50%; animation: spin .7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* EMPTY STATE */
.empty-state { text-align: center; padding: 40px 20px; color: var(--tx3); }
.empty-state svg { width: 48px; height: 48px; margin-bottom: 12px; opacity: .4; }
.empty-state p { font-size: 13px; }

/* SCROLLBAR */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: var(--g3); }
::-webkit-scrollbar-thumb { background: var(--g4); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--g2); }

/* RESPONSIVE */
@media (max-width: 1100px) {
  .stats-grid { grid-template-columns: repeat(3,1fr); }
  .form-grid-4 { grid-template-columns: repeat(2,1fr); }
  .resin-grid { grid-template-columns: repeat(2,1fr); }
  .comp-grid { grid-template-columns: 1fr; }
}
