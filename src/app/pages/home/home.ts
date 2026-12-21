import { inject } from '@angular/core';
import { Component } from '@angular/core';
import { Product } from '../../services/product';
import { OnInit } from '@angular/core';
import { ApiResponseModel } from '../../models/Api.Response.Model';
import { signal } from '@angular/core';
import { IAddtoCart, ICategory, IProduct } from '../../models/product.model';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs/internal/Observable';
import { AsyncPipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Constant } from '../../constant/constant';
import { UserService } from '../../services/user-service';

@Component({
  imports: [RouterLink, AsyncPipe, NgClass, FormsModule],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {


  productList = signal<IProduct[]>([]);
  selectedCatId: number = 0;
  categoryList$: Observable<ICategory[]> = new Observable<ICategory[]>();
  // categoryList$!: Observable<ICategory[]>;
  selectedProductData!: IProduct;
  productSrv = inject(Product);
  userService = inject(UserService);

  cartObject: IAddtoCart = {
    cartId: 0,
    custId: 0,
    productId: 0,
    quantity: 1,
    addedDate: new Date().toISOString()
  }

  constructor() {

  }

  ngOnInit(): void {
    this.getAllProducts();
    this.categoryList$ = this.productSrv.getAllCategory();
  }

  getAllProducts() {
    this.selectedCatId = 0;
    this.productSrv.getAllProducts().subscribe({
      next: (res: ApiResponseModel) => {
        this.productList.set(res.data);
      }
    })
  }
  filterProductByCatID(catId: number) {
    this.selectedCatId = catId;
    this.productSrv.filterProductByCatID(catId).subscribe({
      next: (res: ApiResponseModel) => {
        console.log('Category Data:', res);
        this.productList.set(res.data);
      },
      error: (err: any) => {

      }
    })
  }

  onAddToCart(data: IProduct) {
    this.selectedProductData = data;
    this.cartObject.quantity = 1;
  }


  saveCardData() {
    const loggedUserData = localStorage.getItem(Constant.LOGIN_LOCAL_KEY);
    if (loggedUserData) {
      this.cartObject.custId = JSON.parse(loggedUserData).custId
    }
    this.cartObject.productId = this.selectedProductData.productId
    this.cartObject.addedDate = new Date().toISOString()
    this.productSrv.addToCart(this.cartObject).subscribe({
      next: (res:ApiResponseModel) =>{
        if(res.result){
          alert("Product add to cart sucess ")
          this.userService.onAddtoCart$.next()
        }
      }
    })
  }



}
