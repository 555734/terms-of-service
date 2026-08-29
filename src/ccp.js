import { PALETTE, STAGE } from './engine/palette.js';
import { drawBackground } from './engine/paper.js';
import { figure } from './engine/figure.js';
import { outlined, balloon, scroll, jp, text, starPath, JP } from './engine/draw.js';
import {
  CCP, hammerSickle, flag, crowd, tinyFigure, pyramid, hall, stamp, card,
  tick, ex, gate, calendar, counter, arrowDown, arrowRight,
} from './engine/props.js';
import { Film } from './engine/timeline.js';
import { makeSection, stepCard, heading, ART } from './engine/section.js';
import { span, ease, lerp, clamp } from './engine/util.js';

const CX = ART.cx;

// The ladder the whole film climbs, top tier first.
const TIERS = [
  { label: '総書記', count: '1人' },
  { label: '政治局常務委員', count: '7人' },
  { label: '中央政治局員', count: '24人' },
  { label: '中央委員', count: '205人' },
  { label: '党員', count: '約1億人' },
];

function box(g, x, y, w, h, label, {
  fill = '#ecdcc0', color = PALETTE.text, size = 34, sub = null, alpha = 1,
} = {}) {
  g.save();
  g.globalAlpha *= alpha;
  const p = new Path2D();
  p.roundRect(x - w / 2, y - h / 2, w, h, 12);
  outlined(g, p, fill, 5, PALETTE.ink);
  jp(g, label, x, y + (sub ? -4 : size * 0.36), { size, align: 'center', color });
  if (sub) jp(g, sub, x, y + size * 0.95, { size: size * 0.62, align: 'center', color });
  g.restore();
}

function sunburst(g, cx, cy, t, alpha) {
  g.save();
  g.globalAlpha *= alpha;
  g.translate(cx, cy);
  g.rotate(t * 0.2);
  const fade = g.createRadialGradient(0, 0, 50, 0, 0, 760);
  fade.addColorStop(0, 'rgba(255,207,58,0.92)');
  fade.addColorStop(0.55, 'rgba(255,207,58,0.62)');
  fade.addColorStop(1, 'rgba(255,207,58,0.06)');
  g.fillStyle = fade;
  for (let i = 0; i < 24; i += 2) {
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, 1000, (i / 24) * Math.PI * 2, ((i + 1) / 24) * Math.PI * 2);
    g.closePath();
    g.fill();
  }
  g.restore();
}

// Staggered bullet list.
function bullets(g, items, x, y, step, reveal, { size = 32 } = {}) {
  items.forEach((item, i) => {
    const p = span(reveal - i * 0.45, 0, 0.4);
    if (p <= 0) return;
    g.save();
    g.globalAlpha *= ease.out(p);
    g.translate(lerp(30, 0, ease.out(p)), 0);
    starPath(g, x - 22, y + i * step - 10, 9, CCP.red, 0);
    jp(g, item, x, y + i * step, { size, weight: 'normal' });
    g.restore();
  });
}

// ---------------------------------------------------------------- section 1

const intro = makeSection('intro', [
  { text: '', d: 4.0 },
  { text: 'あなたが中国共産党主席になりたいとしましょう。' },
  { text: '14億人以上が暮らす中国で権力の頂点に立つには、どんな要件が必要でしょうか？' },
], (g, t, s) => {
  drawBackground(g);

  const title = s.in(t, 0, 0.7);
  if (t < s.times[1].start) {
    g.save();
    g.globalAlpha *= ease.out(title);
    flag(g, 510, 128, 260, 165, t * 2.1);
    jp(g, '中国共産党主席になる方法', CX, 430, { size: 66, align: 'center' });
    jp(g, 'コードだけで描いた解説アニメーション', CX, 496, {
      size: 30, align: 'center', weight: 'normal', color: '#6b5a44',
    });
    g.restore();
    return;
  }

  const many = s.in(t, 2, 2.2);
  if (many > 0) {
    crowd(g, { x: 80, y: 150, w: 1120, h: 330 }, 240, 7.5, {
      reveal: many, seed: 21, color: '#5c5248',
    });
  }

  const solo = s.in(t, 1, 0.5);
  g.save();
  g.globalAlpha *= ease.out(solo);
  figure(g, CX, lerp(300, 250, many), lerp(58, 26, many), { role: 'plain' });
  g.restore();

  if (s.on(t, 1) > 0.6 && many < 0.15) {
    g.save();
    g.globalAlpha *= span(s.on(t, 1), 0.6, 0.35);
    balloon(g, 900, 190, 320, 130, 760, 268, ['', ''], 30);
    starPath(g, 900, 190, 44, CCP.gold, 5);
    g.restore();
  }

  if (many > 0.5) {
    g.save();
    g.globalAlpha *= span(many, 0.5, 0.4);
    jp(g, '14億人以上', CX, 500, { size: 62, align: 'center', color: CCP.redDeep });
    g.restore();
  }
});

