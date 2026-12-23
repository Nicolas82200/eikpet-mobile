/**
 * Phase de test : toutes les fonctionnalites sont ouvertes, sans distinction
 * gratuit/abonnement. Doit rester aligne sur PLAN_LIMITS_ENABLED dans
 * backend/src/subscriptions/plan-limits.service.ts, qui fait foi (le mobile ne fait
 * que masquer l'UI correspondante ; c'est le backend qui autorise ou refuse).
 */
export const PLAN_LIMITS_ENABLED = false;
