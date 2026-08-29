import { INK, VIEW, paper } from './engine/ink.js';
import { Camera, Track } from './engine/track.js';
import { Narration } from './engine/script.js';
import {
  stand, handUp, group, slab, wall, bigX, check, word, tally,
  partyMark, chair, plate, arrowUp, arrowRight, hall, yearDial, spotlight,
} from './engine/kit.js';
import { JP } from './engine/draw.js';
import { clamp, ease, lerp, span } from './engine/util.js';

// One tall column. Standing on a slab means belonging to that rung; the slab
// above is whatever the narration is currently asking about. The camera walks
// down it, then climbs back.
const Y = {
  seat: 0, psc: 560, pb: 1120, cc: 1680, cand: 2240,
  senior: 2700,          // provincial / central posts, not a formal rung
  road: 3100,            // where a career actually starts
  member: 3400,
  gate: [4700, 4480, 4260, 4040, 3820],
  start: 4940,
};
const TOWER_W = 1000;

const N = new Narration();
N
  .beat('a1', 'あなたが中国共産党のトップ、中央委員会総書記になりたいとしましょう。')
  .beat('a2', 'どんな条件が必要でしょうか？')
  .beat('a3', '意外なことに、党の規約には総書記になるための最低年齢も学歴も職歴も書かれていません。')
  .beat('a4', '書かれているのは、総書記は中央委員会の全体会議で選ばれ、中央政治局常務委員の中から出るということです。')
  .beat('a5', '条件としてはかなり少なく見えます。')
  .beat('a6', 'つまり政治局常務委員になれば、あなたにも総書記になる可能性があります。')
  .beat('a7', 'では政治局常務委員になりましょう。')
  .beat('a8', '……と言ってなれる仕事ではありません。')
  .beat('b1', '2022年に選ばれた政治局常務委員は、総書記を含めて7人。')
  .beat('b2', 'しかも新しい最高指導部を決める過程では、誰でも手を挙げるような公開型の選抜は行われませんでした。')
  .beat('b3', '候補者は党の上層部で推薦や意見聴取を重ねながら絞り込まれ、最終的に中央委員会で選ばれます。')
  .beat('b4', 'では、この7人に入るにはどうすればいいのでしょうか？')
  .beat('b5', '2022年に常務委員になった7人を見ると、全員がその直前にはすでに中央政治局に入っていました。')
  .beat('b6', 'つまり正式な条件ではありませんが、現実的にはまず政治局員になる必要があります。')
  .beat('c1', '中央政治局は少しだけ人数が増えます。')
  .beat('c2', '2022年に選ばれたのは24人。')
  .beat('c3', '7人よりは簡単そうです。')
  .beat('c4', 'では政治局員に立候補しましょう。')
  .beat('c5', 'やはりできません。')
  .beat('c6', '政治局を選ぶのも中央委員会です。')
  .beat('c7', 'そこで今度は、あなた自身が中央委員会まで入り込みます。')
  .beat('d1', '中央委員会なら人数はさらに増えます。')
  .beat('d2', '2022年に選ばれた中央委員は205人。')
  .beat('d3', 'ようやく3桁です。')
  .beat('d4', '党の規約では中央委員になるために、少なくとも5年以上の党歴が必要です。')
  .beat('d5', '5年間党員を続ければいい。')
  .beat('d6', '……もちろんそれだけではありません。')
  .beat('d7', '中央委員を選ぶのは5年に一度開かれる全国代表大会です。')
  .beat('d8', '2022年の全国代表大会には2296人の代表が集まり、そこで205人の中央委員が選ばれました。')
  .beat('d9', 'しかも誰でも「中央委員に立候補します」と大会当日に名乗り出るわけではありません。')
  .beat('d10', '2022年には事前の選考を経て222人が中央委員候補となり、そこから205人が選ばれました。')
  .beat('d11', 'つまり全国代表大会まで来た頃には、1億人以上いる党員から、候補者はすでに222人まで絞られています。')
  .beat('d12', 'では、その222人にどうやって入るのでしょうか？')
  .beat('e1', 'ここから少し面倒になります。')
  .beat('e2', '中央委員になるための決まった職業はありません。')
  .beat('e3', '地方で出世する人もいれば、中央政府や党の機関、軍などを通る人もいます。')
  .beat('e4', 'しかし政治局まで進む人を見ると、その前には省や大都市のトップ、中央の重要部門の責任者など、すでにかなり上の役職を経験しています。')
  .beat('e5', 'たとえば2022年に常務委員へ上がった李強は上海市党委員会書記。')
  .beat('e6', '蔡奇は北京市党委員会書記。')
  .beat('e7', '李希は広東省党委員会書記。')
  .beat('e8', '丁薛祥は党中央弁公庁主任でした。')
  .beat('e9', 'つまり中央委員になったところで「あと一回昇進すればトップ」というわけではありません。')
  .beat('e10', 'そこからさらに巨大な地方組織や中央組織を任され、政治局に入る候補として名前が出るところまで登る必要があります。')
  .beat('e11', 'では、そのキャリアはどこから始めればいいのでしょうか？')
  .beat('f1', 'ようやくここで、中国共産党員になります。')
  .beat('f2', '入党できるのは18歳以上で、党の綱領と規約を認め、党組織で活動し、党の決定に従い、党費を納める意思がある人です。')
  .beat('f3', 'これだけなら、それほど難しく見えません。')
  .beat('f4', 'しかし申請書を書けば「はい、今日から党員」とはなりません。')
  .beat('f5', 'まず入党を申請します。')
  .beat('f6', '次に正式な党員2人に紹介人になってもらいます。')
  .beat('f7', '党支部で審査され、支部大会を通過し、さらに上級の党組織から承認を受けます。')
  .beat('f8', 'ここまで通っても、まだ正式党員ではありません。')
  .beat('f9', '最初は予備党員です。')
  .beat('f10', '通常1年間の予備期間を終え、再び審査を通れば正式党員になります。')
  .beat('f11', 'おめでとうございます。これであなたは中国共産党員です。')
  .beat('f12', 'そして2025年末、中国共産党員は1億128万6000人。')
  .beat('f13', 'あなたはその1人です。')
  .beat('g1', 'あとは、この1億人の集団から上へ登っていくだけです。')
  .beat('g2', '参考までに2022年に政治局常務委員になった7人は、その時点ですでに入党からおよそ38年から48年が経っていました。')
  .beat('g3', 'なのでここからは少し長いです。')
  .beat('g4', '党や政府の組織で実績を積み、地方や中央で昇進を重ね、まず全国代表大会で中央委員候補に選ばれるところまで進みます。')
  .beat('g5', '候補222人。')
  .beat('g6', 'そこから中央委員205人。')
  .beat('g7', '中央委員になったら、次はその中でもさらに上へ。')
  .beat('g8', '政治局24人。')
  .beat('g9', 'そこから常務委員7人。')
  .beat('g10', 'そして中央委員会で選ばれれば')
  .beat('g11', '最後の1人。中国共産党中央委員会総書記です。', 6.0)
  .beat('h1', 'これがキャリアパスです。')
  .beat('h2', '18歳以上で中国共産党への入党を申請し、2人の党員から紹介を受け、党支部と上級組織の審査を通り、1年間の予備期間を終える。')
  .beat('h3', '1億128万6000人の党員の1人になり、そこから何十年も党内で昇進して、全国代表大会で205人の中央委員の1人になる。')
  .beat('h4', 'さらに24人の政治局員の1人になり、7人の政治局常務委員の1人になる。')
  .beat('h5', 'そして最後に中央委員会から選ばれれば')
  .beat('h6', '1億人以上いる党員の頂点、たった1人の総書記です。')
  .beat('h7', '理論上、道はあります。')
  .beat('h8', 'ただし現在の常務委員たちと同じくらいの党歴を積むつもりなら')
  .beat('h9', '今日入党したあなたが同じ地点に立つ頃には')
  .beat('h10', 'だいたい2060年代から2070年代です。')
  .beat('h11', 'なので総書記を目指すなら')
  .beat('h12', 'できれば40年くらい前から始めておくことをおすすめします。', 6.0)
  .beat('end', '', 5.0);

