import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiResponseModel } from '../../models/Api.Response.Model';
import { ISale, ISaleItem } from '../../models/product.model';
import { Product } from '../../services/product';
import { UserService } from '../../services/user-service';

@Component({
  imports: [RouterLink, DatePipe, CurrencyPipe],
  selector: 'app-product-detail',
  styleUrl: './product-detail.css',
  templateUrl: './product-detail.html',
})
export class ProductDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private productSrv = inject(Product);
  private userSrv = inject(UserService);

  saleId = signal<number>(0);
  order = signal<ISale | null>(null);
  saleItems = signal<ISaleItem[]>([]);
  loading = signal<boolean>(false);
  errorMessage = signal<string>('');

  itemsSubtotal = computed(() =>
    this.saleItems().reduce(
      (sum, item) => sum + (Number(item.productPrice) || 0) * (Number(item.quantity) || 0),
      0
    )
  );

  totalUnits = computed(() =>
    this.saleItems().reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
  );

  discountAmount = computed(() => Number(this.order()?.discount) || 0);

  finalTotal = computed(() => {
    const orderTotal = this.order()?.totalInvoiceAmount;
    if (orderTotal !== undefined && orderTotal !== null && orderTotal > 0) {
      return orderTotal;
    }
    return Math.max(0, this.itemsSubtotal() - this.discountAmount());
  });

  ngOnInit(): void {
    const navState = history.state as { order?: ISale } | null;
    if (navState?.order) {
      this.order.set(navState.order);
    }

    this.route.queryParamMap.subscribe((params) => {
      const idParam = Number(params.get('saleId'));
      if (idParam > 0) {
        this.saleId.set(idParam);
        this.loadSaleDetails(idParam);
        if (!this.order() || this.order()?.saleId !== idParam) {
          this.loadOrderMeta(idParam);
        }
      } else {
        this.saleId.set(0);
        this.saleItems.set([]);
      }
    });
  }

  loadSaleDetails(saleId?: number): void {
    const id = saleId ?? this.saleId();
    if (!id) return;

    this.loading.set(true);
    this.errorMessage.set('');

    this.productSrv.openSaleBySaleId(id).subscribe({
      next: (res: ApiResponseModel) => {
        const items = Array.isArray(res?.data) ? (res.data as ISaleItem[]) : [];
        this.saleItems.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load order items. Please try again.');
        this.loading.set(false);
      },
    });
  }

  private loadOrderMeta(saleId: number): void {
    this.userSrv.readLoggedData();
    const custId = this.userSrv.loggedUserData?.custId;
    if (!custId) return;

    this.productSrv.getAllSaleByCustomerId(custId).subscribe({
      next: (res: ApiResponseModel) => {
        const list = Array.isArray(res?.data) ? (res.data as ISale[]) : [];
        const match = list.find((s) => s.saleId === saleId) ?? null;
        if (match) {
          this.order.set(match);
        }
      },
    });
  }

  printInvoice(): void {
    window.print();
  }
}
