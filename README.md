# 🎬 neu-title-generator

![tsukuba-neu](https://img.shields.io/badge/tsukuba-neu-blue?style=flat-square)
![Imagine The Future](https://img.shields.io/badge/imagine_the-future-0bf?style=flat-square)

neu-title-generatorは、筑波大学人形劇団NEUの記録映像の冒頭に入れるタイトルカードを作成するためのツールです。

会員登録や導入作業を必要とせず、Webブラウザから誰でも利用できます。データはすべてローカルで処理され、コンピュータから外部に送信されることはありません。

<a href="https://tsukuba-neu.github.io/neu-title-generator/" target="_blank" rel="noopener">
  <img src="https://img.shields.io/badge/neu--title--generator%E3%82%92%E9%96%8B%E3%81%8F-red?style=for-the-badge" alt="neu-title-generatorを開く">
</a>

## 🙋 利用方法

- **🖊️ プレビューの文字を直接クリックして編集します。**
  - 空行を入れる（Enterを2回押す）と段落が分かれ、段落の間に1行より少し狭い余白が入ります。段落の先頭でBackspaceを押すと前の段落とつながります。
  - 編集中に左側に出るボタンで、文字の大きさを変えられます。
- **🎨 画面下のツールバーで見た目を変えられます。**
  - 色のスウォッチ（後ろが背景色、手前が文字色）、キャンバスサイズ、レイアウト（タイトル・本文の大きさ、余白、ロゴ）を変更できます。
  - ロゴは、ポインタを重ねると左上に出るハンドルをドラッグして大きさを変えられます。
  - 高さ1080px未満の小さいキャンバスでは、文字が潰れないよう相対的に大きく描画します。
- **💾 ダウンロードボタン（または ⌘S / Ctrl+S）でPNGとして保存できます。**
- **🔗 ページのURLで、入力内容の保存や共有ができます。**

## 🛠️ 開発

```sh
npm install
npm run dev
```

`dev` ブランチへのpushで、GitHub Pagesに自動でデプロイされます。
