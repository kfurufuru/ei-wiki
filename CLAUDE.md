# ei-wiki

電気計装の実務知識を集約したWikiサイト。

## プロジェクト概要

- **サイト**: https://kfurufuru.github.io/ei-wiki/
- **リポジトリ**: kfurufuru/ei-wiki
- **目的**: 化学プラントの電気計装実務ナレッジベース（高圧受変電、保護協調、計装、トラブルシューティング等）
- **対象**: 電気主任技術者、計装エンジニア、電験学習者

## 技術スタック

- MkDocs + Material for MkDocs（静的サイトジェネレータ）
- GitHub Pages（ホスティング）
- GitHub Actions（自動デプロイ: `.github/workflows/deploy.yml`）
- Mermaid（図表）。数式レンダラ（MathJax/KaTeX）は**未導入**＝数式はユニコード表記（下記Markdown規約）
- Python（MkDocs依存。`mkdocs-material` のみ）

## ファイル構造

```
ei-wiki/
├── mkdocs.yml              # サイト設定・ナビゲーション（nav約200エントリ）
├── requirements.txt        # mkdocs-material バージョン固定（pip install -r requirements.txt）
├── docs/
│   ├── index.md            # トップページ
│   ├── getting-started.md  # 読み方ガイド
│   ├── 01-koatsu/          # 高圧受変電
│   ├── 02-teiatsu/         # 低圧設備
│   ├── 03-keiso/           # 計装・プロセス制御
│   ├── 03-koji-kenshu/     # 工事・検収
│   ├── 04-sekkei/          # 電気設計
│   ├── 05-hozen/           # 保全・点検
│   ├── 06-trouble/         # トラブルシューティング
│   ├── (07-site/)          # 自工場固有 → private repo ei-wiki-private へ退避済み（2026-06-11）。本repoに置かないこと（mkdocs.ymlのexclude_docsは再追加事故ガードとして残置）
│   ├── 08-energy/          # 省エネ・エネルギー管理
│   ├── 09-hoantokei/       # 電気主任技術者業務
│   ├── 10-safety/          # 安全管理・作業許可
│   ├── 11-genai/           # 生成AI業務活用
│   ├── guidelines/         # 現場作業ガイドライン・チェックリスト
│   ├── reference/          # 用語集・規格一覧・計算ツール
│   ├── templates/          # ページテンプレート（reference/procedure/trouble）
│   ├── includes/           # abbreviations.md（略語ツールチップ、全ページ自動付与）
│   ├── stylesheets/        # custom.css
│   ├── javascripts/        # cable-calc.js 等
│   └── overrides/          # MkDocsテーマオーバーライド
├── .github/workflows/deploy.yml
└── .claude/
    ├── commands/           # add-wiki-page, add-calculator, deploy-wiki
    └── rules/              # feedback-rules（確定ルール集。旧3ファイルを2026-07-09統合）
```

## よく使うコマンド

```bash
mkdocs serve              # ローカルプレビュー（http://127.0.0.1:8000）
mkdocs build              # 静的サイトビルド
# デプロイはmainブランチへのpushでGitHub Actions自動実行
```

## コンテンツ規約

### フロントマター（全ページ必須）
```yaml
---
title: ページタイトル
description: 1行説明
tags: [高圧, 受変電]
audience: [電気主任, 保全担当]
last_verified: 2026-01-15
---
```
- トラブルシューティングページは `search: boost: 2` を追加

### Markdown規約
- H1はページに1つ。`##` 以下で階層構成
- リストは `-`（`*` 不可）
- コードブロックは言語指定必須
- 数式: **`$..$`/`$$..$$` のLaTeX記法は使用禁止**（レンダラ未配線のため文字のまま公開される。2026-06-11 PR #5で実害確認）。ユニコード表記で書く（例: `Io = √(Ioc² + Ior²)`、上付き²³・√・Δ・Ω等）。式の多いページが実際に必要になった時点でKaTeX配線を検討（AI社員諮問 2026-06-11 全員一致でYAGNI判断）
- Admonition多用: `!!! tip`, `!!! warning`, `!!! danger`
- タブ: `=== "タブ名"`

### 日本語表記
- 「です・ます」調
- 専門用語は初出時に英語併記（例: 遮断器（Circuit Breaker））
- SI単位は半角スペース区切り（例: `100 V`, `50 A`）
- JIS/JEC準拠の用語を使用

