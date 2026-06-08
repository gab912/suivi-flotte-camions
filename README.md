# Application web en ligne — suivi flotte camions

Cette version est une vraie base d’application web à héberger.

## Inclus
- Parc camions
- Commentaires camion
- Entretiens avec plusieurs pièces
- Décompte automatique du stock
- Stock pièces avec suppression
- Tickets Gasoil / AdBlue
- Km début proposé avec le dernier km fin du camion
- Alertes vidange uniquement à 2 000 km
- Alertes contrôle technique, assurance et stock

## Déploiement conseillé
- Application : Vercel
- Base de données : Supabase

## Installation
1. Créer un projet Supabase.
2. Dans Supabase > SQL Editor, exécuter `supabase/schema.sql`.
3. Copier `.env.example` en `.env.local`.
4. Remplir :
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```
5. Lancer :
```
npm install
npm run dev
```

## Mise en ligne
Importer le projet sur Vercel, puis ajouter les deux variables d’environnement.

## À ajouter avant production réelle
- Connexion utilisateur
- Rôles : direction, exploitation, mécanicien
- Sauvegardes automatiques
- Droits d’accès Supabase RLS
