import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Constant } from './constant/constant';
import { RegisterModel } from './models/User.Model';
import { UserService } from './services/user-service';
import { Product } from './services/product';
import { ICartList } from './models/product.model';
import { ApiResponseModel } from './models/Api.Response.Model';

@Component({
  imports: [RouterOutlet, RouterLink, CurrencyPipe, DatePipe],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('ngEcommerce');

  // Logged-in user ki information store hogi.
  loggedUserData: RegisterModel | undefined;

  userService = inject(UserService);
  prodService = inject(Product);
  private router = inject(Router);
  cartList = signal<ICartList[]>([]);

  cartTotalUnits = computed(() =>
    this.cartList().reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
  );

  cartSubtotal = computed(() =>
    this.cartList().reduce(
      (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.productPrice) || 0),
      0
    )
  );

  constructor() {
    this.readLoggedData();
    this.getCardData();
    this.userService.onLogin$.subscribe(() => {
      this.readLoggedData();
      this.getCardData();
    });
    this.userService.onAddtoCart$.subscribe(() => {
      this.getCardData();
    });
  }

  readLoggedData(): void {
    const loggedUserData = localStorage.getItem(Constant.LOGIN_LOCAL_KEY);
    if (loggedUserData) {
      this.loggedUserData = JSON.parse(loggedUserData);
    } else {
      this.loggedUserData = undefined;
    }
  }

  // Logout method.
  onLogOff(): void {
    localStorage.removeItem(Constant.LOGIN_LOCAL_KEY);
    this.loggedUserData = undefined;
    this.cartList.set([]);
    this.router.navigateByUrl('/login');
  }

  getCardData(): void {
    if (this.loggedUserData?.custId) {
      this.prodService.getCartProductsByCustomerId(this.loggedUserData.custId).subscribe({
        next: (res: ApiResponseModel) => {
          this.cartList.set(Array.isArray(res?.data) ? (res.data as ICartList[]) : []);
        },
        error: () => {
          this.cartList.set([]);
        },
      });
    } else {
      this.cartList.set([]);
    }
  }
}