const T = (n) => N.t(n);

// Three framings: the group being counted, the protagonist acting, and the
// pair - a rung with its population, and the protagonist on the rung below
// looking up at it. Heights are derived, not guessed, so nothing is clipped.
const groupShot = (y, zoom = 1.0, x = 0) => ({ x, y: y - 190, zoom });
const heroShot = (y, x = -180) => ({ x, y: y - 250, zoom: 1.0 });

const GAP = 560;
const HERO_H = 302;
function stackShot(heroY, groupH, x = 0) {
  const top = heroY - GAP - groupH - 70;
  const bottom = heroY + 90;
  return { x, y: (top + bottom) / 2, zoom: Math.min(1.0, 720 / (bottom - top)) };
}
const GH = { psc: 132, pb: 224, cc: 353, cand: 405 };

const cam = new Camera();
cam.to(0, { x: -20, y: 250, zoom: 0.92 }, 'linear')
  .move(T('a7'), T('a7') + 0.8, { x: -60, y: 280, zoom: 0.92 })
  .move(T('a8') + 0.3, T('b1') + 0.4, stackShot(Y.pb, GH.psc))
  .move(T('b2') - 0.2, T('b2') + 0.9, heroShot(Y.pb))
  .move(T('b3') - 0.2, T('b3') + 0.9, stackShot(Y.pb, GH.psc))
  .move(T('b5') - 0.2, T('b5') + 1.0, { x: 0, y: (Y.psc + Y.pb) / 2 - 90, zoom: 0.78 })
  .move(T('b6') + 0.4, T('c1') + 0.5, stackShot(Y.cc, GH.pb))
  .move(T('c4') - 0.2, T('c4') + 0.9, heroShot(Y.cc))
  .move(T('c6') - 0.2, T('c6') + 0.9, stackShot(Y.cc, GH.pb))
  .move(T('c7') + 0.4, T('d1') + 0.5, stackShot(Y.cand, GH.cc))
  .move(T('d4') - 0.2, T('d4') + 0.9, heroShot(Y.cand, -60))
  .move(T('d7') - 0.2, T('d7') + 0.9, { x: 80, y: Y.cand - 260, zoom: 0.92 })
  .move(T('d8') - 0.2, T('d8') + 0.9, { x: 0, y: Y.cand + 60, zoom: 0.92 })
  .move(T('d11') - 0.2, T('d11') + 1.0, { x: 0, y: Y.cand + 130, zoom: 0.92 })
  .move(T('d12') + 0.5, T('d12') + 1.9, { x: -60, y: Y.road - 250, zoom: 1.0 })
  .move(T('e3') - 0.2, T('e3') + 1.0, { x: 40, y: (Y.road + Y.senior) / 2 - 30, zoom: 0.90 })
  .move(T('e4') - 0.2, T('e4') + 1.0, { x: 0, y: Y.senior - 170, zoom: 0.95 })
  .move(T('e9') - 0.2, T('e9') + 1.0, { x: 0, y: Y.senior + 90, zoom: 0.90 })
  .move(T('e11'), T('f1') + 0.8, { x: 0, y: Y.start - 250, zoom: 1.0 })
  .move(T('f5') - 0.3, T('f5') + 1.1, { y: Y.gate[0] - 250 })
  .move(T('f6') - 0.3, T('f6') + 1.1, { y: Y.gate[1] - 250 })
  .move(T('f7') - 0.3, T('f7') + 1.6, { y: Y.gate[3] - 250 })
  .move(T('f9') - 0.3, T('f9') + 1.1, { y: Y.gate[4] - 250 })
  .move(T('f11') - 0.3, T('f11') + 1.1, { y: Y.member - 250, zoom: 1.0 })
  .move(T('f12') + 0.2, T('f12') + 1.8, { y: Y.member - 300, zoom: 0.40 })
  .move(T('f13'), T('f13') + 1.2, { y: Y.member - 250, zoom: 0.9 })
  .move(T('g2') - 0.2, T('g2') + 0.8, { y: Y.member - 300, zoom: 0.9 })
  .move(T('g4'), T('g5') + 0.6, groupShot(Y.cand, 0.72))
  .move(T('g6') - 0.4, T('g6') + 0.8, groupShot(Y.cc, 0.72))
  .move(T('g8') - 0.4, T('g8') + 0.8, groupShot(Y.pb, 0.92))
  .move(T('g9') - 0.4, T('g9') + 0.8, groupShot(Y.psc))
  .move(T('g10'), T('g11') + 0.8, { x: 0, y: 40, zoom: 0.80 })
  // recap: dive, then race back up rung by rung
  .move(T('h1'), T('h2'), { x: 0, y: Y.start - 260, zoom: 0.82 })
  .to(T('h3'), { y: Y.member - 280, zoom: 0.80 })
  .to(T('h4'), { y: Y.cc - 300, zoom: 0.78 })
  .to(T('h5'), { y: Y.psc - 250, zoom: 0.82 })
  .to(T('h6') + 0.8, { x: 0, y: 40, zoom: 0.80 })
  .move(T('h9'), T('h10'), { x: 0, y: 40, zoom: 0.80 })
  .move(T('h11'), T('h12') + 0.8, { x: 0, y: 40, zoom: 0.80 });