### ページテンプレート
新規ページ作成時は `docs/templates/` の該当テンプレートをベースにする:
- `template-reference.md` — 仕様・選定ガイド系
- `template-procedure.md` — 作業手順系
- `template-trouble.md` — トラブルシューティング系

### 記事の見せ方（目次バー・題名の扉）
- 最初の `##` が「30秒まとめ」の記事は、`scripts/layout_hook.py` が自動で新しい見せ方にする。索引・用語集・計算ツールは元のまま
- 番号つきの列がすべて「順に行う手順」のページだけ、frontmatter に `page_layout: procedure` を書く（番号に「今ここ」の印が付く）。元の見た目に戻すページは `page_layout: none`。ほかの指定は `layout_hook.py` の冒頭にある

### タグ運用ルール（Phase 2-K4 タグ統制で確立）
- タグは**統制語彙30語のみ**使用。新タグ追加・表記揺れ禁止（定義: `docs/reference/tags.md`）
- 内訳: 分野11（高圧/低圧/計装/設計/保全/トラブル/工事管理/安全/法規・保安/省エネ/生成AI）＋主題14＋用途5
- 1ページ**2〜4個**。**分野1個必須**（所属ディレクトリで機械的に決定）＋主題0〜2個＋用途0〜1個
- 順序は 分野 → 主題 → 用途。1ページにしか付かない粒度の細かい語は付けず本文検索に委ねる
- 新語を足したくなったら語彙拡張ではなく `reference/tags.md` の既存語へのマッピングで対応

### 並行作業の鉄則（2026-09-17 の事故で確立）

**primary checkout（`C:/Users/kfuru/ei-wiki`）は read-only 扱い。編集は必ず専用 worktree で行う。**

```bash
git fetch origin
git worktree add "$TEMP/ei-wiki-<作業名>" -b <branch> origin/main
cd "$TEMP/ei-wiki-<作業名>"
```

git の HEAD・index・作業ツリーは **worktree 単位の共有資源**で、セッションごとには持てません。
2026-09-17 に3セッションが primary を共有し、片方の `git commit` が
**もう片方の未コミット変更（nav 1行・index 1行）を巻き込んだ**コミットを作りました。
そのコミットは誤ったブランチに乗り、cherry-pick で別PRへ運ばれて CI を落としました。
同時刻に worktree を使っていたセッションだけが無事故でした。

- **自分が作っていないブランチ・自分以外の未追跡ファイルを見たら、checkout せず停止して報告する**（R32）
- **ブランチの基点は fetch 後の `origin/main`。** local main や他の feature ブランチから切らない（R33）
- 詳細は `.claude/rules/feedback-rules.md` の R31〜R34

**pre-commit を有効にする（clone ごとに1回。git config はコミットされない）:**

```bash
git config core.hooksPath .githooks
```

`.githooks/pre-commit` が `scripts/check_nav_targets.py --staged` を走らせ、
**nav・セクションindex に載っているのに本体ファイルが無いコミット**を止めます
（上の事故で実際に出来たコミットの形）。CI の `mkdocs build --strict` も同じものを
捕まえますが、捕まえるのは push 後です。手元で止めれば壊れたコミットは存在しません。

