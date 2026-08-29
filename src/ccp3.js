import {
  paper, INK, W, H, CX, CY,
  person, raised, row, crowd, text, num, cross, strike, tick, arrow, qmark, photo,
} from './engine/shot.js';
import { hammerSickle } from './engine/props.js';
import { starPath, outlined, JP } from './engine/draw.js';
import { span, ease, clamp, lerp } from './engine/util.js';

// Each cut owns its own frame. There is no shared layout, no persistent bar,
// no diagram that every shot hangs off - the only thing reused between cuts is
// the drawing vocabulary in shot.js.

const p = (u, at, d = 0.45) => span(u, at, d);

// Recurring subjects, drawn at whatever size a given cut wants them.
function post(g, x, y, r, prog = 1) {
  if (prog <= 0) return;
  g.save();
  g.globalAlpha *= clamp(prog * 3);
  g.translate(x, y);
  g.scale(lerp(0.6, 1, ease.pop(clamp(prog * 1.3))), lerp(0.6, 1, ease.pop(clamp(prog * 1.3))));
  const disc = new Path2D();
  disc.arc(0, 0, r, 0, Math.PI * 2);
  outlined(g, disc, INK.party, r * 0.09, INK.line);
  starPath(g, 0, 0, r * 0.62, INK.gold, r * 0.05, INK.line);
  g.restore();
}

function emblem(g, x, y, r, prog = 1) {
  if (prog <= 0) return;
  g.save();
  g.globalAlpha *= clamp(prog * 3);
  g.translate(x, y);
  g.scale(lerp(0.6, 1, ease.pop(clamp(prog * 1.3))), lerp(0.6, 1, ease.pop(clamp(prog * 1.3))));
  const disc = new Path2D();
  disc.arc(0, 0, r, 0, Math.PI * 2);
  outlined(g, disc, INK.party, r * 0.09, INK.line);
  hammerSickle(g, 0, 0, r * 0.6, INK.gold, 0.05);
  g.restore();
}

function sheet(g, x, y, w, h, prog = 1, lines = 6) {
  if (prog <= 0) return;
  g.save();
  g.globalAlpha *= clamp(prog * 3);
  const q = new Path2D();
  q.roundRect(x - w / 2, y - h / 2, w, h, 8);
  outlined(g, q, '#ffffff', 6, INK.line);
  g.strokeStyle = INK.soft;
  g.lineWidth = Math.max(3, h * 0.012);
  for (let i = 0; i < lines; i++) {
    const ly = y - h / 2 + (h / (lines + 1)) * (i + 1);
    g.beginPath();
    g.moveTo(x - w * 0.36, ly);
    g.lineTo(x + w * 0.36 * (i % 3 === 2 ? 0.6 : 1), ly);
    g.stroke();
  }
  g.restore();
}

function gateBar(g, y, label, prog, done) {
  if (prog <= 0) return;
  g.save();
  g.globalAlpha *= clamp(prog * 3);
  g.fillStyle = '#e2ddd2';
  g.fillRect(140, y, W - 280, 12);
  g.strokeStyle = INK.line;
  g.lineWidth = 4;
  g.strokeRect(140, y, W - 280, 12);
  g.restore();
  text(g, label, 165, y - 44, { size: 38, align: 'left', p: prog });
  tick(g, W - 200, y - 46, 30, done);
}