// ---------------------------------------------------------------- section 2

const noSuchPost = makeSection('no-such-post', [
  { text: 'まず、中国共産党員であること。' },
  { text: '……と言いたいところですが、最初から一つ問題があります。' },
  { text: '現在の中国共産党には「主席」という役職がありません。' },
  { text: '毛沢東などが務めた中国共産党中央委員会主席は1982年に廃止され、現在の党トップは「中国共産党中央委員会総書記」です。' },
  { text: 'つまり中国共産党主席になることはできませんが、代わりに総書記になることはできます。' },
], (g, t, s) => {
  drawBackground(g);
  const i = s.index(t);

  if (i <= 1) {
    const p = s.in(t, 0, 0.5);
    g.save();
    g.globalAlpha *= ease.out(p);
    figure(g, 380, 300, 60, { role: 'member' });
    card(g, 830, 300, 380, 230, '党員証', { open: s.in(t, 0, 0.9, 0.4) });
    g.restore();

    const q = s.in(t, 1, 0.4);
    if (q > 0) {
      g.save();
      g.globalAlpha *= ease.out(q);
      jp(g, '？', CX, 200, { size: 150, align: 'center', color: CCP.redDeep });
      g.restore();
    }
    return;
  }

  if (i === 2) {
    const p = s.in(t, 2, 0.4);
    box(g, CX, 300, 420, 150, '主席', { size: 74, alpha: ease.out(p) });
    const sp = s.in(t, 2, 0.35, 0.9);
    if (sp > 0) {
      g.save();
      g.globalAlpha *= clamp(sp * 2);
      stamp(g, CX + 40, 330, '廃止', { scale: lerp(2.6, 1, ease.out(sp)) });
      g.restore();
    }
    return;
  }

  // 1982: the chairmanship ends and the general secretaryship becomes the top.
  const a = s.in(t, 3, 0.5);
  box(g, 330, 260, 460, 130, '中央委員会主席', { size: 40, alpha: ease.out(a) });
  const strike = s.in(t, 3, 0.4, 0.8);
  if (strike > 0) {
    g.save();
    g.strokeStyle = CCP.red;
    g.lineWidth = 9;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(120, 300);
    g.lineTo(lerp(120, 545, ease.out(strike)), 218);
    g.stroke();
    g.restore();
    g.save();
    g.globalAlpha *= strike;
    jp(g, '1982年に廃止', 330, 360, { size: 30, align: 'center', color: CCP.redDeep });
    g.restore();
  }

  const b = s.in(t, 3, 0.5, 1.6);
  if (b > 0) {
    g.save();
    g.globalAlpha *= ease.out(b);
    arrowDown(g, 640, 230, 90, 24);
    g.restore();
  }
  const c = s.in(t, 3, 0.5, 2.2);
  if (c > 0) {
    box(g, 950, 260, 520, 130, '中央委員会総書記', {
      size: 40, fill: CCP.red, color: '#fff2d8', alpha: ease.out(c),
    });
    g.save();
    g.globalAlpha *= ease.out(c);
    jp(g, '現在の党トップ', 950, 360, { size: 30, align: 'center', color: CCP.redDeep });
    g.restore();
  }

  if (i >= 4) {
    const d = s.in(t, 4, 0.45);
    g.save();
    g.globalAlpha *= ease.out(d);
    ex(g, 330, 450, 34, CCP.red, 11);
    tick(g, 950, 450, 34, '#2f8f3f', 11);
    g.restore();
  }
});

// ---------------------------------------------------------------- section 3

