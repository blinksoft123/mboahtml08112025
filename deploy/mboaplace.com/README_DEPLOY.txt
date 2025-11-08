# Déploiement MBOA PLACE (mboaplace.com)

Etapes pour Hostinger (domaine racine):

1) Uploadez le contenu de dist/ vers public_html/
   - Ouvrez deploy/mboaplace.com/dist/
   - Copiez TOUT ce qu'il y a dedans (fichiers et dossiers) dans public_html/
   - Assurez-vous que .htaccess est bien à la racine de public_html/

2) Supabase (si nécessaire)
   - Dans le Dashboard Supabase > Authentication > URL config: mettez Site URL = https://mboaplace.com
   - Ajoutez les Redirect URLs: https://mboaplace.com/login.html, https://mboaplace.com/register.html, ...
   - Providers OAuth (Google/Facebook): mettez https://mboaplace.com dans les redirect/callback de chaque provider
   - Ne jamais exposer la service_role key côté client

3) Vérifications post-déploiement
   - https://mboaplace.com/ (home)
   - /login.html et /register.html (auth via Supabase)
   - /dashboard.html (redirection si non connecté)
   - /publish-ad.html (upload images)
   - /messages.html (temps réel)

4) Cache/CDN (optionnel)
   - Laisser le .htaccess fourni activer le cache statique
   - Si vous utilisez le CDN Hostinger, purgez si besoin après un nouveau déploiement

Bon déploiement !
