---
title: "保護継電器"
description: "OCR/GR/DGR/UVR・整定計算・CT二次回路の注意"
tags:
  - 高圧
  - 保護継電器
audience:
  - 電気担当
last_verified: 2026-09-18
---

# 保護継電器

## 30秒まとめ

OCR（過電流）・GR/DGR（地絡）が高圧回路保護の基本2本柱。整定は「保護したい設備の定格電流」と「上位との時限協調」で決まる。CT 二次回路を開路すると高電圧が発生する危険があるので絶対に開放しない。

---

## OCR（過電流継電器）整定計算

### 電流整定

変圧器一次側 OCR の整定電流は変圧器定格電流を基に設定する。

```
CT 二次換算電流 = 変圧器定格電流（A） / CT 変流比

例：1000 kVA、6.6kV 変圧器の場合
   定格電流 = 1000kVA / (√3 × 6.6kV) = 87.5 A
   CT 変流比：100/5A の場合
   CT 二次換算電流 = 87.5 / 20 = 4.375 A

限時電流整定値 = 4.375 × 1.2 = 5.25 A → 5.5 A タップに設定
瞬時電流整定値 = 4.375 × (6〜10) = 26〜44 A → 最大短絡電流を超えないよう設定
```

### 時限整定

上位変電所との**協調**を確保するため、下位の時限 < 上位の時限（最低 0.3 秒以上の差）。

| 階層 | 時限設定の目安 |
|------|------------|
| 最下位（モーター/変圧器直近） | 0.1〜0.3 秒 |
| 中間（フィーダー） | 0.4〜0.7 秒 |
| 上位（母線側） | 0.8〜1.2 秒 |

---

## GR と DGR の違い

| 項目 | GR（地絡継電器） | DGR（地絡方向継電器） |
|------|------------|-----------------|
| 検出方式 | 零相電流（I₀）の大きさのみ | 零相電流（I₀）＋零相電圧（V₀）の方向 |
| 判定 | 地絡の有無のみ | 地絡の発生方向（自回線 or 他回線） |
| 誤動作 | 他回線地絡で誤動作の可能性あり | 他回線地絡での誤動作を防げる |
| 使用箇所 | 単一フィーダー | 複数フィーダーが並列の系統 |

