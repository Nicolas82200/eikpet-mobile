// Surcouche dynamique de app.json (Expo lit ce fichier en priorite et nous
// passe le contenu de app.json dans `config`).
//
// Raison d'etre : google-services.json contient une cle API, donc il est
// gitignore (convention projet : aucune cle en dur dans le depot, d'autant que
// eikpet-mobile est public). Or EAS Build ne televerse que les fichiers suivis
// par git. Sur EAS le fichier arrive donc par la variable d'environnement de
// type "file" GOOGLE_SERVICES_JSON, qui contient son chemin sur le builder.
// En local, la variable est absente et on retombe sur le fichier du disque.
module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    googleServicesFile:
      process.env.GOOGLE_SERVICES_JSON ?? config.android.googleServicesFile,
  },
});