// --- protagonist ----------------------------------------------------------

const R0 = 54;
const hero = new Track({ x: -430, y: Y.psc, r: R0, alpha: 1 });
hero
  .move(T('a7'), T('a7') + 0.9, { x: -300 })
  .move(T('a8') + 0.15, T('a8') + 1.0, { y: Y.pb }, 'in')
  .move(T('b2') - 0.1, T('b2') + 0.4, { x: -180 })
  .move(T('b6') + 0.5, T('b6') + 1.3, { y: Y.cc }, 'in')
  .move(T('c6') + 0.6, T('c7') + 0.6, { y: Y.cand }, 'in')
  .move(T('d12') + 0.5, T('d12') + 1.9, { x: -430, y: Y.road, r: 50 }, 'in')
  .move(T('e11'), T('f1') + 0.8, { x: 0, y: Y.start, r: 58 })
  .move(T('f5'), T('f5') + 1.2, { y: Y.gate[0] })
  .move(T('f6'), T('f6') + 1.2, { y: Y.gate[1] })
  .move(T('f7'), T('f7') + 1.7, { y: Y.gate[3] })
  .move(T('f9'), T('f9') + 1.2, { y: Y.gate[4] })
  .move(T('f11'), T('f11') + 1.2, { y: Y.member, r: 54 })
  .move(T('f12') + 0.4, T('f12') + 1.4, { alpha: 0 })
  .move(T('f13'), T('f13') + 0.8, { alpha: 1 })
  .move(T('g4'), T('g5') + 0.6, { x: -330, y: Y.cand })
  .move(T('g6') - 0.4, T('g6') + 0.7, { y: Y.cc })
  .move(T('g8') - 0.4, T('g8') + 0.7, { y: Y.pb })
  .move(T('g9') - 0.4, T('g9') + 0.7, { y: Y.psc })
  .move(T('g10') + 0.3, T('g11') + 0.6, { y: Y.seat, x: -300 })
  .move(T('h1'), T('h2') - 0.3, { y: Y.start, x: 0, r: 58 }, 'in')
  .move(T('h2') + 0.6, T('h3'), { y: Y.member, r: 54 })
  .move(T('h3') + 0.6, T('h4'), { y: Y.cc, x: -330 })
  .move(T('h4') + 0.5, T('h5'), { y: Y.psc })
  .move(T('h5') + 0.3, T('h6') + 0.4, { y: Y.seat, x: -300 })
  .move(T('h11'), T('h12') + 0.8, { r: 30 });

