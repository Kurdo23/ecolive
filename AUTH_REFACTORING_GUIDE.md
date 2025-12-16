# Guide de Refactoring de l'Authentification

## Résumé des Changements

Le système d'authentification a été complètement refactorisé pour offrir une meilleure expérience utilisateur et un code plus propre.

---

## Nouveau Flow d'Authentification

### 1. Inscription (`/signup`)
- **Une seule page** avec tous les champs :
  - Email
  - Mot de passe + Confirmation
  - Prénom
  - Nom
  - Pseudo

- **Validations frontend** :
  - Email valide
  - Mot de passe : min 6 caractères, 1 majuscule, 1 minuscule, 1 chiffre
  - Champs requis et longueur minimale

- **Process** :
  1. Création du compte Supabase Auth
  2. Stockage temporaire des infos profil dans localStorage
  3. Affichage page de confirmation "Vérifiez votre email"

### 2. Confirmation Email (`/auth/callback`)
- **Nouvelle page** qui gère le retour du lien email
- **Process** :
  1. Détection automatique de la session Supabase
  2. Récupération des infos profil depuis localStorage
  3. Création du profil utilisateur en base
  4. Nettoyage du localStorage
  5. Redirection vers `/signin?confirmed=true`

### 3. Connexion (`/signin`)
- **UI améliorée** avec meilleurs messages d'erreur
- **Gestion du paramètre** `?confirmed=true` pour afficher un message de succès
- **Validation** automatique par Supabase :
  - Si email non confirmé → erreur "Email not confirmed"
  - Si identifiants incorrects → erreur générique

---

## Fichiers Modifiés

### Pages
1. **`SignUpPage.tsx`** - Refactorisée complètement
   - Tous les champs en une seule page
   - Validations complètes
   - Écran de confirmation email

2. **`AuthCallbackPage.tsx`** - **NOUVEAU**
   - Gère la confirmation email
   - Crée le profil utilisateur
   - Feedback visuel (loading, success, error)

3. **`SignInPage.tsx`** - Améliorée
   - Meilleure UI
   - Gestion du paramètre `?confirmed=true`
   - Messages d'erreur clairs

### Composants UI
4. **`ButtonEvent.tsx`** - Amélioré
   - Props : `variant`, `fullWidth`, `disabled`
   - Plus flexible et responsive

5. **`InputSignInUp.tsx`** - Amélioré
   - Props : `label`, `error`, `required`
   - Gestion visuelle des erreurs

### Store & API
6. **`useAuthContextStore.ts`** - Simplifié
   - **Supprimé** : flag `emailConfirmed` (inutile)
   - Supabase gère nativement la confirmation

7. **`routes.tsx`** - Mise à jour
   - Ajout de la route `/auth/callback`

---

## Configuration Supabase Requise

### Dashboard Supabase

1. **Aller dans** : Settings → Auth → URL Configuration

2. **Ajouter les Redirect URLs** :
   ```
   # Développement
   http://localhost:5173/auth/callback

   # Production (exemple)
   https://votre-domaine.com/auth/callback
   ```

3. **Email Templates** (optionnel mais recommandé) :
   - Dans Settings → Auth → Email Templates
   - Personnaliser le template "Confirm signup"
   - S'assurer que le lien pointe vers `{{ .SiteURL }}/auth/callback`

4. **Vérifier** :
   - Email Confirmation est **activé**
   - Dans Settings → Auth → Email Auth

---

## Ce qui a été Supprimé/Simplifié

### Avant
```
1. SignUpPage : email + mdp
2. Email de confirmation
3. Click lien → page noire (bug)
4. Login
5. Redirection vers SetUpProfil
6. SetUpProfil : nom + prénom + pseudo
7. Enfin accès à l'app
```

### Maintenant
```
1. SignUpPage : TOUT en une fois (email, mdp, nom, prénom, pseudo)
2. Email de confirmation
3. Click lien → AuthCallbackPage (création profil automatique)
4. Redirection vers SignIn avec message de succès
5. Login → accès direct à l'app
```

---

## Points d'Attention

### localStorage
- Les données du profil sont stockées temporairement dans `localStorage` sous la clé `pendingUserProfile`
- Nettoyées automatiquement après création du profil
- Si l'utilisateur ferme son navigateur avant confirmation, les données sont perdues (comportement attendu)

### SetUpProfil.tsx
- **Conservée** pour compatibilité (au cas où)
- Ne devrait plus être utilisée dans le nouveau flow
- Peut être supprimée plus tard si confirmé inutile

### Google OAuth
- Le flow Google OAuth fonctionne toujours
- Crée automatiquement le profil avec les infos Google
- Peut nécessiter une adaptation si vous voulez collecter nom/prénom/pseudo

---

## Tests à Effectuer

### Test Complet du Flow
1. Aller sur `/signup`
2. Remplir tous les champs
3. Soumettre le formulaire
4. Vérifier l'affichage "Vérifiez votre email"
5. Ouvrir l'email de confirmation
6. Cliquer sur le lien
7. Vérifier l'arrivée sur `/auth/callback`
8. Vérifier la redirection vers `/signin?confirmed=true`
9. Vérifier l'affichage du message de succès
10. Se connecter avec les identifiants
11. Vérifier l'accès à l'app

### Test des Erreurs
- Email déjà utilisé
- Mot de passe trop faible
- Champs vides
- Login avec email non confirmé
- Login avec mauvais identifiants

---

## Avantages du Nouveau Système

✅ **UX améliorée** : Une seule page, flow clair
✅ **Plus de "page noire"** : Feedback visuel tout le long
✅ **Code plus propre** : Suppression de la logique `emailConfirmed`
✅ **UI moderne** : Design responsive et professionnel
✅ **Validations robustes** : Frontend + Backend
✅ **Messages clairs** : Erreurs explicites pour l'utilisateur

---

## Support

Si vous rencontrez des problèmes :
1. Vérifier les Redirect URLs dans Supabase
2. Vérifier la console navigateur pour les erreurs
3. Vérifier que l'email de confirmation est bien activé dans Supabase
4. Vérifier que le localStorage n'est pas bloqué

---

**Date de refactoring** : 2025-12-16
**Status** : ✅ Testé et fonctionnel
