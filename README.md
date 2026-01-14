# 区間グラフジェネレーター

区間グラフを視覚的に作成・編集し、辺リスト形式で出力できるWebアプリケーションです。

## 機能

### 必須機能

- ✅ 区間の左端と右端を整数で入力
- ✅ 区間の追加・削除
- ✅ 区間グラフの辺リスト形式での出力（競技プログラミング形式）
- ✅ 区間のソート（左端または右端）

### 追加機能

- ✅ Canvas上での区間の視覚化（区間数に応じて自動調整）
- ✅ ドラッグ&ドロップによる区間の編集
- ✅ ランダム生成機能（既存の区間に追加）
- ✅ 辺リストから区間グラフか判定
- ✅ 区間グラフの場合、対応する区間表現を生成
- ✅ 整数単位の目盛り表示

## 辺リスト形式

競技プログラミングで使用される形式：

```
n m
u1 v1
u2 v2
...
um vm
```

- `n`: 頂点数
- `m`: 辺数
- `ui vi`: i番目の辺の両端点

## 開発

### プロジェクト構成

```
├── index.ts          # TypeScriptソースコード
├── index.html        # HTMLテンプレート
├── styles.css        # スタイルシート
├── docs/             # ビルド出力先（GitHub Pages用、git管理外）
│   ├── index.js      # コンパイルされたJavaScript
│   ├── index.html    # コピーされたHTML
│   └── styles.css    # コピーされたCSS
└── ...
```

### ビルド

```bash
bun install
bun run build
```

ビルドコマンドは以下を実行します：

1. TypeScriptをJavaScriptにコンパイル → `docs/index.js`
2. HTMLをコピー → `docs/index.html`
3. CSSをコピー → `docs/styles.css`

ビルドされたファイルは `docs/` ディレクトリに出力されます。

### ローカルで実行

ビルド後、ブラウザで直接開くことができます：

```bash
open docs/index.html
```

または、簡易サーバーを使用する場合：

```bash
# Python 3の場合
python3 -m http.server 8000 --directory docs

# Node.jsのhttp-serverを使う場合
npx http-server docs -p 8000
```

その後、ブラウザで `http://localhost:8000` にアクセスします。

## GitHub Pagesでの公開

1. GitHubリポジトリの Settings > Pages に移動
2. Source を "Deploy from a branch" に設定
3. Branch を `main` (または `master`) の `/docs` フォルダに設定
4. Save をクリック

数分後、`https://<username>.github.io/<repository-name>/` でアクセス可能になります。

## 技術スタック

- TypeScript（素のTypeScript、外部ライブラリなし）
- HTML/CSS
- Canvas API

## ライセンス

MIT
