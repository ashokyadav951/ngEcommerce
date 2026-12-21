export class RegisterModel {
    custId: number;
    name: string;
    mobileNo: string;
    password: string;

   constructor(){
    this.custId = 0;
    this.name = '';
    this.mobileNo = '';
    this.password = '';
   }
}


export interface ILogin{
  
  userName: string,
  userPassword: string

} 