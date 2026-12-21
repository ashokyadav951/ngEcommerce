import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiResponseModel } from '../../models/Api.Response.Model';
import { ISale } from '../../models/product.model';
import { Product } from '../../services/product';
import { UserService } from '../../services/user-service';

@Component({
  imports: [RouterLink, DatePipe, CurrencyPipe, FormsModule],
  selector: 'app-my-orders',
  styleUrl: './my-orders.css',
  templateUrl: './my-orders.html',
})
export class MyOrders implements OnInit {
  private productSrv = inject(Product);
  private userSrv = inject(UserService);

  orders = signal<ISale[]>([]);
  loading = signal<boolean>(false);
  errorMessage = signal<string>('');
  selectedStatus = signal<'all' | 'active' | 'cancelled'>('all');
  searchQuery = signal<string>('');

  isLoggedIn = computed(() => !!this.userSrv.loggedUserData?.custId);

  activeCount = computed(() => this.orders().filter((o) => !o.isCanceled).length);
  cancelledCount = computed(() => this.orders().filter((o) => o.isCanceled).length);
  totalSpent = computed(() =>
    this.orders()
      .filter((o) => !o.isCanceled)
      .reduce((sum, o) => sum + (Number(o.totalInvoiceAmount) || 0), 0)
  );

  filteredOrders = computed(() => {
    const status = this.selectedStatus();
    const query = this.searchQuery().trim().toLowerCase();

    return this.orders().filter((order) => {
      const matchesStatus =
        status === 'all' ||
        (status === 'active' && !order.isCanceled) ||
        (status === 'cancelled' && order.isCanceled);

      if (!matchesStatus) return false;
      if (!query) return true;

      const haystack = [
        String(order.saleId),
        order.paymentNaration,
        order.deliveryAddress1,
        order.deliveryAddress2,
        order.deliveryCity,
        order.deliveryPinCode,
        order.deliveryLandMark,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  });

  ngOnInit(): void {
    this.userSrv.readLoggedData();
    if (this.userSrv.loggedUserData?.custId) {
      this.loadOrders(this.userSrv.loggedUserData.custId);
    }
  }

  loadOrders(custId?: number): void {
    const id = custId ?? this.userSrv.loggedUserData?.custId;
    if (!id) return;

    this.loading.set(true);
    this.errorMessage.set('');

    this.productSrv.getAllSaleByCustomerId(id).subscribe({
      next: (res: ApiResponseModel) => {
        const list = Array.isArray(res?.data) ? (res.data as ISale[]) : [];
        const sorted = [...list].sort(
          (a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime()
        );
        this.orders.set(sorted);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load your orders right now. Please try again.');
        this.loading.set(false);
      },
    });
  }

  setStatus(status: 'all' | 'active' | 'cancelled'): void {
    this.selectedStatus.set(status);
  }

  formatAddress(order: ISale): string {
    return [
      order.deliveryAddress1,
      order.deliveryAddress2,
      order.deliveryLandMark,
      order.deliveryCity,
      order.deliveryPinCode,
    ]
      .filter((part) => part && part.trim().length > 0)
      .join(', ');
  }
}