// --- persistent world -----------------------------------------------------

const RUNGS = [
  { y: Y.seat, label: '総書記', count: '1', from: 'a1' },
  { y: Y.psc, label: '政治局常務委員', count: '7', from: 'a1' },
  { y: Y.pb, label: '中央政治局', count: '24', from: 'a8' },
  { y: Y.cc, label: '中央委員会', count: '205', from: 'b6' },
  { y: Y.cand, label: '中央委員候補', count: '222', from: 'c7' },
  { y: Y.member, label: '党員', count: '1億', from: 'e11' },
];

const POPS = [
  { y: Y.psc, n: 7, r: 30, cols: 7, w: 900, from: 'b1' },
  { y: Y.pb, n: 24, r: 22, cols: 12, w: 860, from: 'c2' },
  { y: Y.cc, n: 205, r: 9, cols: 30, w: 900, from: 'd2' },
  { y: Y.cand, n: 222, r: 9, cols: 30, w: 900, from: 'd10' },
];

function drawWorld(g, t, view) {
  g.save();
  g.strokeStyle = INK.faint;
  g.lineWidth = 5;
  g.setLineDash([16, 20]);
  g.beginPath();
  g.moveTo(0, Math.max(Y.seat - 200, view.y0));
  g.lineTo(0, Math.min(Y.start + 120, view.y1));
  g.stroke();
  g.setLineDash([]);
  g.restore();

  for (const r of RUNGS) {
    if (!N.past(t, r.from)) continue;
    if (r.y < view.y0 - 300 || r.y > view.y1 + 150) continue;
    slab(g, 0, r.y, TOWER_W, {
      label: r.label, count: r.count, reveal: N.in(t, r.from, 0.7),
      live: (r.y === Y.seat && N.past(t, 'g11')),
    });
  }
  for (const p of POPS) {
    if (!N.past(t, p.from)) continue;
    if (p.y < view.y0 - 700 || p.y > view.y1 + 150) continue;
    group(g, {
      baseY: p.y, w: p.w, n: p.n, R: p.r, cols: p.cols,
      reveal: N.in(t, p.from, 1.2), badge: INK.party,
      mark: (p.from === 'd2' && N.past(t, 'g6')) ? 101
        : (p.from === 'd10' && N.past(t, 'g5') && !N.past(t, 'g6')) ? 110 : -1,
    });
  }
  // The road at the bottom is a plain line, not a rung of the Party.
  if (N.past(t, 'd12') && Y.road > view.y0 - 200 && Y.road < view.y1 + 150) {
    g.strokeStyle = INK.soft;
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-TOWER_W / 2, Y.road);
    g.lineTo(TOWER_W / 2, Y.road);
    g.stroke();
  }
}

