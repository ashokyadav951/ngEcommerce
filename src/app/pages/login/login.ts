import { Component, inject } from '@angular/core';
import { ILogin, RegisterModel } from '../../models/User.Model';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user-service';
import { Constant } from '../../constant/constant';
import { Router } from '@angular/router';

@Component({
  imports: [FormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {



  isLoginFormVisible:boolean = true;

  registerObject: RegisterModel = new RegisterModel();

   loginObject: ILogin = {
      userName : '',
      userPassword :''
   } 

  userSrv = inject(UserService)
  router = inject(Router)




  onToogleForm(){
    this.isLoginFormVisible = !this.isLoginFormVisible
  }

  onRegister():void{
    this.userSrv.onUserRegister(this.registerObject).subscribe({
      next:(res)=>{
        if(res.result){
          alert("User Register successfull")
        }else{
           alert(res.message)
        }
      },
      error:(error)=>{
        alert(error.error?.message)
        
      },
    })
  }

  onLogin():void{
    this.userSrv.onUserLogin(this.loginObject).subscribe({
      next: (res)=>{
        if(res.result){
          localStorage.setItem(Constant.LOGIN_LOCAL_KEY, JSON.stringify(res.data))
        alert("Login success")
        this.userSrv.readLoggedData();
        this.userSrv.onLogin$.next();
        this.router.navigateByUrl('/home')

        }else{
             alert( res.message || "Login error")
        }
      },
      error:(err) =>{
         alert(err.error?.message)
      }
    })
  }





}
