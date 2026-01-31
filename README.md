# AirBoard - Tableau de Bord Météo

Dashboard météorologique inspiré de Plum'Air avec affichage en temps réel des données de stations météo.

## 🚀 Fonctionnalités

- **Rose des vents** interactive avec vitesse au centre
- **Tableau des mesures actuelles** (Direction, Vitesse, Température, Humidité)
- **Tableau des 30 dernières minutes** avec données alignées
- **4 graphiques** : Direction, Vitesse, Température, Humidité
- **Sélecteur de dossier** pour charger les fichiers de mesures
- **Affichage date/heure** de la dernière mesure dans la TopBar
- **Mode sombre/clair**

## 📦 Structure

```
airboard_clean/
├── backend/
│   ├── data/           # Fichiers de mesures GP2
│   ├── server.py       # API Flask
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── dashboard/   # Composants du tableau de bord
│   │   │   ├── pages/       # Pages principales
│   │   │   └── ui/          # Composants UI (shadcn)
│   │   ├── hooks/           # Hooks React
│   │   └── contexts/        # Contexts (Theme, DataDir)
│   └── package.json
└── README.md
```

## 🔧 Installation

### Backend (Python)

```bash
cd backend
pip install -r requirements.txt
python server.py
```

### Frontend (Node.js)

```bash
cd frontend
npm install
npm run dev
```

## 📊 Format des données

Les fichiers de mesures doivent suivre le format :
- Nom : `GP2 DD-MM-YY_HH-MM-SS.txt`
- Colonnes : `DateTime  Power  Speed  Dir  RH  AirTemp`
- Séparateur : tabulation
- Décimales : virgule (`,`)

## 🎨 Interface

L'interface affiche :
- **Gauche** : Rose des vents + Tableau métriques actuelles
- **Droite** : Tableau 30 min + 4 graphiques
- **TopBar** : Navigation + Date/heure dernière mesure + Sélecteur dossier
