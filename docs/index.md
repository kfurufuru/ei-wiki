---
title: 電気計装 実務Wiki
description: 困ったらここを見る — 電気計装エンジニアのフィールドリファレンス
last_verified: 2026-08-06
hide:
  - navigation
  - toc
tags:
  - 入門
  - 逆引き
audience:
  - 電気担当
  - 保全担当
  - 計装担当
---

# 電気計装 実務Wiki

> :material-lifebuoy: **困ったらここを見る** — 現場で即時に開けるフィールドリファレンス
>
> [:material-compass-outline: はじめての方へ — 読む順番ガイド](getting-started.md){ .ei-onboard }

## いま困っている？ — 症状TOP10

| 症状（タップで詳細記事へ） | 最初に確認 |
|-----|-----------|
| [遮断器がトリップした / OCRが動作した](06-trouble/power.md "電源トラブル") | トリップ表示灯の色・OCR表示窓を目視 |
| [地絡警報が出た](06-trouble/power.md "電源トラブル") | GR/DGRの動作表示・構外地絡か構内かを判定（GR と DGR の違いは[保護継電器](01-koatsu/relay.md)） |
| [モーターが起動しない](06-trouble/motor.md "モータートラブル") | 現場盤のサーマルリレーとMCの動作確認 |
| [インバータがエラーコードを表示する](06-trouble/inverter.md "インバータトラブル") | エラーコードをマニュアルで確認・過電流か過電圧かを判定 |
| [4-20mAが振り切れる（0mA / 20mA超）](06-trouble/signal.md "計装信号トラブル") | 0 mA付近なら断線・ループ電源の喪失、3.6 mA以下でも電流が流れていれば伝送器の故障出力、20.5 mA超ならレンジ超過、21 mA以上なら伝送器の故障出力か配線の短絡を疑う |
| [温度指示が実際と合わない](06-trouble/signal.md "計装信号トラブル") | 基準接点補償回路の動作とTC/RTD断線アラームを確認 |
| [制御弁が動かない（全開/全閉固着）](06-trouble/valve.md "制御弁トラブル") | エア圧力（0.14MPa以上）とI/P出力信号を確認 |
| [PLC/DCSとの通信が切れた](06-trouble/plc-dcs.md "PLC/DCSトラブル") | 通信ケーブルの物理接続とリンクLEDの状態を確認 |
| [計器の値がノイズで暴れる](06-trouble/grounding-noise.md "接地・ノイズ") | ノイズ源（インバータ・溶接機）の稼働と連動するか確認 |
| [保護継電器が誤動作（不要動作）した](06-trouble/protection.md "保護装置誤動作") | 動作した継電器の種別・整定値・動作前後の電流/電圧を記録 |

[症状逆引き全リストへ →](06-trouble/index.md){ .md-button }

!!! tip "まず何をすべきか迷ったら"
    症状が特定できない・どこから手をつけるか迷う場合は [トラブル初動対応フロー](guidelines/trouble-first-response.md) を開いてください。安全確保から切り分けまでの初動手順を現場でそのまま追えます。

## 仕事から探す

<div class="grid cards" markdown>

- :material-hammer-wrench: **新設・更新工事**

    ---

    工事の企画から竣工・検収までの全フロー。ベンダー完了後の確認実務も含む。

    [:octicons-arrow-right-24: 工事フローへ](03-koji-kenshu/index.md)

- :material-wrench-check: **点検・保全**

    ---

    定期点検・校正・寿命管理・故障予防。平常時の保全業務を網羅。

    [:octicons-arrow-right-24: 保全フローへ](05-hozen/index.md)

- :material-pencil-ruler: **設計・見積**

    ---

    仕様書から図面・計算・規格確認。新規導入・改造検討の判断軸。

    [:octicons-arrow-right-24: 設計・見積の一覧へ](04-sekkei/index.md)

- :material-shield-alert: **安全・作業許可**

    ---

    LOTO・作業許可・特別教育・リスクアセスメント。安全業務の手順化。

    [:octicons-arrow-right-24: 安全管理へ](10-safety/index.md)

</div>

## 技術分野から探す

<div class="grid cards" markdown>

- :material-lightning-bolt: **[高圧](01-koatsu/index.md)**
  受変電・変圧器・保護継電器・高圧ケーブル

- :material-power-plug: **[低圧](02-teiatsu/index.md)**
  配電・モーター制御・インバータ・PLC

- :material-gauge: **[計装](03-keiso/index.md)**
  センサ・制御弁・PID・DCS・防爆

- :material-pencil-ruler: **[設計](04-sekkei/index.md)**
  仕様書・負荷計算・図面体系・規格

- :material-wrench: **[保全](05-hozen/index.md)**
  定期点検・校正・絶縁管理・停電作業

- :material-alert: **[トラブル](06-trouble/index.md)**
  症状から原因へ — 逆引き対応ガイド

</div>

## リファレンス

[用語集](reference/glossary.md) ・ [規格一覧](reference/standards-list.md) ・ [計算ツール](reference/calculators.md) ・ [読む順番ガイド](getting-started.md)

## 記事の見方

- :material-account-hard-hat: `対象: 電気担当` — 電気主任・電計エンジニア向け
- :material-account-wrench: `対象: 保全担当` — 保全作業者向け
- :material-account: `対象: 製造担当` — 運転オペレーター向け（専門用語を最小化）

---

!!! tip "使い始める前に"
    このWikiが初めての方は [読む順番ガイド](getting-started.md) から始めると全体像をつかめます。
    各記事の冒頭に「最終確認」の日付バッジがあります。
    バッジが橙または赤の記事は、再確認の時期が来ています。内容を確認してから参照してください。

---

## 根拠

### 本ページの位置づけ — 索引であって正典ではない

ei-wiki 全体のトップページで、カテゴリと代表的な症状への入口をまとめています。

判断に使う数値・基準・手順は**すべて各正典ページが持ち**、本ページは値を独自に定義しません。索引の値がずれると、読者は正典に到達する前に誤った物差しで判断してしまうため、**表中に数値や定義を書くときは必ず正典ページへのリンクを併記する**方針です。

### 是正の記録（2026-08-06）

- 各カテゴリの入口と症状逆引きの導線を、リンク先の実内容と突き合わせました。**数値・定義のずれは検出されませんでした**（4-20mA の記述は正典 [計装基礎](03-keiso/basics.md) と一致）。

### 限界の明示

- **索引に載っていない項目は「存在しない項目」ではありません。** 該当が見つからないときは検索と関連カテゴリをたどってください
- **各記事の概要欄は要約**です。判断は必ずリンク先の本文と、そこが指す正典で行ってください

照合日: 2026-08-06（repo 内の各正典ページとリンク先の実内容を突き合わせ。索引ページ自体は独自の一次照合を持ちません）。