const ladder = makeSection('ladder', [
  { text: 'そして理論上、党の規約に従って選ばれれば総書記になることは可能です。' },
  { text: 'しかし総書記になることは、大統領になるようなものではありません。' },
  { text: '一般の党員が突然「総書記に立候補します」と言えるわけではないからです。' },
  { text: '総書記を選ぶのは中国共産党中央委員会です。' },
  { text: 'そして総書記になれるのは、中央政治局常務委員の中の人物です。' },
  { text: 'つまり正式な要件ではありませんが、総書記になるにはまず政治局常務委員になる必要があります。' },
  { text: 'そして政治局常務委員になるには政治局へ入り、政治局へ入るには中央委員にならなければなりません。' },
  { text: 'したがって総書記になるには、中国共産党という組織の出世階段を登り始める必要があります。' },
], (g, t, s) => {
  drawBackground(g);
  const i = s.index(t);

  if (i === 0) {
    const p = s.in(t, 0, 0.6);
    g.save();
    g.globalAlpha *= ease.out(p);
    scroll(g, CX, 300, 480, 320, 8);
    jp(g, '中国共産党規約', CX, 190, { size: 34, align: 'center' });
    g.restore();
    return;
  }

  if (i <= 2) {
    const p = s.in(t, 1, 0.5);
    g.save();
    g.globalAlpha *= ease.out(p);
    // A ballot box, then the point that this is not that kind of contest.
    const bx = new Path2D();
    bx.roundRect(400, 300, 200, 170, 10);
    outlined(g, bx, '#e9d9bd', 5, PALETTE.ink);
    g.fillStyle = PALETTE.ink;
    g.fillRect(455, 288, 90, 16);
    figure(g, 830, 250, 46, { role: 'member' });
    g.restore();

    const q = s.in(t, 2, 0.4);
    if (q > 0) {
      g.save();
      g.globalAlpha *= ease.out(q);
      balloon(g, 830, 128, 430, 78, 830, 196, ['総書記に立候補します'], 30);
      ex(g, 500, 385, 60, CCP.red, 13);
      g.restore();
    }
    return;
  }

  if (i <= 4) {
    // Who actually does the choosing.
    const p = s.in(t, 3, 0.5);
    g.save();
    g.globalAlpha *= ease.out(p);
    jp(g, '中央委員会', 350, 150, { size: 34, align: 'center' });
    crowd(g, { x: 150, y: 190, w: 400, h: 250 }, 40, 11, {
      reveal: p, seed: 4, color: '#5c5248',
      highlight: (k) => i >= 4 && k < 4 && s.in(t, 4, 0.5) > 0.3,
    });
    g.restore();

    const q = s.in(t, 3, 0.5, 0.7);
    if (q > 0) {
      g.save();
      g.globalAlpha *= ease.out(q);
      arrowRight(g, 610, 290, 130, 26);
      g.restore();
      box(g, 990, 290, 340, 120, '総書記', { size: 46, fill: CCP.red, color: '#fff2d8', alpha: ease.out(q) });
    }

    if (i >= 4) {
      const r = s.in(t, 4, 0.5);
      g.save();
      g.globalAlpha *= ease.out(r);
      jp(g, '選ばれるのは政治局常務委員から', 990, 430, {
        size: 28, align: 'center', color: CCP.redDeep,
      });
      g.restore();
    }
    return;
  }

  // The ladder itself, assembling downward.
  const reveal = 1 + s.in(t, 5, 2.6) * 2 + s.in(t, 6, 1.8) * 2;
  pyramid(g, CX, 540, TIERS, { reveal, tierH: 62, gap: 8, maxW: 880, minW: 190 });

  if (i >= 7) {
    const p = s.in(t, 7, 0.6);
    g.save();
    g.globalAlpha *= ease.out(p);
    figure(g, 200, 470, 26, { role: 'member' });
    g.restore();
  }
});

// ---------------------------------------------------------------- section 4

