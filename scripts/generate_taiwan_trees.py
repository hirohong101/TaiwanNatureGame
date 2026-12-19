#!/usr/bin/env python3
"""
臺灣 30,000+ 棵固定安全大樹自動產生腳本
資料來源：OpenStreetMap 臺灣免費圖資（Geofabrik taiwan-latest.osm.pbf）

規則（依開發計畫書第 6 節與確認清單）：
- 收錄 6 大類安全公共地標：
  0: 公園與綠地
  1: 步道與景觀點
  2: 廟宇與傳統廣場
  3: 公共文教設施
  4: 交通與生活節點（捷運、火車站、YouBike）
  5: 知名觀光地標（如台北 101）
- 嚴格排除：所有大學與各級學校校園、私人住宅、軍事／工業／墓地、
  高速公路／鐵軌、生態保護區與敏感物種棲地。
- 兩棵大樹最小間距：80 公尺（可調整 MIN_SPACING_METERS）。
- 輸出為輕量分格 JS 檔（data/trees/t_*.js + data/trees/index.js），
  同時相容 GitHub Pages、localhost 與本機雙擊開啟。
"""

import hashlib
import json
import math
import os
import subprocess
import sys
from collections import defaultdict

MIN_SPACING_METERS = 80.0
GRID_DEG = 0.30  # 每格約 33km × 33km，全臺約 50~65 個分格檔，方便一次上傳 GitHub

# 臺灣本島與澎湖、金門、連江經緯度範圍
BBOX = (21.85, 118.15, 26.45, 122.15)  # min_lat, min_lng, max_lat, max_lng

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
    "野生動物保護區", "重要棲息環境", "變電所", "污水處理", "焚化廠"
)

CATEGORY_DEFAULT_NAMES = {
    0: "鄰里綠地大樹",
    1: "自然步道大樹",
    2: "地方廣場大樹",
    3: "公共藝文大樹",
    4: "車站生活圈大樹",
    5: "臺灣地標大樹"
}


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
    lng = sum(p[0] for p in pts) / len(pts)
    lat = sum(p[1] for p in pts) / len(pts)
    return (lat, lng)


def pick_name(props):
    for key in ("name:zh-Hant", "name:zh", "name", "official_name", "alt_name"):
        val = props.get(key)
        if isinstance(val, str) and val.strip():
            return val.strip()[:28]
    return ""


def is_excluded(props, name):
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
    if props.get("building") in ("school", "university", "college", "industrial", "military"):
        return True
    if name:
        for kw in EXCLUDED_NAME_KEYWORDS:
            if kw in name:
                return True
    return False


def classify_feature(props, name):
    """回傳 (priority, category_id) 或 None"""
    tourism = props.get("tourism", "")
    leisure = props.get("leisure", "")
    amenity = props.get("amenity", "")
    historic = props.get("historic", "")
    railway = props.get("railway", "")
    highway = props.get("highway", "")
    place = props.get("place", "")
    landuse = props.get("landuse", "")
    natural = props.get("natural", "")
    man_made = props.get("man_made", "")

    has_name = bool(name)

    # 特別優先：台北 101 與知名地標
    if name and ("101" in name and ("台北" in name or "臺北" in name)):
        return (0, 5)

    # 5: 知名觀光地標
    if tourism in ("attraction", "theme_park", "zoo"):
        return (1 if has_name else 4, 5)
    if man_made == "tower" and has_name and props.get("tower:type") in ("observation", "bell_tower", ""):
        return (2, 5)

    # 0: 公園與綠地
    if leisure in ("park", "garden", "playground") or place == "square" or landuse == "village_green":
        return (1 if has_name else 4, 0)

    # 3: 公共文教設施
    if amenity in ("library", "community_centre", "arts_centre", "theatre") or tourism in ("museum", "gallery", "artwork", "information"):
        return (2 if has_name else 4, 3)

    # 1: 步道與景觀點
    if tourism in ("viewpoint", "picnic_site") or amenity == "shelter" or highway == "trailhead":
        return (2 if has_name else 5, 1)
    if natural == "tree" and has_name:
        return (2, 1)

    # 4: 交通與生活節點（捷運、火車站、YouBike）
    if railway in ("station", "halt") or amenity in ("bicycle_rental", "ferry_terminal", "bus_station"):
        return (3 if has_name else 5, 4)

    # 2: 廟宇與傳統廣場
    if amenity == "place_of_worship" or historic in ("monument", "memorial", "wayside_shrine"):
        return (3 if has_name else 5, 2)

    return None


def deterministic_tree_type(lat, lng, category_id):
    """根據固定座標與地標類別指派固定樹種（0~5），決定季節與果實"""
    seed = f"{lat:.5f},{lng:.5f},{category_id}".encode("utf-8")
    digest = int(hashlib.md5(seed).hexdigest()[:8], 16)
    return digest % 6


