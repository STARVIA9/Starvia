#!/usr/bin/env python3
"""
STARVIA Fortune Copy QA Checker (Web Rule #6)
Scans active fortune-copy files for forbidden Buddhist/typo/English/55+ terms,
monotony thresholds, and app.js cross-planet copy-paste regressions.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

ACTIVE_COPY_FILES = [
    # @copy-m0-core
    "app.js",
    "data/life-periods.js",
    "data/zodiac-identities.js",
    "data/element-practices.js",
    "data/planetary-strength.js",
    "js/renderer-individual.js",
    # @copy-m0-forecast
    "data/thai-astrology-content.js",
    "data/yearly-transit.js",
    "data/yearly-enhancement.js",
    "data/rahu-ketu.js",
    "js/reading-helpers.js",
    "js/daily-fortune.js",
    # @copy-m12
    "data/love-five-layers.js",
    "data/couple-compatibility.js",
    "js/renderer-couple.js",
    "data/auspicious-timing.js",
    "js/renderer-auspicious.js",
    "js/renderer-shared.js",
    "astrology-core.js",
    # @copy-tarot-hub
    "js/tarot.js",
    "js/tarot-ui.js",
    "public/pick-a-card/data/tarot-card-data.js",
    "public/pick-a-card/pick-a-card.js",
    "js/member-hub.js",
    "data/element-quiz.js",
    "quiz.html",
]

FORBIDDEN_TERMS = [
    "นะโมพุทธายะ",
    "อิติปิโส",
    "พุทโธ",
    "พระไตรปิฎก",
    "อานาปานสติ",
    "หลวงปู่ชา",
    "คู่เวรคู่กรรม",
    "นิททุกโข",
    "lotus.png",
    "精明",
    "โทสะ",
    "กิเลส",
    "ปลุกปล้น",
    "คู่คว้า",
    "ผัวหาบเมียคอน",
    "ดูลูกดูหลาน",
    "abundance",
    "paranoid",
    "✨ tonight",
    "tonight —",
    "กรุณาวันเกิด",
    "ทรัพยากรบุคคล ทรัพยากรบุคคล",
    "นักเขียนโปรแกรม นักเขียนโปรแกรม",
    "แต่บางก็",
    "ลูกคุณเจรจาเก่ง",
    "โกหกเก่ง เจ้าชู้",
    "จักรพรรดิ์",
    "จังหวัดที่เกิด",
]

MONOTONY_LIMITS = [
    ("js/tarot.js", "ดวงบอกว่า", 5),
    ("public/pick-a-card/data/tarot-card-data.js", "วันนี้", 25),
]

SIGNATURE_PHRASES = [
    "ดวงเปิด",
    "มีเกณฑ์",
    "จักรวาล",
    "ฟ้าเปิด",
    "ดึงดูด",
    "ใจเบา",
    "ถึงเวลา",
    "ผู้ใหญ่หนุน",
    "ลาภลอย",
    "เฮง",
    "รุ่ง",
    "พลิก",
    "สมปรารถนา",
]


def find_term_lines(text: str, term: str) -> list[int]:
    lines = []
    for idx, line in enumerate(text.splitlines(), start=1):
        if term in line:
            lines.append(idx)
    return lines


def extract_planet_block(app_text: str, planet_name: str, next_planet_name: str) -> tuple[str, int]:
    start_pat = re.compile(rf"\{{\s*n\s*:\s*['\"]{re.escape(planet_name)}['\"]")
    end_pat = re.compile(rf"\{{\s*n\s*:\s*['\"]{re.escape(next_planet_name)}['\"]")
    m_start = start_pat.search(app_text)
    if not m_start:
        raise ValueError(f"Could not locate PL block for {planet_name} in app.js")
    m_end = end_pat.search(app_text, m_start.end())
    if not m_end:
        raise ValueError(f"Could not locate next PL block {next_planet_name} in app.js")
    start_line = app_text[: m_start.start()].count("\n") + 1
    return app_text[m_start.start() : m_end.start()], start_line


def main() -> int:
    violations: list[str] = []
    file_texts: dict[str, str] = {}

    for rel in ACTIVE_COPY_FILES:
        path = ROOT / rel
        if not path.is_file():
            violations.append(f"MISSING FILE: {rel}")
            continue
        file_texts[rel] = path.read_text(encoding="utf-8")

    # 1. Forbidden terms check
    forbidden_hits: list[tuple[str, str, list[int]]] = []
    for rel, text in file_texts.items():
        for term in FORBIDDEN_TERMS:
            if term in text:
                line_nums = find_term_lines(text, term)
                forbidden_hits.append((rel, term, line_nums))
                lines_str = ",".join(str(n) for n in line_nums[:5])
                if len(line_nums) > 5:
                    lines_str += ",..."
                violations.append(f"FORBIDDEN [{rel}:{lines_str}] contains {term!r}")

    # 2. Monotony threshold checks
    monotony_results: list[tuple[str, str, int, int, bool]] = []
    for rel, phrase, max_allowed in MONOTONY_LIMITS:
        text = file_texts.get(rel, "")
        count = text.count(phrase)
        passed = count <= max_allowed
        monotony_results.append((rel, phrase, count, max_allowed, passed))
        if not passed:
            violations.append(
                f"MONOTONY [{rel}] {phrase!r} appears {count} times (max {max_allowed})"
            )

    # 3. Duplicate-planet guard on app.js
    planet_checks: list[tuple[str, str, int, bool]] = []
    app_text = file_texts.get("app.js", "")
    if app_text:
        guards = [
            ("PL[2] อังคาร", "อังคาร", "พุธ", "ดาวจันทร์"),
            ("PL[4] พฤหัสบดี", "พฤหัสบดี", "ศุกร์", "ดาวพุธ"),
        ]
        for label, planet, next_planet, forbidden_planet_ref in guards:
            try:
                block, base_line = extract_planet_block(app_text, planet, next_planet)
                count = block.count(forbidden_planet_ref)
                passed = count == 0
                planet_checks.append((label, forbidden_planet_ref, count, passed))
                if not passed:
                    rel_lines = find_term_lines(block, forbidden_planet_ref)
                    abs_lines = ",".join(str(base_line + ln - 1) for ln in rel_lines)
                    violations.append(
                        f"PLANET-LEAK [app.js:{abs_lines}] {label} mentions {forbidden_planet_ref!r}"
                    )
            except ValueError as exc:
                planet_checks.append((label, forbidden_planet_ref, -1, False))
                violations.append(f"PLANET-GUARD ERROR [app.js]: {exc}")

    # 4. Informational signature phrase coverage
    files_with_sig = sum(
        1 for text in file_texts.values() if any(sig in text for sig in SIGNATURE_PHRASES)
    )

    # Scorecard output
    print("=" * 64)
    print("STARVIA Content QA Scorecard (v4.2)")
    print("=" * 64)
    print(f"Files scanned         : {len(file_texts)}/{len(ACTIVE_COPY_FILES)}")
    print(f"Forbidden terms check : {len(forbidden_hits)} file-term hit(s) (limit: 0)")
    for rel, phrase, count, max_allowed, passed in monotony_results:
        status = "PASS" if passed else "FAIL"
        print(f"Monotony [{status}]      : {rel} {phrase!r} = {count} (<= {max_allowed})")
    for label, ref, count, passed in planet_checks:
        status = "PASS" if passed else "FAIL"
        print(f"Planet Guard [{status}]  : {label} !contains {ref!r} (hits: {count})")
    print(
        f"Signature coverage    : {files_with_sig}/{len(file_texts)} files contain >=1 STARVIA signature phrase"
    )
    print("-" * 64)

    if violations:
        print(f"RESULT: FAIL ({len(violations)} violation(s))")
        for v in violations:
            print(f"  - {v}")
        return 1

    print("RESULT: PASS (0 violations)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
