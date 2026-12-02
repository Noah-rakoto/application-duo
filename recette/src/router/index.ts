import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import TabsPage from '@/views/TabsPage.vue';
import { authPret, estInvite, utilisateur } from '@/services/authService';

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/tabs/recettes' },
  { path: '/connexion', component: () => import('@/views/ConnexionPage.vue') },
  { path: '/tabs', component: TabsPage, meta: { requiresAccess: true }, children: [
    { path: '', redirect: '/tabs/recettes' },
    { path: 'recettes',              component: () => import('@/views/RecettesPage.vue') },
    { path: 'recettes/nouvelle',     component: () => import('@/views/RecetteFormPage.vue') },
    { path: 'recettes/:id',          component: () => import('@/views/RecetteDetailPage.vue') },
    { path: 'recettes/:id/modifier', component: () => import('@/views/RecetteFormPage.vue') },
  ]}
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(async (to) => {
  if (!to.matched.some((record) => record.meta.requiresAccess)) return true;

  await authPret;
  if (utilisateur.value || estInvite.value) return true;

  return {
    path: '/connexion',
    query: { redirect: to.fullPath },
  };
});

export default router;

