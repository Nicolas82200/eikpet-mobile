/**
 * Echeancier de rappel commun a tous les types d'echeance (J-7, J-3, J-1, jour J).
 * Doit rester aligne sur backend/src/notifications/reminder-messages.ts, qui fait foi
 * pour les rappels envoyes par le serveur ; ce fichier couvre les rappels locaux.
 */
export const REMINDER_OFFSETS = [7, 3, 1, 0];

/** Relances apres une echeance de paiement non reglee (en jours apres la date due). */
export const OVERDUE_OFFSETS = [1, 3, 7];

export function plural(count: number, word: string): string {
  return `${count} ${word}${count > 1 ? 's' : ''}`;
}

export interface ReminderNotification {
  title: string;
  body: string;
}

/**
 * Echeance de pension : la formulation insiste sur le delai de paiement restant,
 * puisque c'est l'oubli que ce rappel sert a eviter.
 */
export function buildBoardingNotification(
  boardingName: string,
  animalName: string,
  daysUntil: number,
): ReminderNotification {
  const title = `Pension — ${animalName}`;
  if (daysUntil < 0) {
    return {
      title: `Pension impayee — ${animalName}`,
      body: `La pension de ${animalName} (${boardingName}) est en retard de ${plural(-daysUntil, 'jour')}.`,
    };
  }
  if (daysUntil === 0) {
    return {
      title,
      body: `Dernier jour pour payer la pension de ${animalName} (${boardingName}).`,
    };
  }
  return {
    title,
    body: `Il vous reste ${plural(daysUntil, 'jour')} pour payer la pension de ${animalName} (${boardingName}).`,
  };
}