### 記事メタ・数値の運用ルール（Phase 4 清算で確立）
- **last_verified運用**: 実際に内容を検証・修正したページのみ当日日付に更新する。日付の機械的な一括書き換えは禁止（鮮度監査の信頼性のため）
    - **「検証した」の定義**: そのページの根拠節が挙げる数値・条文・規格値を、出典（e-Gov API・原典 PDF・メーカー資料）に当たって突き合わせたこと。**節を追加した・文言を整えた・リンクを張っただけでは進めない**（2026-08-01〜06 に根拠節を付けた 118 ページの日付を一斉に進めた結果、2027-08 に 118 件が同時 EXPIRED になる「崖」ができた）
    - **再検証の間隔は分野で変える（2026-09-19）**: 一律 365 日をやめ、`11-genai/` は **180 日**、それ以外は **730 日**（`scripts/check_last_verified.py` の `SECTION_INTERVAL_DAYS`）。一律 365 日は生成AIには遅すぎ法令アンカーには速すぎたうえ、136 ページを 365 日で 1 周するには週 2.6 ページ要り**週2ページでは構造的に追いつかなかった**（1周 476 日）。区分制で必要ペースは 1.60 ページ/週に下がる。**730 日が許されるのは `check_law_revisions.py`（法令改正のイベント起動）・lint の FORBIDDEN/canary・PR テンプレートの一次照合表がセットで効いているから**で、どれかを外すなら間隔も戻す
    - **法令改正の見張り（2026-09-19 追加）**: `python scripts/check_law_revisions.py` が、引用している法令（件数は `--self-test` の出力に出る）の `law_revision_id` を e-Gov 法令 API v2 で照合する。改正があれば引用ページを名指しで挙げて exit 1。月初の `check-stale.yml` で `--self-test` → 本走査の順に走る。操作は2つに分かれている（2026-10-23・R24）:
        - **条文リンクを足した・変えたら `--record`**。docs のアンカーと引用ページを `scripts/law_revisions.json` に記録する。docs が使う**全**アンカーを現行の法令 XML から算出した値と照合し、一致しないものは記録を拒否する（記録済みでも現行 XML から消えたものは記録から外すので、以後の検査が赤くし続ける）。revision_id には触らない
        - **改正を受けて引用ページの再検証が済んだら `--update <法令ID>...`**。指定した法令の revision_id だけを進める。ID なしでは動かない。進め先の版の XML にアンカーが1件でも無ければ、その法令は進めない（旧 `--update` は全法令を一括で進め、未対応の改正を黙って見張りから消していた）
    - **分散再検証（2026-09-17 開始）**: `python scripts/check_last_verified.py --queue 10` の上位から**週2ページ**を実検証する。再検証したページには根拠節に「条文リンク（e-Gov 法令検索・閲覧日）」節を付け、e-Gov のリンクは `https://laws.e-gov.go.jp/law/<法令ID>#<要素ID>` の形にする（要素ID は法令 API の XML 階層 章・節・款 から算出。例 `Mp-Ch_3-Se_1-At_58`）。進捗は `RENOVATION-PLAN-2026-07.md` の残件台帳 R10/R13 に記録する
- **数値の正典（SSOT）**: 接地抵抗・絶縁判定・メガー電圧・耐圧試験電圧等の重要数値は正典ページを唯一の情報源とし、他ページは参照する。過去に修正した誤り値は `scripts/check_content_rules.py` の数値矛盾lintがCIで再発を防ぐ
- **lint-ok運用**: 教育的に誤り値へ言及する正当な行のみ `<!-- lint-ok: <ID> 理由 -->` で免除する。安易な付与は禁止。四半期ごと（または正典値変更時）に既存のlint-ok行を棚卸しし、免除理由が今も正当かを確認する
- **frontmatter必須5キー**（title/description/tags/audience/last_verified）と **06-trouble の search.boost≥2** はCIで必須
- **lintは2経路で走る**: `pr-check.yml`（PR時）と `deploy.yml`（main push時）の両方で `check_content_rules.py --self-test`→本走査を実行する。PRを経ないmain直push・hotfix・revertでも公開前に必ず検査される（fail-closed）
- **lintのID採番**: `FORBIDDEN` の ID は **`YYYYMMDD-slug`**（登録日＋内容スラッグ。例: `20260730-ocr-chiraku`）。**連番（N1, N2, …）は禁止**——並列PRが同じ番号を取り合い、後からマージする側が毎回リベースで採番し直す羽目になる（2026-07-30 に4回衝突）。日付＋内容なら他ブランチを見ずに採れて一意になる。`--self-test` が書式と重複を検査し、連番を書くと fail-closed で止まる
- **lintを育てる（重要）**: 新たに誤り値を発見・修正したら、その場で `scripts/check_content_rules.py` の `FORBIDDEN` に禁止パターンを1件追加する（`(id, matcher, 説明, 検出必須sample)` の4つ組。sample未定義は不可）。修正しただけでlintに登録しないと同じ誤りが将来再発する。追加後は `--self-test` が緑になることを確認。ブラックリスト方式のため**既知の誤り値しか止められない**点を自覚し、正典値そのものの黙った改変は `canary`（正典ページの正しい値を消すと赤くなる番兵）で守る
- **監査の指摘を直した文は、もう一度監査に出す（2026-12-29）**: 安全の手順・数値・判断の条件を書き直したら、検査を回し直し、公開の判断を求める前に**直した差分だけ**を別コンテキストの監査に出す。新しい誤りが出なくなるまで続ける。下の委任でマージするなら、最後に差分全体を1回監査に出す。体裁だけの直しには要らない（PR 196・199・202・206 はこれを省いて公開し、再監査で 15 件、その直しからさらに 4 件が見つかった）

### 公開（main へのマージ）の委任（2026-12-30 古舘さんの承認）

Claude は、自分のセッションで作った PR が次の4条件をすべて満たすとき、古舘さんに確認せずに squash merge してよい。マージは公開を意味する。

