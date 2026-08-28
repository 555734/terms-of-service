# コーディングだけで「You Can Never Become Pope」風の動画を作れるか

**結論：映像は作れる。動画そのものは完全には作れない。**

質問に答えるために、実際に作りました。このリポジトリは CGP Grey 風の解説アニメーション
（37秒・1280x720・30fps・音楽つき）を **描画アプリも素材も録音も使わずに** 生成します。
紙の質感も、棒人間も、法冠も、枢機卿の帽子も、吹き出しも、BGM も、すべてコードの計算結果です。

![requirements](docs/stills/t8.5.jpg)
![cardinals](docs/stills/t18.jpg)
![conclave](docs/stills/t27.5.jpg)
![habemus papam](docs/stills/t32.jpg)

## 元動画の要素を分解すると

参照動画（5分8秒）をフレーム単位で解析し、視覚要素を分類しました。

| 要素 | コードだけで作れるか | このリポジトリでの実装 |
| --- | --- | --- |
| 紙のテクスチャ背景 | ○ | 決定論的 PRNG による繊維ノイズ＋斑＋ビネット (`src/engine/paper.js`) |
| 棒人間・表情 | ○ | 頭半径 R を基準にした比率モデル (`src/engine/figure.js`) |
| 法冠・枢機卿帽・司教杖・肩衣 | ○ | 実フレームから座標を採寸した Path2D |
| 手描き風の見出し・箇条書き | ○ | Canvas テキスト（Bitstream Charter） |
| 吹き出し・矢印・巻物・十字 | ○ | プリミティブ関数群 (`src/engine/draw.js`) |
| ポップイン、スライド、円の描き起こし、放射状の光 | ○ | イージング関数とタイムライン (`src/engine/timeline.js`) |
| BGM | ○ | 加算合成でサンプルを直接生成 → WAV (`src/audio/score.js`) |
| **実写写真**（サン・ピエトロ大聖堂、司祭、バチカン広場、ブラウザのスクショ） | **×** | 撮影物なので生成できない。図像で置き換えるしかない |
| **ナレーション音声**（CGP Grey 本人の声） | **×** | TTS で代替はできるが「本人の声」にはならない |
| **脚本と構成** | **×** | 何をどの順で見せるかは書き手の仕事 |

つまり **絵と動きと音楽は 100% コードで再現できる**。できないのは
「現実の写真」と「特定の人物の声」と「脚本」の3つで、これは技術ではなく素材と著作の問題です。

なお、元動画そのものは CGP Grey の著作物です。ここで再現したのは *表現手法*
（棒人間・紙背景・カットアウトアニメーション）であって、映像の複製ではありません。

## 仕組み

```
src/engine/palette.js   参照フレームから Pillow で採取した実測カラー
src/engine/paper.js     紙テクスチャをオフスクリーンに1度だけ焼いて毎フレーム転写
src/engine/draw.js      矢印・十字・吹き出し・巻物・テキストのプリミティブ
src/engine/figure.js    棒人間。役割（pope / cardinal / nuncio / bishop / scholar）で装備が変わる
src/engine/timeline.js  シーンの並びとローカル時刻の管理
src/engine/util.js      決定論的 PRNG とイージング
src/scenes.js           絵コンテ本体。4シーン 37 秒
src/audio/score.js      Am–F–C–G のアルペジオ＋ベース＋パッド＋ディレイを PCM に直書き
src/player.html         Canvas。`window.__frame(t)` で任意の時刻を描ける
render.js               Playwright で1フレームずつ描画 → ffmpeg にパイプして H.264 に
```

レンダラーは時刻を自分で進めるので、実時間の再生に依存しません。同じ `t` は常に同じ
1枚を返す（乱数はシード固定）ため、途中から再開しても、何度回してもフレームは一致します。

## 使い方

```bash
npm run audio     # out/score.wav を生成
npm run render    # out/you-can-never-become-pope.mp4 を書き出し
npm run build     # 上の2つをまとめて実行

node render.js --still 18     # 18秒地点だけ PNG で確認（絵作りの反復用）
node tools/serve.js           # ブラウザでリアルタイムプレビュー
```

必要なもの：Node 20+、Playwright（Chromium）、ffmpeg。
ffmpeg のパスは環境変数 `FFMPEG` で上書きできます。

1110 フレームの書き出しに約 7 分（Chromium のスクリーンショット律速）。
