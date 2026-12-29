---
title: "受変電設備概論"
description: "単線結線図の読み方・系統構成・主要機器の役割"
tags:
  - 高圧
  - 変圧器・受変電
audience:
  - 電気担当
last_verified: 2026-09-18
page_layout: figure
page_layout_labels:
  "化学プラントの典型的な受変電構成": 典型構成
  "単線結線図の読み方（記号と実物を並べて見る）": 単線結線図
  "電気事業法上の義務の帰属（設置者と主任技術者）": 義務の帰属
  "需要率・不等率・負荷率": 需要率など
page_layout_figure:
  id: fig-sld
  size: [360, 1106]
  table: kiki-ichiran
  regions:   # 表の「記号」: 単線結線図の中の範囲 [x, y, 幅, 高さ]（SVG の座標）
    PAS: [[42, 36, 54, 46]]
    ZCT: [[36, 88, 42, 37]]
    CH: [[50, 144, 130, 60]]
    VCT: [[8, 210, 113, 66]]
    DS: [[24, 294, 72, 38], [6, 377, 48, 42]]
    LA: [[10, 422, 46, 42]]
    VT: [[103, 440, 50, 42]]
    VCB: [[4, 548, 84, 46]]
    CT: [[4, 636, 74, 28]]
    OCR: [[100, 634, 47, 46]]
    LBS＋PF: [[18, 774, 72, 46], [150, 784, 58, 36], [268, 784, 58, 36]]
    SC: [[12, 876, 80, 34]]
    重なった 2 つの○: [[136, 833, 90, 46], [273, 833, 84, 46]]
    MCCB: [[88, 901, 118, 50], [246, 901, 76, 47]]
---

# 受変電設備概論

## 30秒まとめ

化学プラントの受変電設備は「特高受電→6.6kV母線→各変圧器（6.6kV/440V）→負荷」が典型構成。主任技術者の選任・保安規程の届出・技術基準適合維持の義務を負うのは**設置者（事業者）**であり、選任された電気主任技術者は保安の**監督**を行う（電気事業法第43条）。単線結線図を読めることが電気管理業務の基本スキル。

---

## 化学プラントの典型的な受変電構成

```mermaid
flowchart TD
    A[電力会社 66kV/77kV 特高系統] --> B[屋外特高変電所\n66kV または 77kV 受電]
    B --> C[特高変圧器\n66kV→6.6kV]
    C --> D[6.6kV メイン母線\n二重母線または単母線]
    D --> E[6.6kV フィーダー盤群]
    E --> F1[変圧器 Tr-1\n6.6kV/440V]
    E --> F2[変圧器 Tr-2\n6.6kV/440V]
    E --> F3[高圧モーター\n6.6kV直接]
    F1 --> G1[低圧 MCC\n440V 動力盤]
    F2 --> G2[低圧 MCC\n440V 動力盤]
```

!!! danger "一次側を切っても、二次側から充電されることがある（逆充電）"
    図は、電源が特高側の1か所だけの場合です。変圧器の二次側に**別の変圧器との連絡**、**自家発電設備**、**太陽光発電設備**などがつながっていると、一次側を切っても、二次側から電圧がかかることがあります。このとき変圧器は昇圧の向きに働き、**切ったはずの一次側に高い電圧が出ます**（Tr-1 なら 6.6kV、特高変圧器なら 66kV 級）。計器用変圧器（VT）の二次側に試験電圧をかけたときも、同じことが起きます。
    停電作業の前に、単線結線図で二次側につながる電源と連絡をすべて探します。変圧器の一次側と二次側の両方を**開放・施錠してから**、両側を検電し、短絡接地を付けます。手順の正典は [停電作業](../05-hozen/outage-work.md) です。

---

## 単線結線図の読み方（記号と実物を並べて見る） { #tansen-kessenzu }

単線結線図（Single Line Diagram）は、三相の電線を 1 本の線にまとめて描いた図です。この節の図では**上が電源、下が負荷**なので、上から順に読みます。自家発電設備・太陽光発電設備・他の変圧器との連絡がある図では、下側にも電源があります（前の節の「逆充電」）。

この節の図は、6.6 kV で受電する中小規模の設備の例です。図の番号と、右と下のスケッチの番号が対応します。前の節の化学プラントの例でも、特高変圧器より下の 6.6 kV の部分には、同じ記号の多くが出てきます。

!!! tip "3D で中を見て、操作を試す"
    [キュービクルの中を歩く（操作できる 3D 教材）](cubicle-3d/index.html) では、機器を押すと役割と見分け方が出て、単線結線図の同じ記号が光ります。停電・復電の順番と、事故のときにどれが開くかも試せます。