const step1 = makeSection('step1', [
  { text: '', d: 3.0 },
  { text: '中国共産党に入るには18歳以上で、党の綱領と規約を認め、党組織に参加して活動し、党の決議を実行し、党費を納める意思が必要です。' },
  { text: 'ただ申請書を提出して「はい、今日から共産党員」とはなりません。' },
  { text: 'まず入党を申請し、2人の正式党員から紹介を受けます。' },
  { text: 'その後、党組織による審査を受け、党支部大会で承認され、さらに上級の党組織から認められる必要があります。' },
  { text: 'これを突破すると、まず予備党員になります。' },
  { text: '予備期間は通常1年間です。' },
  { text: 'その期間を無事に終えれば正式党員になります。' },
  { text: '中国共産党には1億人以上の党員がいるので、これであなたもその1人です。' },
  { text: 'しかし総書記を目指すなら、ここからさらに上へ進まなければなりません。' },
  { text: 'そのためには、1億人以上いる党員の中から数百人しか選ばれない集団へ入る必要があります。' },
], (g, t, s) => {
  drawBackground(g);
  const i = s.index(t);

  if (i === 0) { stepCard(g, s.in(t, 0, 0.8), 'ステップ 1', '中国共産党員になる'); return; }

  heading(g, s.in(t, 1, 0.5), 'ステップ1：中国共産党員になる', { size: 38 });

  if (i === 1) {
    figure(g, 200, 300, 52, { role: 'plain', alpha: ease.out(s.in(t, 1, 0.5)) });
    bullets(g, [
      '18歳以上であること',
      '党の綱領と規約を認めること',
      '党組織に参加して活動すること',
      '党の決議を実行すること',
      '党費を納めること',
    ], 400, 210, 68, s.on(t, 1) - 0.4);
    return;
  }

  if (i === 2) {
    const p = s.in(t, 2, 0.5);
    g.save();
    g.globalAlpha *= ease.out(p);
    scroll(g, 420, 320, 300, 240, 5);
    jp(g, '入党申請書', 420, 180, { size: 30, align: 'center' });
    balloon(g, 900, 220, 430, 78, 900, 300, ['はい、今日から共産党員'], 29);
    g.restore();
    const q = s.in(t, 2, 0.4, 1.0);
    if (q > 0) { g.save(); g.globalAlpha *= q; ex(g, 900, 380, 52, CCP.red, 13); g.restore(); }
    return;
  }

  if (i === 3) {
    const p = ease.out(s.in(t, 3, 0.5));
    g.save();
    g.globalAlpha *= p;
    figure(g, CX, 320, 54, { role: 'plain' });
    figure(g, 260, 300, 44, { role: 'member' });
    figure(g, 1020, 300, 44, { role: 'member' });
    jp(g, '正式党員 2人の紹介', CX, 170, { size: 32, align: 'center' });
    g.restore();
    return;
  }

  if (i === 4) {
    const labels = ['党組織の審査', '支部大会の承認', '上級組織の承認'];
    labels.forEach((lb, k) => {
      const p = s.in(t, 4, 0.45, k * 0.7);
      if (p <= 0) return;
      g.save();
      g.globalAlpha *= ease.out(p);
      gate(g, 300 + k * 340, 430, 230, 210, lb, { passed: s.in(t, 4, 0.4, k * 0.7 + 0.5) });
      g.restore();
    });
    return;
  }

  if (i === 5 || i === 6) {
    const p = ease.out(s.in(t, 5, 0.5));
    g.save();
    g.globalAlpha *= p;
    figure(g, 300, 300, 54, { role: 'plain' });
    starPath(g, 300, 393, 22, CCP.grey, 3);
    jp(g, '予備党員', 300, 470, { size: 34, align: 'center' });
    g.restore();
    if (i === 6) {
      const q = ease.out(s.in(t, 6, 0.5));
      g.save();
      g.globalAlpha *= q;
      calendar(g, 880, 300, 420, 300, 4, 3, {
        label: '予備期間 1年', fill: s.in(t, 6, 1.8, 0.4), mark: 11,
      });
      g.restore();
    }
    return;
  }

  if (i === 7) {
    const p = ease.out(s.in(t, 7, 0.5));
    g.save();
    g.globalAlpha *= p;
    figure(g, CX, 290, 62, { role: 'member' });
    jp(g, '正式党員', CX, 480, { size: 42, align: 'center' });
    g.restore();
    return;
  }

  if (i === 8 || i === 9) {
    const p = s.in(t, 8, 2.0);
    crowd(g, { x: 80, y: 160, w: 1120, h: 300 }, 260, 7, {
      reveal: p, seed: 33, color: '#5c5248', badge: null,
      highlight: (k) => k === 130,
    });
    g.save();
    g.globalAlpha *= span(p, 0.5, 0.4);
    jp(g, '1億人以上の党員', CX, 520, { size: 46, align: 'center', color: CCP.redDeep });
    g.restore();
    return;
  }

  // The funnel that the rest of the film walks down.
  const p = s.in(t, 10, 0.8);
  g.save();
  g.globalAlpha *= ease.out(p);
  jp(g, '1億人以上', 300, 320, { size: 72, align: 'center', color: CCP.redDeep });
  jp(g, '党員', 300, 384, { size: 30, align: 'center' });
  arrowRight(g, 540, 300, 150, 26);
  g.restore();
  const q = s.in(t, 10, 0.6, 0.9);
  if (q > 0) {
    g.save();
    g.globalAlpha *= ease.out(q);
    jp(g, '数百人', 990, 320, { size: 76, align: 'center', color: CCP.redDeep });
    jp(g, 'しか選ばれない', 990, 380, { size: 30, align: 'center' });
    g.restore();
  }
});

// ---------------------------------------------------------------- section 5

