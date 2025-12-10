Voici une version avancée utilisant Playwright avec Node.js pour simuler un trafic web réaliste :

## 1. **Fichier principal : `traffic-simulator.js`**


## 2. **Fichier package.json**


## 3. **Fichier README.md**

```markdown
# 🚦 Simulateur de Trafic Web avec Playwright

Un simulateur de trafic web réaliste pour projets éducatifs de sécurité informatique.

## ⚠️ AVERTISSEMENT

**À UTILISER UNIQUEMENT POUR :**
- Tests sur vos propres serveurs
- Environnements de test autorisés
- Projets académiques
- **NE PAS UTILISER SANS PERMISSION EXPLICITE**

## 📦 Installation

```bash
# Cloner le projet
git clone <votre-repo>
cd traffic-simulator

# Installer les dépendances
npm install

# Installer les navigateurs Playwright
npx playwright install chromium firefox webkit
```

## 🚀 Utilisation

### Configuration minimale :
```bash
npm start -- --url https://example.com
```

### Simulation avancée (300 visites sur 30 minutes) :
```bash
npm start -- \
  --url https://votre-site-test.com \
  --min-visits 280 \
  --max-visits 320 \
  --duration 30 \
  --min-interval 5 \
  --max-interval 20 \
  --min-batch 1 \
  --max-batch 4 \
  --concurrent 8 \
  --headless
```

### Toutes les options :
```bash
npm start -- --help
```

Options disponibles :
- `--url` : URL cible (requis)
- `--min-visits` : Visites minimum (défaut: 50)
- `--max-visits` : Visites maximum (défaut: 100)
- `--duration` : Durée en minutes (défaut: 5)
- `--min-interval` : Intervalle minimum en secondes (défaut: 2)
- `--max-interval` : Intervalle maximum en secondes (défaut: 10)
- `--min-batch` : Taille minimum des lots (défaut: 1)
- `--max-batch` : Taille maximum des lots (défaut: 3)
- `--concurrent` : Onglets concurrents maximum (défaut: 5)
- `--headless` : Mode sans interface
- `--no-incognito` : Désactiver la navigation privée
- `--proxy` : Utiliser un proxy (ex: http://proxy:8080)

## 🎯 Fonctionnalités

### Simulation réaliste :
- **Visites aléatoires** : Nombre et timing imprévisibles
- **Comportement humain** : Défilement, clics, mouvements de souris
- **Multi-navigateurs** : Chrome, Firefox, Safari
- **Multi-devices** : Résolutions d'écran variées
- **User-Agents** : Rotation des agents utilisateurs
- **Navigation privée** : Mode incognito par défaut

### Statistiques détaillées :
- Taux de réussite des visites
- Durée moyenne par visite
- Visites par minute
- Sauvegarde JSON complète
- Captures d'écran (optionnel)

### Contrôle précis :
- Limite de visites concurrentes
- Gestion des erreurs et retry
- Arrêt propre avec Ctrl+C
- Logs colorés et détaillés

## 📊 Exemple de scénario pédagogique

```bash
# Test de charge réaliste
npm start -- \
  --url http://localhost:3000 \
  --min-visits 500 \
  --max-visits 800 \
  --duration 60 \
  --min-interval 1 \
  --max-interval 5 \
  --concurrent 10 \
  --headless
```

Ce scénario simule :
- 500 à 800 visiteurs uniques
- Sur une heure
- Avec pics de 10 visiteurs simultanés
- Comportement de navigation réaliste

## 📁 Structure des fichiers

```
traffic-simulator/
├── traffic-simulator.js    # Script principal
├── package.json           # Dépendances
├── README.md             # Documentation
├── stats/               # Statistiques JSON
└── screenshots/         # Captures d'écran
```

## 🔧 Personnalisation

### Ajouter des User-Agents :
Modifiez le tableau `userAgents` dans le fichier principal.

### Ajouter des résolutions :
Modifiez le tableau `viewports` pour tester différentes tailles d'écran.

### Comportement personnalisé :
Modifiez la méthode `simulateHumanBehavior()` pour ajouter des actions spécifiques.

## 🐛 Dépannage

### "Failed to launch browser"
```bash
# Réinstaller Playwright
npx playwright install
```

### Trop de visites échouées
- Réduisez `--concurrent`
- Augmentez les intervalles
- Vérifiez la connectivité réseau

### Mémoire insuffisante
- Réduisez `--concurrent`
- Utilisez `--headless`
- Fermez d'autres applications

## 📚 Pour votre projet de classe

1. **Théorie** : Expliquez les concepts de charge web et DDoS
2. **Méthodologie** : Montrez comment mesurer l'impact
3. **Défenses** : Discutez des protections (WAF, rate limiting)
4. **Éthique** : Soulignez l'importance des tests autorisés

## 📄 Licence

MIT - Pour usage éducatif uniquement
```

## 4. **Installation et utilisation**

### Installation :
```bash
# 1. Initialiser le projet
npm init -y

# 2. Installer Playwright et dépendances
npm install playwright commander chalk

# 3. Installer les navigateurs
npx playwright install chromium firefox webkit

# 4. Rendre le script exécutable (Linux/Mac)
chmod +x traffic-simulator.js
```

### Exemples d'utilisation :

**Test basique :**
```bash
node traffic-simulator.js --url https://httpbin.org/html
```

**Simulation réaliste pour votre projet :**
```bash
node traffic-simulator.js \
  --url https://votre-site-de-test.com \
  --min-visits 250 \
  --max-visits 350 \
  --duration 25 \
  --min-interval 3 \
  --max-interval 12 \
  --min-batch 2 \
  --max-batch 5 \
  --concurrent 6 \
  --headless
```

**Avec proxy :**
```bash
node traffic-simulator.js \
  --url https://example.com \
  --proxy http://proxy-server:8080 \
  --headless
```

## Fonctionnalités clés :

1. **Réalisme avancé** : Rotation d'User-Agents, résolutions, navigateurs
2. **Comportement humain** : Défilement, clics, temps de lecture
3. **Contrôle précis** : Lots, intervalles, concurrence
4. **Monitoring** : Statistiques temps réel et sauvegarde
5. **Robustesse** : Gestion d'erreurs, retry automatique
6. **Flexibilité** : Proxy support, headless mode, navigation privée

## Pour votre projet de classe :

Ce simulateur permet de :
1. Étudier l'impact du trafic sur les serveurs
2. Comprendre les mécanismes de détection de bot
3. Tester les systèmes de rate limiting
4. Analyser les logs d'accès web
5. Développer des contre-mesures

**Rappelez-vous** : Utilisez uniquement sur des systèmes que vous possédez ou avec autorisation explicite !