<figure>
<svg viewBox="0 0 330 408" width="330" height="408" role="img"
     aria-labelledby="fig-dgr-direction-title" xmlns="http://www.w3.org/2000/svg">
  <title id="fig-dgr-direction-title">同じ母線から出る3回線のうち、A回線で地絡が起きたときの零相電流の流れ。健全なB回線とC回線では、それぞれの対地静電容量による電流が回線側から母線へ向かって流れる。その和がA回線を母線から事故点へ向かって流れる。各回線の零相変流器から見ると、事故回線と健全回線とで電流の向きが逆になる。GRは大きさだけを見るため、健全回線でもその回線自身のケーブルが長く対地静電容量が大きいと動作しうるが、DGRは零相電圧と比べて向きを判定するので事故回線だけが動作する。非接地系の模式図で、電源側から流れ込む分は省略している。</title>
  <line x1="30" y1="60" x2="300" y2="60" style="stroke: var(--md-default-fg-color)" stroke-width="5"/>
  <text x="165" y="46" style="fill: var(--md-default-fg-color)" font-size="12" text-anchor="middle">6.6 kV 母線</text>
  <line x1="70" y1="60" x2="70" y2="205" style="stroke: var(--md-default-fg-color)" stroke-width="2"/>
  <circle cx="70" cy="110" r="11" style="stroke: var(--md-default-fg-color); fill: none" stroke-width="2"/>
  <text x="70" y="250" style="fill: var(--md-default-fg-color)" font-size="12" text-anchor="middle" font-weight="bold">A 回線</text>
  <line x1="165" y1="60" x2="165" y2="230" style="stroke: var(--md-default-fg-color)" stroke-width="2"/>
  <circle cx="165" cy="110" r="11" style="stroke: var(--md-default-fg-color); fill: none" stroke-width="2"/>
  <text x="165" y="250" style="fill: var(--md-default-fg-color)" font-size="12" text-anchor="middle" font-weight="bold">B 回線</text>
  <line x1="260" y1="60" x2="260" y2="230" style="stroke: var(--md-default-fg-color)" stroke-width="2"/>
  <circle cx="260" cy="110" r="11" style="stroke: var(--md-default-fg-color); fill: none" stroke-width="2"/>
  <text x="260" y="250" style="fill: var(--md-default-fg-color)" font-size="12" text-anchor="middle" font-weight="bold">C 回線</text>
  <text x="84" y="106" style="fill: var(--md-default-fg-color--light)" font-size="11">ZCT</text>
  <polygon points="70,205 60,217 70,213 64,229 80,211 70,215 76,203" style="fill: var(--ei-fig-danger)"/>
  <text x="82" y="222" style="fill: var(--ei-fig-danger)" font-size="12" font-weight="bold">地絡</text>
  <line x1="181" y1="200" x2="181" y2="135" style="stroke: var(--md-default-fg-color)" stroke-width="2"/>
  <polygon points="181.0,135.0 184.5,142.2 177.5,142.2" style="fill: var(--md-default-fg-color)"/>
  <line x1="276" y1="200" x2="276" y2="135" style="stroke: var(--md-default-fg-color)" stroke-width="2"/>
  <polygon points="276.0,135.0 279.5,142.2 272.5,142.2" style="fill: var(--md-default-fg-color)"/>
  <line x1="54" y1="135" x2="54" y2="195" style="stroke: var(--ei-fig-danger)" stroke-width="3"/>
  <polygon points="54.0,195.0 50.5,187.8 57.5,187.8" style="fill: var(--ei-fig-danger)"/>
  <text x="196" y="182" style="fill: var(--md-default-fg-color)" font-size="11" text-anchor="start">回線→母線</text>
  <text x="8" y="168" style="fill: var(--ei-fig-danger)" font-size="11">B＋C</text>
  <text x="8" y="182" style="fill: var(--ei-fig-danger)" font-size="11">の和</text>
  <text x="10" y="280" style="fill: var(--ei-fig-danger)" font-size="12">A（事故回線）: 母線→事故点へ流れる</text>
  <text x="10" y="296" style="fill: var(--md-default-fg-color)" font-size="12">B・C（健全回線）: 回線→母線へ、逆向きに流れる</text>
  <text x="10" y="324" style="fill: var(--md-default-fg-color--light)" font-size="12">GR：大きさだけを見る → 健全回線でも</text>
  <text x="10" y="340" style="fill: var(--md-default-fg-color--light)" font-size="12">　　自回線のケーブルが長く対地静電容量が</text>
  <text x="10" y="356" style="fill: var(--md-default-fg-color--light)" font-size="12">　　大きいと動作しうる</text>
  <text x="10" y="376" style="fill: var(--md-default-fg-color)" font-size="12" font-weight="bold">DGR：零相電圧と比べて向きを見る</text>
  <text x="10" y="392" style="fill: var(--md-default-fg-color)" font-size="12" font-weight="bold">　　→ 事故回線だけが動作する</text>
</svg>
<figcaption>地絡のとき、事故回線と健全回線では零相電流の向きが逆になる。電源側から流れ込む分（高圧受電なら電力会社の配電線の対地静電容量、母線の接地形計器用変圧器など）は省略している。実際の A 回線には、B＋C にこの分がベクトルで加わって流れる。</figcaption>
</figure>


!!! tip "化学プラントでの選定"
    複数の 6.6kV フィーダーが同一母線から出ている場合は DGR を採用し、
    他回線地絡による不必要停電を防止する。

---

## デジタル継電器の設定画面の見方

主要メーカーのデジタル継電器で確認する主要パラメータ。

| パラメータ | 三菱（MELPRO-D） | 東芝（GRL） | オムロン |
|----------|--------------|---------|--------|
| 限時電流整定 | PICKUP | I₁ | IS |
| 瞬時電流整定 | INST | I₂ | Ih |
| 時限 | TIME | TL | T |
| 位相角（DGR） | θ | θ | θ |

設定変更後は必ず**設定値の記録**と**試験（注入試験）による動作確認**を実施する。

---

## CT 二次回路の開路禁止

!!! danger "CT 二次回路を開路すると危険"
    CT（変流器）は一次電流を強制的に二次側に流そうとする。
    二次回路を開路すると、一次電流がすべて二次コイルの磁化に使われ、
    **数 kV の高電圧が二次端子に発生する**。感電・機器破損の危険がある。

    CT の二次回路で作業する際のルール：
    1. CT 短絡（shorting）端子で二次回路を短絡してから作業する
    2. 作業完了後に短絡を外す
    3. 停電状態での作業が最も安全

---

## トリップ確認試験

定期点検時に継電器の動作を確認する試験。

試験の手順、電流の倍率、停電・検電・接地・CT 二次の短絡などの安全確認は、[保護リレー試験手順](../guidelines/protective-relay-test.md)に従います。

!!! note "無電圧試験（継電器単体試験）"
    VCB のトリップ回路を含めた一連の動作確認を「トリップ試験」と呼ぶ。
    継電器単体の特性確認だけでなく、トリップコイル・VCB 機構部も含めた総合確認が重要。

