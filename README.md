# コーディングだけで解説アニメーションを作る

**結論：映像は作れる。動画そのものは完全には作れない。**

「CGP Grey 風の動画をコードだけで作れるか」という問いに答えるために作ったエンジンです。
紙の質感も、棒人間も、装備も、図表も、吹き出しも、BGM も、すべてコードの計算結果で、
**描画アプリ・ストック素材・録音を一切使っていません。**

現在このリポジトリには2本の映画が入っています。

| 映画 | 長さ | 内容 |
| --- | --- | --- |
| `ccp` | 5分00秒 / 9005フレーム | 中国共産党のトップになるまでの手順を解説（日本語・字幕焼き込み） |
| `pope` | 37秒 | エンジンの実証用に作った最初のデモ |

![title](docs/stills/ccp-2.jpg)
![gates](docs/stills/ccp-90.jpg)
![pyramid](docs/stills/ccp-182.jpg)
![finale](docs/stills/ccp-240.jpg)

<details><summary>最初のデモ（pope）</summary>

![requirements](docs/stills/t8.5.jpg)
![cardinals](docs/stills/t18.jpg)

</details>

## コードで再現できたもの / できないもの

参照した動画をフレーム単位で解析し、視覚要素を分類しました。

| 要素 | コードだけで作れるか | 実装 |
| --- | --- | --- |
| 紙のテクスチャ背景 | ○ | 決定論的 PRNG による繊維ノイズ＋斑＋ビネット (`src/engine/paper.js`) |
| 棒人間・表情・装備 | ○ | 頭半径 R を基準にした比率モデル (`src/engine/figure.js`) |
| 法冠・枢機卿帽・司教杖 | ○ | 実フレームから座標を採寸した Path2D |
| 党旗・鎌と槌・人民大会堂・党員証 | ○ | 手続き的に描画 (`src/engine/props.js`) |
| ピラミッド図・群衆・カウンタ・カレンダー | ○ | 同上。群衆は 260 体まで実測で軽量 |
| 見出し・箇条書き・吹き出し・矢印 | ○ | Canvas プリミティブ (`src/engine/draw.js`) |
| 日本語の字幕（自動折り返し・禁則処理つき） | ○ | `wrapJa()` と IPAGothic |
| ポップイン、円の描き起こし、放射状の光 | ○ | イージングとタイムライン |
| BGM | ○ | 加算合成でサンプルを直接生成 → WAV (`src/audio/score.js`) |
| **実写写真** | **×** | 撮影物なので生成できない。図像で置き換えるしかない |
| **ナレーション音声** | **×** | この環境に TTS がないため、字幕を焼き込んで代替 |
| **脚本と構成** | **×** | 何をどの順で見せるかは書き手の仕事 |

つまり **絵と動きと音楽は 100% コードで再現できる**。できないのは
「現実の写真」と「特定の人物の声」と「脚本」の3つで、これは技術ではなく素材と著作の問題です。

## 台本と映像が自動で同期する仕組み

`ccp` は台本の1行を1ビートとして持ちます。ビートの長さは文字数から決まり
（`beatDuration`）、映像側は「いま何番目のビートか」を見て描き分けます。

```js
const step3 = makeSection('step3', [
  { text: '全国代表大会が終わると、新しく選ばれた中央委員会が全体会議を開きます。' },
  { text: 'そこで中央政治局が選ばれます。' },
  { text: '2022年に選ばれた中央政治局員は24人でした。' },
], (g, t, s) => {
  const i = s.index(t);              // いま生きているビート
  if (i === 3) crowd(g, box, 24, 15, { reveal: s.in(t, 3, 1.0) });
});
```

台本を書き換えれば尺が変わり、字幕も映像も音楽の切り替え位置も自動で追従します
（BGM は `film.marks` からシーンの境目を読んで、そこにノイズスイープを置きます）。

## 仕組み

```
src/engine/palette.js   参照フレームから Pillow で採取した実測カラー
src/engine/paper.js     紙テクスチャをオフスクリーンに1度だけ焼いて毎フレーム転写
src/engine/draw.js      矢印・十字・星・吹き出し・巻物・日本語テキスト
src/engine/figure.js    棒人間。役割で装備が変わる
src/engine/props.js     党旗・鎌と槌・群衆・ピラミッド図・人民大会堂・カレンダーなど
src/engine/section.js   台本ビート、字幕の自動折り返し、見出し
src/engine/timeline.js  シーンの並びとローカル時刻の管理
src/engine/util.js      決定論的 PRNG とイージング
src/ccp.js              5分の絵コンテ（10セクション・75ビート）
src/scenes.js           37秒の絵コンテ
src/audio/score.js      アルペジオ＋ベース＋パッド＋ディレイを PCM に直書き
src/player.html         Canvas。`window.__frame(t)` で任意の時刻を描ける
render.js               Playwright で1フレームずつ描画 → ffmpeg にパイプして H.264 に
```

レンダラーは時刻を自分で進めるので、実時間の再生に依存しません。同じ `t` は常に同じ
1枚を返す（乱数はシード固定）ため、途中から再開しても、何度回してもフレームは一致します。

フレームの取り出しは Playwright のスクリーンショットではなく、ページ内で
`canvas.toDataURL()` して data URL で受け取ります。実測で 272ms → 83ms/frame と
3倍以上速く、5分の映画が現実的な時間で焼けるようになりました。

## 使い方

```bash
npm run audio                    # out/ccp-score.wav を生成
npm run render                   # out/ccp.mp4 を書き出し（約15分）
npm run build                    # 上の2つをまとめて実行

node render.js --film pope       # もう一方の映画
node render.js --fast            # JPEG中間・CRF20 の下見用（約3倍速）
node render.js --range 120:150   # 一部だけ書き出して確認
node render.js --still 240       # 240秒地点だけ PNG で確認

node tools/sheet.js ccp          # 全体を1枚のコンタクトシートに（絵作りの反復用）
node tools/sheet.js ccp "2,44,110" 3
node tools/timing.js ccp         # 各セクションの尺とビート数
node tools/serve.js              # ブラウザでリアルタイムプレビュー
```

必要なもの：Node 20+、Playwright（Chromium）、ffmpeg、日本語フォント（IPAGothic）。
ffmpeg のパスは環境変数 `FFMPEG` で上書きできます。

## 内容について

`ccp` の台本は依頼者から提供されたものをそのまま映像化しています。中国共産党の
組織構造（1982年の党主席職廃止、第20回党大会の代表2296人、中央委員205人、
中央政治局員24人、政治局常務委員7人）は公開情報にもとづく事実の記述です。
`pope` で再現したのは CGP Grey の *表現手法* であって、映像の複製ではありません。