const step2 = makeSection('step2', [
  { text: '', d: 3.0 },
  { text: '中国共産党は5年に一度、全国代表大会を開きます。' },
  { text: '全国の党組織から選ばれた代表が集まり、そこで中央委員会が選ばれます。' },
  { text: '2022年の第20回党大会では、約1億人の党員に対して大会代表は2296人。' },
  { text: 'そして選ばれた中央委員は205人でした。' },
  { text: '中央委員になるには少なくとも5年以上の党歴が必要です。' },
  { text: 'もちろん5年間党員を続ければ自動的に中央委員になれるわけではありません。' },
  { text: '地方の党組織や中央政府、軍、国有企業などで経験を積み、その中から党大会で中央委員に選ばれる必要があります。' },
  { text: 'あなたが長い党内キャリアを積み、全国代表大会で205人ほどの中央委員の1人に選ばれたとしましょう。' },
  { text: 'これで中国共産党の中央まで来ました。' },
  { text: 'しかしまだ頂点ではありません。' },
  { text: '次は、この中央委員たちの中からさらに少数の集団へ入る必要があります。' },
], (g, t, s) => {
  drawBackground(g);
  const i = s.index(t);

  if (i === 0) { stepCard(g, s.in(t, 0, 0.8), 'ステップ 2', '中央委員になる'); return; }
  heading(g, s.in(t, 1, 0.5), 'ステップ2：中央委員になる', { size: 38 });

  if (i === 1) {
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 1, 0.5));
    calendar(g, CX, 320, 620, 250, 5, 1, { label: '全国代表大会', fill: 1, mark: 4 });
    jp(g, '5年に一度', CX, 500, { size: 40, align: 'center', color: CCP.redDeep });
    g.restore();
    return;
  }

  if (i === 2) {
    const p = ease.out(s.in(t, 2, 0.6));
    g.save();
    g.globalAlpha *= p;
    hall(g, CX, 500, 560);
    g.restore();
    crowd(g, { x: 220, y: 516, w: 840, h: 46 }, 34, 7, {
      reveal: s.in(t, 2, 1.2, 0.5), seed: 9, color: '#5c5248',
    });
    return;
  }

  if (i === 3 || i === 4) {
    const p = s.in(t, 3, 0.6);
    g.save();
    g.globalAlpha *= ease.out(p);
    jp(g, '第20回党大会（2022年）', CX, 160, { size: 34, align: 'center' });
    counter(g, 330, 330, 2296, '大会代表', { size: 86, progress: s.in(t, 3, 1.0, 0.3) });
    g.restore();
    if (i >= 4) {
      const q = s.in(t, 4, 0.5);
      g.save();
      g.globalAlpha *= ease.out(q);
      arrowRight(g, 560, 300, 140, 26);
      g.restore();
      g.save();
      g.globalAlpha *= ease.out(q);
      counter(g, 960, 330, 205, '中央委員', { size: 86, progress: s.in(t, 4, 1.0, 0.3) });
      g.restore();
    }
    return;
  }

  if (i === 5 || i === 6) {
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 5, 0.5));
    calendar(g, CX, 320, 620, 250, 5, 1, { label: '党歴', fill: 1 });
    jp(g, '5年以上', CX, 500, { size: 40, align: 'center', color: CCP.redDeep });
    g.restore();
    if (i === 6) {
      g.save();
      g.globalAlpha *= ease.out(s.in(t, 6, 0.4));
      ex(g, CX, 320, 90, CCP.red, 16);
      g.restore();
    }
    return;
  }

  if (i === 7) {
    ['地方の党組織', '中央政府', '軍', '国有企業'].forEach((lb, k) => {
      const p = s.in(t, 7, 0.45, k * 0.5);
      if (p <= 0) return;
      box(g, 210 + k * 290, 300, 250, 130, lb, { size: 28, alpha: ease.out(p) });
    });
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 7, 0.5, 2.2));
    jp(g, 'そこから党大会で選出される', CX, 460, { size: 32, align: 'center' });
    g.restore();
    return;
  }

  // One of 205.
  const p = s.in(t, 8, 1.4);
  crowd(g, { x: 190, y: 190, w: 900, h: 250 }, 205, 8, {
    reveal: p, seed: 12, color: '#5c5248', highlight: (k) => k === 96,
  });
  g.save();
  g.globalAlpha *= span(p, 0.6, 0.4);
  jp(g, '中央委員 205人', CX, 500, { size: 40, align: 'center', color: CCP.redDeep });
  g.restore();

  if (i >= 10) {
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 10, 0.5));
    jp(g, 'まだ頂点ではない', CX, 150, { size: 36, align: 'center', color: CCP.redDeep });
    g.restore();
  }
});

