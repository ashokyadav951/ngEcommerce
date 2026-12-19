export interface ApiResponseModel{
  message: string;
  result: boolean;
  data: string;
}

export interface ApiResponseModelData<T> {
  message: string;
  result: boolean;
  data: T;
}