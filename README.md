# Shin — Software Engineer

日本語を中心とした1ページのポートフォリオ。Astro 7、TypeScript 6（strict）、CSS、Markdown、JSON で静的な HTML を生成する。公開予定 URL は https://kamiyamagical.github.io/ 。現在はローカル開発段階。

## 開発

Node.js 26 と npm 11 を使用。初回は `npm ci` を実行する。

| コマンド             | 用途                                                      |
| -------------------- | --------------------------------------------------------- |
| `npm run dev`        | [通常版](http://127.0.0.1:4321/) で掲載用データを確認     |
| `npm run dev:sample` | [サンプル版](http://127.0.0.1:4322/) で全セクションを確認 |
| `npm run verify`     | 整形確認、Lint、型検査、テスト、ビルド、内部参照の検査    |
| `npm run format`     | Prettier で整形                                           |
| `npm run build`      | 公開用ファイルを dist に生成                              |
| `npm run preview`    | ビルド済みのサイトを確認                                  |

通常版とサンプル版は別のターミナルで同時に起動できる。実際のポートは起動時の表示を確認する。フォアグラウンド起動なら Ctrl+C で停止。サンプル版は開発時だけ架空の例を読み込み、実績のある状態のレイアウトを再現する。

## 掲載内容の更新

本人が公開を承認した情報だけを入れる。下書きや個人資料はリポジトリの外で扱う。各ファイルのキーと型は [スキーマ](src/schema.ts) を参照。空の一覧は `[]` とし、不要な任意項目はキーごと省く。外部リンクは公開確認済みの HTTPS のみ使用する。

| ファイル                       | 編集内容                                                              |
| ------------------------------ | --------------------------------------------------------------------- |
| `src/data/profile.json`        | 表示名、肩書き、専門領域、リンク。自己紹介は任意の `intro`            |
| `src/data/skills.json`         | カテゴリごとに `entries` を追加。経験区分は実務経験・個人開発・学習中 |
| `src/data/education.json`      | 名称と開始年月。任意で終了年月、説明                                  |
| `src/data/certifications.json` | 資格名、発行元、取得年月、任意の認証 URL                              |
| `src/content/experience/*.md`  | 1 職務につき 1 ファイル。開始年月の新しい順                           |
| `src/content/projects/*.md`    | 1 プロジェクトにつき 1 ファイル。order の小さい順                     |

JSON の記入形式は [架空の表示例](tests/fixtures/preview.json) の該当する配列を参照する。年月は `YYYY-MM`。終了年月を省くと「現在」と表示する。Markdown は以下の形式で、本文は任意。内容は記入形式を示すための例。

### 職務経歴の例

```markdown
---
start: '2024-04'
end: '2025-03'
role: '担当した役割'
organization: '公開可能な所属'
challenge: '解決すべき課題。'
approach: '取り組んだ内容。'
result: '確認できた成果。'
stack: ['使用技術']
---

補足の説明。
```

### プロジェクトの例

```markdown
---
name: 'プロジェクト名'
order: 1
summary: '概要'
status: '検証中'
challenge: '解決する課題'
decision: '主な設計判断と理由'
stack: ['使用技術']
---

必要に応じて検証方法を説明する。
```

開発状況には「開発中」「検証中」「公開済み」「開発終了」を使用する。任意の `result`、`github`、`demo` を追加できる。画像は公開確認後に public/images に保存し、`image` に `src`（例 `/images/screen.webp`）、`alt`、`width`、`height` を指定する。public 配下は未参照のファイルも配信される。

## 検証と公開

`npm run verify` の後、390・768・1440px 幅で本文、ナビゲーション、フォーカス、横スクロールを確認する。Markdown が 0 件のときは Astro が空のコレクションに関する警告を出す。該当セクションは非表示になる。外部リンクの公開範囲と遷移先は目視でも確認する。

公開は本人の指示後に行う。承認済みの職務経歴かプロジェクトを最低 1 件登録し、ビルド後に `npm run check:links -- --release` を実行する。push 前に全履歴とファイルを確認する。

将来の公開時には GitHub Pages の Source を GitHub Actions に設定し、リポジトリ変数 `PAGES_ENABLED` を `true` にする。PR と main で検証し、main への push で公開条件を満たした場合に限り検証済みの dist をデプロイする。公開 URL の確認後にリリースする。