// --- acts -----------------------------------------------------------------

function actTop(g, t) {
  if (t > T('b1') + 1.2) return;
  const p = N.in(t, 'a1', 0.8);
  spotlight(g, 230, Y.seat - 130, 340, 0.42 * p);
  chair(g, 230, Y.seat, 0.85, { p });

  if (t < T('a4') + 2.2) {
    ['年齢', '学歴', '職歴'].forEach((w, i) => {
      const q = N.in(t, 'a3', 0.4, i * 0.5);
      if (q <= 0) return;
      const x = -110 + i * 240;
      word(g, x, 330, w, { size: 46, p: q, color: INK.soft });
      bigX(g, x, 330, 44, N.in(t, 'a3', 0.35, i * 0.5 + 0.4));
    });
  }
  if (t > T('a4') && t < T('a7') + 0.8) {
    word(g, 480, -110, '中央委員会が選ぶ', { size: 38, p: N.in(t, 'a4', 0.5, 0.3), color: INK.party });
    word(g, 480, -50, '政治局常務委員から', { size: 38, p: N.in(t, 'a4', 0.5, 1.5), color: INK.party });
  }
  if (t > T('a6') && t < T('a8') + 0.3) {
    arrowUp(g, -300, Y.psc - 330, 250, 28, INK.hero, N.in(t, 'a6', 0.6));
  }
  // The rung gives way: you were never standing on it.
  const fall = N.in(t, 'a8', 0.4, 0.1);
  if (fall > 0) bigX(g, -300, Y.psc - 200, 66, fall);
}

function actPsc(g, t) {
  if (t < T('b1') - 0.6 || t > T('c1') + 1.2) return;

  tally(g, 570, Y.psc - 150, 7, { p: N.in(t, 'b1', 0.9, 0.6), size: 150 });

  if (t > T('b2') && t < T('b3') + 0.6) {
    bigX(g, -180, Y.pb - 430, 62, N.in(t, 'b2', 0.35, 1.2));
  }

  // Selection happens out of sight.
  const s = N.in(t, 'b3', 0.7);
  if (s > 0 && t < T('b5') - 0.3) {
    g.save();
    const h = 250 * ease.out(s);
    const scr = new Path2D();
    scr.roundRect(-430, Y.psc - h, 860, h, 10);
    g.fillStyle = 'rgba(154,160,168,0.95)';
    g.fill(scr);
    g.strokeStyle = INK.line;
    g.lineWidth = 7;
    g.stroke(scr);
    g.restore();
    word(g, 0, Y.psc - 125, '非公開', { size: 60, p: N.in(t, 'b3', 0.4, 0.6), color: '#ffffff' });
  }

  // All seven came up from the rung below.
  const u = N.in(t, 'b5', 1.0, 0.3);
  if (u > 0 && t < T('b6') + 1.0) {
    for (let i = 0; i < 7; i++) {
      arrowUp(g, -390 + i * 130, Y.pb - 340, 200, 16, INK.party, span(u - i * 0.07, 0, 0.5));
    }
  }
  wall(g, 0, Y.pb - 330, TOWER_W, 130, {
    drop: N.in(t, 'b6', 0.45, 0.2), label: '中央政治局',
  });
}

