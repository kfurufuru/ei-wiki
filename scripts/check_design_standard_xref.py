#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""設計標準書（docs/04-sekkei/design-standard*.md）の節番号の参照を検査する。

## なぜあるか — 2026-12-05

設計標準書は9ページ・20章あり、本文が「8.5 の許容値」「12.6 と同じ値」
「15.3 の第176条 第1項 第一号 ロ」のように別の節を番号で引いている。
【要記入】を埋めるときや節を足すときに節番号がずれると、
参照が黙って別の節を指す（mkdocs build --strict はリンクでない番号を見ない）。
2026-12-05 には、計器の表を「10.4」と書いたが実際は 10.3 だった誤りを公開前に直した。

## 検査する3点

1. 本文の節番号の参照（例「8.5 の」「12.6 と」「（13.8）」）が、実在する見出し
   （`## N.M` または `### N.M`）を指しているか
2. 「N.M の第X条」の形の参照で、その節の本文に第X条が書かれているか
3. 全体ページの章立て表の題と、各ページの `## N章 題`（17章はページ題）が一致するか

## 使い方

    python scripts/check_design_standard_xref.py              # 検査
    python scripts/check_design_standard_xref.py --self-test  # 検査器自身の検査

exit 0 = 問題なし / exit 1 = 不一致あり / exit 2 = 検査不能（対象ファイルが無い）
"""
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATTERN = os.path.join(ROOT, "docs", "04-sekkei", "design-standard*.md")
TOP = os.path.join(ROOT, "docs", "04-sekkei", "design-standard.md")

HEAD_RE = re.compile(r"^#{2,3} (\d{1,2}\.\d{1,2}) ")
CHAP_RE = re.compile(r"^## (\d{1,2})章 (.+?)\s*$")
H1_RE = re.compile(r"^# .*?(\d{1,2})章 (.+?)（")
# 節番号の参照。前が英数字・ハイフン・ピリオド・コロン・スラッシュなら規格番号や数値なので除く
# （ISA-5.1、JIS C 4034-30-1、1.15／1.1 など）。後ろは助詞・括弧・区切りに限る（1.1 倍・3.3 kV を除く）
REF_RE = re.compile(
    r"(?<![-A-Za-z0-9.:／/])(\d{1,2})\.(\d{1,2})(?![\d.])"
    r"(?=\s?(?:の|と|で|に|は|を|による|・|、|）|\)|〜| \||\|| 参照))"
)
ART_RE = re.compile(r"(?<![-A-Za-z0-9.:／/])(\d{1,2}\.\d{1,2}) の(第\d+条(?:の\d+)?)")
FENCE_RE = re.compile(r"^```")
# 節番号の小数部の上限。実在する最大は 10.11（2026-12-05）。節を足して超えたら上げる
SUB_MAX = 12


def load(paths):
    """{path: [lines]} を返す。"""
    out = {}
    for p in paths:
        with open(p, encoding="utf-8") as f:
            out[p] = f.read().split("\n")
    return out


def sections(docs):
    """見出し N.M → その節の本文、と ## N章 → 題 を集める。"""
    sec, chap = {}, {}
    for p, lines in docs.items():
        cur = None
        for line in lines:
            m = HEAD_RE.match(line)
            if m:
                cur = m.group(1)
                sec[cur] = ""
                continue
            m = CHAP_RE.match(line)
            if m:
                chap[m.group(1)] = m.group(2)
                cur = None
                continue
            m = H1_RE.match(line)
            if m:
                chap.setdefault(m.group(1), m.group(2))
            if re.match(r"^#{1,2} ", line):
                cur = None
            elif cur:
                sec[cur] += line + "\n"
    return sec, chap


def body_lines(lines):
    """見出しとコードブロックを除いた (行番号, 行) を返す。"""
    fence = False
    for i, line in enumerate(lines, 1):
        if FENCE_RE.match(line):
            fence = not fence
            continue
        if fence or line.startswith("#"):
            continue
        yield i, line


def check(docs, top_text):
    errs = []
    sec, chap = sections(docs)
    for p, lines in docs.items():
        name = os.path.basename(p)
        for i, line in body_lines(lines):
            for m in REF_RE.finditer(line):
                n, sub = int(m.group(1)), int(m.group(2))
                k = f"{m.group(1)}.{m.group(2)}"
                # 小数部が SUB_MAX を超えるものは数値（1.15、11.94 など）として扱う
                if 1 <= n <= 20 and sub <= SUB_MAX and k not in sec:
                    errs.append(f"{name}:{i}: 節 {k} は見出しに無い")
            for m in ART_RE.finditer(line):
                k, art = m.groups()
                if k in sec and art not in sec[k]:
                    errs.append(f"{name}:{i}: {k} の本文に {art} が無い")
    part = top_text.split("## 章立て案", 1)
    if len(part) < 2:
        errs.append("design-standard.md に「## 章立て案」が無い")
    else:
        table = part[1].split("\n## ", 1)[0]
        for line in table.split("\n"):
            c = [x.strip() for x in line.split("|")]
            if len(c) > 4 and re.fullmatch(r"\d{1,2}", c[2] or ""):
                n = c[2]
                t = re.sub(r"^\[(.+?)\]\(.*\)$", r"\1", c[3])
                if n not in chap:
                    errs.append(f"章立て表の {n}章 に対応する見出しが無い")
                elif chap[n] != t:
                    errs.append(f"{n}章 の題が違う: 表「{t}」／ページ「{chap[n]}」")
    return errs, len(sec)


def self_test():
    good = {
        "a.md": [
            "## 1章 総則", "### 1.1 適用範囲", "本文。", "### 1.2 法令",
            "| 第36条 | 要件 |", "ISA-5.1 と 1.15／1.1 と 1.1 倍と 3.3 kV と ≒ 11.94、は数値。",
            "```text", "9.9 の例", "```", "1.1 の推奨案、1.2 の第36条による。",
        ]
    }
    top_good = "## 章立て案\n| 編 | 章 | 題 | 決めること |\n|--|--|--|--|\n| 共通 | 1 | [総則](a.md) | x |\n## 次"
    e, _ = check(good, top_good)
    if e:
        print("[SELF-TEST NG] 正常な入力で誤検出:", e)
        return 1
    bad = {"a.md": good["a.md"][:3] + ["9.4 の値と 1.2 の第99条を使う。"] + good["a.md"][3:]}
    top_bad = top_good.replace("[総則]", "[総則と用語]")
    e, _ = check(bad, top_bad)
    want = ["節 9.4", "第99条", "題が違う"]
    miss = [w for w in want if not any(w in x for x in e)]
    if miss:
        print("[SELF-TEST NG] 壊した入力を検出できない:", miss, e)
        return 1
    print(f"[OK] self-test: 正常入力で誤検出 0 件、壊した入力 {len(want)} 種をすべて検出")
    return 0


def main():
    if "--self-test" in sys.argv:
        return self_test()
    paths = sorted(glob.glob(PATTERN))
    if not paths or not os.path.exists(TOP):
        print("[ERROR] 設計標準書のファイルが見つからない（検査不能）")
        return 2
    docs = load(paths)
    with open(TOP, encoding="utf-8") as f:
        top_text = f.read()
    errs, nsec = check(docs, top_text)
    if errs:
        for x in errs:
            print("[NG]", x)
        print(f"[NG] {len(errs)} 件")
        return 1
    print(f"[OK] {len(paths)} ファイル・見出し {nsec} 節を対象に、節番号の参照・条の参照・章の題がすべて一致")
    return 0


if __name__ == "__main__":
    sys.exit(main())
