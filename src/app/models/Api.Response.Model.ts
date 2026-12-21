export interface ApiResponseModel{
  message: string;
  result: boolean;
  data: any;
}

export interface ApiResponseModelData<T> {
  message: string;
  result: boolean;
  data: T;
}