# 3D 영상 재료 출처

- `player-m.glb`, `player-f.glb` (선수 남·여): MakeHuman Community 재료로 만듦 — 모두 CC0 1.0
  - 몸·뼈대·몸매 변형: https://github.com/makehumancommunity/makehuman (makehuman/data의 base.obj, rigs/default, targets/macrodetails, CC0)
  - 옷·신발·머리카락·피부·눈썹: https://static.makehumancommunity.org/assets/assetpacks.html 의 makehuman_system_assets, shirts01(namuhekam_male_polo_shirt, joepal_crude_t-shirt_female), pants01(cortu_cargo_pants를 무릎 위에서 잘라 반바지로), hair01·system(short02, ponytail01), skins(young_asian_male/female) — 각 파일 머리말에 CC0 표기
  - 바꾼 것: `tools/tennis-player/mhbuild.py`로 합친 뒤 아래 `player.glb`의 뼈대(뼈 이름·회전)와 동작에 다시 묶음. 셔츠·바지 무늬는 회색조로 바꿔 팀 색을 곱해 씀.
- `player.glb`: 위 선수 모델의 뼈대·동작 원본(화면에는 쓰지 않음, 모델을 다시 만들 때 필요)

  - 출처: Quaternius, Universal Animation Library (Standard, 무료판) — CC0 1.0 (퍼블릭 도메인)
  - 원본: https://quaternius.itch.io/universal-animation-library · https://quaternius.com/packs/universalanimationlibrary.html
  - 받은 곳: https://github.com/J-Ponzo/gltf-universal-animation-library (itch.io 배포본 2025-06-10의 glTF, LICENSE = CC0 1.0 Universal)
  - 바꾼 것: 쓰는 동작 9개만 남기고 다시 저장(@gltf-transform). 옷 색·머리카락·모자·라켓은 `player.js`가 실행할 때 직접 칠하고 붙임.
- `three-lib.js`: three.js r0.188 (MIT) 일부를 esbuild로 묶음. https://github.com/mrdoob/three.js
