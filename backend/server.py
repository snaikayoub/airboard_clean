from flask import Flask, jsonify
from flask_cors import CORS
from datetime import datetime
import os
import re
import math
import random

from utils.scenario import compute_scenario

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")


# ======================================================
# UTILITAIRE : trouver le fichier GP2 le plus récent
# ======================================================
def get_latest_gp2_file(folder_path):
    if not os.path.exists(folder_path):
        return None

    pattern = re.compile(r"GP2 (\d{2}-\d{2}-\d{2})_(\d{2}-\d{2}-\d{2})\.txt")

    latest_file = None
    latest_dt = None

    for filename in os.listdir(folder_path):
        match = pattern.match(filename)
        if not match:
            continue

        date_part, time_part = match.groups()
        try:
            file_dt = datetime.strptime(
                f"{date_part} {time_part}",
                "%d-%m-%y %H-%M-%S"
            )
        except ValueError:
            continue

        if latest_dt is None or file_dt > latest_dt:
            latest_dt = file_dt
            latest_file = filename

    return os.path.join(folder_path, latest_file) if latest_file else None


# ======================================================
# PARSER TXT
# ======================================================
def parse_txt_file(file_path):
    data = []

    with open(file_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()

            if not line or not line[0].isdigit():
                continue

            parts = line.split("\t")
            if len(parts) < 6:
                continue

            try:
                dt = datetime.strptime(parts[0], "%d/%m/%Y %H:%M:%S")

                wind_speed = float(parts[2].replace(",", "."))
                wind_dir = float(parts[3].replace(",", "."))

                scenario = compute_scenario(wind_dir, wind_speed)

                data.append({
                    "timestamp": dt.isoformat(),
                    "date": dt.strftime("%d/%m/%Y"),
                    "time": dt.strftime("%H:%M"),
                    "wind_speed": wind_speed,
                    "wind_dir": wind_dir,
                    "humidity": float(parts[4].replace(",", ".")),
                    "temperature": float(parts[5].replace(",", ".")),
                    "scenario": scenario
                })
            except Exception:
                continue

    return data


# ======================================================
# API : données GP2 avec SCENARIO
# ======================================================
@app.route("/api/data")
def get_data():
    latest_file = get_latest_gp2_file(DATA_DIR)

    if not latest_file:
        return jsonify({
            "station": "GP2",
            "count": 0,
            "data": []
        })

    print(f"📄 Fichier utilisé : {os.path.basename(latest_file)}")

    data = parse_txt_file(latest_file)

    # Plus récent en premier
    data.sort(key=lambda x: x["timestamp"], reverse=True)
    data = data[:60]

    return jsonify({
        "station": "GP2",
        "source_file": os.path.basename(latest_file),
        "count": len(data),
        "data": data
    })


# ======================================================
# API : données de champ pour la carte des vents
# ======================================================
@app.route("/api/fields")
def get_fields():
    """
    Génère une grille de données météo pour la carte des vents.
    Utilise les données réelles de la station GP2 si disponibles.
    """
    # Charger les dernières données GP2
    latest_file = get_latest_gp2_file(DATA_DIR)

    # Valeurs par défaut
    base_temp = 20.0
    base_wind_speed = 3.0
    base_wind_dir = 45.0

    if latest_file:
        data = parse_txt_file(latest_file)
        if data:
            # Trier pour avoir le plus récent
            data.sort(key=lambda x: x["timestamp"], reverse=True)
            latest = data[0] if data else None
            if latest:
                base_temp = latest.get("temperature", 20.0)
                base_wind_speed = latest.get("wind_speed", 3.0)
                base_wind_dir = latest.get("wind_dir", 45.0)

    # Configuration de la grille
    grid_config = {
        "nx": 21,
        "ny": 21,
        "lat_min": 32.08,
        "lat_max": 32.38,
        "lon_min": -9.43,
        "lon_max": -9.07
    }

    ny = grid_config["ny"]
    nx = grid_config["nx"]

    # Générer les grilles de données
    temp_grid = []
    u_grid = []
    v_grid = []

    for i in range(ny):
        temp_row = []
        u_row = []
        v_row = []

        for j in range(nx):
            # Position normalisée
            lat_norm = i / (ny - 1)
            lon_norm = j / (nx - 1)

            # Variation spatiale de température
            noise = math.sin(lat_norm * 10 + lon_norm * 10) * 2
            temp = base_temp + noise + random.uniform(-1, 1)

            # Ajouter une variation spatiale à la direction du vent
            dir_variation = math.sin(lat_norm * 5) * 15
            speed_variation = math.cos(lon_norm * 5) * 1

            actual_dir = base_wind_dir + dir_variation + random.uniform(-5, 5)
            actual_speed = base_wind_speed + speed_variation + random.uniform(-0.5, 0.5)
            actual_speed = max(0.1, actual_speed)

            # Composantes u (Est-Ouest) et v (Nord-Sud)
            u = actual_speed * math.cos(math.radians(actual_dir))
            v = actual_speed * math.sin(math.radians(actual_dir))

            temp_row.append(round(temp, 2))
            u_row.append(round(u, 3))
            v_row.append(round(v, 3))

        temp_grid.append(temp_row)
        u_grid.append(u_row)
        v_grid.append(v_row)

    return jsonify({
        "grid": grid_config,
        "temp": temp_grid,
        "u": u_grid,
        "v": v_grid,
        "timestamp": datetime.now().isoformat(),
        "source": "GP2" if latest_file else "simulated"
    })


# ======================================================
# LANCEMENT SERVEUR
# ======================================================
if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)