import { inject } from '@angular/core';
import { Component } from '@angular/core';
import { Product } from '../../services/product';
import { OnInit } from '@angular/core';
import { ApiResponseModel } from '../../models/Api.Response.Model';
import { signal } from '@angular/core';
import { ICategory, IProduct } from '../../models/product.model';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs/internal/Observable';
import { AsyncPipe } from '@angular/common';

@Component({
  imports: [RouterLink, AsyncPipe],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {


  productList = signal<IProduct[]>([]);

  categoryList$: Observable<ICategory[]> = new Observable<ICategory[]>();
  // categoryList$!: Observable<ICategory[]>;

  productSrv = inject(Product);


  constructor() {

  }



  ngOnInit(): void {
    this.getAllProducts();
    this.categoryList$ = this.productSrv.getAllCategory();
  }

  getAllProducts() {
    this.productSrv.getAllProducts().subscribe({
      next: (res: ApiResponseModel) => {
        this.productList.set(res.data as unknown as IProduct[]);
      }
    })
  }



}
