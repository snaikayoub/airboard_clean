# utils/scenario.py

def in_north_sector(wd):
    """Nord : [293°,360°] ∪ [0°,90°]"""
    return (wd > 293 and wd <= 360) or (wd >= 0 and wd <= 90)


def in_south_sector(wd):
    """Sud / Est / Ouest : (90°,293°]"""
    return wd > 90 and wd <= 293


def compute_scenario(wd, v):
    """
    wd : wind direction (degrees)
    v  : wind speed (m/s)
    """

    # =========================
    # S1
    # =========================
    if v >= 5:
        return "S1"

    if 1 < v < 5 and in_north_sector(wd):
        return "S1"

    # =========================
    # S2
    # =========================
    if 1 < v < 5 and in_south_sector(wd):
        return "S2"

    if v <= 1 and in_north_sector(wd):
        return "S2"

    # =========================
    # S2b
    # =========================
    if v <= 2 and in_south_sector(wd):
        return "S2b"

    # =========================
    # S3
    # =========================
    if v <= 1 and in_south_sector(wd):
        return "S3"

    if v < 0.5 and in_north_sector(wd):
        return "S3"

    # =========================
    # S3b
    # =========================
    if v <= 2 and wd > 156 and wd <= 203:
        return "S3b"

    # =========================
    # S4
    # =========================
    if v < 0.5 and in_south_sector(wd):
        return "S4"

    # =========================
    # Fallback sécurité
    # =========================
    return "UNKNOWN"
