"""
청첩장 본문 글꼴(Pretendard)을 웹용으로 줄여 public/fonts 에 넣는다.

원본 한 파일(약 2MB)에서 두 파일을 만든다.
  - PretendardVariable.common.woff2 : 자주 쓰는 한글 2,350자(KS X 1001) + 영문·숫자·기호
  - PretendardVariable.woff2        : 전체 글자 (원본 그대로)

브라우저는 common 파일만 먼저 받고, 거기에 없는 드문 글자(예: '뷁')가 화면에 있을 때만
전체 파일을 추가로 받는다. 이 순서는 src/styles/globalStyles.ts 의 @font-face 선언 순서로 정해진다.

영문 제목 글꼴(Cormorant Garamond)은 영문만 담긴 작은 파일이라 변환 없이 그대로 쓴다.

사용법 (글꼴을 새 버전으로 바꿀 때만 다시 실행하면 된다):
    pip install fonttools brotli
    python scripts/build-fonts.py <내려받은 PretendardVariable.woff2 경로>

원본: https://github.com/orioncactus/pretendard (SIL Open Font License)
"""

import shutil
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

FONT_DIR = Path(__file__).resolve().parent.parent / "public" / "fonts"

# 한글 말고 함께 담을 글자 범위 (영문·숫자, 문장 부호, 화살표·도형, 한글 자모, 전각 기호)
EXTRA_RANGES = [
    (0x0020, 0x007E),
    (0x00A0, 0x00FF),
    (0x2000, 0x206F),
    (0x20A9, 0x20A9),
    (0x2190, 0x21FF),
    (0x2200, 0x22FF),
    (0x2460, 0x24FF),
    (0x25A0, 0x26FF),
    (0x3000, 0x303F),
    (0x3131, 0x318E),
    (0xFF00, 0xFFEF),
]


def common_hangul() -> set[int]:
    """KS X 1001 완성형 한글 2,350자의 유니코드 코드포인트."""
    codepoints = set()
    for lead in range(0xB0, 0xC9):
        for trail in range(0xA1, 0xFF):
            try:
                codepoints.add(ord(bytes([lead, trail]).decode("euc_kr")))
            except UnicodeDecodeError:
                pass
    return codepoints


def build_pretendard(source: Path) -> None:
    full = FONT_DIR / "PretendardVariable.woff2"
    common = FONT_DIR / "PretendardVariable.common.woff2"

    wanted = common_hangul()
    for first, last in EXTRA_RANGES:
        wanted.update(range(first, last + 1))
    available = set(TTFont(source, lazy=True).getBestCmap())

    options = subset.Options()
    options.flavor = "woff2"
    options.hinting = False  # 고해상도 화면에서는 차이가 없고 용량만 차지한다
    options.notdef_outline = True
    options.name_IDs = ["*"]  # 글꼴 이름·저작권 정보 유지

    font = subset.load_font(str(source), options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=wanted & available)
    subsetter.subset(font)
    subset.save_font(font, str(common), options)

    if source.resolve() != full.resolve():
        shutil.copyfile(source, full)

    for target in (common, full):
        print(f"  {target.name:36s} {target.stat().st_size / 1024:8.0f} KB")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("사용법: python scripts/build-fonts.py <PretendardVariable.woff2 경로>")
    build_pretendard(Path(sys.argv[1]))
