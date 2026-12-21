export interface IProduct {
  productId: number
  productSku: string
  productName: string
  productPrice: number
  productShortName: string
  productDescription: string
  createdDate: string
  deliveryTimeSpan: string
  categoryId: number
  productImageUrl: string
  categoryName: string
}


export interface ICategory {
  categoryId: number
  categoryName: string
  parentCategoryId: number
  userId: number
}


export interface IAddtoCart {
  cartId: number
  custId: number
  productId: number
  quantity: number
  addedDate: string
}


export interface ICartList {
  cartId: number
  custId: number
  productId: number
  quantity: number
  productShortName: string
  addedDate: string
  productName: string
  categoryName: string
  productImageUrl: string
  productPrice: number
}


export interface IPlaceOrder {
  SaleId: number
  CustId: number
  SaleDate: string
  TotalInvoiceAmount: number
  Discount: number
  PaymentNaration: string
  DeliveryAddress1: string
  DeliveryAddress2: string
  DeliveryCity: string
  DeliveryPinCode: string
  DeliveryLandMark: string
  IsCanceled: boolean
}

export interface ISale {
  saleId: number
  custId: number
  saleDate: string
  totalInvoiceAmount: number
  discount: number
  paymentNaration: string
  deliveryAddress1: string
  deliveryAddress2: string
  deliveryCity: string
  deliveryPinCode: string
  deliveryLandMark: string
  isCanceled: boolean
}

export interface ISaleItem {
  categoryName: string
  productId: number
  saleItemId: number
  productImageUrl: string
  productName: string
  productShortName: string
  productPrice: number
  quantity: number
}