function actPb(g, t) {
  if (t < T('c1') - 0.6 || t > T('d1') + 1.2) return;

  tally(g, 570, Y.pb - 180, 24, { p: N.in(t, 'c2', 0.9), size: 140 });
  if (t > T('c3') && t < T('c4') + 0.8) {
    word(g, 570, Y.pb - 300, '> 7', { size: 52, p: N.in(t, 'c3', 0.4), color: INK.soft });
  }
  if (t > T('c5') - 0.2 && t < T('c7')) {
    bigX(g, -180, Y.cc - 430, 62, N.in(t, 'c5', 0.35));
  }
  if (t > T('c6') - 0.2) {
    word(g, 0, Y.cc - 480, '中央委員会が選ぶ', { size: 46, p: N.in(t, 'c6', 0.5), color: INK.party });
  }
  wall(g, 0, Y.cc - 330, TOWER_W, 130, {
    drop: N.in(t, 'c6', 0.45, 0.9), label: '中央委員',
  });
}

function actCc(g, t) {
  if (t < T('d1') - 0.6 || t > T('e1') + 1.2) return;

  tally(g, 580, Y.cc - 200, 205, { p: N.in(t, 'd2', 1.0), size: 110 });

  if (t > T('d4') - 0.2 && t < T('d7') - 0.2) {
    word(g, 220, Y.cand - 300, '党歴 5年', { size: 54, p: N.in(t, 'd4', 0.5), color: INK.line });
    check(g, 220, Y.cand - 200, 42, N.in(t, 'd5', 0.6));
    bigX(g, 220, Y.cand - 250, 62, N.in(t, 'd6', 0.35));
  }

  if (t > T('d7') - 0.4 && t < T('d10') - 0.3) {
    hall(g, 330, Y.cand - 90, 430, N.in(t, 'd7', 0.7));
    word(g, 330, Y.cand - 330, '5年に一度', { size: 44, p: N.in(t, 'd7', 0.5, 0.7), color: INK.party });
  }

  if (t > T('d8') - 0.3) {
    const chain = [
      ['2,296', 'd8', -380, 0, INK.line],
      ['222', 'd10', 0, 0, INK.line],
      ['205', 'd10', 380, 1.0, INK.party],
    ];
    chain.forEach(([v, at, x, delay, col], i) => {
      word(g, x, Y.cand + 200, v, { size: 80, p: N.in(t, at, 0.5, delay), color: col });
      if (i > 0) arrowRight(g, x - 250, Y.cand + 200, 120, 20, INK.line, N.in(t, at, 0.4, delay + 0.3));
    });
  }
  if (t > T('d9') && t < T('d10') + 1.2) {
    bigX(g, -420, Y.cand - 200, 58, N.in(t, 'd9', 0.35, 0.9));
  }
  if (t > T('d11') - 0.2) {
    word(g, -430, Y.cand + 340, '1億', { size: 70, p: N.in(t, 'd11', 0.7), color: INK.soft });
    arrowRight(g, -300, Y.cand + 340, 600, 18, INK.soft, N.in(t, 'd11', 0.8, 0.4));
    word(g, 420, Y.cand + 340, '222', { size: 70, p: N.in(t, 'd11', 0.6, 1.0), color: INK.line });
  }
}

