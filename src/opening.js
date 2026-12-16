import {Store} from '../shared/store.js';
import { S } from './state.js';
import { createOpeningScene } from './opening-scene.js';

const $ = id => document.getElementById(id);
const profileFields={'asterra-contractor':'name','asterra-opening-complete':'opening','polycube-tutorial-complete':'tutorial'};
export const readSave=key=>{const value=Store.data.profile[profileFields[key]];return typeof value==='boolean'?(value?'1':null):value;};
export const writeSave=(key,value)=>{const field=profileFields[key];if(field)Store.profile(field,field==='name'?value:value==='1');};

const chapters = [
  [
    "Welcome to Asterra",
    ""
  ],
  [
    "",
    "You’ll help rebuild Asterra."
  ],
  [
    "Before the earthquake",
    "Asterra was a busy town."
  ],
  [
    "The earthquake",
    "An earthquake damaged the town."
  ],
  [
    "Rebuilding Asterra",
    "Many buildings were destroyed. The town needs rebuilding."
  ],
  [
    "Your job",
    "Complete building contracts to rebuild the town."
  ],
  [
    "Match the blueprint",
    "Stack blocks inside the blueprint to complete a contract."
  ],
  [
    "Earn a higher grade",
    "Fill the blueprint and avoid placing blocks outside it. Higher grades earn more coins."
  ],
  [
    "Try the controls",
    "Practice placing a block before your first contract."
  ]
];

export const Opening = {
  active: false, chapter: 0, name: '', visual: null,
  init(api) {
    this.api = api;
    $('contractorForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = $('contractorName').value.trim().replace(/\s+/g, ' ');
      if (!name) { $('nameError').textContent = 'Enter your name.'; $('contractorName').focus(); return; }
      this.name = name; writeSave('asterra-contractor', name);
      $('nameError').textContent = ''; this.show(1);
    });
    $('openingNext').addEventListener('click', () => this.next());
    $('openingBack').addEventListener('click', () => this.show(this.chapter - 1));
    $('openingCanvas').addEventListener('click', () => { if (this.chapter > 0) this.next(); });
    $('openingReplay').addEventListener('click', () => this.start());
  },
  start() {
    this.api.reset();
    this.active = true; S.screen = 'opening';
    $('opening').hidden = false; $('controls').hidden = true;
    document.querySelector('.hud-top').inert = true;
    $('sheet').hidden = true;
    document.body.classList.add('opening-active');
    this.name = readSave('asterra-contractor') || '';
    $('contractorName').value = this.name;
    this.visual ||= createOpeningScene($('openingCanvas'));
    this.show(0);
  },
  show(index) {
    this.chapter = Math.max(0, Math.min(chapters.length - 1, index));
    const [title, text] = chapters[this.chapter];
    $('openingTitle').textContent = this.chapter === 1 ? `Welcome, ${this.name}.` : title;
    $('openingText').textContent = text;
    $('openingChapter').textContent = `${this.chapter + 1} of ${chapters.length}`;
    $('contractorForm').hidden = this.chapter !== 0;
    $('openingNext').hidden = this.chapter === 0;
    $('openingNext').textContent = this.chapter === 8 ? 'Start practice' : 'Continue';
    $('openingBack').hidden = this.chapter === 0;
    this.visual.setStep(this.chapter);
    if (this.chapter > 0) $('openingNext').focus({ preventScroll: true });
  },
  next() {
    if (!this.active) return;
    if (this.chapter < chapters.length - 1) { this.show(this.chapter + 1); return; }
    writeSave('asterra-opening-complete', '1');
    this.active = false; S.screen = '';
    $('opening').hidden = true; document.body.classList.remove('opening-active');
    this.api.tutorial();
  },
  render(dt) { if (this.active) this.visual.render(dt); },
};
