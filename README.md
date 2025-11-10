
# API Parc Auto

API Express.js construite avec TypeScript pour la gestion et le suivi d'une flotte de véhicules d'entreprise.

## Table des matières

- [Description](#description)
- [Technologies utilisées](#technologies-utilisées)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Démarrage](#démarrage)
- [Structure du projet](#structure-du-projet)
- [Tests](#tests)
- [Auteur](#auteur)

## Description

Cette API permet de gérer et suivre une flotte de véhicules d'entreprise. Elle inclut des fonctionnalités telles que la gestion des véhicules, le suivi des coûts, la planification des entretiens et le renouvellement des documents.

## Technologies utilisées

- **Node.js** avec **Express.js** - Serveur web léger et performant
- **TypeScript** - Typage statique et vérification à la compilation
- **Prisma** - ORM pour une gestion des données simple et efficace
- **Jest** - Framework de tests pour les tests unitaires et d'intégration
- **Handlebars** - Moteur de template pour les vues des emails
- **dotenv** - Gestion des variables d'environnement

## Prérequis

- Node.js (version 16+ recommandée)
- TypeScript
- Prisma CLI
- Un serveur de base de données compatible (PostgreSQL, MySQL, etc.)

## Installation

1. Clonez le dépôt :
   ```bash
   git clone https://github.com/votre-utilisateur/api-parc-auto.git
   cd api-parc-auto
   ```

2. Installez les dépendances :
   ```bash
   npm install
   ```

## Configuration

1. Créez un fichier `.env` en vous basant sur `.env.example` :
   ```bash
   cp .env.example .env
   ```

2. Remplissez les variables d'environnement dans le fichier `.env`.

3. Configurez Prisma pour se connecter à votre base de données :
   ```bash
   npx prisma migrate dev --name init
   ```

## Démarrage

Pour exécuter les seeds dans la base de données :
```bash
npm run seed
```

Note : Après l'exécution des seeds, un administrateur est créé avec les identifiants suivants :
        
    Email : admin@admin.com
    Mot de passe : password

Pour lancer l'API en mode développement :
```bash
npm run dev
```

Pour lancer l'API en mode production :
```bash
npm start
```

## Structure du projet

Voici un aperçu de la structure du projet :

```plaintext
api-parc-auto/
├── prisma/                   # Dossier de configuration Prisma
│   ├── migrations/           # Migrations de la base de données
│   ├── schema.prisma         # Schéma de base de données Prisma
│   └── seed.ts               # Script de peuplement initial de la base
├── public/                   # Dossier pour les fichiers publics (CSS, images, etc.)
├── spec/                     # Dossier pour les spécifications
├── src/                      # Code source de l'application
│   ├── config/               # Configuration de l'application
│   ├── controllers/          # Logique des contrôleurs
│   ├── exceptions/           # Gestion des exceptions
│   ├── helpers/              # Fonctions utilitaires
│   ├── interfaces/           # Déclarations d'interfaces TypeScript
│   ├── middlewares/          # Middlewares de l'application
│   ├── repositories/         # Accès aux données et requêtes
│   ├── routes/               # Définitions des routes
│   ├── serializers/          # Sérialisation des réponses
│   ├── tests/                # Tests unitaires et d'intégration
│   ├── validators/           # Validation des données
│   └── views/                # Templates de vue (Handlebars)
├── translations/             # Fichiers de traduction (en, fr)
├── .env.example              # Exemple de configuration des variables d'environnement
├── jest.config.js            # Configuration Jest
├── tsconfig.json             # Configuration TypeScript
└── package.json              # Fichier de configuration NPM
```

## Tests

Pour exécuter les tests unitaires et d'intégration avec Jest :
```bash
npm test
```

## Auteur

[FOFANA12](https://github.com/FOFANA12)