function actCareer(g, t) {
  if (t < T('e1') - 0.6 || t > T('f1') + 1.2) return;

  if (t < T('e3') + 0.6) {
    word(g, 200, Y.road - 300, '決まった職業', { size: 46, p: N.in(t, 'e2', 0.5), color: INK.soft });
    bigX(g, 200, Y.road - 300, 52, N.in(t, 'e2', 0.4, 0.6));
  }

  ['地方', '中央', '軍'].forEach((r, i) => {
    const p = N.in(t, 'e3', 0.5, i * 0.4);
    if (p <= 0 || t > T('e4')) return;
    const x = -20 + i * 300;
    arrowUp(g, x, Y.road - 40, 300, 24, INK.line, p);
    word(g, x, Y.road + 80, r, { size: 42, p, color: INK.line });
  });

  // The rung the script says everyone passed through, which is not a rung
  // in the rules at all.
  const p4 = N.in(t, 'e4', 0.7);
  if (p4 > 0) {
    // The rung the rules never mention. It carries its own label, like the
    // real ones, because in practice it works like one.
    slab(g, 0, Y.senior, TOWER_W * 0.86, {
      reveal: p4, h: 54, label: '省・大都市のトップ / 中央の重要部門',
    });
  }

  // Four people who held one of those posts, shown one at a time so the
  // plates never stack on each other.
  const names = [
    ['李強', '上海市党委員会書記', 'e5'],
    ['蔡奇', '北京市党委員会書記', 'e6'],
    ['李希', '広東省党委員会書記', 'e7'],
    ['丁薛祥', '党中央弁公庁主任', 'e8'],
  ];
  const live = names.reduce((acc, [, , at], i) => (N.past(t, at) ? i : acc), -1);
  if (live >= 0 && t < T('e9') + 0.4) {
    names.forEach(([, , at], i) => {
      if (!N.past(t, at)) return;
      stand(g, -300 + i * 200, Y.senior, 26, {
        ink: i === live ? INK.party : INK.soft, alpha: clamp(N.in(t, at, 0.4) * 3),
      });
    });
    const [who, role, at] = names[live];
    plate(g, 0, Y.senior - 250, who, role, { p: N.in(t, at, 0.5), w: 480 });
  }

  if (t > T('e9') - 0.2 && t < T('e11')) {
    word(g, 250, Y.senior + 250, 'あと一回昇進すればトップ', { size: 42, p: N.in(t, 'e9', 0.5), color: INK.soft });
    bigX(g, 250, Y.senior + 250, 70, N.in(t, 'e9', 0.4, 0.9));
  }
}

function actJoin(g, t) {
  if (t < T('f1') - 0.8 || t > T('g1') + 1.2) return;

  if (t < T('f5') - 0.2) {
    word(g, -300, Y.start - 300, '18+', { size: 96, p: N.in(t, 'f2', 0.6), color: INK.line });
    partyMark(g, 300, Y.start - 300, 90, N.in(t, 'f2', 0.6, 0.6));
    check(g, 0, Y.start - 480, 50, N.in(t, 'f3', 0.6));
    bigX(g, 0, Y.start - 480, 70, N.in(t, 'f4', 0.4, 0.8));
  }

  const gates = [
    ['入党を申請', 'f5', 0],
    ['正式党員2人の紹介', 'f6', 0],
    ['党支部の審査', 'f7', 0],
    ['支部大会の通過', 'f7', 0.55],
    ['上級組織の承認', 'f7', 1.1],
  ];
  gates.forEach(([label, at, delay], i) => {
    const y = Y.gate[i];
    const p = N.in(t, at, 0.5, delay);
    if (p <= 0) return;
    g.save();
    g.globalAlpha *= clamp(p * 3);
    const bar = new Path2D();
    bar.roundRect(-TOWER_W / 2, y, TOWER_W, 14, 6);
    g.fillStyle = INK.faint;
    g.fill(bar);
    g.strokeStyle = INK.line;
    g.lineWidth = 5;
    g.stroke(bar);
    g.font = `bold 38px ${JP}`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillStyle = INK.line;
    g.fillText(label, -TOWER_W / 2 + 20, y - 44);
    g.restore();
    check(g, TOWER_W / 2 - 60, y - 48, 32, N.in(t, at, 0.5, delay + 1.0));
  });

  if (t > T('f8') - 0.2 && t < T('f11') + 0.4) {
    word(g, 330, Y.gate[4] - 240, '予備党員', { size: 46, p: N.in(t, 'f9', 0.5), color: INK.soft });
    word(g, 330, Y.gate[4] - 170, '1年', { size: 62, p: N.in(t, 'f10', 0.5), color: INK.line });
    bigX(g, -330, Y.gate[4] - 210, 54, N.in(t, 'f8', 0.35));
  }

  // The population you have just joined.
  if (t > T('f12') - 0.4) {
    const p = N.in(t, 'f12', 2.2);
    group(g, {
      baseY: Y.member, w: 3000, n: 1200, R: 6, cols: 80,
      reveal: p, badge: INK.party, seed: 71, mark: 560,
    });
    word(g, 0, Y.member - 640, '1億128万6000人', {
      size: 110, p: N.in(t, 'f12', 0.6, 1.6), color: INK.party,
    });
  }
}

