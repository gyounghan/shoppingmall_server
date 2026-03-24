export class PreparePaymentResponseDto {
  paymentId: string;
  approveToken: string;
  mid: string;
  orderNumber: string;
  price: number;
  timestamp: string;
  signature: string;
  mKey: string;
  goodName: string;
  buyerName: string;
  buyerEmail: string;

  constructor(params: {
    paymentId: string;
    approveToken: string;
    mid: string;
    orderNumber: string;
    price: number;
    timestamp: string;
    signature: string;
    mKey: string;
    goodName: string;
    buyerName: string;
    buyerEmail: string;
  }) {
    this.paymentId = params.paymentId;
    this.approveToken = params.approveToken;
    this.mid = params.mid;
    this.orderNumber = params.orderNumber;
    this.price = params.price;
    this.timestamp = params.timestamp;
    this.signature = params.signature;
    this.mKey = params.mKey;
    this.goodName = params.goodName;
    this.buyerName = params.buyerName;
    this.buyerEmail = params.buyerEmail;
  }
}
