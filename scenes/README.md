# 風景の追加のしかた

プレイヤーに出るドット絵の風景は、このフォルダに1ファイルずつ入っています。

## 手順

1. このフォルダに新しいファイルを作る（例：`my-park.js`）。中身は下のひな形をコピーする
2. `list.js` の最後に、拡張子なしの名前を1行足す（例：`'my-park',`）
3. `sw.js` と `app.js` の `VERSION` の番号を、どちらも同じ数字に1つ増やす

これで、プレイヤーの風景にもプレイリストの画像の候補にも出ます。

## ひな形

```js
// 公園のベンチ
(() => {
  'use strict';
  const { layer, R, sky, disc } = Scenes.kit;   // 使う部品

  // W・H は横と縦のドット数、r() は 0〜1 の決まった乱数
  function myPark() {
    return (W, H, r) => {
      // 動かないものは、最初に1回だけ描いておく
      const bg = layer(W, H);
      sky(bg, W, 0, H, ['#4FB0EA', '#D8F2F8']);          // 上から下へ色をつなぐ
      R(bg, 0, H * .7, W, H, '#5FB060');                  // 四角：x, y, 幅, 高さ, 色
      R(bg, W * .4, H * .72, 40, 4, '#8A5444');

      // 動くものは、毎回ここで描く。t は秒
      return (g, t) => {
        g.drawImage(bg.canvas, 0, 0);
        disc(g, W * .7 + Math.sin(t) * 5, H * .2, 12, '#FFF1B8');   // 丸：x, y, 半径, 色
      };
    };
  }

  Scenes.add('myPark', { title: '公園のベンチ', when: ['all-noon', 'spring-morning'], make: myPark() });
})();
```

## when（いつ出すか）

`季節-時間` で書きます。いくつでも並べられます。

- 季節：`spring` `summer` `autumn` `winter`、1年中なら `all`
- 時間：`morning`（5〜10時）`noon`（10〜16時）`evening`（16〜19時）`night`（19〜23時）`midnight`（23〜5時）

## 部品（Scenes.kit）

| 名前 | 使い道 |
|---|---|
| `layer(W, H)` | 描きためておく紙を作る |
| `R(g, x, y, 幅, 高さ, 色)` | 四角を塗る |
| `disc(g, x, y, 半径, 色)` | 丸を塗る |
| `sky(g, W, 上, 下, [色…])` | 網点で色をつなぐ |
| `puff(g, x, y, 半径, [暗い色…明るい色])` | 陰影の付いた丸（雲や木の葉） |
| `bush(g, r, x, y, 幅, 高さ, 粒の大きさ, [色…], 数)` | `puff` をまとめて置く |
| `sprite(g, x, y, ['.a.', 'aaa'], { a: '#色' })` | 文字で描いた絵を置く |
| `person(g, x, 足元のy, 服の色, 髪の色)` | 小さな人 |
| `stars(g, W, H, 数, r)` | 星 |
| `glow(g, x, y, 半径, 色, 濃さ)` | ぼんやりした光 |
| `chochin(g, x, y, 大きさ, 色)` | ちょうちん |
| `flakes(数, W, H, r, 落ちる速さ, 横の速さ)` と `fall(…)` | 雪・花びら・泡など |

画面の大きさはスマホによって違うので、位置は `W * .5` のように割合で書いてください。
