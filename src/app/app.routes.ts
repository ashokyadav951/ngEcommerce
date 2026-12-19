import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { MyOrders } from './pages/my-orders/my-orders';
import { ProductDetail } from './pages/product-detail/product-detail';
import { ProductList } from './pages/product-list/product-list';
import { Login } from './pages/login/login';
import { CheckoutPage } from './pages/checkout-page/checkout-page';

export const routes: Routes = [

    {
        path: '',
        redirectTo: 'Home',
        pathMatch: 'full'
    },
    {
        path: 'home',
        component: Home
    },
    {
        path: 'product-datails',
        component: ProductDetail
    },
    {
        path: 'product-list',
        component: ProductList
    },
    {
        path: 'login',
        component: Login
    },
    {
        path: 'checkout',
        component: CheckoutPage
    },
    {
        path: 'my-orders',
        component: MyOrders
    }



];
