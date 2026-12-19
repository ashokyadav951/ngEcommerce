import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Service } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { Constant } from '../constant/constant';
import { map, Observable } from 'rxjs';
import { ApiResponseModel, ApiResponseModelData } from '../models/Api.Response.Model';
import { ICategory } from '../models/product.model';

@Service()
export class Product {

    http = inject(HttpClient);


    getAllProducts(): Observable<ApiResponseModel> {
        return this.http.get<ApiResponseModel>(environment.API_URL + Constant.API_END_PIONTS.ALL_PRODUCTS)
    }


    getAllCategory(): Observable<ICategory[]> {
        return this.http.get<ApiResponseModelData<ICategory[]>>(
            environment.API_URL + Constant.API_END_PIONTS.GET_ALL_CATEGORY
        ).pipe(
            map(result => result.data)
        );
    }
 



}
