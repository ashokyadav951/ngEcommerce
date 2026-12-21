import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { Constant } from '../constant/constant';
import { Observable, Subject } from 'rxjs';
import { ApiResponseModel } from '../models/Api.Response.Model';
import { ILogin, RegisterModel } from '../models/User.Model';

@Service()
export class UserService {



    loggedUserData!: RegisterModel | undefined;

    http = inject(HttpClient)
    onLogin$: Subject<void> = new Subject<void>
    onAddtoCart$: Subject<void> = new Subject<void>

    constructor(){
        this.readLoggedData();
    }

    readLoggedData() {
        const loggedUserData = localStorage.getItem(Constant.LOGIN_LOCAL_KEY);
        if (loggedUserData) {
            this.loggedUserData = JSON.parse(loggedUserData)
        }
    }
    onUserRegister(obj: RegisterModel): Observable<ApiResponseModel> {
        return this.http.post<ApiResponseModel>(environment.API_URL + Constant.API_END_PIONTS.RESITER_CUSTOMER, obj)
    }

    onUserLogin(obj: ILogin): Observable<ApiResponseModel> {
        return this.http.post<ApiResponseModel>(environment.API_URL + Constant.API_END_PIONTS.LOGIN, obj)
    }




}