<figure id="fig-sld" style="scroll-margin-top: 4rem">
<svg viewBox="0 0 360 1106" width="360" height="1106" role="img" aria-labelledby="fig-sld-title" xmlns="http://www.w3.org/2000/svg">
  <title id="fig-sld-title">高圧受電設備の単線結線図の例。上から、地絡継電装置付きの柱上開閉器、高圧ケーブル、電力需給用計器用変成器、断路器、避雷器への分岐、計器用変圧器への分岐、真空遮断器、変流器と過電流継電器、6.6キロボルト母線の順に並ぶ。母線からは、直列リアクトル付きの進相コンデンサ、単相変圧器、三相変圧器へ、限流ヒューズ付き負荷開閉器を通して分かれ、変圧器の先に配線用遮断器がある。地絡継電器は柱上開閉器を、過電流継電器は真空遮断器を引き外す。各記号の番号に対応する機器の外観の略図を右と下に示す。</title>
  <g style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
  <polyline points="64,22 64,50"/>
  <rect x="34" y="34" width="64" height="92" stroke-dasharray="5 3"/>
  <path d="M64,76 L51,54"/>
  <circle cx="64" cy="53" r="3"/>
  <polyline points="64,76 64,150"/>
  <circle cx="64" cy="102" r="9"/>
  <polyline points="73,102 124,102"/>
  <rect x="124" y="90" width="40" height="24"/>
  <polyline points="142,97 142,102"/>
  <polyline points="137,102 147,102"/>
  <polyline points="139,105 145,105"/>
  <polyline points="141,108 143,108"/>
  <path d="M57,150 h14 l-7,10 z"/>
  <polyline points="64,160 64,188"/>
  <path d="M57,198 h14 l-7,-10 z"/>
  <polyline points="64,198 64,300"/>
  <rect x="34" y="214" width="62" height="58"/>
  <circle cx="58" cy="230" r="6.5"/>
  <circle cx="68" cy="230" r="6.5"/>
  <circle cx="64" cy="255" r="7"/>
  <polyline points="96,243 124,243"/>
  <rect x="124" y="231" width="34" height="24"/>
  <path d="M64,326 L51,304"/>
  <polyline points="58,300 70,300"/>
  <polyline points="64,326 64,562"/>
  <circle cx="64" cy="366" r="3" style="fill: var(--md-default-fg-color); stroke: none"/>
  <polyline points="64,366 24,366 24,384"/>
  <path d="M24,410 L11,388"/>
  <polyline points="18,384 30,384"/>
  <polyline points="24,410 24,447"/>
  <rect x="17" y="428" width="14" height="30"/>
  <path d="M20,441 L24,450 L28,441 z" style="fill: var(--md-default-fg-color); stroke: none"/>
  <polyline points="24,458 24,474"/>
  <polyline points="15,474 33,474"/>
  <polyline points="18,478 30,478"/>
  <polyline points="21,482 27,482"/>
  <circle cx="64" cy="470" r="3" style="fill: var(--md-default-fg-color); stroke: none"/>
  <polyline points="64,470 109,470"/>
  <rect x="80" y="466" width="18" height="8"/>
  <circle cx="116" cy="470" r="7"/>
  <circle cx="126" cy="470" r="7"/>
  <polyline points="133,470 150,470"/>
  <circle cx="160" cy="470" r="10"/>
  <path d="M64,588 L51,566"/>
  <path d="M59,557 l10,10 M69,557 l-10,10"/>
  <polyline points="64,588 64,770"/>
  <circle cx="64" cy="650" r="9"/>
  <polyline points="73,650 104,650"/>
  <rect x="104" y="638" width="40" height="24"/>
  <polyline points="144,650 158,650"/>
  <circle cx="168" cy="650" r="10"/>
  <line x1="26" y1="770" x2="334" y2="770" stroke-width="4"/>
  <polyline points="52,770 52,790"/>
  <path d="M52,816 L39,794"/>
  <circle cx="52" cy="793" r="3"/>
  <rect x="42.3" y="798" width="6.4" height="14" transform="rotate(-30.6 45.5 805)"/>
  <polyline points="170,770 170,790"/>
  <path d="M170,816 L157,794"/>
  <circle cx="170" cy="793" r="3"/>
  <rect x="160.3" y="798" width="6.4" height="14" transform="rotate(-30.6 163.5 805)"/>
  <polyline points="288,770 288,790"/>
  <path d="M288,816 L275,794"/>
  <circle cx="288" cy="793" r="3"/>
  <rect x="278.3" y="798" width="6.4" height="14" transform="rotate(-30.6 281.5 805)"/>
  <path d="M52,816 V848 H42 A10 10 0 1 1 52,858 V880"/>
  <rect x="39" y="880" width="26" height="26"/>
  <polyline points="52,880 52,890"/>
  <polyline points="44,890 60,890"/>
  <polyline points="44,896 60,896"/>
  <polyline points="52,896 52,901"/>
  <polyline points="170,816 170,838"/>
  <circle cx="170" cy="849" r="11"/>
  <circle cx="170" cy="864" r="11"/>
  <polyline points="170,875 170,896"/>
  <polyline points="288,816 288,838"/>
  <circle cx="288" cy="849" r="11"/>
  <circle cx="288" cy="864" r="11"/>
  <polyline points="288,875 288,896"/>
  <path d="M288,848 v5 M288,848 l-4,-4 M288,848 l4,-4"/>
  <path d="M288,861 l5,8 h-10 z"/>
  <polyline points="136,896 204,896"/>
  <circle cx="170" cy="896" r="3" style="fill: var(--md-default-fg-color); stroke: none"/>
  <polyline points="144,896 144,910"/>
  <path d="M144,936 L131,914"/>
  <path d="M139,905 l10,10 M149,905 l-10,10"/>
  <polyline points="144,936 144,946"/>
  <polyline points="170,896 170,910"/>
  <path d="M170,936 L157,914"/>
  <path d="M165,905 l10,10 M175,905 l-10,10"/>
  <polyline points="170,936 170,946"/>
  <polyline points="196,896 196,910"/>
  <path d="M196,936 L183,914"/>
  <path d="M191,905 l10,10 M201,905 l-10,10"/>
  <polyline points="196,936 196,946"/>
  <polyline points="254,896 322,896"/>
  <circle cx="288" cy="896" r="3" style="fill: var(--md-default-fg-color); stroke: none"/>
  <polyline points="262,896 262,910"/>
  <path d="M262,936 L249,914"/>
  <path d="M257,905 l10,10 M267,905 l-10,10"/>
  <polyline points="262,936 262,946"/>
  <polyline points="288,896 288,910"/>
  <path d="M288,936 L275,914"/>
  <path d="M283,905 l10,10 M293,905 l-10,10"/>
  <polyline points="288,936 288,946"/>
  <polyline points="314,896 314,910"/>
  <path d="M314,936 L301,914"/>
  <path d="M309,905 l10,10 M319,905 l-10,10"/>
  <polyline points="314,936 314,946"/>
  </g>
  <g style="fill: none; stroke: var(--ei-fig-danger)" stroke-width="2" stroke-dasharray="4 3">
  <polyline points="144,90 144,64 58,64"/>
  <polyline points="124,638 124,576 59,576"/>
  </g>
  <g transform="translate(199 39)" style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="0" y="3" width="62" height="5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <polyline points="16,8 16,20"/>
  <polyline points="46,8 46,20"/>
  <path d="M8,20 h46 l4,7 v17 h-54 v-17 z" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <path d="M17,30 h4 v8 h-4 z"/>
  <path d="M29,30 h4 v8 h-4 z"/>
  <path d="M41,30 h4 v8 h-4 z"/>
  <path d="M4,30 q-7,2 -5,14 M4,35 q-4,2 -3,13 M58,30 q7,2 5,14 M58,35 q4,2 3,13"/>
  <polyline points="22,44 22,52"/>
  <circle cx="22" cy="54" r="2.2"/>
  <polyline points="40,44 40,52"/>
  <circle cx="40" cy="54" r="2.2"/>
  </g>
  <g transform="translate(199 211)" style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="9" y="20" width="46" height="30" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <path d="M6,20 h52 v-4 h-52 z" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <path d="M11,16 l1.5,-9 h5 l1.5,9 z"/>
  <polyline points="15,7 15,2"/>
  <polyline points="11.5,12 18.5,12"/>
  <path d="M28,16 l1.5,-9 h5 l1.5,9 z"/>
  <polyline points="32,7 32,2"/>
  <polyline points="28.5,12 35.5,12"/>
  <path d="M45,16 l1.5,-9 h5 l1.5,9 z"/>
  <polyline points="49,7 49,2"/>
  <polyline points="45.5,12 52.5,12"/>
  <rect x="22" y="28" width="20" height="11"/>
  <polyline points="25,32 39,32"/>
  <polyline points="25,35.5 35,35.5"/>
  <polyline points="14,50 14,54"/>
  <polyline points="50,50 50,54"/>
  </g>
  <g transform="translate(199 293)" style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="3" y="46" width="58" height="6" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="3" y="2" width="58" height="5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <path d="M8,46 l1,-9 h6 l1,9 z" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <path d="M9,12 h6 v9 h-6 z" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <polyline points="12,37 4,16"/>
  <circle cx="12" cy="37" r="2" style="fill: var(--md-default-fg-color); stroke: none"/>
  <polyline points="12,12 12,7"/>
  <path d="M28,46 l1,-9 h6 l1,9 z" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <path d="M29,12 h6 v9 h-6 z" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <polyline points="32,37 24,16"/>
  <circle cx="32" cy="37" r="2" style="fill: var(--md-default-fg-color); stroke: none"/>
  <polyline points="32,12 32,7"/>
  <path d="M48,46 l1,-9 h6 l1,9 z" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <path d="M49,12 h6 v9 h-6 z" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <polyline points="52,37 44,16"/>
  <circle cx="52" cy="37" r="2" style="fill: var(--md-default-fg-color); stroke: none"/>
  <polyline points="52,12 52,7"/>
  </g>
  <g transform="translate(199 375)" style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="3" y="48" width="58" height="5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <polyline points="12,3 12,9"/>
  <ellipse cx="12" cy="12.0" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <ellipse cx="12" cy="19.5" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <ellipse cx="12" cy="27.0" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <ellipse cx="12" cy="34.5" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <ellipse cx="12" cy="42.0" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <path d="M8,45 h8 v3 h-8 z"/>
  <polyline points="32,3 32,9"/>
  <ellipse cx="32" cy="12.0" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <ellipse cx="32" cy="19.5" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <ellipse cx="32" cy="27.0" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <ellipse cx="32" cy="34.5" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <ellipse cx="32" cy="42.0" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <path d="M28,45 h8 v3 h-8 z"/>
  <polyline points="52,3 52,9"/>
  <ellipse cx="52" cy="12.0" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <ellipse cx="52" cy="19.5" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <ellipse cx="52" cy="27.0" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <ellipse cx="52" cy="34.5" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <ellipse cx="52" cy="42.0" rx="7.5" ry="3" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <path d="M48,45 h8 v3 h-8 z"/>
  </g>
  <g transform="translate(199 457)" style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="6" y="24" width="52" height="26" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <path d="M12,24 v-4 h40 v4" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="14" y="3" width="8" height="17"/>
  <rect x="14" y="3" width="8" height="3.5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="14" y="16.5" width="8" height="3.5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="42" y="3" width="8" height="17"/>
  <rect x="42" y="3" width="8" height="3.5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="42" y="16.5" width="8" height="3.5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="22" y="31" width="20" height="10"/>
  <polyline points="25,36 39,36"/>
  <circle cx="12" cy="45" r="1.6" style="fill: var(--md-default-fg-color); stroke: none"/>
  <circle cx="52" cy="45" r="1.6" style="fill: var(--md-default-fg-color); stroke: none"/>
  </g>
  <g transform="translate(199 539)" style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="5" y="4" width="54" height="48" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <rect x="11" y="10" width="18" height="12"/>
  <text x="20" y="19.5" font-size="9" text-anchor="middle" style="fill: var(--md-default-fg-color); stroke: none">切</text>
  <circle cx="41" cy="16" r="4.5"/>
  <circle cx="52" cy="16" r="3" style="fill: var(--md-default-fg-color); stroke: none"/>
  <polyline points="20,30 44,30"/>
  <rect x="27" y="26" width="10" height="20" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="43" y="38" width="11" height="8"/>
  </g>
  <g transform="translate(199 619)" style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
  <path d="M10,50 v-22 a22,22 0 0 1 44,0 v22 z" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <circle cx="32" cy="28" r="10"/>
  <path d="M0,25 h64 v6 h-64 z" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <circle cx="20" cy="46" r="1.8" style="fill: var(--md-default-fg-color); stroke: none"/>
  <circle cx="44" cy="46" r="1.8" style="fill: var(--md-default-fg-color); stroke: none"/>
  <polyline points="20,46 20,55"/>
  <polyline points="44,46 44,55"/>
  </g>
  <g transform="translate(199 699)" style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="6" y="2" width="52" height="52" style="fill: var(--md-default-fg-color)" fill-opacity="0.13" rx="3"/>
  <rect x="12" y="8" width="24" height="12"/>
  <polyline points="16,14 32,14"/>
  <circle cx="42" cy="11" r="1.8" style="fill: var(--md-default-fg-color); stroke: none"/>
  <circle cx="42" cy="18" r="1.8"/>
  <circle cx="49" cy="11" r="1.8" style="fill: var(--md-default-fg-color); stroke: none"/>
  <circle cx="49" cy="18" r="1.8"/>
  <circle cx="17" cy="32" r="5"/>
  <polyline points="17,32 20,28.5"/>
  <circle cx="32" cy="32" r="5"/>
  <polyline points="32,32 35,28.5"/>
  <circle cx="47" cy="32" r="5"/>
  <polyline points="47,32 50,28.5"/>
  <polyline points="12,45 52,45"/>
  <polyline points="12,49 40,49"/>
  </g>
  <g transform="translate(16 1006)" style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="3" y="3" width="58" height="6" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="3" y="46" width="58" height="6" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <polyline points="12,9 12,12"/>
  <polyline points="12,24 4,13"/>
  <circle cx="12" cy="24" r="1.8" style="fill: var(--md-default-fg-color); stroke: none"/>
  <rect x="8.5" y="27" width="7" height="16" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <rect x="8.5" y="27" width="7" height="3.5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="8.5" y="39.5" width="7" height="3.5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <polyline points="12,24 12,27"/>
  <polyline points="12,43 12,46"/>
  <polyline points="32,9 32,12"/>
  <polyline points="32,24 24,13"/>
  <circle cx="32" cy="24" r="1.8" style="fill: var(--md-default-fg-color); stroke: none"/>
  <rect x="28.5" y="27" width="7" height="16" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <rect x="28.5" y="27" width="7" height="3.5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="28.5" y="39.5" width="7" height="3.5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <polyline points="32,24 32,27"/>
  <polyline points="32,43 32,46"/>
  <polyline points="52,9 52,12"/>
  <polyline points="52,24 44,13"/>
  <circle cx="52" cy="24" r="1.8" style="fill: var(--md-default-fg-color); stroke: none"/>
  <rect x="48.5" y="27" width="7" height="16" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <rect x="48.5" y="27" width="7" height="3.5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="48.5" y="39.5" width="7" height="3.5" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <polyline points="52,24 52,27"/>
  <polyline points="52,43 52,46"/>
  </g>
  <g transform="translate(104 1006)" style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="8" y="20" width="48" height="33" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <path d="M14,20 l1.5,-10 h5 l1.5,10 z"/>
  <polyline points="18,10 18,4"/>
  <polyline points="14.5,15 21.5,15"/>
  <path d="M28,20 l1.5,-10 h5 l1.5,10 z"/>
  <polyline points="32,10 32,4"/>
  <polyline points="28.5,15 35.5,15"/>
  <path d="M42,20 l1.5,-10 h5 l1.5,10 z"/>
  <polyline points="46,10 46,4"/>
  <polyline points="42.5,15 49.5,15"/>
  <rect x="20" y="30" width="24" height="13"/>
  <polyline points="24,35 40,35"/>
  <polyline points="24,39 35,39"/>
  </g>
  <g transform="translate(192 1006)" style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="8" y="20" width="48" height="32" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <path d="M5,20 h54 v-4 h-54 z" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <polyline points="12,26 12,47"/>
  <polyline points="17,26 17,47"/>
  <polyline points="22,26 22,47"/>
  <polyline points="27,26 27,47"/>
  <polyline points="32,26 32,47"/>
  <polyline points="37,26 37,47"/>
  <polyline points="42,26 42,47"/>
  <polyline points="47,26 47,47"/>
  <polyline points="52,26 52,47"/>
  <path d="M12.5,16 l1.5,-8 h4 l1.5,8 z"/>
  <polyline points="16,8 16,3"/>
  <path d="M28.5,16 l1.5,-8 h4 l1.5,8 z"/>
  <polyline points="32,8 32,3"/>
  <path d="M44.5,16 l1.5,-8 h4 l1.5,8 z"/>
  <polyline points="48,8 48,3"/>
  <polyline points="12,52 12,55"/>
  <polyline points="52,52 52,55"/>
  </g>
  <g transform="translate(280 1006)" style="fill: none; stroke: var(--md-default-fg-color)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
  <rect x="12" y="3" width="40" height="50" style="fill: var(--md-default-fg-color)" fill-opacity="0.13"/>
  <rect x="12" y="3" width="40" height="9" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="12" y="44" width="40" height="9" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <rect x="24" y="18" width="16" height="20"/>
  <rect x="28" y="20" width="8" height="8" style="fill: var(--md-default-fg-color)" fill-opacity="0.38"/>
  <circle cx="19" cy="7.5" r="2"/>
  <circle cx="19" cy="48.5" r="2"/>
  <circle cx="32" cy="7.5" r="2"/>
  <circle cx="32" cy="48.5" r="2"/>
  <circle cx="45" cy="7.5" r="2"/>
  <circle cx="45" cy="48.5" r="2"/>
  </g>
  <text x="20" y="14" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">3φ3W 6.6 kV（配電線から）</text>
  <text x="70" y="48" font-size="11" text-anchor="start" style="fill: var(--md-default-fg-color)">PAS</text>
  <text x="37" y="122" font-size="10.5" text-anchor="start" style="fill: var(--md-default-fg-color)">ZCT</text>
  <text x="130" y="107" font-size="13" text-anchor="start" style="fill: var(--md-default-fg-color)">I</text>
  <text x="150" y="107" font-size="13" text-anchor="start" style="fill: var(--md-default-fg-color)">&gt;</text>
  <text x="144" y="128" font-size="12" text-anchor="middle" style="fill: var(--md-default-fg-color)">GR</text>
  <text x="80" y="178" font-size="11.5" text-anchor="start" style="fill: var(--md-default-fg-color)">CH・高圧ケーブル</text>
  <text x="141" y="248" font-size="12.5" text-anchor="middle" style="fill: var(--md-default-fg-color)">Wh</text>
  <text x="100" y="226" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">VCT</text>
  <text x="74" y="318" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">DS</text>
  <text x="34" y="402" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">DS</text>
  <text x="8" y="500" font-size="11.5" text-anchor="start" style="fill: var(--md-default-fg-color)">A 種接地</text>
  <text x="36" y="447" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">LA</text>
  <text x="160" y="474.5" font-size="12" text-anchor="middle" style="fill: var(--md-default-fg-color)">V</text>
  <text x="89" y="460" font-size="11.5" text-anchor="middle" style="fill: var(--md-default-fg-color)">PF</text>
  <text x="121" y="458" font-size="12" text-anchor="middle" style="fill: var(--md-default-fg-color)">VT</text>
  <text x="26" y="566" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">VCB</text>
  <text x="28" y="654" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">CT</text>
  <text x="124" y="654.5" font-size="13" text-anchor="middle" style="fill: var(--md-default-fg-color)">I &gt;</text>
  <text x="124" y="676" font-size="12" text-anchor="middle" style="fill: var(--md-default-fg-color)">OCR</text>
  <text x="168" y="654.5" font-size="12" text-anchor="middle" style="fill: var(--md-default-fg-color)">A</text>
  <text x="180" y="762" font-size="11.5" text-anchor="end" style="fill: var(--md-default-fg-color)">6.6 kV 母線</text>
  <text x="61" y="802" font-size="11.5" text-anchor="start" style="fill: var(--md-default-fg-color)">LBS</text>
  <text x="61" y="816" font-size="11.5" text-anchor="start" style="fill: var(--md-default-fg-color)">＋PF</text>
  <text x="179" y="802" font-size="11.5" text-anchor="start" style="fill: var(--md-default-fg-color)">LBS</text>
  <text x="179" y="816" font-size="11.5" text-anchor="start" style="fill: var(--md-default-fg-color)">＋PF</text>
  <text x="297" y="802" font-size="11.5" text-anchor="start" style="fill: var(--md-default-fg-color)">LBS</text>
  <text x="297" y="816" font-size="11.5" text-anchor="start" style="fill: var(--md-default-fg-color)">＋PF</text>
  <text x="68" y="852" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">SR</text>
  <text x="70" y="897" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">SC</text>
  <text x="187" y="853" font-size="11.5" text-anchor="start" style="fill: var(--md-default-fg-color)">変圧器</text>
  <text x="187" y="868" font-size="11.5" text-anchor="start" style="fill: var(--md-default-fg-color)">1φ3W</text>
  <text x="305" y="853" font-size="11.5" text-anchor="start" style="fill: var(--md-default-fg-color)">変圧器</text>
  <text x="305" y="868" font-size="11.5" text-anchor="start" style="fill: var(--md-default-fg-color)">3φ3W</text>
  <text x="170" y="962" font-size="11.5" text-anchor="middle" style="fill: var(--md-default-fg-color)">電灯・コンセント</text>
  <text x="288" y="962" font-size="11.5" text-anchor="middle" style="fill: var(--md-default-fg-color)">動力（電動機）</text>
  <text x="122" y="928" font-size="11.5" text-anchor="end" style="fill: var(--md-default-fg-color)">MCCB</text>
  <text x="152" y="68" font-size="11.5" text-anchor="start" style="fill: var(--ei-fig-danger)">引き</text>
  <text x="152" y="81" font-size="11.5" text-anchor="start" style="fill: var(--ei-fig-danger)">外し</text>
  <text x="68" y="612" font-size="11.5" text-anchor="start" style="fill: var(--ei-fig-danger)">引き外し</text>
  <circle cx="20" cy="44" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="20" y="48" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">1</text>
  <circle cx="20" cy="243" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="20" y="247" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">2</text>
  <circle cx="36" cy="313" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="36" y="317" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">3</text>
  <circle cx="10" cy="366" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="10" y="370" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">4</text>
  <circle cx="142" cy="452" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="142" y="456" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">5</text>
  <circle cx="16" cy="582" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="16" y="586" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">6</text>
  <circle cx="16" cy="650" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="16" y="654" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">7</text>
  <circle cx="154" cy="672" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="154" y="676" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">8</text>
  <circle cx="30" cy="786" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="30" y="790" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">9</text>
  <circle cx="24" cy="893" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="24" y="897" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">10</text>
  <circle cx="148" cy="857" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="148" y="861" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">11</text>
  <circle cx="102" cy="942" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="102" y="946" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">12</text>
  <circle cx="203" cy="28" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="203" y="32" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">1</text>
  <text x="215" y="32.5" font-size="12" text-anchor="start" font-weight="bold" style="fill: var(--md-default-fg-color)">高圧気中負荷開閉器</text>
  <text x="271" y="62" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">構内の地絡で</text>
  <text x="271" y="78" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">自動的に開く</text>
  <circle cx="203" cy="200" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="203" y="204" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">2</text>
  <text x="215" y="204.5" font-size="12" text-anchor="start" font-weight="bold" style="fill: var(--md-default-fg-color)">電力需給用計器用変成器</text>
  <text x="271" y="234" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">電力量計用に</text>
  <text x="271" y="250" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">小さくする</text>
  <circle cx="203" cy="282" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="203" y="286" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">3</text>
  <text x="215" y="286.5" font-size="12" text-anchor="start" font-weight="bold" style="fill: var(--md-default-fg-color)">断路器</text>
  <text x="271" y="316" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">点検のとき</text>
  <text x="271" y="332" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">切り離す</text>
  <circle cx="203" cy="364" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="203" y="368" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">4</text>
  <text x="215" y="368.5" font-size="12" text-anchor="start" font-weight="bold" style="fill: var(--md-default-fg-color)">避雷器</text>
  <text x="271" y="398" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">雷の電流を</text>
  <text x="271" y="414" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">大地へ逃がす</text>
  <circle cx="203" cy="446" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="203" y="450" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">5</text>
  <text x="215" y="450.5" font-size="12" text-anchor="start" font-weight="bold" style="fill: var(--md-default-fg-color)">計器用変圧器</text>
  <text x="271" y="480" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">高い電圧を</text>
  <text x="271" y="496" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">測れる電圧に</text>
  <circle cx="203" cy="528" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="203" y="532" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">6</text>
  <text x="215" y="532.5" font-size="12" text-anchor="start" font-weight="bold" style="fill: var(--md-default-fg-color)">真空遮断器</text>
  <text x="271" y="562" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">短絡電流も</text>
  <text x="271" y="578" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">切れる</text>
  <circle cx="203" cy="608" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="203" y="612" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">7</text>
  <text x="215" y="612.5" font-size="12" text-anchor="start" font-weight="bold" style="fill: var(--md-default-fg-color)">変流器</text>
  <text x="271" y="642" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">大きな電流を</text>
  <text x="271" y="658" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">小さくする</text>
  <circle cx="203" cy="688" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="203" y="692" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">8</text>
  <text x="215" y="692.5" font-size="12" text-anchor="start" font-weight="bold" style="fill: var(--md-default-fg-color)">過電流継電器</text>
  <text x="271" y="722" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">電流を見張り</text>
  <text x="271" y="738" font-size="12" text-anchor="start" style="fill: var(--md-default-fg-color)">VCB へ指令</text>
  <circle cx="48" cy="992" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="48" y="996" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">9</text>
  <text x="48" y="1080" font-size="12" text-anchor="middle" font-weight="bold" style="fill: var(--md-default-fg-color)">負荷開閉器</text>
  <text x="48" y="1096" font-size="11.5" text-anchor="middle" style="fill: var(--md-default-fg-color)">PF で短絡保護</text>
  <circle cx="136" cy="992" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="136" y="996" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">10</text>
  <text x="136" y="1080" font-size="12" text-anchor="middle" font-weight="bold" style="fill: var(--md-default-fg-color)">コンデンサ</text>
  <text x="136" y="1096" font-size="11.5" text-anchor="middle" style="fill: var(--md-default-fg-color)">力率を改善</text>
  <circle cx="224" cy="992" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="224" y="996" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">11</text>
  <text x="224" y="1080" font-size="12" text-anchor="middle" font-weight="bold" style="fill: var(--md-default-fg-color)">変圧器</text>
  <text x="224" y="1096" font-size="11.5" text-anchor="middle" style="fill: var(--md-default-fg-color)">使う電圧へ</text>
  <circle cx="312" cy="992" r="8.5" style="fill: var(--md-default-fg-color)"/><text x="312" y="996" font-size="11.5" font-weight="bold" text-anchor="middle" style="fill: var(--md-default-bg-color)">12</text>
  <text x="312" y="1080" font-size="12" text-anchor="middle" font-weight="bold" style="fill: var(--md-default-fg-color)">配線用遮断器</text>
  <text x="312" y="1096" font-size="11.5" text-anchor="middle" style="fill: var(--md-default-fg-color)">低圧側を保護</text>