export const CUTS = [
  { id: 1, dur: 6.0, says: ['あなたが中国共産党のトップ、中央委員会総書記になりたいとしましょう。'],
    draw(g, u) {
      person(g, 400, 660, 76, { ink: INK.hero, alpha: clamp(p(u, 0, 0.5) * 3) });
      post(g, 950, 300, 130, p(u, 1.6, 0.6));
      arrow(g, 560, 380, 800, 320, { p: p(u, 2.6, 0.6), thick: 30, color: INK.hero });
    } },

  { id: 2, dur: 4.0, says: ['どんな条件が必要でしょうか？'],
    draw(g, u) {
      qmark(g, CX, 300, 340, p(u, 0.2, 0.5));
      person(g, 250, 700, 52, { ink: INK.hero });
    } },

  { id: 3, dur: 8.0, says: ['意外なことに、党の規約には総書記になるための最低年齢も学歴も職歴も書かれていません。'],
    draw(g, u) {
      photo(g, 400, 360, 480, 620, '中国共産党規約（表紙・条文ページ）', { p: p(u, 0, 0.5) });
      ['年齢', '学歴', '職歴'].forEach((s, i) => {
        const q = p(u, 2.2 + i * 1.1, 0.4);
        text(g, s, 960, 180 + i * 195, { size: 82, p: q, color: INK.soft });
        strike(g, 960, 180 + i * 195, 210, p(u, 2.6 + i * 1.1, 0.4));
      });
    } },

  { id: 4, dur: 8.5, says: ['書かれているのは、総書記は中央委員会の全体会議で選ばれ、中央政治局常務委員の中から出るということです。'],
    draw(g, u) {
      sheet(g, CX, 360, 900, 520, p(u, 0, 0.5), 7);
      text(g, '中央委員会の全体会議で選ぶ', CX, 270, { size: 52, p: p(u, 1.4, 0.5), color: INK.party });
      text(g, '政治局常務委員の中から', CX, 430, { size: 52, p: p(u, 4.2, 0.5), color: INK.party });
    } },

  { id: 5, dur: 4.0, says: ['条件としてはかなり少なく見えます。'],
    draw(g, u) {
      text(g, '条件は 2つだけ', CX, 300, { size: 88, p: p(u, 0.1, 0.5) });
      tick(g, CX, 460, 80, p(u, 1.2, 0.7));
    } },

  { id: 6, dur: 6.5, says: ['つまり政治局常務委員になれば、あなたにも総書記になる可能性があります。'],
    draw(g, u) {
      person(g, 220, 620, 62, { ink: INK.hero });
      row(g, 7, 700, 560, 32, 20, { color: INK.party, reveal: p(u, 0.8, 0.7) });
      text(g, '政治局常務委員', 700, 640, { size: 42, p: p(u, 1.2, 0.5) });
      arrow(g, 330, 460, 560, 440, { p: p(u, 2.0, 0.5), thick: 24, color: INK.hero });
      post(g, 1120, 250, 90, p(u, 3.6, 0.5));
      arrow(g, 830, 420, 1040, 330, { p: p(u, 4.4, 0.5), thick: 24 });
    } },

  { id: 7, dur: 3.2, says: ['では政治局常務委員になりましょう。'],
    draw(g, u) {
      person(g, lerp(320, 720, ease.inOut(clamp(u / 2.4))), 640, 82, { ink: INK.hero });
    } },

  { id: 8, dur: 5.0, says: ['……と言ってなれる仕事ではありません。'],
    draw(g, u) {
      person(g, 380, 680, 78, { ink: INK.hero, mouth: 'frown' });
      cross(g, 930, 330, 200, p(u, 0.3, 0.5));
    } },

  { id: 9, dur: 6.0, says: ['2022年に選ばれた政治局常務委員は、総書記を含めて7人。'],
    draw(g, u) {
      row(g, 7, CX, 620, 52, 34, { color: INK.party, reveal: p(u, 0.2, 1.1) });
      num(g, '7', CX, 200, { size: 230, p: p(u, 1.8, 0.5) });
    } },

  { id: 10, dur: 8.0, says: ['しかも新しい最高指導部を決める過程では、誰でも手を挙げるような公開型の選抜は行われませんでした。'],
    draw(g, u) {
      person(g, 430, 690, 88, { ink: INK.hero, arms: u > 1.0 ? raised : null });
      text(g, '立候補', 430, 120, { size: 60, p: p(u, 1.6, 0.5), color: INK.soft });
      cross(g, 900, 380, 200, p(u, 3.2, 0.5));
    } },

  { id: 11, dur: 8.5, says: ['候補者は党の上層部で推薦や意見聴取を重ねながら絞り込まれ、最終的に中央委員会で選ばれます。'],
    draw(g, u) {
      row(g, 7, CX, 560, 40, 26, { color: INK.party });
      const h = 380 * ease.out(p(u, 0.4, 0.9));
      g.save();
      g.fillStyle = 'rgba(150,156,164,0.96)';
      g.fillRect(180, 180, W - 360, h);
      g.strokeStyle = INK.line;
      g.lineWidth = 7;
      g.strokeRect(180, 180, W - 360, h);
      g.restore();
      text(g, '非公開', CX, 360, { size: 96, p: p(u, 1.4, 0.5), color: '#ffffff' });
      text(g, '推薦 ・ 意見聴取', CX, 640, { size: 46, p: p(u, 3.4, 0.5), color: INK.soft });
      text(g, '決めるのは中央委員会', CX, 700, { size: 46, p: p(u, 6.0, 0.5), color: INK.party });
    } },

  { id: 12, dur: 5.0, says: ['では、この7人に入るにはどうすればいいのでしょうか？'],
    draw(g, u) {
      row(g, 7, CX, 260, 26, 18, { color: INK.party });
      person(g, 470, 690, 58, { ink: INK.hero });
      qmark(g, 830, 470, 200, p(u, 0.6, 0.5));
    } },

  { id: 13, dur: 8.5, says: ['2022年に常務委員になった7人を見ると、全員がその直前にはすでに中央政治局に入っていました。'],
    draw(g, u) {
      row(g, 7, CX, 300, 40, 30, { color: INK.party });
      for (let i = 0; i < 7; i++) {
        const x = CX - 3 * 130 + i * 130;
        arrow(g, x, 620, x, 360, { p: p(u, 1.4 + i * 0.18, 0.4), thick: 18, color: INK.party });
      }
      text(g, '全員 中央政治局から', CX, 690, { size: 54, p: p(u, 3.6, 0.5) });
    } },

  { id: 14, dur: 6.0, says: ['つまり正式な条件ではありませんが、現実的にはまず政治局員になる必要があります。'],
    draw(g, u) {
      text(g, '中央政治局', CX, 460, { size: 120, p: p(u, 0.2, 0.5), color: INK.party });
      arrow(g, CX, 360, CX, 180, { p: p(u, 1.6, 0.5), thick: 30 });
      text(g, '常務委員', CX, 120, { size: 54, p: p(u, 2.4, 0.5), color: INK.soft });
    } },

  { id: 15, dur: 7.5, says: ['中央政治局は少しだけ人数が増えます。', '2022年に選ばれたのは24人。'],
    draw(g, u) {
      const n = Math.round(lerp(7, 24, ease.out(p(u, 0.6, 1.6))));
      row(g, Math.min(n, 12), CX, 430, 34, 26, { color: INK.party });
      if (n > 12) row(g, n - 12, CX, 660, 34, 26, { color: INK.party });
      num(g, '24', CX, 160, { size: 190, p: p(u, 3.4, 0.5) });
    } },

  { id: 16, dur: 4.0, says: ['7人よりは簡単そうです。'],
    draw(g, u) {
      num(g, '24', 380, 340, { size: 200, p: 1 });
      text(g, '>', CX, 340, { size: 110, p: p(u, 0.4, 0.4), color: INK.soft });
      num(g, '7', 920, 340, { size: 200, p: 1, color: INK.soft });
      text(g, '少しは簡単そう', CX, 590, { size: 50, p: p(u, 1.2, 0.5), color: INK.soft });
    } },

  { id: 17, dur: 6.5, says: ['では政治局員に立候補しましょう。', 'やはりできません。'],
    draw(g, u) {
      person(g, 400, 700, 88, { ink: INK.hero, arms: u > 0.4 ? raised : null });
      cross(g, 950, 340, 190, p(u, 3.0, 0.45));
    } },

  { id: 18, dur: 5.0, says: ['政治局を選ぶのも中央委員会です。'],
    draw(g, u) {
      text(g, '中央委員会', CX, 200, { size: 110, p: p(u, 0.2, 0.5), color: INK.party });
      arrow(g, CX, 300, CX, 480, { p: p(u, 1.4, 0.5), thick: 30 });
      row(g, 12, CX, 690, 24, 18, { color: INK.party, reveal: p(u, 2.2, 0.6) });
    } },

  { id: 19, dur: 5.5, says: ['そこで今度は、あなた自身が中央委員会まで入り込みます。'],
    draw(g, u) {
      crowd(g, { x: 620, y: 220, w: 620, h: 380, n: 205, R: 10, reveal: p(u, 0.4, 1.0) });
      person(g, lerp(180, 420, ease.inOut(clamp((u - 1.2) / 2.4))), 690, 66, { ink: INK.hero });
    } },

  { id: 20, dur: 7.0, says: ['中央委員会なら人数はさらに増えます。', '2022年に選ばれた中央委員は205人。'],
    draw(g, u) {
      crowd(g, { x: 150, y: 150, w: 980, h: 420, n: 205, R: 13, reveal: p(u, 0.2, 1.4) });
      num(g, '205', CX, 630, { size: 150, p: p(u, 2.6, 0.5) });
    } },

  { id: 21, dur: 3.5, says: ['ようやく3桁です。'],
    draw(g, u) { num(g, '205', CX, CY, { size: 320, p: p(u, 0, 0.5) }); } },

  { id: 22, dur: 8.0, says: ['党の規約では中央委員になるために、少なくとも5年以上の党歴が必要です。', '5年間党員を続ければいい。'],
    draw(g, u) {
      sheet(g, 340, 360, 400, 500, p(u, 0, 0.5), 8);
      text(g, '党歴', 880, 260, { size: 64, p: p(u, 1.4, 0.5) });
      num(g, '5年', 880, 400, { size: 150, p: p(u, 2.2, 0.5) });
      tick(g, 880, 580, 62, p(u, 5.4, 0.7));
    } },

  { id: 23, dur: 4.5, says: ['……もちろんそれだけではありません。'],
    draw(g, u) {
      num(g, '5年だけ', CX, 330, { size: 150, p: 1, color: INK.soft });
      cross(g, CX, 330, 120, p(u, 0.4, 0.45));
    } },

  { id: 24, dur: 6.5, says: ['中央委員を選ぶのは5年に一度開かれる全国代表大会です。'],
    draw(g, u) {
      photo(g, CX, 330, 900, 500, '人民大会堂 / 全国代表大会の会場', { p: p(u, 0, 0.5) });
      text(g, '全国代表大会 ・ 5年に一度', CX, 650, { size: 54, p: p(u, 2.2, 0.5), color: INK.party });
    } },

  { id: 25, dur: 8.5, says: ['2022年の全国代表大会には2296人の代表が集まり、そこで205人の中央委員が選ばれました。'],
    draw(g, u) {
      crowd(g, { x: 90, y: 90, w: 1100, h: 440, n: 2296, R: 4.5, reveal: p(u, 0.2, 1.6) });
      num(g, '2,296', 330, 640, { size: 130, p: p(u, 2.4, 0.5), color: INK.line });
      arrow(g, 560, 630, 720, 630, { p: p(u, 5.2, 0.4), thick: 22 });
      num(g, '205', 960, 640, { size: 130, p: p(u, 5.8, 0.5) });
    } },

  { id: 26, dur: 8.0, says: ['しかも誰でも「中央委員に立候補します」と大会当日に名乗り出るわけではありません。'],
    draw(g, u) {
      crowd(g, { x: 120, y: 210, w: 1040, h: 250, n: 600, R: 6 });
      person(g, 380, 690, 74, { ink: INK.hero, arms: u > 0.8 ? raised : null });
      cross(g, 900, 330, 170, p(u, 3.4, 0.45));
    } },

  { id: 27, dur: 8.0, says: ['2022年には事前の選考を経て222人が中央委員候補となり、そこから205人が選ばれました。'],
    draw(g, u) {
      const cols = [['2,296', 190, INK.soft, 0.2], ['222', 640, INK.line, 2.6], ['205', 1090, INK.party, 5.6]];
      cols.forEach(([v, x, c, at]) => num(g, v, x, 320, { size: 110, p: p(u, at, 0.5), color: c }));
      arrow(g, 380, 320, 530, 320, { p: p(u, 2.2, 0.4), thick: 20 });
      arrow(g, 760, 320, 950, 320, { p: p(u, 5.2, 0.4), thick: 20 });
      text(g, '事前の選考', 455, 440, { size: 36, p: p(u, 3.0, 0.5), color: INK.soft });
      text(g, '大会で選出', 855, 440, { size: 36, p: p(u, 6.2, 0.5), color: INK.soft });
    } },

  { id: 28, dur: 8.5, says: ['つまり全国代表大会まで来た頃には、1億人以上いる党員から、候補者はすでに222人まで絞られています。'],
    draw(g, u) {
      crowd(g, { x: 60, y: 120, w: 520, h: 480, n: 1400, R: 3.4, reveal: p(u, 0, 1.2) });
      text(g, '1億人', 320, 660, { size: 76, p: p(u, 1.0, 0.5), color: INK.soft });
      arrow(g, 640, 360, 850, 360, { p: p(u, 3.0, 0.6), thick: 26 });
      num(g, '222', 1070, 340, { size: 150, p: p(u, 4.4, 0.5) });
    } },

  { id: 29, dur: 5.0, says: ['では、その222人にどうやって入るのでしょうか？'],
    draw(g, u) {
      num(g, '222', CX, 250, { size: 170, p: 1 });
      qmark(g, CX, 520, 200, p(u, 0.5, 0.5));
    } },

  { id: 30, dur: 8.5, says: ['ここから少し面倒になります。', '中央委員になるための決まった職業はありません。'],
    draw(g, u) {
      person(g, 280, 660, 66, { ink: INK.hero });
      text(g, '決まった職業', 830, 320, { size: 72, p: p(u, 2.4, 0.5), color: INK.soft });
      strike(g, 830, 320, 300, p(u, 4.6, 0.5));
    } },

  { id: 31, dur: 7.0, says: ['地方で出世する人もいれば、中央政府や党の機関、軍などを通る人もいます。'],
    draw(g, u) {
      ['地方', '中央の党・政府', '軍'].forEach((s, i) => {
        const x = 260 + i * 380;
        arrow(g, x, 620, x, 260, { p: p(u, 0.6 + i * 0.9, 0.5), thick: 26 });
        text(g, s, x, 690, { size: 46, p: p(u, 0.8 + i * 0.9, 0.5) });
      });
    } },

  { id: 32, dur: 9.5, says: ['しかし政治局まで進む人を見ると、その前には省や大都市のトップ、中央の重要部門の責任者など、すでにかなり上の役職を経験しています。'],
    draw(g, u) {
      text(g, '省・大都市のトップ', CX, 280, { size: 74, p: p(u, 1.2, 0.6), color: INK.party });
      text(g, '中央の重要部門の責任者', CX, 430, { size: 74, p: p(u, 4.4, 0.6), color: INK.party });
      text(g, 'ここまで登ってから', CX, 610, { size: 46, p: p(u, 7.0, 0.5), color: INK.soft });
    } },

  { id: 33, dur: 6.0, says: ['たとえば2022年に常務委員へ上がった李強は上海市党委員会書記。'],
    draw(g, u) {
      photo(g, CX, 320, 420, 420, '李強 の公式写真', { p: p(u, 0.2, 0.5) });
      text(g, '李強', CX, 580, { size: 66, p: p(u, 1.2, 0.5) });
      text(g, '上海市党委員会書記', CX, 650, { size: 40, p: p(u, 1.8, 0.5), color: INK.party });
    } },

  { id: 34, dur: 11.0, says: ['蔡奇は北京市党委員会書記。', '李希は広東省党委員会書記。', '丁薛祥は党中央弁公庁主任でした。'],
    draw(g, u) {
      const people = [
        ['李強', '上海市党委員会書記', 0],
        ['蔡奇', '北京市党委員会書記', 0.2],
        ['李希', '広東省党委員会書記', 4.2],
        ['丁薛祥', '党中央弁公庁主任', 8.2],
      ];
      people.forEach(([who, role, at], i) => {
        const q = p(u, at, 0.5);
        const x = 330 + (i % 2) * 620, y = 175 + Math.floor(i / 2) * 305;
        photo(g, x, y, 200, 200, `${who} の公式写真`, { p: q });
        text(g, who, x, y + 135, { size: 38, p: q });
        text(g, role, x, y + 178, { size: 25, p: q, color: INK.party });
      });
    } },

  { id: 35, dur: 7.5, says: ['つまり中央委員になったところで「あと一回昇進すればトップ」というわけではありません。'],
    draw(g, u) {
      text(g, 'あと一回昇進すればトップ', CX, 330, { size: 62, p: p(u, 0.4, 0.5), color: INK.soft });
      strike(g, CX, 330, 680, p(u, 4.0, 0.6));
    } },

  { id: 36, dur: 9.5, says: ['そこからさらに巨大な地方組織や中央組織を任され、政治局に入る候補として名前が出るところまで登る必要があります。'],
    draw(g, u) {
      const steps = 6;
      for (let i = 0; i < steps; i++) {
        const q = p(u, 0.4 + i * 0.9, 0.4);
        if (q <= 0) continue;
        g.save();
        g.globalAlpha *= clamp(q * 3);
        g.fillStyle = '#ffffff';
        g.strokeStyle = INK.line;
        g.lineWidth = 6;
        const x = 130 + i * 175, y = 640 - i * 88;
        g.fillRect(x, y, 175, 88);
        g.strokeRect(x, y, 175, 88);
        g.restore();
      }
      person(g, 190, 640, 40, { ink: INK.hero, alpha: clamp(p(u, 0.2, 0.4) * 3) });
    } },

  { id: 37, dur: 5.0, says: ['では、そのキャリアはどこから始めればいいのでしょうか？'],
    draw(g, u) {
      qmark(g, CX, 330, 300, p(u, 0.2, 0.5));
      person(g, CX, 700, 48, { ink: INK.hero });
    } },

  { id: 38, dur: 6.0, says: ['ようやくここで、中国共産党員になります。'],
    draw(g, u) {
      person(g, 400, 660, 80, { ink: INK.hero });
      emblem(g, 950, 340, 150, p(u, 1.6, 0.6));
    } },

  { id: 39, dur: 9.0, says: ['入党できるのは18歳以上で、党の綱領と規約を認め、党組織で活動し、党の決定に従い、党費を納める意思がある人です。'],
    draw(g, u) {
      num(g, '18+', 330, 330, { size: 190, p: p(u, 0.2, 0.5), color: INK.line });
      emblem(g, 950, 330, 130, p(u, 2.6, 0.5));
      text(g, '綱領と規約を認める', 950, 520, { size: 40, p: p(u, 4.6, 0.5), color: INK.party });
      text(g, '活動する ・ 党費を納める', 950, 580, { size: 40, p: p(u, 7.0, 0.5), color: INK.party });
    } },

  { id: 40, dur: 8.5, says: ['これだけなら、それほど難しく見えません。', 'しかし申請書を書けば「はい、今日から党員」とはなりません。'],
    draw(g, u) {
      sheet(g, 380, 360, 420, 540, p(u, 0, 0.5), 7);
      text(g, '入党申請書', 380, 660, { size: 44, p: p(u, 0.6, 0.5), color: INK.soft });
      tick(g, 900, 300, 70, p(u, 1.6, 0.7));
      cross(g, 900, 300, 105, p(u, 5.0, 0.45));
    } },

  { id: 41, dur: 6.5, says: ['まず入党を申請します。', '次に正式な党員2人に紹介人になってもらいます。'],
    draw(g, u) {
      person(g, CX, 660, 74, { ink: INK.hero });
      person(g, 260, 640, 50, { ink: INK.line, alpha: clamp(p(u, 2.8, 0.5) * 3) });
      person(g, 1020, 640, 50, { ink: INK.line, alpha: clamp(p(u, 3.6, 0.5) * 3) });
      text(g, '正式党員 2人の紹介', CX, 160, { size: 50, p: p(u, 4.2, 0.5), color: INK.party });
    } },

  { id: 42, dur: 9.0, says: ['党支部で審査され、支部大会を通過し、さらに上級の党組織から承認を受けます。'],
    draw(g, u) {
      const rows = [['党支部の審査', 620, 0.3], ['支部大会の通過', 430, 2.8], ['上級組織の承認', 240, 5.4]];
      rows.forEach(([label, y, at]) => gateBar(g, y, label, p(u, at, 0.5), p(u, at + 1.3, 0.6)));
      person(g, CX, lerp(700, 330, ease.inOut(clamp((u - 0.6) / 6.5))), 46, { ink: INK.hero });
    } },

  { id: 43, dur: 10.0, says: ['ここまで通っても、まだ正式党員ではありません。', '最初は予備党員です。', '通常1年間の予備期間を終え、再び審査を通れば正式党員になります。'],
    draw(g, u) {
      person(g, 330, 640, 68, { ink: INK.hero });
      cross(g, 300, 250, 92, p(u, 0.4, 0.45));
      text(g, '予備党員', 900, 260, { size: 62, p: p(u, 3.6, 0.5), color: INK.soft });
      num(g, '1年', 900, 430, { size: 150, p: p(u, 5.4, 0.5), color: INK.line });
      tick(g, 900, 610, 56, p(u, 7.4, 0.7));
    } },

  { id: 44, dur: 5.5, says: ['おめでとうございます。これであなたは中国共産党員です。'],
    draw(g, u) {
      person(g, CX, 690, 96, { ink: INK.hero, mouth: 'smile' });
      const q = p(u, 1.2, 0.5);
      if (q > 0) starPath(g, CX, 690 - 4.6 * 96 + 1.75 * 96, 34 * clamp(q * 3), INK.party, 5, INK.line);
    } },

  { id: 45, dur: 7.0, says: ['そして2025年末、中国共産党員は1億128万6000人。', 'あなたはその1人です。'],
    draw(g, u) {
      crowd(g, { x: 40, y: 60, w: 1200, h: 520, n: 2400, R: 3.2, reveal: p(u, 0, 1.6), mark: 1180 });
      text(g, '1億128万6000人', CX, 660, { size: 92, p: p(u, 2.4, 0.5), color: INK.party });
    } },

  { id: 46, dur: 11.2, says: ['あとは、この1億人の集団から上へ登っていくだけです。', '参考までに2022年に政治局常務委員になった7人は、その時点ですでに入党からおよそ38年から48年が経っていました。'],
    draw(g, u) {
      person(g, 300, 660, 70, { ink: INK.hero });
      arrow(g, 560, 500, 560, 180, { p: p(u, 0.6, 0.6), thick: 30, color: INK.hero });
      num(g, '38〜48年', 900, 380, { size: 130, p: p(u, 4.4, 0.6), color: INK.block });
    } },

  { id: 47, dur: 9.5, says: ['なのでここからは少し長いです。', '党や政府の組織で実績を積み、地方や中央で昇進を重ね、まず全国代表大会で中央委員候補に選ばれるところまで進みます。'],
    draw(g, u) {
      // A long shallow climb; the walker is placed on the same curve that is
      // drawn, so it never floats beside the path.
      const at = (k) => ({ x: lerp(140, 1140, k), y: 640 - Math.pow(k, 1.35) * 420 });
      g.strokeStyle = INK.faint;
      g.lineWidth = 26;
      g.lineCap = 'round';
      g.beginPath();
      for (let k = 0; k <= 1.0001; k += 0.02) {
        const q = at(k);
        if (k === 0) g.moveTo(q.x, q.y); else g.lineTo(q.x, q.y);
      }
      g.stroke();
      const walk = ease.inOut(clamp((u - 0.8) / 7.0));
      const q = at(walk);
      person(g, q.x, q.y, 44, { ink: INK.hero });
    } },

  { id: 48, dur: 6.0, says: ['候補222人。', 'そこから中央委員205人。'],
    draw(g, u) {
      num(g, '222', 380, 340, { size: 170, p: p(u, 0.2, 0.5), color: INK.line });
      arrow(g, 560, 340, 760, 340, { p: p(u, 2.4, 0.4), thick: 24 });
      num(g, '205', 980, 340, { size: 170, p: p(u, 3.0, 0.5) });
    } },

  { id: 49, dur: 8.0, says: ['中央委員になったら、次はその中でもさらに上へ。', '政治局24人。', 'そこから常務委員7人。'],
    draw(g, u) {
      num(g, '205', 250, 560, { size: 110, p: 1, color: INK.soft });
      num(g, '24', 640, 380, { size: 150, p: p(u, 2.8, 0.5) });
      num(g, '7', 1030, 200, { size: 190, p: p(u, 5.4, 0.5) });
      arrow(g, 350, 500, 540, 420, { p: p(u, 2.4, 0.4), thick: 22 });
      arrow(g, 750, 330, 940, 250, { p: p(u, 5.0, 0.4), thick: 22 });
    } },

  { id: 50, dur: 7.5, says: ['そして中央委員会で選ばれれば', '最後の1人。中国共産党中央委員会総書記です。'],
    draw(g, u) {
      post(g, 900, 280, 140, p(u, 1.8, 0.6));
      person(g, 360, 660, 74, { ink: INK.hero, mouth: 'smile', alpha: clamp(p(u, 0, 0.4) * 3) });
      arrow(g, 500, 400, 740, 330, { p: p(u, 3.2, 0.5), thick: 26, color: INK.hero });
      text(g, '中国共産党中央委員会総書記', CX, 640, { size: 50, p: p(u, 4.6, 0.6), color: INK.party });
    } },

  { id: 51, dur: 11.0, says: ['これがキャリアパスです。', '18歳以上で入党を申請し、2人の党員から紹介を受け、党支部と上級組織の審査を通り、1年間の予備期間を終える。'],
    draw(g, u) {
      const items = ['18歳以上', '申請', '紹介人2人', '審査', '予備1年'];
      items.forEach((s, i) => {
        const q = p(u, 1.2 + i * 1.6, 0.4);
        text(g, s, 175 + i * 232, 360, { size: 44, p: q });
        if (i) arrow(g, 75 + i * 232, 360, 135 + i * 232, 360, { p: q, thick: 16 });
      });
    } },

  { id: 52, dur: 9.0, says: ['1億128万6000人の党員の1人になり、そこから何十年も党内で昇進して、全国代表大会で205人の中央委員の1人になる。'],
    draw(g, u) {
      num(g, '1億', 250, 340, { size: 140, p: p(u, 0.2, 0.5), color: INK.soft });
      arrow(g, 430, 340, 640, 340, { p: p(u, 2.6, 0.5), thick: 24 });
      num(g, '205', 900, 340, { size: 160, p: p(u, 4.0, 0.5) });
      text(g, '数十年', 530, 430, { size: 40, p: p(u, 3.2, 0.5), color: INK.block });
    } },

  { id: 53, dur: 8.0, says: ['さらに24人の政治局員の1人になり、7人の政治局常務委員の1人になる。', 'そして最後に中央委員会から選ばれれば'],
    draw(g, u) {
      num(g, '24', 280, 340, { size: 160, p: p(u, 0.2, 0.5) });
      arrow(g, 430, 340, 590, 340, { p: p(u, 2.0, 0.4), thick: 22 });
      num(g, '7', 720, 340, { size: 160, p: p(u, 2.6, 0.5) });
      arrow(g, 830, 340, 990, 340, { p: p(u, 4.8, 0.4), thick: 22 });
      num(g, '1', 1110, 340, { size: 200, p: p(u, 5.4, 0.5) });
    } },

  { id: 54, dur: 6.5, says: ['1億人以上いる党員の頂点、たった1人の総書記です。'],
    draw(g, u) {
      post(g, CX, 320, 190, p(u, 0.2, 0.6));
      text(g, 'たった1人', CX, 600, { size: 76, p: p(u, 2.2, 0.5) });
    } },

  { id: 55, dur: 4.5, says: ['理論上、道はあります。'],
    draw(g, u) {
      text(g, '理論上、道はある', CX, CY, { size: 88, p: p(u, 0.2, 0.5) });
    } },

  { id: 56, dur: 10.0, says: ['ただし現在の常務委員たちと同じくらいの党歴を積むつもりなら', '今日入党したあなたが同じ地点に立つ頃には', 'だいたい2060年代から2070年代です。'],
    draw(g, u) {
      const spin = p(u, 4.6, 2.6);
      num(g, String(Math.round(lerp(2025, 2065, ease.out(spin)))), CX, 320, { size: 240, p: p(u, 1.6, 0.5), color: INK.line });
      text(g, '〜2070年代', CX, 500, { size: 54, p: spin > 0.95 ? 1 : 0, color: INK.soft });
      person(g, 220, 700, 42, { ink: INK.hero });
    } },

  { id: 57, dur: 7.5, says: ['なので総書記を目指すなら', 'できれば40年くらい前から始めておくことをおすすめします。'],
    draw(g, u) {
      person(g, 820, 660, lerp(80, 34, ease.inOut(p(u, 3.0, 1.6))), { ink: INK.hero });
      arrow(g, 700, 300, 300, 300, { p: p(u, 3.6, 0.6), thick: 30, color: INK.block });
      text(g, '40年前から', 420, 400, { size: 66, p: p(u, 4.4, 0.5), color: INK.block });
    } },

  { id: 58, dur: 5.0, says: [''],
    draw(g, u) {
      emblem(g, CX, 260, 92, p(u, 0.3, 0.6));
      text(g, 'すべてコードだけで描画', CX, 420, { size: 52, p: p(u, 0.8, 0.6) });
      text(g, '作画ソフトなし ・ 素材なし', CX, 482, { size: 28, p: p(u, 1.2, 0.6), color: INK.soft, weight: 'normal' });
    } },
];

let acc = 0;
export const MARKS = CUTS.map((c) => {
  const start = acc;
  acc += c.dur;
  return { ...c, start, end: acc };
});

export const film = {
  duration: acc,
  beats: MARKS.map((c) => ({
    name: `cut${c.id}`, text: c.says.join(''), start: c.start, dur: c.dur, end: c.end,
  })),
  marks: MARKS.map((c) => ({ start: c.start })),
  cuts: MARKS,
  draw(g, t) {
    paper(g);
    const cut = MARKS.find((c) => t >= c.start && t < c.end) || MARKS[MARKS.length - 1];
    cut.draw(g, t - cut.start);
  },
};
export const FPS = 30;