1. **CI**: 最新の head で `pr-check` が全緑。衝突が無い
2. **範囲**: 変更が次のものだけ
    - `docs/` の記事・図・教材。`docs/` の `overrides`・`javascripts`・`stylesheets`・`includes`・`templates`・`robots.txt` は除く
    - 上に伴う `mkdocs.yml` の nav への追加、`check_law_revisions.py --record` の結果、`scripts/check_content_rules.py` への禁止パターンの追加、残件台帳
3. **一次照合**: 新しく書いた、または変えた法令・規格・数値・製品の動作・技術的な断定（原因、切り分け、因果の説明など）を、すべて一次資料（e-Gov・原典 PDF・メーカー資料の原本）と突き合わせ、PR 本文の一次照合の表に出典と照合日を書いた。検索結果の要約・二次資料だけの記述が残るなら、「原本未照合」と明示してあっても確認を取る
4. **監査（省略できない）**: 別コンテキストの監査が、最終 commit までの差分全体を見て、誤りの指摘が 0 件。監査の後に変えたら、差分全体をもう一度監査に出す。誤りの指摘を見送るなら確認を取る。監査の回答の全文と、監査した commit を PR コメントに残す。公開リポジトリなので、個人情報・工場固有の情報・手元のパスは伏せ、伏せた所に「伏せた」と書く

**確認を残すもの**（4条件を満たしても、マージの前に古舘さんの承認を取る）:

- 感電・誤操作・誤動作につながる安全作業の手順、判断の条件、警告、注意、チェック項目を、新しく書く・変える・消す・弱めるもの。例: 停電・復電、検電・接地、活線・近接作業、盤内での測定、開閉器の操作順、インターロックや安全回路の解除・バイパス、保護の整定、作業許可。操作教材の正解と判定も含む。既存ページへのリンクだけを足し、手順・条件・警告の文を1つも書かないものは含まない
- ページの削除・統合、既存の nav の組み替え、全ページに効く変更
- 検査・CI・公開の設定・依存・hook・規則（本節を含む）・skill の変更と、`lint-ok` の追加。2 に挙げたものは除く
- 工場固有の情報や個人情報に当たる疑いがあるもの

どちらか迷ったら確認を取る。main への直 push・`--no-verify`・検査の弱体化は、この委任に含まない。他のセッションの PR は、作ったセッションに任せる。

マージの後は、公開 URL で変えた本文を確かめ、何を公開したかを報告する。公開後の誤りを直す PR にも、同じ条件を当てる。安全に関わる誤りは、見つけた時点で URL と内容を報告し、直しの承認を求める。

### HTMLツール（計算機等）
- docs内にHTML/JS/CSS埋め込み（単一ファイル完結）
- レスポンシブデザイン・入力バリデーション必須

## Skill配置ルール

| 配置 | パス | 対象Skill |
|------|------|----------|
| グローバル | `~/.claude/skills/` | wiki-review（Wiki 監修。正本は OneDrive `bootstrap/skills/`） |
| ローカル | `.claude/skills/` | wiki-editor（記事追加・更新の4工程）, wiki-deployer（デプロイ確認） |
| ローカル（コマンド） | `.claude/commands/` | add-wiki-page, add-calculator, deploy-wiki |

> 旧記載の ai-architect / ai-reviewer / inbox-manager / morning-reporter / mkdocs-writer は
> 2026-09-06 の旧PC故障で失われ、現在は存在しない（2026-09-17 に実機で確認し表を現状へ合わせた）。
> 復旧するなら OneDrive `bootstrap/` 経由で置き、この表も同時に直す。

## 命名規則

- ファイル名: ケバブケース（例: `motor-control.md`）
- フォルダ: 2桁プレフィックス+英語名（例: `01-koatsu`）
- `03-keiso` と `03-koji-kenshu` はプレフィックスが重複しているが、公開URL維持のため既知のまま許容する
- ブランチ: `feature/ページ名` または `fix/修正内容`
- コミット: 日本語可。`add:`, `fix:`, `update:`, `feat:` プレフィックス推奨

## mkdocs.yml 編集時の注意

- navツリーは既存の階層構造を維持（約200エントリ）
- 新ページ追加時はnavへの追加 + index.mdの更新を忘れずに
- searchプラグインの日本語トークナイザ設定（`lang: ja` と `separator`）を維持（理由は `.claude/rules/feedback-rules.md` の R24）
- abbreviations.mdのsnippets設定を維持