function actClimb(g, t) {
  if (t < T('g1') - 0.6 || t > T('h1')) return;

  if (t > T('g2') - 0.2 && t < T('g4')) {
    word(g, 0, Y.member - 470, '38〜48年', { size: 100, p: N.in(t, 'g2', 0.7), color: INK.block });
  }
  for (const [at, y, label] of [
    ['g5', Y.cand, '222'], ['g6', Y.cc, '205'],
    ['g8', Y.pb, '24'], ['g9', Y.psc, '7'],
  ]) {
    const p = N.in(t, at, 0.5);
    if (p <= 0 || t > T(at) + 12) continue;
    word(g, 400, y - 140, label, { size: 86, p, color: INK.party });
  }
  if (t > T('g10') - 0.2) {
    spotlight(g, 230, Y.seat - 130, 380, 0.5 * N.in(t, 'g11', 0.8));
    chair(g, 230, Y.seat, 0.85, { p: 1, occupied: N.past(t, 'g11') });
    word(g, -300, Y.seat - 330, '総書記', { size: 78, p: N.in(t, 'g11', 0.6, 0.7), color: INK.party });
  }
}

function actEnd(g, t) {
  if (t < T('h4')) return;

  if (t > T('h5') - 0.4) {
    spotlight(g, 230, Y.seat - 130, 380, 0.45);
    chair(g, 230, Y.seat, 0.85, { p: 1, occupied: true });
    word(g, -300, Y.seat - 330, '総書記', { size: 78, p: N.in(t, 'h6', 0.5), color: INK.party });
  }
  if (t > T('h7') && t < T('h9') - 0.2) {
    word(g, 380, Y.seat - 200, '理論上、道はある', { size: 50, p: N.in(t, 'h7', 0.6), color: INK.line });
  }
  if (t > T('h9') - 0.2) {
    const spin = N.in(t, 'h10', 2.4);
    yearDial(g, 400, Y.seat - 250, lerp(2025, 2065, ease.out(spin)), {
      size: 130, p: N.in(t, 'h9', 0.5),
    });
    if (spin > 0.9) word(g, 400, Y.seat - 160, '〜2070年代', { size: 38, p: 1, color: INK.soft });
  }
  if (t > T('h11') - 0.2) {
    const p = N.in(t, 'h12', 0.7);
    arrowRight(g, 560, Y.seat - 110, -240, 24, INK.block, p);
    word(g, 400, Y.seat - 45, '40年前から', { size: 48, p, color: INK.block });
  }

  const e = N.in(t, 'end', 1.0, 0.8);
  if (e > 0) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = ease.out(e);
    paper(g);
    partyMark(g, VIEW.w / 2, 250, 74, 1);
    word(g, VIEW.w / 2, 405, 'すべてコードだけで描画', { size: 50, p: 1, color: INK.line });
    word(g, VIEW.w / 2, 465, '作画ソフトなし ・ 素材なし', {
      size: 27, p: 1, color: INK.soft, weight: 'normal',
    });
    g.globalAlpha = 1;
  }
}

// --- assembly -------------------------------------------------------------

const RAISING = [['b2', 0.3, 2.4], ['c4', 0.3, 2.2], ['d9', 0.4, 2.2]];

function draw(g, t) {
  paper(g);
  const view = cam.window(t, VIEW);
  cam.apply(g, t, VIEW);

  drawWorld(g, t, view);
  actTop(g, t);
  actPsc(g, t);
  actPb(g, t);
  actCc(g, t);
  actCareer(g, t);
  actJoin(g, t);
  actClimb(g, t);
  actEnd(g, t);

  const h = hero.at(t);
  if (h.alpha > 0.02) {
    const raising = RAISING.some(([n, a, b]) => t > T(n) + a && t < T(n) + b);
    stand(g, h.x, h.y, h.r, {
      ink: INK.hero, alpha: h.alpha, arms: raising ? handUp : null,
      mouth: N.past(t, 'g11') ? 'smile' : 'flat',
    });
  }
}

export const film = {
  duration: N.duration,
  draw,
  beats: N.beats,
  marks: ['a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'f12', 'g1', 'g11', 'h1', 'h7']
    .map((n) => ({ start: T(n) })),
};
export const FPS = 30;