// ---------------------------------------------------------------- section 6

const step3 = makeSection('step3', [
  { text: '', d: 3.0 },
  { text: '全国代表大会が終わると、新しく選ばれた中央委員会が全体会議を開きます。' },
  { text: 'そこで中央政治局が選ばれます。' },
  { text: '2022年に選ばれた中央政治局員は24人でした。' },
  { text: 'つまり約1億人の党員から205人の中央委員になり、そこからさらに24人まで絞られます。' },
  { text: 'ここまで来れば中国共産党の最高指導部の一員です。' },
  { text: 'しかし総書記にはまだなれません。' },
  { text: '党規約では、総書記は中央政治局常務委員の中から選ばれることになっているからです。' },
], (g, t, s) => {
  drawBackground(g);
  const i = s.index(t);

  if (i === 0) { stepCard(g, s.in(t, 0, 0.8), 'ステップ 3', '中央政治局に入る'); return; }
  heading(g, s.in(t, 1, 0.5), 'ステップ3：中央政治局に入る', { size: 38 });

  if (i === 1 || i === 2) {
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 1, 0.6));
    hall(g, CX, 460, 540);
    jp(g, '中央委員会 全体会議', CX, 512, { size: 34, align: 'center' });
    g.restore();
    if (i === 2) {
      g.save();
      g.globalAlpha *= ease.out(s.in(t, 2, 0.5));
      jp(g, '→ 中央政治局を選出', CX, 566, { size: 30, align: 'center', color: CCP.redDeep });
      g.restore();
    }
    return;
  }

  if (i === 3) {
    const p = s.in(t, 3, 1.0);
    crowd(g, { x: 380, y: 210, w: 520, h: 190 }, 24, 15, {
      reveal: p, seed: 5, color: '#5c5248', badge: CCP.red,
    });
    g.save();
    g.globalAlpha *= span(p, 0.5, 0.4);
    counter(g, CX, 500, 24, '中央政治局員（2022年）', { size: 76 });
    g.restore();
    return;
  }

  if (i === 4) {
    pyramid(g, CX, 520, TIERS.slice(2), {
      reveal: 1 + s.in(t, 4, 1.6, 0.4) * 2, tierH: 74, gap: 10, maxW: 860, minW: 300,
      activeIndex: 0,
    });
    return;
  }

  pyramid(g, CX, 540, TIERS, {
    reveal: 5, tierH: 60, gap: 8, maxW: 880, minW: 190, activeIndex: 2,
  });
  if (i >= 6) {
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 6, 0.5));
    ex(g, CX - 205, 238, 32, CCP.red, 11);
    g.restore();
  }
});

// ---------------------------------------------------------------- section 7

const step4 = makeSection('step4', [
  { text: '', d: 3.2 },
  { text: '中央政治局の中には、さらに中央政治局常務委員会があります。' },
  { text: '名前は少し長いですが、要するに政治局の中でもさらに重要な人物だけで構成される集団です。' },
  { text: '2022年に選ばれた政治局員24人のうち、常務委員になったのは7人でした。' },
  { text: 'つまり1億人以上の党員から始まり、中央委員205人、政治局員24人、そして政治局常務委員7人まで来ました。' },
  { text: 'そしてこの7人ほどの中から、総書記が選ばれます。' },
  { text: 'あなたがこの最後の集団に入ることができたとしましょう。' },
  { text: '今度は中央委員会による選挙を待ちます。' },
], (g, t, s) => {
  drawBackground(g);
  const i = s.index(t);

  if (i === 0) { stepCard(g, s.in(t, 0, 0.8), 'ステップ 4', '中央政治局常務委員になる'); return; }
  heading(g, s.in(t, 1, 0.5), 'ステップ4：中央政治局常務委員になる', { size: 34 });

  if (i >= 1 && i <= 3) {
    // 24 in a grid; the inner seven get ringed, then counted.
    const p = ease.out(s.in(t, 1, 0.6));
    g.save();
    g.globalAlpha *= p;
    const ring = s.in(t, 1, 0.9, 0.6);
    for (let k = 0; k < 24; k++) {
      const c = k % 8, r = Math.floor(k / 8);
      const inner = k < 7 && ring > 0.2;
      tinyFigure(g, 325 + c * 90, 190 + r * 95, 14,
        inner ? CCP.red : '#5c5248', inner ? CCP.gold : CCP.red);
    }
    g.restore();

    if (ring > 0) {
      g.save();
      g.strokeStyle = CCP.red;
      g.lineWidth = 11;
      g.lineCap = 'round';
      g.beginPath();
      g.ellipse(595, 214, 332, 76, 0, -0.5, -0.5 + ease.out(ring) * Math.PI * 2);
      g.stroke();
      g.restore();
    }
    if (i >= 3) {
      g.save();
      g.globalAlpha *= ease.out(s.in(t, 3, 0.5));
      counter(g, CX, 518, 7, '中央政治局常務委員', { size: 84 });
      g.restore();
    }
    return;
  }

  if (i === 4 || i === 5) {
    pyramid(g, CX, 540, TIERS, {
      reveal: 5, tierH: 60, gap: 8, maxW: 880, minW: 190,
      activeIndex: i === 4 ? 1 : 0,
    });
    return;
  }

  const p = ease.out(s.in(t, 6, 0.6));
  g.save();
  g.globalAlpha *= p;
  for (let k = 0; k < 7; k++) {
    figure(g, 230 + k * 130, 300, 30, { role: k === 3 ? 'leader' : 'member' });
  }
  jp(g, '中央政治局常務委員 7人', CX, 190, { size: 34, align: 'center' });
  g.restore();
  if (i >= 7) {
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 7, 0.5));
    jp(g, '中央委員会による選挙を待つ', CX, 500, { size: 34, align: 'center', color: CCP.redDeep });
    g.restore();
  }
});

