# 🚀 Guide de Déploiement Rapide — Dar Control

Ce guide vous permet de déployer Dar Control **gratuitement** en moins de 10 minutes.

---

## 📋 Méthode Recommandée : Vercel + Neon

### Étape 1 : Créer la Base de Données (Neon)

1. Aller sur **[neon.tech](https://neon.tech)**
2. Cliquer sur **"Sign Up"** (gratuit)
3. Se connecter avec GitHub ou email
4. Cliquer sur **"Create a project"**
5. Donner un nom : `dar-control`
6. Région : choisir la plus proche (ex: `eu-central-1`)
7. Cliquer sur **"Create project"**
8. **Copier l'URL de connexion** qui ressemble à :
   ```
   postgresql://neondb_owner:xxxxx@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```

✅ Base de données prête !

---

### Étape 2 : Déployer sur Vercel

1. Aller sur **[vercel.com](https://vercel.com)**
2. Cliquer sur **"Sign Up"** → Se connecter avec **GitHub**
3. Cliquer sur **"Add New..."** → **"Project"**
4. Si le repo n'apparaît pas, cliquer sur **"Import Third-Party Git Repository"**
5. Coller l'URL du repo : `https://github.com/votre-username/dar-control`
6. Dans **"Environment Variables"**, ajouter :
   - **Name** : `DATABASE_URL`
   - **Value** : (coller l'URL Neon copiée à l'étape 1)
7. Cliquer sur **"Deploy"**
8. Attendre 2-3 minutes...

✅ Application déployée !

---

### Étape 3 : Initialiser la Base de Données

Après le premier déploiement, il faut créer les tables :

**Option A : Via Vercel (recommandé)**

1. Dans Vercel, aller dans **"Settings"** → **"Functions"**
2. Ou simplement visiter votre app : `https://votre-app.vercel.app`
3. L'application va automatiquement initialiser la DB au premier accès

**Option B : Manuellement**

1. Cloner le projet localement
2. Configurer `.env` avec l'URL Neon
3. Exécuter :
   ```bash
   npx drizzle-kit push
   ```

✅ Tables créées !

---

## 🎉 C'est terminé !

Votre application est maintenant accessible à :
```
https://votre-projet.vercel.app
```

---

## 🔄 Mise à jour de l'application

Chaque `git push` vers votre repo GitHub déclenche automatiquement un nouveau déploiement sur Vercel.

```bash
# Faire des modifications
git add .
git commit -m "Amélioration"
git push

# Vercel redéploie automatiquement ✨
```

---

## 📱 Tester sur Mobile

1. Ouvrir l'URL sur votre téléphone
2. Sur iPhone : Safari → Partager → "Sur l'écran d'accueil"
3. Sur Android : Chrome → Menu → "Ajouter à l'écran d'accueil"

L'app s'installera comme une application native !

---

## ❓ Dépannage

### Erreur "DATABASE_URL is required"
→ Vérifier que la variable d'environnement est bien configurée dans Vercel

### Erreur de connexion à la base de données
→ Vérifier que l'URL Neon est correcte et contient `?sslmode=require`

### Page blanche
→ Vérifier les logs dans Vercel → "Deployments" → "Functions"

### Les données ne s'affichent pas
→ Exécuter `npx drizzle-kit push` pour créer les tables

---

## 🆓 Alternatives Gratuites

| Plateforme | Hébergement | Base de données | Difficulté |
|------------|-------------|-----------------|------------|
| **Vercel + Neon** | ✅ Gratuit | ✅ Gratuit 512MB | ⭐ Facile |
| **Railway** | ✅ $5/mois crédits | ✅ Inclus | ⭐ Facile |
| **Render** | ✅ Gratuit (veille) | ✅ Gratuit | ⭐⭐ Moyen |
| **Fly.io** | ✅ Gratuit | ✅ Gratuit | ⭐⭐⭐ Avancé |

---

## 📞 Besoin d'aide ?

- Ouvrir une **Issue** sur GitHub
- Consulter la documentation Next.js : [nextjs.org/docs](https://nextjs.org/docs)
- Documentation Neon : [neon.tech/docs](https://neon.tech/docs)

---

**Bon déploiement ! 🏠✨**