</svg>
<figcaption>6.6 kV 受電の単線結線図の例（説明用の作図）。赤い破線は、継電器から開閉器・遮断器への引き外し（トリップ）の指令。電圧計・電流計の切換スイッチ、制御電源、機器の台数、接地（避雷器を除く）は省略している。開閉器と遮断器は、開いた状態で描いている。スケッチは形の特徴だけを描いた略図で、実物の形は機種で異なる。</figcaption>
</figure>

### 開閉器は「接点の印」で見分ける { #setten-no-shirushi }

DS・LBS・VCB は、どれも「斜めの線で描いた接点」です。違いは、上側の接点に付く印です。この印から、**どこまでの電流を切れるか**が分かります。負荷開閉器は、○ の上に横棒が付く描き方もあります。**○ があれば負荷開閉器**、横棒だけなら断路器と読みます。

| 接点の印 | 機器 | 負荷電流 | 短絡電流 |
|---|---|---|---|
| 横棒 | 断路器（DS） | 切れない | 切れない |
| ○ | 負荷開閉器（PAS・LBS） | 切れる | 切れない（LBS＋PF は、PF が受け持つ） |
| × | 遮断器（VCB・MCCB） | 切れる | 切れる（定格の遮断容量まで） |

!!! danger "断路器で負荷電流を切らない。断路器を開いても、電源側は生きている"
    VCB を開き、**開いたことを確認してから**断路器を開きます（操作順序の正典は [遮断器・断路器](breaker.md)）。
    この図では、VCB と断路器を開いても、**断路器の電源側・VCT・高圧ケーブル・PAS は充電されたまま**です。PAS を開いても、PAS の電源側は充電されています。作業の前の検電・短絡接地を含む手順の正典は [停電作業](../05-hozen/outage-work.md) です。