def run_pipeline(pbf_path, out_dir, work_dir):
    filtered_pbf = os.path.join(work_dir, "taiwan_tree_candidates.osm.pbf")
    geojsonseq_path = os.path.join(work_dir, "taiwan_tree_candidates.geojsonseq")

    print("1/4 使用 osmium 篩選 6 大類安全公共地標...")
    filter_exprs = [
        "nwr/leisure=park,garden,playground",
        "nwr/place=square",
        "nwr/landuse=village_green",
        "nwr/tourism=attraction,theme_park,zoo,viewpoint,picnic_site,museum,gallery,artwork,information",
        "nwr/amenity=shelter,place_of_worship,library,community_centre,arts_centre,theatre,bicycle_rental,ferry_terminal,bus_station",
        "nwr/historic=monument,memorial,wayside_shrine",
        "nwr/railway=station,halt",
        "nwr/highway=trailhead",
        "n/natural=tree",
        "nwr/man_made=tower"
    ]
    subprocess.run(
        ["osmium", "tags-filter", "-O", pbf_path] + filter_exprs + ["-o", filtered_pbf],
        check=True
    )

    print("2/4 匯出 GeoJSONSeq 座標...")
    subprocess.run(
        ["osmium", "export", "-O", "-f", "geojsonseq", filtered_pbf, "-o", geojsonseq_path],
        check=True
    )

    print("3/4 套用安全排除規則並進行 80 公尺去重...")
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

            cls = classify_feature(props, name)
            if cls is None:
                continue

            centroid = geometry_centroid(feat.get("geometry"))
            if not centroid:
                continue
            lat, lng = centroid
            if not (min_lat <= lat <= max_lat and min_lng <= lng <= max_lng):
                continue

            priority, cat_id = cls
            display_name = name if name else CATEGORY_DEFAULT_NAMES[cat_id]
            candidates.append((priority, round(lat, 5), round(lng, 5), display_name, cat_id))

    print(f"    初篩候選點數：{len(candidates):,}")
    candidates.sort(key=lambda x: (x[0], x[1], x[2]))

    # 空間雜湊格網：快速做 80 公尺去重
    bucket_deg = 0.0008  # 約 88m
    buckets = defaultdict(list)
    selected = []
    cat_counts = defaultdict(int)

    for priority, lat, lng, name, cat_id in candidates:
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
        tree_type = deterministic_tree_type(lat, lng, cat_id)
        selected.append((lat, lng, name, cat_id, tree_type))
        cat_counts[cat_id] += 1

    print(f"    去重後固定大樹總數：{len(selected):,} 棵")
    for cid in range(6):
        print(f"      類別 {cid} ({CATEGORY_DEFAULT_NAMES[cid]}): {cat_counts[cid]:,}")

    print("4/4 切成輕量分格檔寫入 data/trees/ ...")
    os.makedirs(out_dir, exist_ok=True)
    # 清除舊分格檔
    for fname in os.listdir(out_dir):
        if fname.startswith("t_") and fname.endswith(".js"):
            os.remove(os.path.join(out_dir, fname))

    tiles = defaultdict(list)
    for lat, lng, name, cat_id, tree_type in selected:
        ti = int(math.floor(lat / GRID_DEG))
        tj = int(math.floor(lng / GRID_DEG))
        tkey = f"t_{ti}_{tj}"
        tiles[tkey].append([lat, lng, name, cat_id, tree_type])

    tile_index = {}
    for tkey, rows in sorted(tiles.items()):
        tile_path = os.path.join(out_dir, f"{tkey}.js")
        payload = json.dumps(rows, ensure_ascii=False, separators=(",", ":"))
        with open(tile_path, "w", encoding="utf-8") as tf:
            tf.write(f'window.TreeGridLoader&&window.TreeGridLoader.registerTile("{tkey}",{payload});\n')
        tile_index[tkey] = len(rows)

    index_meta = {
        "gridDeg": GRID_DEG,
        "minSpacingMeters": MIN_SPACING_METERS,
        "totalTrees": len(selected),
        "tileCount": len(tile_index),
        "categoryCounts": dict(cat_counts),
        "tiles": tile_index
    }
    index_path = os.path.join(out_dir, "index.js")
    with open(index_path, "w", encoding="utf-8") as idxf:
        idxf.write(
            "window.TreeGridIndex="
            + json.dumps(index_meta, ensure_ascii=False, separators=(",", ":"))
            + ";\n"
        )

    print(f"完成！共產生 {len(selected):,} 棵固定大樹，切成 {len(tile_index)} 個分格檔。")


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("用法：python3 generate_taiwan_trees.py <taiwan-latest.osm.pbf> <out_dir> <work_dir>")
        sys.exit(1)
    run_pipeline(sys.argv[1], sys.argv[2], sys.argv[3])
