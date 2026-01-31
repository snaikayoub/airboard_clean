import os

def get_latest_file(folder_path: str) -> str | None:
    if not os.path.exists(folder_path):
        return None

    files = [
        os.path.join(folder_path, f)
        for f in os.listdir(folder_path)
        if os.path.isfile(os.path.join(folder_path, f))
    ]

    if not files:
        return None

    # Fichier le plus récemment modifié
    latest_file = max(files, key=os.path.getmtime)
    return latest_file