// ---------------------------------------------------------------- section 8

const step5 = makeSection('step5', [
  { text: '', d: 3.0 },
  { text: '中国共産党中央委員会総書記は、中央委員会の全体会議で選ばれます。' },
  { text: '2022年10月には第20期中央委員会第1回全体会議が開かれ、習近平が中央委員会総書記に選ばれました。' },
  { text: 'つまりあなたが政治局常務委員まで上がり、中央委員会から総書記として選ばれれば' },
  { text: 'これであなたも中国共産党のトップです。' },
], (g, t, s) => {
  drawBackground(g);
  const i = s.index(t);

  if (i === 0) { stepCard(g, s.in(t, 0, 0.8), 'ステップ 5', '総書記になる'); return; }

  if (i >= 4) {
    sunburst(g, CX, 300, t, ease.out(s.in(t, 4, 0.7)));
  }
  heading(g, s.in(t, 1, 0.5), 'ステップ5：総書記になる', { size: 38 });

  if (i === 1 || i === 2) {
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 1, 0.6));
    hall(g, CX, 430, 520);
    g.restore();
    if (i >= 2) {
      g.save();
      g.globalAlpha *= ease.out(s.in(t, 2, 0.5));
      jp(g, '第20期中央委員会 第1回全体会議', CX, 470, { size: 34, align: 'center' });
      jp(g, '2022年10月 ・ 習近平が総書記に選出', CX, 522, {
        size: 30, align: 'center', weight: 'normal', color: CCP.redDeep,
      });
      g.restore();
    }
    return;
  }

  const p = ease.out(s.in(t, 3, 0.6));
  g.save();
  g.globalAlpha *= p;
  figure(g, CX, i >= 4 ? 228 : 252, i >= 4 ? 46 : 42, { role: 'leader', mouth: 'smile' });
  g.restore();
  if (i >= 4) {
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 4, 0.6));
    jp(g, '中国共産党中央委員会総書記', CX, 530, { size: 42, align: 'center' });
    g.restore();
  }
});

// ---------------------------------------------------------------- section 9