### 機器の一覧 { #kiki-ichiran }

| 番号 | 記号 | 機器名 | 役割 |
|---|---|---|---|
| 1 | PAS（○の接点） | 高圧気中負荷開閉器（柱上） | 構内の入口の開閉器。地絡継電装置（GR）付きは、ZCT より負荷側の地絡で自動的に開く |
| 1 | ZCT（電路を囲む○） | 零相変流器 | 地絡電流（零相電流）を検出して GR に渡す |
| – | CH（三角） | ケーブルヘッド | 高圧ケーブルの端末 |
| 2 | VCT（四角の中に VT と CT） | 電力需給用計器用変成器 | 電圧と電流を小さくして、取引用の電力量計（Wh）に渡す |
| 3 | DS（横棒の接点） | 断路器 | 停電確認後の電路の切り離し（電流の遮断は不可） |
| 4 | LA（四角の中に矢印） | 避雷器 | 雷サージ・開閉サージを大地へ逃がす。接地の種類と条文は [雷サージ対策](../03-keiso/lightning-surge.md) |
| 5 | VT（重なった 2 つの○） | 計器用変圧器（旧称 PT） | 高電圧を 110 V 等に変換して計測・保護に使う。**二次側を短絡しない**（過大な電流で焼損する） |
| 6 | VCB（×の接点） | 真空遮断器 | 高圧回路の開閉と、短絡電流の遮断 |
| 7 | CT（電路を囲む○） | 変流器 | 大電流を 5 A 等に変換して計測・保護に使う。**通電中に二次側を開路しない**（理由は [保護継電器](relay.md)） |
| 8 | OCR（四角の中に I ＞） | 過電流継電器 | CT からの電流が整定値を超えると、VCB に引き外しを指令する |
| 9 | LBS＋PF（○の接点にヒューズ） | 限流ヒューズ付き高圧交流負荷開閉器 | 負荷電流の開閉は LBS、短絡電流の遮断は PF（限流ヒューズ） |
| 10 | SC（四角の中に平行な 2 本線） | 進相コンデンサ | 力率の改善。直列リアクトル（SR）と組で使う（[力率改善](power-factor.md)） |
| 11 | 重なった 2 つの○（電路の途中） | 変圧器（T・TR） | 6.6 kV を、使う電圧に下げる |
| 12 | MCCB（×の接点） | 配線用遮断器 | 低圧回路の過負荷・短絡の保護 |

