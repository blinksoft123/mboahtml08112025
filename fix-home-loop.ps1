# Script de correction pour la boucle infinie de home.html
# Résout le problème de chargement qui tourne en boucle

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  🔧 CORRECTION BOUCLE HOME.HTML" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$homeFile = "public\home.html"
$backupFile = "public\home.html.backup"

# Vérifier que le fichier existe
if (-not (Test-Path $homeFile)) {
    Write-Host "❌ Erreur: $homeFile n'existe pas!" -ForegroundColor Red
    exit 1
}

# Créer une sauvegarde
Write-Host "📦 Création d'une sauvegarde..." -ForegroundColor Yellow
Copy-Item $homeFile $backupFile -Force
Write-Host "✅ Sauvegarde créée: $backupFile" -ForegroundColor Green
Write-Host ""

# Lire le contenu du fichier
$content = Get-Content $homeFile -Raw

# Vérifier si les scripts problématiques sont présents
if ($content -match 'auth\.js|supabase') {
    Write-Host "⚠️  Scripts Supabase détectés - Ils peuvent causer la boucle" -ForegroundColor Yellow
    Write-Host ""
    
    # Proposer des solutions
    Write-Host "Choisissez une solution:" -ForegroundColor Cyan
    Write-Host "  1. Utiliser la version simplifiée (RECOMMANDÉ) - Sans Supabase" -ForegroundColor White
    Write-Host "  2. Commenter les scripts Supabase" -ForegroundColor White
    Write-Host "  3. Restaurer depuis la sauvegarde" -ForegroundColor White
    Write-Host "  4. Annuler" -ForegroundColor White
    Write-Host ""
    
    $choice = Read-Host "Votre choix (1-4)"
    
    switch ($choice) {
        "1" {
            Write-Host ""
            Write-Host "📝 Utilisation de home-simple.html..." -ForegroundColor Cyan
            
            if (Test-Path "public\home-simple.html") {
                # Renommer l'ancien fichier
                Move-Item $homeFile "public\home-original.html" -Force
                # Copier la version simplifiée
                Copy-Item "public\home-simple.html" $homeFile -Force
                
                Write-Host "✅ home.html remplacé par la version simplifiée" -ForegroundColor Green
                Write-Host "✅ Ancienne version sauvegardée dans home-original.html" -ForegroundColor Green
            } else {
                Write-Host "❌ home-simple.html n'existe pas!" -ForegroundColor Red
                Write-Host "Exécutez d'abord le script de création" -ForegroundColor Yellow
            }
        }
        
        "2" {
            Write-Host ""
            Write-Host "📝 Commentaire des scripts Supabase..." -ForegroundColor Cyan
            
            # Remplacer les lignes de script problématiques
            $content = $content -replace '<script src="https://cdn\.jsdelivr\.net/npm/@supabase/supabase-js@2"></script>', '<!-- <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script> -->'
            $content = $content -replace '<script src="js/auth\.js"', '<!-- <script src="js/auth.js"'
            $content = $content -replace '</script>(\s*</body>)', '</script> -->$1'
            
            # Sauvegarder
            $content | Set-Content $homeFile -NoNewline
            
            Write-Host "✅ Scripts Supabase commentés" -ForegroundColor Green
        }
        
        "3" {
            Write-Host ""
            Write-Host "📝 Restauration depuis la sauvegarde..." -ForegroundColor Cyan
            Copy-Item $backupFile $homeFile -Force
            Write-Host "✅ Fichier restauré" -ForegroundColor Green
        }
        
        "4" {
            Write-Host ""
            Write-Host "❌ Annulé" -ForegroundColor Yellow
            exit 0
        }
        
        default {
            Write-Host ""
            Write-Host "❌ Choix invalide" -ForegroundColor Red
            exit 1
        }
    }
    
} else {
    Write-Host "✅ Aucun script problématique détecté" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  📋 PROCHAINES ÉTAPES" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Arrêtez le serveur (Ctrl+C)" -ForegroundColor White
Write-Host "2. Relancez le serveur:" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Cyan
Write-Host ""
Write-Host "3. Ouvrez dans le navigateur:" -ForegroundColor White
Write-Host "   http://localhost:5500/home.html" -ForegroundColor Cyan
Write-Host ""
Write-Host "4. Vérifiez la console (F12) - Vous devriez voir:" -ForegroundColor White
Write-Host "   ✅ MBOA PLACE - Page chargée avec succès" -ForegroundColor Green
Write-Host ""

# Afficher des diagnostics supplémentaires
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  🔍 DIAGNOSTIC" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Vérifier les fichiers JS
Write-Host "Vérification des fichiers JavaScript:" -ForegroundColor White
$jsFiles = @("public\js\auth.js", "public\js\dashboard-auth.js", "public\js\supabase-config.js")
foreach ($file in $jsFiles) {
    if (Test-Path $file) {
        Write-Host "  ✅ $file existe" -ForegroundColor Green
    } else {
        Write-Host "  ❌ $file MANQUANT" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Si les fichiers JS manquent, exécutez:" -ForegroundColor Yellow
Write-Host "  node build.js" -ForegroundColor Cyan
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ✅ CORRECTION TERMINÉE" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
