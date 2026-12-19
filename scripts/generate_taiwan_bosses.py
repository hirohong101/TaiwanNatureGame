#!/usr/bin/env python3
"""
全臺灣固定安全「污染怪（Boss）」地點自動產生腳本
資料來源：OpenStreetMap 臺灣免費圖資（Geofabrik taiwan-latest.osm.pbf）

規則（依開發計畫書第 10 節）：
- 只挑選「有名稱、空曠安全、交通方便」的公共大點：
  - 知名觀光地標（如台北 101、中正紀念堂、博物館、文化園區）
  - 都會與鄰里公園、市民廣場
  - 捷運站與火車站廣場
  - 觀景台與公共圖書館／藝文中心
- 嚴格排除所有學校、大學、私人住宅、危險路段、敏感保護區。
- 兩隻 Boss 最小間距：600 公尺（搭配 300 公尺進入半徑，分布均勻不重疊）。
- 輸出單一輕量檔 data/bosses.js（約 100~200 KB），直接由 MapLibre GPU 圖層高速渲染。
"""

import json
import math
import os
import sys
from collections import defaultdict

MIN_SPACING_METERS = 600.0
BBOX = (21.85, 118.15, 26.45, 122.15)

EXCLUDED_AMENITIES = {
    "school", "university", "college", "kindergarten", "childcare",
    "language_school", "music_school", "driving_school", "prep_school",
    "hospital", "clinic", "prison", "police", "fire_station",
    "grave_yard", "crematorium", "funeral_hall", "parking", "fuel"
}

EXCLUDED_LANDUSE = {
    "military", "industrial", "quarry", "landfill", "cemetery",
    "railway", "construction", "brownfield", "garages"
}

EXCLUDED_NAME_KEYWORDS = (
    "大學", "學院", "專科", "高中", "高職", "高工", "高商", "國中", "國小",
    "小學", "中學", "幼稚園", "幼兒園", "托兒所", "補習班", "校區", "校園",
    "軍營", "營區", "基地", "公墓", "墓園", "納骨塔", "靈骨塔", "殯儀館",
    "火葬場", "監獄", "看守所", "矯正", "生態保護區", "自然保留區",
    "野生動物保護區", "重要棲息環境", "變電所", "污水處理", "焚化廠",
    "圖根點", "三角點", "基石"
)


def haversine_m(lat1, lng1, lat2, lng2):
    r = 6371000.0
    p1 = math.radians(lat1)
    p2 = math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def geometry_centroid(geom):
    if not geom:
        return None
    gtype = geom.get("type")
    coords = geom.get("coordinates")
    if not coords:
        return None
    if gtype == "Point":
        return (coords[1], coords[0])
    pts = []
    if gtype == "LineString":
        pts = coords
    elif gtype == "Polygon":
        pts = coords[0] if coords else []
    elif gtype == "MultiPolygon":
        if coords and coords[0] and coords[0][0]:
            pts = coords[0][0]
    elif gtype == "MultiPoint":
        pts = coords
    elif gtype == "MultiLineString":
        pts = coords[0] if coords else []
    if not pts:
        return None
    return (sum(p[1] for p in pts) / len(pts), sum(p[0] for p in pts) / len(pts))


def pick_name(props):
    for key in ("name:zh-Hant", "name:zh", "name", "official_name"):
        val = props.get(key)
        if isinstance(val, str) and val.strip():
            return val.strip()[:26]
    return ""


def is_excluded(props, name):
    if not name:
        return True  # Boss 固定點一律挑選有名稱的公開地標
    if props.get("military") or props.get("boundary") == "protected_area":
        return True
    if props.get("access") in ("private", "no", "military"):
        return True
    if props.get("amenity") in EXCLUDED_AMENITIES:
        return True
    if props.get("landuse") in EXCLUDED_LANDUSE:
        return True
    if props.get("leisure") == "nature_reserve":
        return True
    for kw in EXCLUDED_NAME_KEYWORDS:
        if kw in name:
            return True
    return False


def classify_boss_spot(props, name):
    """回傳 priority（越小越優先）或 None"""
    tourism = props.get("tourism", "")
    leisure = props.get("leisure", "")
    amenity = props.get("amenity", "")
    railway = props.get("railway", "")
    place = props.get("place", "")

    if "101" in name and ("台北" in name or "臺北" in name):
        return 0
    if tourism in ("attraction", "museum", "theme_park", "zoo"):
        return 1
    if leisure == "park" or place == "square":
        return 2
    if railway in ("station", "halt"):
        return 2
    if amenity in ("library", "arts_centre", "community_centre", "theatre") or tourism in ("gallery", "viewpoint"):
        return 3
    if amenity == "place_of_worship":
        return 4
    return None


def run(geojsonseq_path, out_file):
    candidates = []
    min_lat, min_lng, max_lat, max_lng = BBOX

    with open(geojsonseq_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            if line[0] == "\x1e":
                line = line[1:]
            try:
                feat = json.loads(line)
            except Exception:
                continue

            props = feat.get("properties") or {}
            name = pick_name(props)
            if is_excluded(props, name):
                continue

            prio = classify_boss_spot(props, name)
            if prio is None:
                continue

            centroid = geometry_centroid(feat.get("geometry"))
            if not centroid:
                continue
            lat, lng = centroid
            if not (min_lat <= lat <= max_lat and min_lng <= lng <= max_lng):
                continue

            candidates.append((prio, round(lat, 5), round(lng, 5), name))

    print(f"初篩 Boss 候選公共地標數：{len(candidates):,}")
    candidates.sort(key=lambda x: (x[0], x[1], x[2]))

    bucket_deg = 0.006  # 約 660m
    buckets = defaultdict(list)
    selected = []

    for prio, lat, lng, name in candidates:
        bi = int(math.floor(lat / bucket_deg))
        bj = int(math.floor(lng / bucket_deg))

        too_close = False
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                for (elat, elng) in buckets.get((bi + di, bj + dj), ()):
                    if haversine_m(lat, lng, elat, elng) < MIN_SPACING_METERS:
                        too_close = True
                        break
                if too_close:
                    break
            if too_close:
                break

        if too_close:
            continue

        buckets[(bi, bj)].append((lat, lng))
        boss_id = f"b_{int(round(lat * 100000))}_{int(round(lng * 100000))}"
        selected.append([boss_id, lat, lng, name])

    print(f"600m 去重後全臺固定安全 Boss 地點總數：{len(selected):,} 處")
    os.makedirs(os.path.dirname(out_file), exist_ok=True)
    payload = json.dumps(selected, ensure_ascii=False, separators=(",", ":"))
    with open(out_file, "w", encoding="utf-8") as out:
        out.write(f"window.TaiwanBossSpots={payload};\n")
    print(f"已寫入 {out_file}（{os.path.getsize(out_file) / 1024:.1f} KB）")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("用法：python3 generate_taiwan_bosses.py <taiwan_tree_candidates.geojsonseq> <out_js>")
        sys.exit(1)
    run(sys.argv[1], sys.argv[2])