### 事故のときに、どれが切るか { #jiko-dore-ga-kiru }

図を「検出 → 判断 → 切る」の組で読むと、機器の並びの理由が分かります。

| 事故 | 検出 | 判断 | 切る機器 |
|---|---|---|---|
| ZCT より負荷側の、高圧の地絡（短絡を伴わないもの） | ZCT | GR | PAS |
| CT より下の高圧母線の短絡 | CT | OCR | VCB |
| 変圧器・コンデンサの回路の、PF より負荷側の高圧の短絡 | PF 自身 | PF 自身 | PF（溶断） |
| VT の回路の、PF より VT 側の短絡 | VT の PF 自身 | VT の PF 自身 | VT の PF（溶断） |
| MCCB より下の低圧側の短絡・過負荷 | MCCB 自身 | MCCB 自身 | MCCB |

- 変圧器・コンデンサの回路の短絡では、PF が VCB より先に切れるように選びます。こうすると、停電が事故の回路だけで済みます。停電の範囲を小さくする考え方は [保護協調](coordination.md) にあります。
- PF は短絡の保護用で、過負荷や小さい過電流は確実には切れません。変圧器の低圧側から MCCB までの短絡も、高圧側の電流が小さくなるため、PF が切れるまで時間がかかることがあります。また、1 相の PF だけが切れると欠相になるため、溶断と連動して LBS を開く方式（ストライカ引き外し）があります。
- 構内の高圧ケーブルが長いと、構外の地絡でも GR が動作することがあります。このときは、方向を見分ける DGR を使います（[保護継電器](relay.md)）。
- PAS は短絡電流を切れません。このため、過電流を検出している間は開かず、配電線が停電してから開く方式（SOG 方式）が使われます。
- **PAS から CT までの主回路の短絡は、構内の OCR と VCB では切れません。** この図の CT は VCB の負荷側にあるので、VCB と CT の間の短絡でも、事故電流が CT を通らず、OCR が動きません。配電線側の遮断器が切るので、**同じ配電線の他の需要家も停電します**。停電中に SOG 方式の PAS が開けば、事故点が切り離され、配電線は送電を再開できます。

!!! tip "他の図面や資料を読むときに迷いやすい言葉"
    - **断路器と遮断器**: 読みが似ていますが、短絡電流まで切れるのは遮断器だけです。
    - **計器用変圧器（VT）と計器用変成器**: 計器用変成器は、VT と CT をまとめた呼び名です。VT だけを指す言葉ではありません。
    - **kV と kW**: 受電電圧の「6.6」の単位は kV です。kW は電力の単位です。

---

## 責任分界点

電力会社の設備と自家設備の境界。高圧受電では**構内第1柱の区分開閉器（PAS・UGS 等）の電源側接続点**とすることが多いが、実際の位置は電力会社との契約（供給約款・協議）で個別に定まるため、自社の受電契約書・単線結線図で確認する。

| 分界点より電源側 | 分界点より負荷側 |
|--------------|--------------|
| 電力会社の責任 | 自家設備の責任（電気主任技術者の管轄） |
| 電力会社が保守 | 自社が保守 |

---

## 電気事業法上の義務の帰属（設置者と主任技術者） { #duty-holder }

義務の多くは**設置者（事業者）**に課されており、電気主任技術者に課されるのは保安の**監督**の職務である。この帰属の区別は実務でも試験でも混同しやすい。

