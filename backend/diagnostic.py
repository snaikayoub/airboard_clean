import os
from datetime import datetime

# Configuration
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = "data"  # Ajustez selon votre structure

print("="*60)
print("DIAGNOSTIC AIRBOARD")
print("="*60)

# 1. Vérifier si le dossier data existe
print("\n1. Vérification du dossier data/")
if os.path.exists(DATA_DIR):
    print(f"✓ Le dossier '{DATA_DIR}' existe")
    
    # Lister tous les fichiers
    files = os.listdir(DATA_DIR)
    print(f"\n   Fichiers trouvés ({len(files)}) :")
    for f in files:
        file_path = os.path.join(DATA_DIR, f)
        size = os.path.getsize(file_path)
        print(f"   - {f} ({size} bytes)")
else:
    print(f"✗ Le dossier '{DATA_DIR}' n'existe pas!")
    print("   Créez-le avec : mkdir data")
    exit(1)

# 2. Vérifier le fichier spécifique
print("\n2. Vérification du fichier 2024-11-15.txt")
target_file = os.path.join(DATA_DIR, "2024-11-15.txt")
if os.path.exists(target_file):
    print(f"✓ Le fichier existe")
    size = os.path.getsize(target_file)
    print(f"   Taille: {size} bytes")
else:
    print(f"✗ Le fichier '2024-11-15.txt' n'existe pas dans data/")
    print("\n   Fichiers disponibles :")
    for f in os.listdir(DATA_DIR):
        print(f"   - {f}")
    print("\n   → Renommez votre fichier en '2024-11-15.txt'")
    exit(1)

# 3. Tester le parsing
print("\n3. Test de parsing du fichier")
print("-" * 60)

data = []
line_count = 0
error_count = 0
skip_count = 0

try:
    with open(target_file, "r", encoding="utf-8") as f:
        for line_num, line in enumerate(f, 1):
            line_count += 1
            line = line.strip()
            
            # Afficher les 5 premières lignes
            if line_num <= 5:
                print(f"Ligne {line_num}: {line[:80]}...")
            
            if not line:
                skip_count += 1
                continue
            
            # Ignorer les headers
            if not line[0].isdigit():
                skip_count += 1
                if line_num <= 5:
                    print(f"  → Header ignoré")
                continue
            
            parts = line.split("\t")
            
            if line_num <= 5:
                print(f"  → {len(parts)} colonnes détectées")
            
            if len(parts) < 6:
                skip_count += 1
                if line_num <= 5:
                    print(f"  → Pas assez de colonnes ({len(parts)} < 6)")
                continue
            
            try:
                dt = datetime.strptime(parts[0], "%d/%m/%Y %H:%M:%S")
                
                row = {
                    "time": dt.strftime("%H:%M"),
                    "wind_speed": float(parts[2].replace(",", ".")),
                    "wind_dir": float(parts[3].replace(",", ".")),
                    "humidity": float(parts[4].replace(",", ".")),
                    "temperature": float(parts[5].replace(",", "."))
                }
                data.append(row)
                
                if line_num <= 5:
                    print(f"  → ✓ Parsé: {row}")
                    
            except Exception as e:
                error_count += 1
                if line_num <= 5:
                    print(f"  → ✗ Erreur: {e}")
                continue

except Exception as e:
    print(f"\n✗ Erreur de lecture: {e}")
    exit(1)

# 4. Résumé
print("\n" + "="*60)
print("RÉSUMÉ")
print("="*60)
print(f"Lignes totales lues     : {line_count}")
print(f"Lignes ignorées (vides) : {skip_count}")
print(f"Erreurs de parsing      : {error_count}")
print(f"Données valides         : {len(data)}")

if data:
    print(f"\n✓ SUCCÈS - {len(data)} enregistrements parsés")
    print("\nPremières données:")
    for i, row in enumerate(data[:3]):
        print(f"  {i+1}. {row}")
else:
    print("\n✗ ÉCHEC - Aucune donnée parsée!")
    print("\nVérifiez:")
    print("  1. Le format des dates (doit être DD/MM/YYYY HH:MM:SS)")
    print("  2. Le séparateur (doit être TAB)")
    print("  3. Les virgules/points pour les nombres")

print("\n" + "="*60)