---

## 根拠と適用上の注意

- **過電流保護（OCR）の施設義務**: 電気設備に関する技術基準を定める省令（平成9年通商産業省令第52号）**第14条**。「電路の必要な箇所には、過電流による過熱焼損から電線及び電気機械器具を保護し、かつ、火災の発生を防止できるよう、過電流遮断器を施設しなければならない」。
- **高圧の過電流遮断器の性能**: 電技解釈 **第34条第1項**。短絡時に「施設する箇所を通過する短絡電流を遮断する能力」（第一号）と、動作に伴う**開閉状態の表示装置**（第二号。開閉状態を容易に確認できるものを除く）が要求されます。
- **地絡保護（GR/DGR）の施設義務**: 省令 **第15条**（地絡遮断器の施設その他の適切な措置）。高圧電路への具体的規定は電技解釈 **第36条第4項・36-1表**で、「他の者から供給を受ける受電点」の負荷側電路が施設対象です。ただし同表右欄に「他の者から供給を受ける電気を全てその受電点に属する受電場所において変成し、又は使用する場合」は施設不要とする除外があり、施設要否は構内の受電構成によって変わります。
- **照合日**: 上記条文は、省令＝e-Gov 法令検索の現行条文、解釈＝「電気設備の技術基準の解釈」（令和7年11月版）の原典 PDF で **2026-07-30 に逐語照合**しました。改正で番号・内容が変わり得るため、適用時は最新版を確認してください。
- **限界の明示**:
    - 本ページの整定値（限時＝定格の 1.2 倍、瞬時＝定格の 6〜10 倍、時限差 0.3 秒以上、時限階層の目安）は**いずれも法定値ではなく実務慣行値**です。高圧受電設備規程（JEAC 8011）に整定・協調の考え方が示されているとされますが、**原本未照合のため本ページでは節番号を記載しません**。適用時は自事業場の保安規程・上位系統（電力会社）との協議値を正としてください。
    - メーカー別のパラメータ名の表（MELPRO-D／GRL 等）は実務経験に基づく参考であり、**各社の最新マニュアルとは未照合**です。設定作業では必ず該当機種の取扱説明書を確認してください。
- **試験手順の一本化（2026-12-31 是正）**: 本ページにあった短い注入試験の手順を消し、[保護リレー試験手順](../guidelines/protective-relay-test.md)に一本化しました。消した手順には、施錠・検電・放電・接地と、CT 二次の短絡がありませんでした。整定値に近い電流を流して時限も確かめる書き方でしたが、反限時の継電器は、整定値に近い電流では動作時間がとても長くなります。標準反限時（SI・TMS = 1）の式で計算すると、整定値の 110 % で約 73 秒、200 % で約 10 秒です（式は[保護協調](coordination.md)）。

### 条文リンク（e-Gov 法令検索・2026-09-17 閲覧）

本節で引用した条文の所在です。e-Gov のリンクは現行条文で、2026-09-17 に e-Gov 法令 API（v1）で取得した本文と本節の引用内容が一致することを再確認しました。アンカー ID は e-Gov 法令 API の XML 階層（章・節・款）から算出し、実ページで要素の存在を確認しました。ただし e-Gov は読み込み直後に該当条まで自動でスクロールしないことがあります。その場合は画面左の目次または法令内検索で条番号へ移動してください。

- 電気設備に関する技術基準を定める省令（平成9年通商産業省令第52号）: [第14条](https://laws.e-gov.go.jp/law/409M50000400052#Mp-Ch_1-Se_3-Ss_2-At_14)・[第15条](https://laws.e-gov.go.jp/law/409M50000400052#Mp-Ch_1-Se_3-Ss_2-At_15)
- 電気設備の技術基準の解釈（令和7年11月20日改正）: [経済産業省 原典 PDF](https://www.meti.go.jp/policy/safety_security/industrial_safety/law/files/dengikaishaku.pdf) — 第34条・第36条。**2026-09-18 に同 PDF の該当条を直接照合**し、本ページの引用内容と一致することを確認しました（前回照合 2026-07-30。条番号の異同はありません）

---

## 関連ページ

- [遮断器・断路器](breaker.md) — VCB 動作・トリップ信号・インターロック
- [変圧器](transformer.md) — OCR・ブッフホルツ継電器の配置
- [保護協調](coordination.md) — 多段階保護・時限協調設定
- [保護リレー試験手順](../guidelines/protective-relay-test.md) — OCR/GR/DGR の動作試験・整定値確認を現場で行う実務手順
- [高圧カテゴリ](index.md) — より広い高圧知識へ