| 義務・職務 | 誰の義務か | 内容 |
|-----------|----------|------|
| 主任技術者の選任 | **設置者** | 事業用電気工作物を設置する者は、保安の監督をさせるため主任技術者免状の交付を受けている者のうちから主任技術者を選任しなければならない（第43条第1項）。選任・解任は遅滞なく届出（同条第3項）。高圧受電の自家用電気工作物は規模によらず選任が必要（500kW・2000kWは許可主任技術者や保安管理業務の外部委託といった別制度の区分であり、選任義務の有無を分ける閾値ではない） |
| 保安規程の制定・届出 | **設置者** | 工事・維持・運用に関する保安を確保するため保安規程を定め、使用開始前に主務大臣へ届出（第42条第1項）。変更時も遅滞なく届出（同条第2項）。設置者と従業者には遵守義務（同条第4項） |
| 技術基準適合維持 | **設置者** | 事業用電気工作物を主務省令で定める技術基準（電技）に適合するように維持する義務（第39条第1項） |
| 保安の監督 | **主任技術者** | 工事・維持・運用に関する保安の監督の職務を誠実に行う（第43条第4項）。工事・維持・運用に従事する者は、主任技術者の保安のための指示に従う義務（同条第5項） |
| 事故報告 | **設置者** | 感電等による死傷（死亡または入院）・電気火災・供給支障等の事故は、原則として電気工作物の設置の場所を管轄する**産業保安監督部長**へ報告（電気関係報告規則第3条）。対象事故の区分・速報と報告書の期限は [電気事故対応と報告](../09-hoantokei/jiko-taiou.md) が正典 |

---

## 需要率・不等率・負荷率 { #juyoritsu-futouritsu }

変圧器容量を選定・評価するときに使う指標。

| 指標 | 定義 | 用途 |
|------|------|------|
| 需要率 | 最大需要電力 / 設備容量の合計 | 設備合計から実際の最大需要を推定 |
| 不等率 | 各負荷の最大需要の合計 / 合計の最大需要 | 個別ピークが同時に来ないことを考慮（≥1.0） |
| 負荷率 | 平均需要電力 / 最大需要電力 | 設備の利用効率を示す |

### イメージ：社員食堂の席数と同じ { #shokudo-image }

!!! tip "1000人の工場に、食堂の席は何席いるか"
    1000席あれば絶対に足りるが、そんなに要らない。席を減らせる理由が2つ、順番に効く。

    - **部署ごとに見ても、全員は来ない**：製造部400人のうち食堂に来るのは多くて280人、事務部350人のうち245人、研究部250人のうち175人。どの部署も所属人数の 0.7 倍で、足すと700人。この 0.7 が**需要率**。
    - **部署ごとのピーク時刻がばらける**：事務は11:00、製造は11:30、研究は12:30が混雑のピーク。700人は**別々の時刻の最大人数を足した数**である。実際に一番混む11:30に部屋にいるのは、製造280人＋事務210人＋研究93人＝583人にとどまる。この 700 ÷ 583 ≒ 1.2 が**不等率**。

    人数が負荷の大きさ、席数が供給設備の大きさに対応する。2段階で削った583人ぶんに将来の増員を上乗せするのが容量選定の考え方だが、比喩の対応はここまで。実際の変圧器容量は 583 kW をさらに力率で割って kVA に直す（後述）。

### 計算例 { #keisan-rei }

設備容量合計：1000 kW、**各系統に共通の需要率**：0.7、不等率：1.2 の場合

```text
各系統の最大需要の合計 = 1000 kW × 0.7 = 700 kW
合成最大需要電力       =  700 kW ÷ 1.2 = 583 kW（583.3 の丸め）
```

内訳を A・B・C の3系統（設備容量 400 / 350 / 250 kW）に分けると、各系統の最大需要は 280 / 245 / 175 kW で、いずれも設備容量の 0.7 倍。単純に足せば 700 kW になる。しかしピーク時刻が 14時 / 10時 / 16時 とずれているため、3系統を積み上げた曲線の最大は 14時の 583 kW にとどまる。この 700 ÷ 583 ≒ 1.20 が不等率である。

!!! warning "0.7 は「各系統の」需要率であって、設備全体の需要率ではない"
    設備全体で見た需要率（合わせた需要率）は、定義どおり **合成最大需要電力 ÷ 設備容量合計 = 583 ÷ 1000 = 0.583** になる。
    設備容量合計に掛ける 0.7 と、設備全体の需要率 0.583 は別物である。設備容量合計にまとめて 0.7 を掛けられるのは、0.7 が各系統の需要率を**設備容量で加重平均した値**になっているときで、この例は3系統ともちょうど 0.7 だからそうなっている。系統ごとに需要率が違う場合は、加重平均が使えると確認できない限り系統別に掛けてから足す。

<figure id="fig-diversity" style="scroll-margin-top: 4rem">
<svg viewBox="0 0 640 340" width="640" height="340" role="img"
     aria-labelledby="fig-diversity-factor-title" xmlns="http://www.w3.org/2000/svg">
  <title id="fig-diversity-factor-title">A・B・C 3系統の需要曲線を積み上げた図。各系統の最大需要は A が14時に280キロワット、B が10時に245キロワット、C が16時に175キロワットで、単純に足すと700キロワットになる。しかしピーク時刻がずれているため、3系統を積み上げた合成曲線の最大は14時の583キロワットにとどまり、700キロワットの破線には届かない。この700対583の比が不等率1.2である。</title>
  <!-- 軸 -->
  <g style="stroke: var(--md-default-fg-color); fill: none" stroke-width="1.4">
    <line x1="90" y1="50" x2="90" y2="280"/>
    <line x1="90" y1="280" x2="590" y2="280"/>
  </g>
  <!-- 目盛 -->
  <g style="stroke: var(--md-default-fg-color--light); fill: none" stroke-width="1">
    <line x1="86" y1="220" x2="90" y2="220"/>
    <line x1="86" y1="160" x2="90" y2="160"/>
    <line x1="86" y1="100" x2="90" y2="100"/>
  </g>
  <!-- 積み上げ帯（濃さで系統を区別・下から A / B / C） -->
  <g style="fill: var(--md-default-fg-color); stroke: none">
    <path d="M90,280 L90,244 L188,226 L286,208 L384,196 L482,214 L580,238 L580,280 Z" fill-opacity="0.30"/>
    <path d="M90,244 L188,226 L286,208 L384,196 L482,214 L580,238 L580,208 L482,169 L384,133 L286,145 L188,152.5 L90,184 Z" fill-opacity="0.17"/>
    <path d="M90,184 L188,152.5 L286,145 L384,133 L482,169 L580,208 L580,163 L482,116.5 L384,105.1 L286,118 L188,131.5 L90,166 Z" fill-opacity="0.07"/>
  </g>
  <!-- 系統の境界 -->
  <g style="stroke: var(--md-default-fg-color--light); fill: none" stroke-width="1.2">
    <polyline points="90,244 188,226 286,208 384,196 482,214 580,238"/>
    <polyline points="90,184 188,152.5 286,145 384,133 482,169 580,208"/>
  </g>
  <!-- 各系統が最も厚くなる時刻（＝その系統のピーク） -->
  <g style="stroke: var(--md-default-fg-color--light); fill: none" stroke-width="1">
    <line x1="384" y1="280" x2="384" y2="196"/>
    <line x1="188" y1="226" x2="188" y2="152.5"/>
    <line x1="482" y1="169" x2="482" y2="116.5"/>
  </g>
  <!-- 700 kW（各ピークの単純合計） -->
  <g style="stroke: var(--md-default-fg-color--light); fill: none" stroke-width="1.4" stroke-dasharray="6 4">
    <line x1="90" y1="70" x2="590" y2="70"/>
  </g>
  <!-- 合成最大の時刻における 700 kW との差＝不等率で割って減る分 -->
  <g style="stroke: var(--md-default-fg-color); fill: none" stroke-width="1.2">
    <line x1="384" y1="75" x2="384" y2="100"/>
    <line x1="379" y1="75" x2="389" y2="75"/>
    <line x1="379" y1="100" x2="389" y2="100"/>
  </g>
  <!-- 合成需要曲線とその最大点 -->
  <polyline points="90,166 188,131.5 286,118 384,105.1 482,116.5 580,163"
            style="stroke: var(--md-default-fg-color); fill: none"
            stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="384" cy="105.1" r="5" style="fill: var(--md-default-fg-color); stroke: none"/>
  <!-- 文字 -->
  <g style="fill: var(--md-default-fg-color)" font-size="12">
    <text x="82" y="284" text-anchor="end">0</text>
    <text x="82" y="224" text-anchor="end">200</text>
    <text x="82" y="164" text-anchor="end">400</text>
    <text x="82" y="104" text-anchor="end">600</text>
    <text x="90" y="300" text-anchor="middle">8</text>
    <text x="188" y="300" text-anchor="middle">10</text>
    <text x="286" y="300" text-anchor="middle">12</text>
    <text x="384" y="300" text-anchor="middle">14</text>
    <text x="482" y="300" text-anchor="middle">16</text>
    <text x="580" y="300" text-anchor="middle">18</text>
    <text x="340" y="320" text-anchor="middle">時刻（時）</text>
    <text x="26" y="170" text-anchor="middle" transform="rotate(-90 26 170)">需要電力（kW）</text>
    <text x="96" y="64" text-anchor="start">700 kW ＝ 各系統ピークの単純合計（この高さには届かない）</text>
    <text x="376" y="100" text-anchor="end">合成最大 583 kW（14時）</text>
    <text x="394" y="92" text-anchor="start">÷ 1.2 で減る分（約 117 kW）</text>
    <text x="378" y="242" text-anchor="end">A 280 kW</text>
    <text x="182" y="194" text-anchor="end">B 245 kW</text>
    <text x="476" y="134" text-anchor="end">C 175 kW</text>
  </g>
