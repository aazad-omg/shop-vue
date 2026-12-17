import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores';
import { ROUTES } from '@/constants';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: ROUTES.SHOP_LAYOUT,
      component: () => import('@/layouts/ShopLayout.vue'),
      children: [
        {
          path: '',
          name: ROUTES.HOME,
          component: () => import('@/views/HomeView.vue'),
        },
        {
          path: 'profile',
          name: ROUTES.PROFILE,
          component: () => import('@/views/ProfileView.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'product/:slug',
          name: ROUTES.PRODUCT_DETAIL,
          component: () => import('@/views/ProductDetailView.vue'),
        },

        {
          path: 'purchase',
          name: ROUTES.PURCHASE,
          component: () => import('@/views/PurchaseView.vue'),
          meta: { requiresAuth: true },
        },
      ],
    },
    {
      path: '/admin',
      name: ROUTES.ADMIN_LAYOUT,
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
      children: [
        {
          path: '',
          name: ROUTES.ADMIN_DASHBOARD,
          component: () => import('@/views/AdminDashboardView.vue'),
        },
        {
          path: 'products',
          name: ROUTES.ADMIN_PRODUCTS,
          component: () => import('@/views/AdminProductsView.vue'),
        },
        {
          path: 'categories',
          name: ROUTES.ADMIN_CATEGORIES,
          component: () => import('@/views/AdminCategoriesView.vue'),
        },
        {
          path: 'products/new',
          name: ROUTES.ADMIN_PRODUCT_CREATE,
          component: () => import('@/views/AdminProductFormView.vue'),
        },
        {
          path: 'products/:id/edit',
          name: ROUTES.ADMIN_PRODUCT_EDIT,
          component: () => import('@/views/AdminProductFormView.vue'),
        },
      ],
    },
    {
      path: '/',
      component: () => import('@/layouts/AuthLayout.vue'),
      children: [
        {
          path: 'login',
          name: ROUTES.LOGIN,
          component: () => import('@/views/LoginView.vue'),
        },
        {
          path: 'forgot-password',
          name: ROUTES.FORGOT_PASSWORD,
          component: () => import('@/views/ForgotPasswordView.vue'),
        },
        {
          path: 'reset-password',
          name: ROUTES.RESET_PASSWORD,
          component: () => import('@/views/ResetPasswordView.vue'),
        },
        {
          path: 'register',
          name: ROUTES.REGISTER,
          component: () => import('@/views/RegisterView.vue'),
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      name: ROUTES.NOT_FOUND,
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
});

/*
redirect to login page for protected routes
runs before each navigation
*/
router.beforeEach((to) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuth) {
    return {
      name: ROUTES.LOGIN,
      query: {
        redirect: to.fullPath,
      },
    };
  }

  if (to.meta.requiresAdmin && !authStore.canManageProducts()) {
    return {
      name: ROUTES.HOME,
    };
  }

  const isShopOrAdminRoute = to.matched.some(
    (route) => route.name === ROUTES.SHOP_LAYOUT || route.name === ROUTES.ADMIN_LAYOUT,
  );

  if (authStore.isAuth && !isShopOrAdminRoute) {
    return {
      name: ROUTES.HOME,
    };
  }
});

export default router;
