# 🚀 Script de démarrage MBOA PLACE
# Ce script lance automatiquement le serveur de développement

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   🏪 MBOA PLACE - Serveur de dev" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Vérifier si on est dans le bon dossier
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Erreur: package.json non trouvé!" -ForegroundColor Red
    Write-Host "Assurez-vous d'être dans le dossier du projet." -ForegroundColor Yellow
    exit 1
}

# Vérifier si node_modules existe
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installation des dépendances..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Erreur lors de l'installation des dépendances" -ForegroundColor Red
        exit 1
    }
}

# Vérifier si .env existe
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  Fichier .env non trouvé!" -ForegroundColor Yellow
    Write-Host "Création d'un fichier .env depuis .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "⚠️  N'oubliez pas de configurer vos clés Supabase dans .env" -ForegroundColor Yellow
    Write-Host ""
}

# Exécuter le build
Write-Host "🔨 Compilation des fichiers JavaScript..." -ForegroundColor Cyan
node build.js
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Erreur lors du build" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ Build terminé avec succès!" -ForegroundColor Green
Write-Host ""

# Demander le mode de serveur
Write-Host "Choisissez le mode de serveur:" -ForegroundColor Cyan
Write-Host "  1. Vite Dev Server (avec HMR) - Recommandé" -ForegroundColor White
Write-Host "  2. HTTP Server Simple" -ForegroundColor White
Write-Host ""
$choice = Read-Host "Votre choix (1 ou 2)"

Write-Host ""

switch ($choice) {
    "1" {
        Write-Host "🚀 Lancement du serveur Vite..." -ForegroundColor Green
        Write-Host "📍 URL: http://localhost:5500" -ForegroundColor Cyan
        Write-Host ""
        npm run dev
    }
    "2" {
        Write-Host "🚀 Lancement du serveur HTTP..." -ForegroundColor Green
        Write-Host "📍 URL: http://localhost:5500" -ForegroundColor Cyan
        Write-Host ""
        npm run serve
    }
    default {
        Write-Host "❌ Choix invalide. Lancement du serveur Vite par défaut..." -ForegroundColor Yellow
        Write-Host ""
        npm run dev
    }
}