</svg>
<figcaption>3系統を積み上げた需要曲線。細い縦線がその系統の最も厚い時刻（＝各系統のピーク）で、A は14時、B は10時、C は16時と横にずれている。ずれている分だけ合成曲線の頂点は下がり、各ピークを単純に足した 700 kW（破線）には届かず 583 kW にとどまる。数値は不等率 1.2 を説明するための作例。</figcaption>
</figure>

### 掛けるものと割るものがある理由 { #kakeru-waru }

- **需要率は「割合」**。設備容量のうち実際に使う分を取り出すので **掛ける**（1000 → 700 kW）。設備を定格容量以内で使う前提では 1 以下。
- **不等率は「同時には起きない分の割増し」**。700 kW は各系統の最大需要を発生時刻を無視して足した値で、実際に同時発生する 583 kW より 1.2 倍大きい。同時発生ベースに戻すので **割る**（700 → 583 kW）。合計の最大 ≦ 各最大の合計 なので、つねに 1 以上。

不等率が 1.0 のときは全系統のピークが同じ瞬間に揃った最悪ケースで、割っても減らない。**ピークがばらけているほど不等率は大きくなり、変圧器を小さくできる**。

!!! warning "×÷ は率の性質ではなく「どちら向きに変形するか」で決まる"
    上の「需要率は掛ける・不等率は割る」は、**設備容量 → 合成最大需要電力**の向きに限った話である。逆向きに解くなら両方ひっくり返る。

    | 求めるもの | 与えられるもの | 演算 |
    |---|---|---|
    | 最大需要電力 | 設備容量・需要率 | 設備容量 **×** 需要率 |
    | **設備容量** | **最大需要電力・需要率** | 最大需要電力 **÷** 需要率 |
    | 合成最大需要電力 | 各最大の合計・不等率 | 各最大の合計 **÷** 不等率 |
    | **各最大の合計** | **合成最大需要電力・不等率** | 合成最大 **×** 不等率 |

    「需要率は掛けるもの」と丸暗記すると逆向きの設問で落とす。**問題文がどちらを与えてどちらを問うているかを先に確認する**のが唯一の防ぎ方。

!!! note "取り違え防止：分子と分母をセットで覚える"
    - 需要率 ＝ 最大需要電力 ÷ **設備容量**
    - 不等率 ＝ **各系統の最大需要の合計** ÷ 合成最大需要電力
    - 負荷率 ＝ **平均**需要電力 ÷ 最大需要電力

    不等率と負荷率はどちらも分母に最大需要電力が現れるため、**分母の名前だけでは見分けられない**。分子が「各最大の合計」なら不等率、「平均」なら負荷率と判別する。
    方向を思い出す目安としては、需要率が「設備の天井に対してどこまで使うか」という縦方向の比、不等率が「ピーク時刻のずれから生まれる」横方向の比。ただしこれは覚え方であって、不等率が時間差そのものを測る量というわけではない。

### 変圧器容量への換算 { #kva-kansan }

最大需要電力は kW だが、**変圧器の定格は皮相電力 kVA** である。合成最大需要電力を力率で割って kVA に換算し、そのうえで将来余裕（20〜30%）を見込んで容量を選定する。

```text
必要容量 = 583 kW ÷ 力率 0.9 ≈ 648 kVA
将来余裕 20% → 648 × 1.2 ≈ 778 kVA 以上の容量を選ぶ
```

使う力率は**合成最大需要が発生する時刻の総合力率**であって、個別機器の定格力率ではない。将来余裕 20〜30% は法令・規格の定めではなく設計上の仮定なので、増設計画がはっきりしている場合はその計画値を使う。

標準容量の系列と選定手順は [変圧器](transformer.md) を参照。デマンド監視による契約電力側の管理は [デマンド管理](../08-energy/demand-management.md) を参照。

## 根拠

### 本ページが正典の範囲

- 化学プラント受変電の典型構成・単線結線図の読み方・需要率／不等率／負荷率の定義と使い方（概論としての導入）。

### 一次照合済みの条項号（e-Gov 法令 API・2026-08-06 照合)

- **電気事業法第43条**（主任技術者）: 第1項＝設置者の選任義務、第2項＝免状非保有者の許可選任、第3項＝選任・解任の届出、第4項＝主任技術者の保安監督の誠実義務、第5項＝従事者の指示遵守義務。
- **電気事業法第42条**（保安規程）: 第1項＝設置者が定め使用開始前に主務大臣へ届出、第2項＝変更の届出、第4項＝設置者・従業者の遵守義務。
- **電気事業法第39条**（維持）: 第1項＝設置者の技術基準適合維持義務。
- **電気関係報告規則第3条**（事故報告）: 自家用電気工作物の設置者の報告先は原則「電気工作物の設置の場所を管轄する産業保安監督部長」。感電等による死傷は「死亡又は病院若しくは診療所に入院した場合に限る」。
- いずれも e-Gov 法令 API（電気事業法＝昭和39年法律第170号／電気関係報告規則＝昭和40年通商産業省令第54号）の現行条文 XML から該当条を抽出し逐語確認した。

### 一次計算で検算済み

