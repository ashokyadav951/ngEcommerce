import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Service } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { Constant } from '../constant/constant';
import { map, Observable } from 'rxjs';
import { ApiResponseModel, ApiResponseModelData } from '../models/Api.Response.Model';
import { IAddtoCart, ICategory, IPlaceOrder } from '../models/product.model';

@Service()
export class Product {

    http = inject(HttpClient);


    getAllProducts(): Observable<ApiResponseModel> {
        return this.http.get<ApiResponseModel>(
            environment.API_URL + Constant.API_END_PIONTS.ALL_PRODUCTS
        )
    }

    getAllCategory(): Observable<ICategory[]> {
        return this.http.get<ApiResponseModel>(
            environment.API_URL + Constant.API_END_PIONTS.GET_ALL_CATEGORY
        ).pipe(
            map( (result) => result.data)
        )
    }

    // getAllCategory(): Observable<ICategory[]> {
    //     return this.http.get<ApiResponseModelData<ICategory[]>>(
    //         environment.API_URL + Constant.API_END_PIONTS.GET_ALL_CATEGORY
    //     ).pipe(
    //         map(result => result.data)
    //     );
    // }
   

    filterProductByCatID(id: number): Observable<ApiResponseModel> {
        return this.http.get<ApiResponseModel>(
            environment.API_URL + Constant.API_END_PIONTS.FILTER_PRODUCT_BT_CAT_ID + id
        )
    }

    getCartProductsByCustomerId(id: number): Observable<ApiResponseModel> {
        return this.http.get<ApiResponseModel>(
            environment.API_URL + Constant.API_END_PIONTS.GET_CART_PRODUCTS_BY_CUSTOMER_ID + id
        )
    }

    addToCart(obj:IAddtoCart):Observable<ApiResponseModel>{
        return this.http.post<ApiResponseModel>(environment.API_URL+Constant.API_END_PIONTS.ADD_TO_CART, obj)
    }

    placeOrder(obj:IPlaceOrder):Observable<ApiResponseModel>{
        return this.http.post<ApiResponseModel>(environment.API_URL+Constant.API_END_PIONTS.PLACE_ORDER, obj)
    }

    getAllSaleByCustomerId(id: number): Observable<ApiResponseModel> {
        return this.http.get<ApiResponseModel>(
            environment.API_URL + Constant.API_END_PIONTS.GET_ALL_SALE_BY_CUSTOMER_ID + id
        )
    }

    openSaleBySaleId(saleId: number): Observable<ApiResponseModel> {
        return this.http.get<ApiResponseModel>(
            environment.API_URL + Constant.API_END_PIONTS.OPEN_SALE_BY_SALE_ID + saleId
        )
    }




}
