import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiResponseModel } from '../../models/Api.Response.Model';
import { ICartList, IPlaceOrder } from '../../models/product.model';
import { Product } from '../../services/product';
import { UserService } from '../../services/user-service';

@Component({
  imports: [FormsModule, CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-checkout-page',
  styleUrl: './checkout-page.css',
  templateUrl: './checkout-page.html',
})
export class CheckoutPage implements OnInit {
  private productSrv = inject(Product);
  private userSrv = inject(UserService);
  private router = inject(Router);

  cartItems = signal<ICartList[]>([]);
  loadingCart = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  orderObj: IPlaceOrder = {
    SaleId: 0,
    CustId: 0,
    SaleDate: this.getLocalDateTimeValue(),
    TotalInvoiceAmount: 0,
    Discount: 0,
    PaymentNaration: '',
    DeliveryAddress1: '',
    DeliveryAddress2: '',
    DeliveryCity: '',
    DeliveryPinCode: '',
    DeliveryLandMark: '',
    IsCanceled: false,
  };

  discountSignal = signal<number>(0);

  isLoggedIn = computed(() => !!this.userSrv.loggedUserData?.custId);

  totalUnits = computed(() =>
    this.cartItems().reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
  );

  itemsSubtotal = computed(() =>
    this.cartItems().reduce(
      (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.productPrice) || 0),
      0
    )
  );

  finalTotal = computed(() =>
    Math.max(0, this.itemsSubtotal() - Math.max(0, Number(this.discountSignal()) || 0))
  );

  ngOnInit(): void {
    this.userSrv.readLoggedData();
    const custId = this.userSrv.loggedUserData?.custId;
    if (custId) {
      this.orderObj.CustId = custId;
      this.loadCart(custId);
    }
  }

  loadCart(custId?: number): void {
    const id = custId ?? this.userSrv.loggedUserData?.custId;
    if (!id) return;

    this.loadingCart.set(true);
    this.productSrv.getCartProductsByCustomerId(id).subscribe({
      next: (res: ApiResponseModel) => {
        const list = Array.isArray(res?.data) ? (res.data as ICartList[]) : [];
        this.cartItems.set(list);
        this.orderObj.TotalInvoiceAmount = this.finalTotal();
        this.loadingCart.set(false);
      },
      error: () => {
        this.errorMessage.set('Could not load your cart items. Please try again.');
        this.loadingCart.set(false);
      },
    });
  }

  onDiscountChange(value: number | string): void {
    const numeric = Math.max(0, Number(value) || 0);
    this.orderObj.Discount = numeric;
    this.discountSignal.set(numeric);
    this.orderObj.TotalInvoiceAmount = this.finalTotal();
  }

  onPlaceOrder(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    this.userSrv.readLoggedData();
    const custId = this.userSrv.loggedUserData?.custId;
    if (!custId) {
      this.errorMessage.set('Please sign in before placing an order.');
      this.router.navigateByUrl('/login');
      return;
    }

    if (this.cartItems().length === 0) {
      this.errorMessage.set('Your cart is empty. Add at least one item before placing an order.');
      return;
    }

    if (
      !this.orderObj.DeliveryAddress1.trim() ||
      !this.orderObj.DeliveryCity.trim() ||
      !this.orderObj.DeliveryPinCode.trim()
    ) {
      this.errorMessage.set('Please enter Delivery Address 1, City, and Pin Code.');
      return;
    }

    const parsedDate = this.orderObj.SaleDate ? new Date(this.orderObj.SaleDate) : new Date();
    const isoDate = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    const payload: IPlaceOrder = {
      SaleId: 0,
      CustId: custId,
      SaleDate: isoDate,
      TotalInvoiceAmount: this.finalTotal(),
      Discount: Math.max(0, Number(this.orderObj.Discount) || 0),
      PaymentNaration: this.orderObj.PaymentNaration.trim() || 'POC Order',
      DeliveryAddress1: this.orderObj.DeliveryAddress1.trim(),
      DeliveryAddress2: this.orderObj.DeliveryAddress2.trim(),
      DeliveryCity: this.orderObj.DeliveryCity.trim(),
      DeliveryPinCode: this.orderObj.DeliveryPinCode.trim(),
      DeliveryLandMark: this.orderObj.DeliveryLandMark.trim(),
      IsCanceled: Boolean(this.orderObj.IsCanceled),
    };

    this.isSubmitting.set(true);

    this.productSrv.placeOrder(payload).subscribe({
      next: (res: ApiResponseModel) => {
        this.isSubmitting.set(false);
        if (res?.result) {
          this.successMessage.set(res.message || 'Order placed successfully!');
          this.cartItems.set([]);
          this.userSrv.onAddtoCart$.next();
          setTimeout(() => {
            this.router.navigateByUrl('/my-orders');
          }, 800);
        } else {
          this.errorMessage.set(res?.message || 'Order could not be placed. Please try again.');
        }
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err?.error?.message || 'Failed to place order. Please try again.');
      },
    });
  }

  private getLocalDateTimeValue(): string {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 16);
  }
}