- 計算例: 最大需要電力 = 設備容量合計 1000 kW × 需要率 0.7 ÷ 不等率 1.2 = 583.3 → 583 kW（2026-08-06 再計算一致）。不等率 ≥ 1.0 の向き（個別最大の合計 ≥ 合成最大）も定義と整合。
- 3系統の内訳と図（2026-08-10 追加・作例）: 設備容量 400 / 350 / 250 kW（合計 1000 kW）に需要率 0.7 を掛けると各系統の最大需要は 280 / 245 / 175 kW（合計 700 kW）。図に描いた 2時間刻みの需要値（A: 120/180/240/280/220/140、B: 200/245/210/210/150/100、C: 60/70/90/93/175/150 kW）を時刻ごとに合計すると 380/495/540/583/545/390 kW となり、合成最大は 14時の 583 kW。不等率 = 700 ÷ 583 = 1.2007 ≒ 1.20 で本文の設定値と一致する。各系統の需要率も 280/400 = 245/350 = 175/250 = 0.7 で整合。図の「÷ 1.2 で減る分」は 700 − 583 = 117 kW（不等率を厳密に 1.2 とすれば 700 − 583.33 = 116.7）。
- 需要率の適用対象（2026-08-10 明記）: 0.7 は各系統の需要率であり、設備全体の需要率（合わせた需要率）は定義どおり 583 ÷ 1000 = 0.583。両者を同一視すると合わせた需要率を問われたときに誤答するため、本文に警告ブロックを置いた。設備容量合計にまとめて 0.7 を掛けられる条件は「各系統の需要率が等しいこと」ではなく「0.7 が設備容量による加重平均であること」（反例: 設備 500/500 kW・需要率 0.6/0.8 は不揃いだが 500×0.6 + 500×0.8 = 700 = 1000×0.7 で一致する）。
- 食堂の比喩の内訳（2026-08-10・作例）: 各部署 400/350/250人 × 0.7 = 280/245/175人（合計700人）、合成最大時刻の内訳 280+210+93 = 583人 は図の14時の列（A 280 / B 210 / C 93 kW）と同じ値を使っており、電気側の数値と矛盾しない。比喩が対応するのは kW までで、kVA 換算（力率）は比喩の外だと本文に明記した。
- kVA 換算（2026-08-10 追加）: 583 kW ÷ 0.9 = 647.8 kVA、647.8 × 1.2 = 777.3 → 778 kVA 以上。力率 0.9・将来余裕 20% は例示値。

### 是正の記録（2026-08-06）

- 30秒まとめの「電気主任技術者は電気事業法上の義務者」という**帰属の取り違え**を是正。選任・保安規程・維持・事故報告の義務者は設置者であり、主任技術者の職務は保安の監督（第43条第4項）。
- 「電気主任技術者の法的義務」と題した表が設置者の義務（選任・保安規程・維持・事故報告）と主任技術者の職務（保安の監督）を混在させていたため、「誰の義務か」列を設けて帰属を分離。
- 事故報告の報告先「経済産業省へ報告」を「管轄産業保安監督部長へ報告（電気関係報告規則第3条）」に是正（同条は報告先が大臣になる場合を別に定めるが、自家用の感電死傷・電気火災等の原則は監督部長）。
- 責任分界点の「キュービクル受電点のメーターボックスが分界点」という断定を撤回し、「区分開閉器の電源側接続点とすることが多いが契約で個別に定まる」に是正（分界点の位置は法令の一律の定めではなく需給契約事項）。
- CT と PT の図記号説明が同一（「○に矢印」）になっていた内部矛盾を修正。
- 構成図・単線結線図記号のその他の行・需要率／不等率／負荷率の定義は照合したがずれ無し。

### 是正の記録（2026-12-27）

- 「単線結線図の主要記号」の表を、記号と外観のスケッチを並べた図と、番号付きの一覧に置き換えました。旧表の記号の説明のうち、VCB「○に V」、TR「○に波線」、SC「□」、LA「→」などは、単線結線図で一般に使われる形と合っていなかったため、図と同じ形の説明に改めました。上の 2026-08-06 の記録にある「単線結線図記号のその他の行は…ずれ無し」は、記号の形については誤りでした。
- 図とスケッチは本ページ用に描き起こしたもので、他の資料の図や写真は使っていません。

### 原本未照合（honest-hold）

- **図記号の形**（接点の横棒・○・×、変圧器・リアクトル・コンデンサなど）は、JIS C 0617 の**原本を未照合**です。一般に使われている形で描いています。図面を作るときは、規格の原本と自社の図面標準で確認してください。
- **PF・ストライカ引き外し・GR の不必要動作の説明**は、電気的な一般知識による定性的な説明で、規格・メーカー資料は未照合です。PF の選定は、メーカーの溶断特性と高圧受電設備規程（JEAC 8011、未照合）で確認してください。
- **PAS の SOG 方式の動作**（過電流の間は開かず、停電後に開く）は、公開資料の要旨を検索で確認しただけで、メーカーの仕様書は未照合です。実際の動作は、機種の取扱説明書で確認してください。
- 「500kW＝許可主任技術者、2000kW＝外部委託承認の区分」という運用値は電気事業法本文ではなく施行規則・告示・内規レベルの定めであり、本ページでは原本未照合。閾値の数値を根拠に使う場合は施行規則第52条・第53条等の現行条文を一次照合すること（本文では「選任義務の閾値ではない」という否定の限度でのみ使用しており、これは第43条第1項の逐語照合で裏づく）。

- **3D 教材の数値**: [キュービクルの中を歩く](cubicle-3d/index.html) にある PC の適用上限（変圧器 300 kVA・コンデンサ 50 kvar）と PF・S 形の上限（300 kVA）は、高圧受電設備規程などによるとされる実務値で、規程の原本は未照合です。教材の機器の寸法・配置・色は説明用の一例で、実測に基づくものではありません。

### 実務慣行（規格・法令の裏付けなし)

- 「特高受電→6.6kV→440V」の典型構成、変圧器容量の将来余裕 20〜30% は化学プラントの実務慣行であり、法令・規格の定めではない。

### 正典参照

- 事故報告の対象区分・速報／報告書の期限 → [電気事故対応と報告](../09-hoantokei/jiko-taiou.md)
- 月次・年次点検などの法定業務の全体像 → [法定業務一覧](../09-hoantokei/legal-duties.md)
- 変圧器の構造・運用 → [変圧器](transformer.md) ／ 保護方式 → [保護継電器](relay.md)

照合日: 2026-08-06（電気事業法第39・42・43条と電気関係報告規則第3条を e-Gov API で逐語照合し、義務の帰属・報告先の誤りを是正。計算例を再計算）。

追記日: 2026-08-10（需要率・不等率の直感的な説明、3系統の積み上げ図、kW から kVA への換算手順を追加。従来「最大需要電力に将来余裕を加算して選定する」とだけ書いていた箇所に、力率で kVA に換算する段を補った。法令記述の変更なし）。

### 条文リンク（e-Gov 法令検索・2026-09-18 閲覧）

本節で引用した条文の所在です。e-Gov のリンクは現行条文で、2026-09-18 に e-Gov 法令 API（v1）で取得した本文と本節の引用内容が一致することを再確認しました。アンカー ID は e-Gov 法令 API の XML 階層（章・節・款）から算出しています。ただし e-Gov は読み込み直後に該当条まで自動でスクロールしないことがあります。その場合は画面左の目次または法令内検索で条番号へ移動してください。

- 電気事業法（昭和39年法律第170号）: [第39条](https://laws.e-gov.go.jp/law/339AC0000000170#Mp-Ch_3-Se_2-Ss_1-At_39)・[第42条](https://laws.e-gov.go.jp/law/339AC0000000170#Mp-Ch_3-Se_2-Ss_2-At_42)・[第43条](https://laws.e-gov.go.jp/law/339AC0000000170#Mp-Ch_3-Se_2-Ss_2-At_43)
- 電気関係報告規則（昭和40年通商産業省令第54号）: [第3条](https://laws.e-gov.go.jp/law/340M50000400054#Mp-At_3)

改正後の再照合: 2026-12-04（電気事業法の 2026-12-02 施行分・電気事業法の一部を改正する法律〔令和8年法律第68号〕による改正）。e-Gov 法令 API v2 で施行前の版（2026-08-03 施行の版）と現行の版を取得し、本ページが引用する電気事業法の**第39条・第42条・第43条を突き合わせました。いずれも一字一句同じ**です（同じ改正で変わったのは第2条（定義）・第2条の9・第2条の10・第23条・第28条の12・第28条の40・第28条の54・第28条の56・第66条の11・第99条の8・第108条・第124条と、第27条の3の2ほかの新設条で、本ページはこれらを引用していません）。本文の是正はありません。

## 関連ページ

- [変圧器](transformer.md) — 受変電の中核機器
- [遮断器・断路器](breaker.md) — VCB と断路器の操作順序
- [保護継電器](relay.md) — 受電点の保護方式
- [法定業務一覧](../09-hoantokei/legal-duties.md) — 自家用電気工作物としての法的義務
- [高圧カテゴリ](index.md) — より広い高圧知識へ