const threePosts = makeSection('three-posts', [
  { text: 'ただし、まだ一つややこしいことがあります。' },
  { text: '中国共産党総書記と中華人民共和国主席は別の役職です。' },
  { text: '総書記は中国共産党のトップ。' },
  { text: '国家主席は国家機構上の役職。' },
  { text: 'そして中央軍事委員会主席は軍の最高指導部の役職です。' },
  { text: '現在は同じ人物がこれらを兼ねていますが、制度上は別々です。' },
], (g, t, s) => {
  drawBackground(g);
  const i = s.index(t);

  const posts = [
    { at: 2, label: '中国共産党\n中央委員会総書記', sub: '党のトップ' },
    { at: 3, label: '中華人民共和国主席', sub: '国家機構上の役職' },
    { at: 4, label: '中央軍事委員会主席', sub: '軍の最高指導部' },
  ];
  posts.forEach((post, k) => {
    const p = s.in(t, post.at, 0.5);
    if (p <= 0) return;
    const lines = post.label.split('\n');
    g.save();
    g.globalAlpha *= ease.out(p);
    const bp = new Path2D();
    const bx = 340 + k * 300;
    bp.roundRect(bx - 142, 186, 284, 188, 12);
    outlined(g, bp, '#ecdcc0', 5, PALETTE.ink);
    lines.forEach((ln, li) => {
      jp(g, ln, bx, 246 + li * 34 - (lines.length - 1) * 17, { size: 24, align: 'center' });
    });
    jp(g, post.sub, bx, 336, { size: 20, align: 'center', weight: 'normal', color: CCP.redDeep });
    g.restore();
  });

  if (i === 0) {
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 0, 0.5));
    jp(g, '？', CX, 340, { size: 150, align: 'center', color: CCP.redDeep });
    g.restore();
    return;
  }

  if (i === 1) {
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 1, 0.5));
    box(g, 380, 270, 400, 130, '党総書記', { size: 40 });
    jp(g, '≠', CX, 288, { size: 70, align: 'center', color: CCP.redDeep });
    box(g, 900, 270, 400, 130, '国家主席', { size: 40 });
    g.restore();
    return;
  }

  if (i >= 5) {
    const p = ease.out(s.in(t, 5, 0.6));
    g.save();
    g.globalAlpha *= p;
    figure(g, CX, 432, 30, { role: 'leader' });
    g.strokeStyle = PALETTE.ink;
    g.lineWidth = 4;
    g.setLineDash([10, 8]);
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.moveTo(340 + k * 300, 380);
      g.lineTo(CX, 402);
      g.stroke();
    }
    g.setLineDash([]);
    g.restore();
  }
});

// ---------------------------------------------------------------- section 10

const recap = makeSection('recap', [
  { text: 'したがって中国共産党のトップになるためのキャリアパスはこちら。' },
  { text: '18歳以上になり、中国共産党への入党を申請する。' },
  { text: '2人の正式党員から紹介を受け、審査を突破し、1年間の予備期間を経て1億人以上いる共産党員の1人になる。' },
  { text: 'そこから党内で昇進し、5年に一度の全国代表大会で約200人の中央委員の1人になる。' },
  { text: 'さらに約20人の中央政治局員の1人となり、その中から数人しかいない中央政治局常務委員になる。' },
  { text: 'そして中央委員会に選ばれれば' },
  { text: 'あなたはついに' },
  { text: '中国共産党中央委員会総書記です。', d: 5.0 },
  { text: '', d: 5.5 },
], (g, t, s) => {
  drawBackground(g);
  const i = s.index(t);

  if (i >= 8) {
    const p = ease.out(s.in(t, 8, 0.9));
    g.save();
    g.globalAlpha *= p;
    flag(g, 510, 128, 260, 165, t * 2.1);
    jp(g, 'すべてコードだけで描画', CX, 430, { size: 46, align: 'center' });
    jp(g, '作画ソフトなし ・ 素材なし ・ 録音なし', CX, 486, {
      size: 26, align: 'center', weight: 'normal', color: '#6b5a44',
    });
    g.restore();
    return;
  }

  if (i === 7) sunburst(g, CX, 300, t, ease.out(s.in(t, 7, 0.8)));

  // Which rung each recap beat is talking about.
  const RUNG = [4, 4, 4, 3, 2, 1, 1, 0];
  const ti = RUNG[Math.min(i, 7)];

  pyramid(g, CX, 545, TIERS, {
    reveal: 5, tierH: 58, gap: 8, maxW: 880, minW: 190,
    activeIndex: i === 0 ? -1 : ti,
  });

  if (i >= 1) {
    // A figure hopping up the ladder, tracking the right edge of each bar.
    const perch = (k) => ({
      x: CX + lerp(190, 880, k / 4) / 2 + 48,
      y: 545 - (4 - k) * 66 - 58 - 101,
    });
    const from = perch(RUNG[Math.min(i - 1, 7)]);
    const to = perch(ti);
    const hop = ease.out(s.in(t, i, 0.55));
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 1, 0.5));
    figure(g, lerp(from.x, to.x, hop), lerp(from.y, to.y, hop), 22,
      { role: ti === 0 ? 'leader' : 'member' });
    g.restore();
  }

  if (i === 7) {
    g.save();
    g.globalAlpha *= ease.out(s.in(t, 7, 0.6));
    jp(g, '中国共産党中央委員会総書記', CX, 140, { size: 44, align: 'center' });
    g.restore();
  }
});

export const film = new Film([
  intro, noSuchPost, ladder, step1, step2, step3, step4, step5, threePosts, recap,
]);
export const FPS = 30;
